'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { parseCSV, columnQuality } = require('../src/core.js');

test('leading-zero evidence uses exact ASCII digit text and preserves all source text', () => {
  const data = parseCSV('v\n01\n001\n0\n00\n1\n+01\n0.1\n"01 "\n０１\n1e1');
  assert.deepEqual(columnQuality(data, 'v').leadingZeroLines, [2, 3, 5]);
  assert.equal(data.rows[1].values[0], '001');
});
