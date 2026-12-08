'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { openApp } = require('./dom-harness.cjs');
const path = require('node:path');

test('the strict length limit excludes equality, supports zero, and clears invalid results', async () => {
  const app = openApp(path.resolve(__dirname, '..'));
  await app.input('before', 'v\n😀\ne\u0301\n""\nabc');
  const limit = app.get('quality-length-limit');
  limit.value = '2';
  await limit.fire('input');
  assert.match(app.get('quality-before-over-limit-lines').textContent, /5/);
  assert.equal(app.get('quality-before-over-limit').textContent, '1');
  limit.value = '0';
  await limit.fire('input');
  assert.equal(app.get('quality-before-over-limit').textContent, '3');
  limit.value = '-1';
  await limit.fire('input');
  assert.equal(app.get('quality-before-over-limit'), null);
  assert.match(app.get('quality-length-status').textContent, /whole number/);
});
