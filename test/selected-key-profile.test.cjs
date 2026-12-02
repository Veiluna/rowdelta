'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../src/core.js');
const { openApp } = require('./dom-harness.cjs');
const path = require('node:path');

test('public JSON report version matches the standalone package release', () => {
  const data = C.parseCSV('id\n1');
  const result = C.compare(data, data, { keys: ['id'] });
  assert.equal(JSON.parse(C.exportJSON(result)).toolVersion, require('../package.json').version);
});

test('selected tuple metrics count whole non-empty identities without concatenation collisions', () => {
  const before = C.parseCSV('a,b,v\na|b,c,1\na,b|c,2\na|b,c,3\n ,c,4\nx,,5\nx,y,6\nx,y,7\nx,y,8');
  const after = C.parseCSV('right_b,right_a,v\nc,a|b,1\nb|c,a,2\nz,x,3\nz,x,4\n ,x,5');
  const profile = C.selectedKeyProfile(before, after, ['a', 'b'], [{ before: 'a', after: 'right_a' }, { before: 'b', after: 'right_b' }]);
  assert.deepEqual(profile.columns, { before: ['a', 'b'], after: ['right_a', 'right_b'] });
  assert.deepEqual(profile.before, { rows: 8, emptyRows: 2, distinctNonEmpty: 3, duplicateGroups: 2, duplicateRows: 5, unique: false });
  assert.deepEqual(profile.after, { rows: 5, emptyRows: 1, distinctNonEmpty: 3, duplicateGroups: 1, duplicateRows: 2, unique: false });
  assert.deepEqual(after.headers, ['right_b', 'right_a', 'v']);
  assert.throws(() => C.selectedKeyProfile(before, after, [], []), /key/i);
  assert.throws(() => C.selectedKeyProfile(before, after, ['a', 'a'], []), /key/i);
});

test('tuple metrics preserve exact key text, support three keys, and match comparison diagnostics', () => {
  const left = C.parseCSV('a,b,c\n1,x,z\n1,x,z\n01,x,z\n1, x,z\n1,x, \n,x,z');
  const profile = C.selectedKeyProfile(left, left, ['a', 'b', 'c']);
  assert.equal(profile.before.distinctNonEmpty, 3);
  assert.equal(profile.before.emptyRows, 2);
  assert.equal(profile.before.duplicateRows, 2);
  const result = C.compare(left, left, { keys: ['a', 'b', 'c'] });
  assert.equal(result.diagnostics.filter(item => item.side === 'before' && item.kind === 'empty-key').length, profile.before.emptyRows);
  assert.equal(result.diagnostics.filter(item => item.side === 'before' && item.kind === 'duplicate-key').length, profile.before.duplicateGroups);
});

test('visible selected tuple profile updates on selection, mapping, clearing, and swapping', async () => {
  const app = openApp(path.resolve(__dirname, '..'));
  await app.input('before', 'id,region\n1,US\n1,EU\n1,US\n,US');
  await app.input('after', 'area,account\nUS,1\nEU,1');
  for (const [column, target] of [['id', 'account'], ['region', 'area']]) {
    const select = app.all().find(node => node.mappingColumn === column);
    select.value = target; await select.fire('change');
  }
  const region = app.controls('key').find(node => node.value === 'region');
  region.checked = true; await region.fire('change');
  assert.match(app.get('selected-key-profile').textContent, /Before tuple:.*id.*region/);
  assert.match(app.get('selected-key-profile').textContent, /After tuple:.*account.*area/);
  assert.match(app.get('selected-key-profile').textContent, /before: 1 empty.*2 distinct non-empty.*1 duplicate groups \/ 2 rows/);
  assert.match(app.get('selected-key-profile').textContent, /after: 0 empty.*2 distinct non-empty.*0 duplicate groups \/ 0 rows/);
  await app.get('swap').click();
  assert.match(app.get('selected-key-profile').textContent, /Before tuple:.*account.*area/);
  for (const key of app.controls('key')) { key.checked = false; await key.fire('change'); }
  assert.match(app.get('selected-key-profile').textContent, /Select at least one key/);
  assert.doesNotMatch(app.get('selected-key-profile').textContent, /distinct non-empty/);
});

test('selected key live region persists across key changes, mapping and swaps', async () => {
  const app = openApp(path.resolve(__dirname, '..'));
  await app.input('before', 'id,region\n1,US\n1,EU');
  await app.input('after', 'id,region,area\n1,US,US');
  const region = app.get('selected-key-profile');
  assert.equal(region.attributes['aria-live'], 'polite');
  const key = app.controls('key').find(node => node.value === 'region');
  key.checked = true; await key.fire('change');
  assert.equal(app.get('selected-key-profile'), region);
  assert.match(region.textContent, /Before tuple:.*id.*region/);
  const mapping = app.all().find(node => node.mappingColumn === 'region');
  mapping.value = 'area'; await mapping.fire('change');
  assert.equal(app.get('selected-key-profile'), region);
  assert.equal(region.textContent, '');
  const restore = app.all().find(node => node.mappingColumn === 'region');
  restore.value = ''; await restore.fire('change');
  assert.equal(app.get('selected-key-profile'), region);
  await app.get('swap').click();
  assert.equal(app.get('selected-key-profile'), region);
  assert.match(region.textContent, /Selected key tuple quality/);
});
