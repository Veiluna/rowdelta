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
test('ambiguous and empty keys reject v0.1 reconciliation', () => {
  assert.throws(() => compare('id,v\n1,a\n1,b', 'id,v\n1,c'), /key/i);
  assert.throws(() => compare('id,v\n,a', 'id,v\n1,c'), /key/i);
});
test('key selection and schema are validated', () => {
  assert.throws(() => compare('id,v\n1,a', 'id,x\n1,b'), /columns/i);
  assert.throws(() => compare('id,v\n1,a', 'id,v\n1,b', { keys: ['missing'] }), /key/i);
});
