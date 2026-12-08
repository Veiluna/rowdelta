'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { openApp } = require('./dom-harness.cjs');
const { parseCSV, columnQuality } = require('../src/core.js');
const path = require('node:path');

test('empty-cell evidence identifies the start of each physical CSV record', async () => {
  const text = 'id,note,qty\r\n1,"first\r\nsecond",\r\n2,regular,4\r\n3,regular,""';
  assert.deepEqual(columnQuality(parseCSV(text), 'qty').emptyLines, [2, 5]);
  const app = openApp(path.resolve(__dirname, '..'));
  await app.input('before', text);
  await app.input('after', 'id,note,qty\n1,after,\n2,after,2');
  const column = app.get('quality-column');
  column.value = 'qty';
  await column.fire('change');
  assert.deepEqual(app.get('quality-before-empty-lines').children[1].children.map(line => line.textContent), ['2', '5']);
  assert.deepEqual(app.get('quality-after-empty-lines').children[1].children.map(line => line.textContent), ['2']);
  await app.input('before', 'id,qty\n1,1');
  assert.match(app.get('quality-before-empty-lines').textContent, /No matching source rows/);
});
