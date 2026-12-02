'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../src/core.js');
const { openApp } = require('./dom-harness.cjs');
const path = require('node:path');
test('delimiter detection honors quoting and refuses equal-width ambiguity', () => {
  assert.equal(C.detectDelimiter('id;v\n01;"a,b"').delimiter, ';');
  assert.equal(C.detectDelimiter('id\tv\n01\t"a;b"').delimiter, '\t');
  assert.equal(C.detectDelimiter('id,v\n01,"a;b"').delimiter, ',');
  assert.equal(C.detectDelimiter('id\n01').singleColumn, true);
  assert.throws(() => C.detectDelimiter('id,v;x\n1,a;b'), /ambiguous/i);
  assert.throws(() => C.detectDelimiter('id,v\n1,"oops'), /detect/i);
});
test('each side auto-detects independently and explicit override reparses source', async () => {
  const app = openApp(path.resolve(__dirname, '..'));
  await app.input('before', 'id;v\n01;old'); await app.input('after', 'id\tv\n01\tnew');
  assert.equal(app.get('compare').disabled, false);
  assert.match(app.get('before-hint').textContent, /semicolon.*detected/i);
  assert.match(app.get('after-hint').textContent, /tab.*detected/i);
  await app.get('compare').click(); assert.equal(app.get('results').hidden, false);
  app.get('before-delimiter').value = ','; await app.get('before-delimiter').fire('change');
  assert.equal(app.get('compare').disabled, true);
  app.get('before-delimiter').value = ';'; await app.get('before-delimiter').fire('change');
  assert.equal(app.get('compare').disabled, false);
});

test('auto detection considers every valid multi-column interpretation', () => {
  assert.equal(C.detectDelimiter('id;city,state,country\n1;Seattle').delimiter, ';');
  assert.throws(() => C.detectDelimiter('id,a;b;c\n1,x;y;z'), /ambiguous/i);
  assert.throws(() => C.detectDelimiter('id,v\n1'), /expected 2/i);
});

