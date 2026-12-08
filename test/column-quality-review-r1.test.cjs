'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { openApp } = require('./dom-harness.cjs');

test('only unsigned decimal digits in the safe integer range form a length limit', async () => {
  const app = openApp(path.resolve(__dirname, '..'));
  await app.input('before', 'v\nAA\nA\n""');
  const limit = app.get('quality-length-limit');
  const setLimit = async value => {
    limit.value = value;
    await limit.fire('input');
  };
  for (const [value, count] of [['2', '0'], ['0002', '0'], ['1', '1'], ['0', '2'], ['9007199254740991', '0']]) {
    await setLimit(value);
    assert.equal(app.get('quality-before-over-limit').textContent, count, value);
  }
  for (const value of ['1.99999999999999999', '1.5', '2.0', '1e0', '+2', '-0', ' 2', '0x2', '9007199254740992']) {
    await setLimit('2');
    await setLimit(value);
    assert.equal(app.get('quality-before-over-limit'), null, value);
    assert.match(app.get('quality-length-status').textContent, /nonnegative whole number/);
  }
  await setLimit('');
  assert.equal(app.get('quality-before-over-limit'), null);
  assert.match(app.get('quality-length-status').textContent, /Enter a whole number/);
});
