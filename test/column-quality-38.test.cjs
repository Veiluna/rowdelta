'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { openApp } = require('./dom-harness.cjs');
const path = require('node:path');

test('before-only values show sources without a usable key; missing peer stays unknown', async () => {
  const app = openApp(path.resolve(__dirname, '..'));
  await app.input('before', 'v\nA\nA\nB\nb');
  await app.input('after', 'v\nA\nC\n""');
  const detail = app.get('quality-before-only');
  detail.open = true;
  await detail.fire('toggle');
  assert.match(detail.textContent, /"B".*4.*"b".*5/);
  assert.ok(!detail.textContent.includes('"A"'));
  await app.input('after', 'missing\nC');
  assert.match(app.get('quality-before-only').textContent, /Unavailable/);
  assert.ok(!app.get('quality-before-only').textContent.includes('"B"'));
});

test('the selected pair follows explicit existing column mapping and displays actual source names', async () => {
  const app = openApp(path.resolve(__dirname, '..'));
  await app.input('before', 'id,v\n1,A\n2,B');
  await app.input('after', 'id,other\n1,A\n2,C');
  const column = app.get('quality-column');
  column.value = 'v';
  await column.fire('change');
  const mapping = app.all().find(node => node.mappingColumn === 'v');
  mapping.value = 'other';
  await mapping.fire('change');
  assert.equal(column.value, 'v');
  assert.match(app.get('quality-after').textContent, /other/);
  const detail = app.get('quality-before-only');
  detail.open = true;
  await detail.fire('toggle');
  assert.match(detail.textContent, /"B"/);
  assert.ok(!detail.textContent.includes('"A"'));
});
