'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { openApp } = require('./dom-harness.cjs');
const path = require('node:path');
test('pasted sources work independently and malformed paste stays associated with its side', async () => {
  const app = openApp(path.resolve(__dirname, '..'));
  app.get('before-paste').value = 'id,v\n01,old'; await app.get('before-use-paste').click();
  app.get('after-paste').value = 'id,v\n01,new'; await app.get('after-use-paste').click();
  await app.get('compare').click(); assert.equal(app.get('results').hidden, false);
  assert.match(app.get('records').textContent, /old/); assert.match(app.get('records').textContent, /new/);
  app.get('before-paste').value = 'id,v\n01'; await app.get('before-use-paste').click();
  assert.match(app.get('error').textContent, /Before:.*expected 2/);
  await app.input('after', 'id,v\n01,ok'); assert.match(app.get('error').textContent, /Before:.*expected 2/);
});
