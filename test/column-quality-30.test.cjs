'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { openApp } = require('./dom-harness.cjs');
const { parseCSV, columnQuality } = require('../src/core.js');
const path = require('node:path');

const oldText = 'id,amount,old_only\n1,,X\n2,"",Y\n3, ,Z\n4,0,W';
const newText = 'id,amount,new_only\n1,0,X\n2,,Y';

test('column quality counts exact empty strings and preserves other raw values', () => {
  const source = parseCSV(oldText);
  const counters = ({ total, empty, nonempty }) => ({ total, empty, nonempty });
  assert.deepEqual(counters(columnQuality(source, 'amount')), { total: 4, empty: 2, nonempty: 2 });
  assert.deepEqual(counters(columnQuality(parseCSV('id,amount'), 'amount')), { total: 0, empty: 0, nonempty: 0 });
  assert.equal(columnQuality(source, 'missing'), null);
  assert.equal(source.rows[2].values[1], ' ');
});

test('the file workflow measures either source before comparing and distinguishes missing columns', async () => {
  const app = openApp(path.resolve(__dirname, '..'));
  await app.input('before', oldText);
  const column = app.get('quality-column');
  column.value = 'amount';
  await column.fire('change');
  assert.equal(app.get('quality-before-empty').textContent, '2');
  assert.match(app.get('quality-after').textContent, /Load a source file/);
  await app.input('after', newText);
  assert.equal(column.value, 'amount');
  assert.equal(app.get('quality-after-total').textContent, '2');
  assert.equal(app.get('quality-after-empty').textContent, '1');
  assert.equal(app.get('quality-after-nonempty').textContent, '1');
  column.value = 'old_only';
  await column.fire('change');
  assert.match(app.get('quality-after').textContent, /Column unavailable/);
  column.value = 'id';
  await column.fire('change');
  assert.equal(app.get('quality-before-empty').textContent, '0');
});
