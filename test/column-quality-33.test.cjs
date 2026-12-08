'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { openApp } = require('./dom-harness.cjs');
const { parseCSV, columnQuality } = require('../src/core.js');
const path = require('node:path');

test('padded text records retain their raw values and exclude whitespace-only or internal spaces', async () => {
  const text = 'id,v\n1, A\n2,A \n3,\ta\u00a0\n4,a b\n5, \n6,\n7,"\nA\n"';
  const source = parseCSV(text);
  assert.deepEqual(columnQuality(source, 'v').paddedLines, [2, 3, 4, 8]);
  assert.deepEqual(source.rows.map(row => row.values[1]), [' A', 'A ', '\ta\u00a0', 'a b', ' ', '', '\nA\n']);
  const app = openApp(path.resolve(__dirname, '..'));
  await app.input('after', text);
  const column = app.get('quality-column');
  column.value = 'v';
  await column.fire('change');
  assert.equal(app.get('quality-after-padded').textContent, '4');
  assert.match(app.get('quality-after-padded-lines').textContent, /2.*3.*4.*8/);
});
