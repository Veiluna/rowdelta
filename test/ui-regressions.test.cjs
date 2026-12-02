'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { openApp } = require('./dom-harness.cjs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const version = require('../package.json').version;

test('one side loading cannot erase the other side parsing error', async () => {
  const app = openApp(root);
  await app.input('before', 'id,v\n1');
  assert.match(app.get('error').textContent, /Before:.*expected 2/i);
  await app.input('after', 'id,v\n1,ok');
  assert.match(app.get('error').textContent, /Before:.*expected 2/i);
  assert.equal(app.get('compare').disabled, true);
  await app.input('before', 'id,v\n1,ok');
  assert.equal(app.get('error').hidden, true);
});
test('changing keys preserves applicable ignore and normalization rules', async () => {
  const app = openApp(root);
  await app.input('before', 'id,region,memo\n1,a,x');
  await app.input('after', 'id,region,memo\n1,a,y');
  const memo = app.controls('ignore').find(node => node.value === 'memo'); memo.checked = true; await memo.fire('change');
  if (app.get('trim-values')) { app.get('trim-values').checked = true; app.get('ignore-case').checked = true; }
  const region = app.controls('key').find(node => node.value === 'region'); region.checked = true; await region.fire('change');
  assert.equal(app.controls('ignore').find(node => node.value === 'memo').checked, true);
  if (app.get('trim-values')) { assert.equal(app.get('trim-values').checked, true); assert.equal(app.get('ignore-case').checked, true); }
  const memoKey = app.controls('key').find(node => node.value === 'memo'); memoKey.checked = true; await memoKey.fire('change');
  assert.equal(app.controls('ignore').some(node => node.value === 'memo'), false);
});
test('large result sets are paged without hiding results or dropping entries', async () => {
  const app = openApp(root);
  await app.input('before', 'id,v\n' + Array.from({ length: 250 }, (_, index) => `${index},x`).join('\n'));
  await app.input('after', 'id,v\n'); await app.get('compare').click();
  assert.equal(app.get('results').hidden, false);
  const cards = () => app.all().filter(node => node.className === 'record');
  assert.equal(cards().length, 100);
  assert.match(app.get('record-page').textContent, /Page 1 of 3/);
  await app.get('record-page-next').click();
  assert.equal(cards().length, 100);
  assert.match(cards()[0].textContent, /"100"/);
  await app.get('record-page-next').click();
  assert.equal(cards().length, 50);
  assert.equal(app.get('record-page-next').disabled, true);
});
test('snapshot includes its project-specific review autonomy', () => {
  const fs = require('node:fs');
  assert.match(fs.readFileSync(path.join(root, 'AGENTS.md'), 'utf8'), /无需用户逐项审核/);
  assert.ok(version);
});
