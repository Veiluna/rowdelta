'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { columnQuality, parseCSV, compareColumnQuality } = require('../src/core.js');

test('frequency deltas cover shared exact categories, sorted by absolute delta including zero', () => {
  const before = columnQuality(parseCSV('v\nA\nB\nB\nB\nC\nStable\nold'), 'v');
  const after = columnQuality(parseCSV('v\nA\nA\nA\nA\nB\nC\nStable\nnew'), 'v');
  assert.deepEqual(compareColumnQuality(before, after).shared, [
    { value: 'A', before: 1, after: 4, delta: 3 },
    { value: 'B', before: 3, after: 1, delta: -2 },
    { value: 'C', before: 1, after: 1, delta: 0 },
    { value: 'Stable', before: 1, after: 1, delta: 0 }
  ]);
  assert.equal(compareColumnQuality(null, after), null);
});
