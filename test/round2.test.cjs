'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../src/core.js');

function capture(before, after, options = {}) {
  const left = C.parseCSV(before);
  const right = C.parseCSV(after);
  const result = C.compare(left, right, { keys: ['id'], ...options });
  return C.reconciliationSnapshot(result, left, right);
}

function count(snapshot, metric, name) {
  return snapshot.metrics[metric].find(row => row.identity[0] === name);
}

for (const side of ['added', 'removed']) {
  const narrow = 'id,v\n1,x\n2,x';
  const wide = 'id,v,extra\n1,y,\n2,y,';
  const sample = () => side === 'added' ? capture(narrow, wide) : capture(wide, narrow);
  test(side + ' participating field forbids unchanged even when empty', () => {
    const original = sample();
    assert.equal(count(original, 'statuses', 'changed').count, 2);
    assert.doesNotThrow(() => C.loadSnapshot(original));
    const bad = structuredClone(original);
    count(bad, 'statuses', 'unchanged').count = 1;
    assert.throws(() => C.compareSnapshots(original, bad));
  });
  if (sample().metrics.fields) {
    test(side + ' participating field changes on every resolved modification', () => {
      const original = sample();
      const bad = structuredClone(original);
      count(bad, 'fields', 'extra').count = 0;
      if (bad.metrics.widths) bad.metrics.widths = [{ identity: ['1'], count: 2 }];
      if (bad.metrics.cochange) bad.metrics.cochange = [];
      assert.throws(() => C.compareSnapshots(original, bad));
      delete bad.metrics.fields;
      assert.doesNotThrow(() => C.loadSnapshot(bad));
    });
  }
}

test('ignored, explicitly mapped and unresolved data preserve the actual comparison', () => {
  const ignored = capture('id,v\n1,x', 'id,v,extra\n1,x,', { ignoreColumns: ['extra'] });
  const mapped = capture('id,old\n1,x', 'id,new\n1,x', { columnMapping: [{ before: 'old', after: 'new' }] });
  const ambiguous = capture('id,v\n1,x\n1,x', 'id,v,extra\n1,x,\n1,x,');
  for (const snapshot of [ignored, mapped, ambiguous]) assert.doesNotThrow(() => C.loadSnapshot(snapshot));
  assert.equal(count(ignored, 'statuses', 'unchanged').count, 1);
  assert.equal(count(mapped, 'statuses', 'unchanged').count, 1);
  assert.equal(count(ambiguous, 'statuses', 'unresolved').count, 1);
  assert.equal(count(ambiguous, 'statuses', 'changed').count, 0);
});
