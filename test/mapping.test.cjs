'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../src/core.js');
const { openApp } = require('./dom-harness.cjs');
const path = require('node:path');
test('explicit one-to-one mappings support renamed keys and values without changing original evidence', () => {
  const before = C.parseCSV('id,price\n01,1.00'), after = C.parseCSV('account,cost\n01,1.10');
  const result = C.compare(before, after, { keys: ['id'], columnMapping: [{ before: 'id', after: 'account' }, { before: 'price', after: 'cost' }] });
  assert.equal(result.counts.changed, 1); assert.deepEqual(result.schema.added, []);
  assert.deepEqual(result.sources.after.headers, ['account', 'cost']);
  assert.equal(result.records[0].fields[0].afterColumn, 'cost');
  assert.deepEqual(after.headers, ['account', 'cost']);
  const report = C.parseCSV(C.exportCSV(result)); assert.ok(report.headers.includes('after_column')); assert.ok(report.rows[0].values.includes('cost'));
});
test('mapping rejects missing targets and collisions instead of hiding source columns', () => {
  const before = C.parseCSV('id,a\n1,x'), after = C.parseCSV('id,a,b\n1,x,y');
  assert.throws(() => C.compare(before, after, { keys: ['id'], columnMapping: [{ before: 'a', after: 'b' }] }), /collision/i);
  assert.throws(() => C.compare(before, after, { keys: ['id'], columnMapping: [{ before: 'a', after: 'missing' }] }), /mapping/i);
});
test('mapping controls can establish a renamed key when no common column exists', async () => {
  const app = openApp(path.resolve(__dirname, '..'));
  await app.input('before', 'id,price\n01,1'); await app.input('after', 'account,cost\n01,2');
  assert.equal(app.get('compare').disabled, true);
  app.get('column-mapping').open = true;
  const mapping = app.all().find(node => node.mappingColumn === 'id'); mapping.value = 'account'; await mapping.fire('change');
  assert.equal(app.get('column-mapping').open, true);
  const value = app.all().find(node => node.mappingColumn === 'price'); value.value = 'cost'; await value.fire('change');
  assert.equal(app.get('compare').disabled, false); await app.get('compare').click();
  assert.equal(app.get('results').hidden, false); assert.match(app.get('records').textContent, /price.*cost/);
});

async function mapColumn(app, column, target) {
  const select = app.all().find(node => node.mappingColumn === column);
  select.value = target;
  await select.fire('change');
}

test('swapping mapped and reordered columns preserves an ignored renamed field', async () => {
  const app = openApp(path.resolve(__dirname, '..'));
  await app.input('before', 'id,memo\n1,old'); await app.input('after', 'message,account\nnew,1');
  await mapColumn(app, 'id', 'account'); await mapColumn(app, 'memo', 'message');
  const memo = app.controls('ignore').find(input => input.value === 'memo');
  memo.checked = true; await memo.fire('change');
  await app.get('swap').click();
  assert.ok(app.controls('ignore').find(node => node.value === 'message').checked);
  await app.get('compare').click();
  assert.match(app.get('counts').textContent, /1unchanged/i);
});

test('a mapping that collides only in reverse leaves the current comparison intact', async () => {
  const app = openApp(path.resolve(__dirname, '..'));
  await app.input('before', 'id,account\n1,A'); await app.input('after', 'account\n1');
  await mapColumn(app, 'id', 'account');
  app.get('before-paste').value = 'left draft';
  app.get('after-paste').value = 'right draft';
  await app.get('compare').click();
  const records = app.get('records').textContent;
  await app.get('swap').click();
  assert.match(app.get('error').textContent, /collision/i);
  assert.equal(app.get('results').hidden, false);
  assert.equal(app.get('records').textContent, records);
  assert.equal(app.get('before-name').textContent, 'before.csv');
  assert.equal(app.get('after-name').textContent, 'after.csv');
  assert.equal(app.get('before-paste').value, 'left draft');
  assert.equal(app.get('after-paste').value, 'right draft');
  assert.equal(app.all().find(node => node.mappingColumn === 'id').value, 'account');
});

test('recovering from a mapping collision restores the composite key and comparison rules', async () => {
  const app = openApp(path.resolve(__dirname, '..'));
  for (const side of ['before', 'after']) await app.input(side, 'id,region,a,b,memo\n1,US,1,2,old');
  const region = app.controls('key').find(input => input.value === 'region');
  region.checked = true; await region.fire('change');
  const memo = app.controls('ignore').find(input => input.value === 'memo');
  memo.checked = true; await memo.fire('change');
  app.get('ignore-case').checked = true; await app.get('ignore-case').fire('change');
  await mapColumn(app, 'a', 'b');
  assert.ok(app.get('compare').disabled);
  await mapColumn(app, 'a', '');
  assert.deepEqual(app.controls('key').filter(node => node.checked).map(node => node.value), ['id', 'region']);
  assert.ok(app.controls('ignore').find(node => node.value === 'memo').checked);
  assert.ok(app.get('ignore-case').checked);
});


test('loading a new source pair selects its first shared key after a transient partial schema', async () => {
  const app = openApp(path.resolve(__dirname, '..'));
  for (const side of ['before','after']) await app.input(side, 'id,name\n1,old');
  for (const side of ['before','after']) await app.input(side, 'account,region,name\nA,US,new');
  assert.deepEqual(app.controls('key').filter(node => node.checked).map(node => node.value), ['account']);
});
