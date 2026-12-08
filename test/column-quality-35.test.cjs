'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { openApp } = require('./dom-harness.cjs');
const { parseCSV, columnQuality } = require('../src/core.js');
const path = require('node:path');

test('duplicate groups expose every physical source line and exclude exact empties', async () => {
  const text = 'id,v\n1,A\n2,A\n3,A\n4,a\n5,a\n6,\n7,\n8,B';
  const quality = columnQuality(parseCSV(text), 'v');
  assert.deepEqual(quality.duplicates, [{ value: 'A', lines: [2, 3, 4] }, { value: 'a', lines: [5, 6] }]);
  const app = openApp(path.resolve(__dirname, '..'));
  await app.input('before', text);
  const column = app.get('quality-column');
  column.value = 'v';
  await column.fire('change');
  const details = app.get('quality-before-duplicates');
  assert.ok(!details.open);
  assert.ok(!details.textContent.includes('"A"'));
  details.open = true;
  await details.fire('toggle');
  assert.match(details.textContent, /"A".*2, 3, 4.*"a".*5, 6/);
});
