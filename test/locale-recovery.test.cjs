'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { openApp } = require('./dom-harness.cjs');
const root = path.resolve(__dirname, '..');
test('first open declares Simplified Chinese', async () => {
  assert.match(fs.readFileSync(path.join(root, 'src/template.html'), 'utf8'), /<html lang="zh-CN">/);
});

test('rejected paste keeps input and identifies the failing side', async () => {
  const a = openApp(root);
  await a.input('before', 'id,v\n1,x'); await a.input('after', 'id,v\n1,y');
  a.get('before-paste').value = 'id,v\n1,"bad'; await a.get('before-use-paste').click();
  assert.equal(a.get('before-name').textContent, 'before.csv'); assert.equal(a.get('compare').disabled, false);
  a.get('ux-pair-before').value = 'id,v\n1,x'; a.get('ux-pair-after').value = 'id,v\n1,"bad';
  await a.get('ux-pair-preview').click(); assert.match(a.get('ux-pair-output').textContent, /After:/);
});

test('candidate evidence uses the current physical column names', async () => {
  const a = openApp(root);
  await a.input('before','id,v\n1,x'); await a.input('after','id,alias1,alias2\n1,,right');
  const mapping = () => a.all().find(el => el.mappingColumn === 'v');
  mapping().value = 'alias1'; await mapping().fire('change');
  a.get('ux-candidate').value = 'v'; await a.get('ux-candidate-inspect').click();
  assert.match(a.get('ux-candidate-quality').textContent, /alias1/);
  mapping().value = 'alias2'; await mapping().fire('change');
  assert.doesNotMatch(a.get('ux-candidate-quality').textContent, /alias1/);
});

test('after-only column shortcut focuses a compatible mapping control', async () => {
  const a = openApp(root);
  await a.input('before','id,original\n1,x'); await a.input('after','id,replacement\n1,y');
  let focused = null;
  for (const select of a.all().filter(x => x.mappingColumn)) select.focus = () => { focused=select; };
  const button = a.all().find(x => x.tagName === 'BUTTON' && x.textContent === 'replacement');
  await button.click(); assert.ok(focused?.children.some(x => x.value === 'replacement'));
  assert.equal(focused.value, '');
});

test('filtered equality and header-only inputs have distinct recovery actions', async () => {
  const a = openApp(root);
  for (const side of ['before','after']) await a.input(side,'id,v\n1,x');
  await a.get('compare').click(); await a.get('ux-empty-recover').click();
  a.get('text-filter').value='absent'; await a.get('text-filter').fire('input');
  assert.match(a.get('ux-result-empty').textContent,/No entries match/);
  await a.get('ux-empty-recover').click(); assert.match(a.get('visible-count').textContent,/Showing 1/);
  for (const side of ['before','after']) await a.input(side,'id,v\n');
  await a.get('compare').click(); assert.match(a.get('ux-result-empty').textContent,/header/i);
});

test('zero-frequency columns do not open unrelated records', async () => {
  const a=openApp(root);
  await a.input('before','id,c,same\n1,old,x'); await a.input('after','id,c,same\n1,new,x');
  await a.get('compare').click();
  const button = a.get('ux-field-frequency').children.find(el=>el.textContent.startsWith('same:'));
  assert.ok(button && (button.tagName !== 'BUTTON' || button.disabled));
});

test('reset clears old review output and the searched key', async () => {
  const a=openApp(root);
  await a.get('ux-orders').click(); a.get('review-key').value='["ORD-100"]'; a.get('review-mode').value='key';
  await a.get('review-run').click(); const output=a.get('review-output');
  await a.get('ux-reset-request').click(); await a.get('ux-reset-accept').click();
  assert.ok(!a.get('review-output') || !a.get('review-output').textContent);
  assert.ok(!a.get('review-key') || !a.get('review-key').value);
});
