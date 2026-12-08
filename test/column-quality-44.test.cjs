'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { parseCSV, columnQuality } = require('../src/core.js');

test('nonempty length distribution counts Unicode code points without normalization', () => {
  const data = parseCSV('v\n😀\n🇨🇳\ne\u0301\né\n" "\n""\nabc');
  assert.deepEqual(columnQuality(data, 'v').lengths, [{ length: 1, count: 3 }, { length: 2, count: 2 }, { length: 3, count: 1 }]);
  assert.deepEqual(columnQuality(parseCSV('v\n""'), 'v').lengths, []);
});
