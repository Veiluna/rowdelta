'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { parseCSV, columnQuality, compareEmptyRates } = require('../src/core.js');

test('empty rates use strict empties, all rows, and two nonzero denominators for change', () => {
  const before = columnQuality(parseCSV('v\n""\n" "\nX\nX'), 'v');
  const after = columnQuality(parseCSV('v\n""\n""\nY\nY'), 'v');
  assert.deepEqual(compareEmptyRates(before, after), { before: { empty: 1, total: 4, rate: 0.25 }, after: { empty: 2, total: 4, rate: 0.5 }, delta: 25 });
  assert.deepEqual(compareEmptyRates(null, before), { before: null, after: { empty: 1, total: 4, rate: 0.25 }, delta: null });
  assert.equal(compareEmptyRates(columnQuality(parseCSV('v'), 'v'), after).delta, null);
});
