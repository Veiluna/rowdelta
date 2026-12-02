'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../src/core.js');
const csv = C.parseCSV;
const compare = (a, b, options = {}) => C.compare(csv(a), csv(b), { keys: ['id'], ...options });

test('CSV preserves BOM, escaped quotes, multiline text and physical source lines', () => {
  const data = csv('\uFEFFid,note\r\n001,"a,""b""\r\nc"\r\n002,z\r\n');
  assert.deepEqual(data.headers, ['id', 'note']);
  assert.equal(data.rows[0].values[0], '001');
  assert.equal(data.rows[0].values[1], 'a,"b"\r\nc');
  assert.equal(data.rows[1].line, 4);
});
test('malformed CSV and ambiguous headers fail explicitly', () => {
  for (const input of ['id,id\n1,2', 'id,\n1,2', 'id,x\n1', 'id,x\n1,"oops', 'id\n"a"x', 'id\na"b']) {
    assert.throws(() => csv(input));
  }
});
test('unique string keys produce added, removed, changed and unchanged records', () => {
  const result = compare('id,v\n001,a\n2,b\n3,c', 'id,v\n001,A\n2,b\n4,d');
  assert.deepEqual(result.counts, { added: 1, removed: 1, changed: 1, unchanged: 1, unresolved: 0 });
  assert.equal(result.records.find(r => r.type === 'changed').fields[0].before.value, 'a');
  assert.equal(result.records.find(r => r.type === 'changed').key[0], '001');
});
test('column reordering and unusual names are safe and exact', () => {
  const result = C.compare(csv('id,__proto__,constructor\n1,<img>,a'), csv('constructor,id,__proto__\na,1,<img>'), { keys: ['id'] });
  assert.equal(result.counts.unchanged, 1);
  assert.equal(Object.prototype.polluted, undefined);
});
test('duplicates cancel exact copies without guessing residual pairings', () => {
  const result = compare('id,v\nk,A\nk,A\nk,B', 'id,v\nk,A\nk,C\nk,D');
  assert.equal(result.counts.unchanged, 1);
  assert.equal(result.counts.unresolved, 1);
  const unresolved = result.records.find(r => r.type === 'unresolved');
  assert.deepEqual(unresolved.before.map(row => row.line), [3, 4]);
  assert.deepEqual(unresolved.after.map(row => row.line), [3, 4]);
  assert.equal(unresolved.fields.length, 0);
  const deletion = compare('id,v\nk,A\nk,A', 'id,v\nk,A');
  assert.equal(deletion.counts.unchanged, 1);
  assert.equal(deletion.counts.removed, 1);
  assert.equal(deletion.records.find(r => r.type === 'removed').before[0].line, 3);
});
test('single residual pairs can change; empty keys never pair; unique groups continue', () => {
  const result = compare('id,v\nk,A\nk,B\n,a\nu,old', 'id,v\nk,A\nk,C\n,a\nu,new');
  assert.equal(result.counts.changed, 2);
  assert.equal(result.counts.unresolved, 2);
  assert.equal(result.diagnostics.filter(d => d.kind === 'empty-key').length, 2);
  assert.equal(result.diagnostics.filter(d => d.kind === 'duplicate-key').length, 2);
});
test('key selection is validated', () => {
  assert.throws(() => compare('id,v\n1,a', 'id,v\n1,b', { keys: ['missing'] }), /key/i);
});
test('schema changes distinguish absent columns from empty strings', () => {
  const result = compare('id,old,shared\n1,,x', 'shared,id,new\nx,1,');
  assert.deepEqual(result.schema.added, ['new']);
  assert.deepEqual(result.schema.removed, ['old']);
  assert.equal(result.schema.reordered, true);
  const fields = result.records[0].fields;
  assert.deepEqual(fields.find(f => f.column === 'old'), { column: 'old', beforeColumn: 'old', afterColumn: null, before: { present: true, value: '' }, after: { present: false } });
  assert.deepEqual(fields.find(f => f.column === 'new'), { column: 'new', beforeColumn: null, afterColumn: 'new', before: { present: false }, after: { present: true, value: '' } });
});
test('duplicates do not cancel across absent versus empty columns', () => {
  const result = compare('id,v\nk,a\nk,a', 'id,v,extra\nk,a,\nk,a,');
  assert.equal(result.counts.unchanged, 0);
  assert.equal(result.counts.unresolved, 1);
});
test('composite keys are structured tuples, never joined strings', () => {
  const left = csv('id,region,v\na|b,c,old\na,b|c,same');
  const right = csv('id,region,v\na|b,c,new\na,b|c,same');
  const result = C.compare(left, right, { keys: ['id', 'region'] });
  assert.equal(result.counts.changed, 1);
  assert.equal(result.counts.unchanged, 1);
  assert.deepEqual(result.records.find(r => r.type === 'changed').key, ['a|b', 'c']);
  assert.throws(() => C.compare(left, right, { keys: [] }), /key/i);
  assert.throws(() => C.compare(left, right, { keys: ['id', 'id'] }), /key/i);
  assert.equal(C.compare(csv('id,r,v\na,,x'), csv('id,r,v\na,,y'), { keys: ['id', 'r'] }).counts.unresolved, 2);
});
test('ignored non-key columns retain originals without affecting comparison', () => {
  const result = compare('id,v,time\n1,a,t1\n2,b,t1', 'id,v,time\n1,a,t2\n2,c,t2', { ignoreColumns: ['time'] });
  assert.equal(result.counts.unchanged, 1);
  assert.equal(result.counts.changed, 1);
  assert.deepEqual(result.records.find(r => r.type === 'changed').fields.map(f => f.column), ['v']);
  assert.equal(result.records.find(r => r.type === 'unchanged').after[0].values[2], 't2');
  assert.throws(() => compare('id,v\n1,a', 'id,v\n1,b', { ignoreColumns: ['id'] }), /key/i);
  assert.throws(() => compare('id,v\n1,a', 'id,v\n1,b', { ignoreColumns: ['unknown'] }), /column/i);
});
test('optional value normalization preserves originals and exact key identity', () => {
  const result = compare('id,v\n01, Hello ', 'id,v\n01,hello', { trimValues: true, ignoreCase: true });
  assert.equal(result.counts.unchanged, 1);
  assert.equal(result.records[0].before[0].values[1], ' Hello ');
  assert.equal(result.records[0].after[0].values[1], 'hello');
  assert.equal(compare('id,v\n01, Hello ', 'id,v\n01,hello').counts.changed, 1);
  const identity = compare('id,v\n A,x', 'id,v\na,x', { trimValues: true, ignoreCase: true });
  assert.equal(identity.counts.added, 1);
  assert.equal(identity.counts.removed, 1);
});
test('normalization never guesses duplicate pairings', () => {
  const result = compare('id,v\nk,A\nk,A', 'id,v\nk,a\nk,a', { ignoreCase: true });
  assert.equal(result.counts.unresolved, 1);
});
test('filters combine type and literal text, preserving full result counts', () => {
  const result = compare('id,v\n1,Old\n2,same\n3,remove', 'id,v\n1,Needle\n2,same\n4,new');
  assert.equal(C.filterRecords(result).length, 3);
  assert.equal(C.filterRecords(result, { type: 'all' }).length, 4);
  assert.equal(C.filterRecords(result, { type: 'changed', query: 'NEEDLE' }).length, 1);
  assert.equal(C.filterRecords(result, { type: 'removed', query: 'needle' }).length, 0);
  assert.equal(C.filterRecords(result, { query: '[.*]' }).length, 0);
  assert.equal(result.records.length, 4);
});
test('each source can use its own explicit delimiter', () => {
  const before = csv('id;v\n01;"a;b"', ';');
  const after = csv('v\tid\n"a;b"\t01', '\t');
  const result = C.compare(before, after, { keys: ['id'] });
  assert.equal(result.counts.unchanged, 1);
  assert.equal(result.sources.before.delimiter, ';');
  assert.equal(result.sources.after.delimiter, '\t');
  assert.equal(csv('id\tv\n1\t"x\ty"', '\t').rows[0].values[1], 'x\ty');
  assert.throws(() => csv('id|v\n1|a', '|'), /delimiter/i);
});
test('CSV report exports visible fields with explicit presence and source evidence', () => {
  const result = compare('id,v\n1,old\n2,remove', 'id,v,new\n1,"a,""b""\nline",\n3,new,');
  const report = csv(C.exportCSV(result, { type: 'changed' }));
  const rows = report.rows.map(row => Object.fromEntries(report.headers.map((h, index) => [h, row.values[index]])));
  assert.equal(rows.length, 2);
  assert.equal(rows[0].after, 'a,"b"\nline');
  assert.equal(rows[0].before_line, '2');
  assert.equal(rows[1].before_present, 'false');
  assert.equal(rows[1].after_present, 'true');
  assert.equal(rows[1].after, '');
  assert.equal(csv(C.exportCSV(result, { query: 'impossible' })).rows.length, 0);
});
test('spreadsheet formula-like CSV cells are escaped and unresolved rows stay unpaired', () => {
  const result = compare('id,v\nk,=1+1\nk,@cmd', 'id,v\nk,+1\nk, -2');
  const report = csv(C.exportCSV(result));
  const values = report.rows.map(row => row.values);
  assert.ok(values.some(row => row.includes("'=1+1")));
  assert.ok(values.some(row => row.includes("' -2")));
  const beforeIndex = report.headers.indexOf('before_present');
  const afterIndex = report.headers.indexOf('after_present');
  assert.ok(values.every(row => !(row[beforeIndex] === 'true' && row[afterIndex] === 'true')));
  assert.equal(result.records[0].before[0].values[1], '=1+1');
});
test('JSON is reproducible and explicitly full, including unchanged and unresolved evidence', () => {
  const result = compare('id,v\nk,A\nk,A\nk,B\n,x\nu,=1+1', 'id,v\nk,A\nk,C\nk,D\n,x\nu,=1+1', { ignoreCase: true });
  const filter = { type: 'changed', query: 'no match' };
  const encoded = C.exportJSON(result, filter);
  assert.equal(encoded, C.exportJSON(result, filter));
  const report = JSON.parse(encoded);
  assert.equal(report.formatVersion, 1);
  assert.equal(report.scope.kind, 'full');
  assert.equal(report.scope.visibleEntryCount, 0);
  assert.equal(report.records.length, result.records.length);
  assert.ok(report.records.some(r => r.type === 'unchanged'));
  assert.ok(report.records.some(r => r.type === 'unresolved'));
  assert.deepEqual(report.rules.keys, ['id']);
  assert.equal(report.rules.ignoreCase, true);
  for (const side of ['before', 'after']) {
    const evidence = report.records.flatMap(r => r[side]);
    assert.equal(evidence.length, 5);
    assert.equal(new Set(evidence.map(row => row.record)).size, 5);
    assert.ok(evidence.every(row => Number.isInteger(row.line)));
  }
  assert.ok(encoded.includes('=1+1'));
  assert.equal(report.generatedAt, undefined);
});

test('unresolved CSV explicitly discloses inclusion of ignored source fields', () => {
  const result = compare('id,v,memo\nk,a,SECRET1\nk,b,SECRET2', 'id,v,memo\nk,c,SECRET3\nk,d,SECRET4', { ignoreColumns: ['memo'] });
  const report = csv(C.exportCSV(result));
  assert.ok(report.rows.some(row => row.values.includes('SECRET1')));
  assert.ok(report.rows.every(row => row.values.some(value => value.includes('even ignored fields'))));
});

test('full JSON removes unmatched raw search text', () => {
  const result = compare('id,v\n1,a', 'id,v\n1,b');
  const text = C.exportJSON(result, { query: 'PRIVATE_UNMATCHED_SEARCH' });
  assert.equal(text.includes('PRIVATE_UNMATCHED_SEARCH'), false);
  assert.equal(JSON.parse(text).scope.viewFilter.searchActive, true);
});
