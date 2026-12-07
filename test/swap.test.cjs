'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { openApp } = require('./dom-harness.cjs');
const path = require('node:path');
test('swap exchanges source data, separators and evidence while retaining keys and rules', async () => {
  const app = openApp(path.resolve(__dirname, '..'));
  app.get('before-delimiter').value = ';'; app.get('after-delimiter').value = ',';
  await app.input('before', 'id,region,v,memo\n1,US,old,x'.replaceAll(',', ';'), 'left.csv');
  await app.input('after', 'id,region,v,memo\n1,US,new,y', 'right.csv');
  const region = app.controls('key').find(node => node.value === 'region'); region.checked = true; await region.fire('change');
  const memo = app.controls('ignore').find(node => node.value === 'memo'); memo.checked = true; await memo.fire('change');
  await app.get('swap').click();
  assert.equal(app.get('before-delimiter').value, ','); assert.equal(app.get('after-delimiter').value, ';');
  assert.equal(app.get('before-name').textContent, 'right.csv');
  assert.equal(app.controls('key').find(node => node.value === 'region').checked, true);
  assert.equal(app.controls('ignore').find(node => node.value === 'memo').checked, true);
  await app.get('compare').click();
  assert.ok(app.all().some(node => node.className === 'old' && node.textContent === 'new'));
});

test('swapping reordered headers retains the ignored first column of the new source', async () => {
  const app = openApp(path.resolve(__dirname, '..'));
  await app.input('before', 'id,memo\n1,old');
  await app.input('after', 'memo,id\nnew,1');
  const memo = app.controls('ignore').find(input => input.value === 'memo');
  memo.checked = true; await memo.fire('change');
  await app.get('swap').click();
  assert.deepEqual(app.controls('key').filter(node => node.checked).map(node => node.value), ['id']);
  assert.ok(app.controls('ignore').find(node => node.value === 'memo').checked);
  await app.get('compare').click();
  assert.match(app.get('counts').textContent, /1unchanged/i);
});

test('unapplied drafts travel with their source without replacing the applied data', async () => {
  const app = openApp(path.resolve(__dirname, '..'));
  await app.input('before', 'id,v\n1,old'); await app.input('after', 'id,v\n1,new');
  app.get('before-paste').value = 'unapplied left';
  app.get('after-paste').value = 'unapplied right';
  for (const draft of ['unapplied right', 'unapplied left']) {
    await app.get('swap').click();
    assert.equal(app.get('before-paste').value, draft);
    assert.equal(app.get('after-paste').value, draft === 'unapplied right' ? 'unapplied left' : 'unapplied right');
    await app.get('compare').click();
    assert.match(app.get('records').textContent, /old/);
    assert.match(app.get('records').textContent, /new/);
  }
});

test('an invalid paste preserves the previous source identity and reports its own error', async () => {
  const app = openApp(path.resolve(__dirname, '..'));
  await app.input('before', 'id,v\n1,old', 'old-file.csv');
  app.get('before-paste').value = 'id,v\n1';
  await app.get('before-use-paste').click();
  assert.equal(app.get('before-name').textContent, 'old-file.csv');
  assert.match(app.get('error').textContent, /expected 2/);
});

