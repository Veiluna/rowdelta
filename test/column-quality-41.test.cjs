'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { parseCSV, columnQuality } = require('../src/core.js');
const { openApp } = require('./dom-harness.cjs');
const path = require('node:path');

test('all equally frequent nonempty categories appear; all-empty data has no mode', async () => {
  const quality = columnQuality(parseCSV('v\nA\nB\nB\nA\nC\n""'), 'v');
  assert.deepEqual(quality.mostFrequent.map(group => [group.value, group.lines.length]), [['A', 2], ['B', 2]]);
  assert.deepEqual(columnQuality(parseCSV('v\n""\n""'), 'v').mostFrequent, []);
  const app = openApp(path.resolve(__dirname, '..'));
  await app.input('before', 'v\n""');
  const empty = app.get('quality-before-most-frequent');
  empty.open = true;
  await empty.fire('toggle');
  assert.match(empty.textContent, /No nonempty values/);
});
