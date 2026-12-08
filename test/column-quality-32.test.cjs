'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { openApp } = require('./dom-harness.cjs');
const { parseCSV, columnQuality } = require('../src/core.js');
const path = require('node:path');

test('whitespace-only evidence is disjoint from exact empty or padded text', async () => {
  const text = 'id,v\n1,\n2," \t"\n3,\u00a0\n4," a "\n5,"\r\n"\n6,0';
  const quality = columnQuality(parseCSV(text), 'v');
  assert.deepEqual(quality.emptyLines, [2]);
  assert.deepEqual(quality.whitespaceLines, [3, 4, 6]);
  assert.equal(quality.nonempty, 5);
  const app = openApp(path.resolve(__dirname, '..'));
  await app.input('before', text);
  const column = app.get('quality-column');
  column.value = 'v';
  await column.fire('change');
  assert.equal(app.get('quality-before-whitespace').textContent, '3');
  assert.match(app.get('quality-before-whitespace-lines').textContent, /3.*4.*6/);
});
