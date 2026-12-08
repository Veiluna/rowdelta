'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { openApp } = require('./dom-harness.cjs');
const path = require('node:path');

test('after-only values retain their source lines and distinguish a missing column from zero rows', async () => {
  const app = openApp(path.resolve(__dirname, '..'));
  await app.input('before', 'id,v\n1,');
  await app.input('after', 'id,v\n1,X\n2,X\n4,');
  const column = app.get('quality-column');
  column.value = 'v';
  await column.fire('change');
  const detail = app.get('quality-after-only');
  detail.open = true;
  await detail.fire('toggle');
  assert.match(detail.textContent, /"X".*2, 3/);
  await app.input('before', 'different\nx');
  assert.match(app.get('quality-after-only').textContent, /Unavailable/);
});
