'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { parseCSV, columnQuality } = require('../src/core.js');
const { openApp } = require('./dom-harness.cjs');
const path = require('node:path');

test('trim collision grouping requires distinct original spellings and keeps matching settings', async () => {
  const text = 'id,v\n1,A\n2,A\n3, A \n4,\\ta\n5,a\n6,B\n7,B';
  const quality = columnQuality(parseCSV(text.replace('\\t', '\t')), 'v');
  assert.deepEqual(quality.trimGroups.map(group => [group.value, group.variants.map(x => x.value)]), [['A', ['A', ' A ']], ['a', ['\ta', 'a']]]);
  const app = openApp(path.resolve(__dirname, '..'));
  await app.input('before', text);
  await app.input('after', text);
  const column = app.get('quality-column');
  column.value = 'v';
  await column.fire('change');
  const details = app.get('quality-before-trim-groups');
  details.open = true;
  await details.fire('toggle');
  assert.match(details.textContent, /"A".*" A "/);
  assert.equal(app.get('trim-values').checked, false);
});
