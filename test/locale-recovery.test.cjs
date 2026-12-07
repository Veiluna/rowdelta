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
