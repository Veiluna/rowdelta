'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { openApp } = require('./dom-harness.cjs');
const path = require('node:path');

test('ranked shared columns use absolute rate change and clicking opens the inspected column', async () => {
  const app = openApp(path.resolve(__dirname, '..'));
  await app.input('before', 'id,a,b,old\n1,,,old\n2,A,,old');
  await app.input('after', 'id,a,b,new\n1,A,B,new\n2,,B,new');
  const ranking = app.get('quality-ranking');
  ranking.open = true;
  await ranking.fire('toggle');
  const buttons = ranking.children[1].children.filter(item => item.tagName === 'BUTTON');
  assert.deepEqual(buttons.map(button => button.textContent.split(' · ')[0]), ['b', 'a', 'id']);
  await buttons[0].click();
  assert.equal(app.get('quality-column').value, 'b');
  assert.equal(app.get('quality-before-empty').textContent, '2');
  assert.equal(app.get('quality-after-empty').textContent, '0');
});
