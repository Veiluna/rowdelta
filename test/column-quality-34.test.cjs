'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { openApp } = require('./dom-harness.cjs');
const { parseCSV, columnQuality } = require('../src/core.js');
const path = require('node:path');

test('exact nonempty diversity counts spare occurrences within each original value', async () => {
  const text = 'id,v\n1,A\n2,A\n3,A\n4,a\n5,A \n6, \n7, \n8,\n9,""';
  const quality = columnQuality(parseCSV(text), 'v');
  assert.equal(quality.distinct, 4);
  assert.equal(quality.repeatRows, 3);
  const app = openApp(path.resolve(__dirname, '..'));
  await app.input('before', text);
  const column = app.get('quality-column');
  column.value = 'v';
  await column.fire('change');
  assert.equal(app.get('quality-before-distinct').textContent, '4');
  assert.equal(app.get('quality-before-repeat-rows').textContent, '3');
  assert.equal(app.get('quality-before-nonempty').textContent, '7');
});
