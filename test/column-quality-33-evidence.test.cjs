'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { openApp } = require('./dom-harness.cjs');

test('selecting a padded row shows its real headers and untouched source values', async () => {
  const app = openApp(path.resolve(__dirname, '..'));
  await app.input('before', 'id,v,note\n1,A,"first\nsecond"\n2," A ",original\n3,B,new');
  await app.input('after', 'id,v,note\n1," A ",external');
  const column = app.get('quality-column');
  column.value = 'v';
  await column.fire('change');
  const lines = app.get('quality-before-padded-lines');
  const line = lines.children[1].children[0];
  assert.equal(line.tagName, 'BUTTON');
  assert.equal(line.textContent, '4');
  await line.click();
  const evidence = app.get('quality-before-padded-original');
  assert.ok(!evidence.hidden);
  const table = evidence.children[1];
  assert.deepEqual(table.children[0].children.map(cell => cell.textContent), ['Line', 'id', 'v', 'note']);
  assert.deepEqual(table.children[1].children.map(cell => cell.textContent), ['4', '2', ' A ', 'original']);
  assert.ok(app.get('quality-after-padded-original').hidden);
  await app.input('before', 'id,v\n2,clean');
  assert.equal(app.get('quality-before-padded-original'), null);
});
