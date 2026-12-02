'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../src/core.js');
const { openApp } = require('./dom-harness.cjs');
const path = require('node:path');
test('field filtering selects entries with that field different and combines with other filters', () => {
  const result = C.compare(C.parseCSV('id,a,b\n1,x,z\n2,x,z\nk,a,a\nk,b,b'), C.parseCSV('id,a,b\n1,y,z\n2,x,Y\nk,c,c\nk,d,d'), { keys: ['id'] });
  assert.deepEqual(C.filterRecords(result, { field: 'a' }).map(row => row.key), [['1']]);
  assert.equal(C.filterRecords(result, { field: 'a', query: 'Y', type: 'changed' }).length, 1);
  assert.equal(C.filterRecords(result, { field: 'a', type: 'unresolved' }).length, 0);
  assert.equal(C.parseCSV(C.exportCSV(result, { field: 'a' })).rows.length, 1);
});
test('field selector filters the actual result view', async () => {
  const app = openApp(path.resolve(__dirname, '..')); await app.get('example').click();
  app.get('type-filter').value = 'changed'; await app.get('type-filter').fire('change');
  app.get('field-filter').value = 'stock'; await app.get('field-filter').fire('change');
  assert.match(app.get('records').textContent, /SKU-001/); assert.doesNotMatch(app.get('records').textContent, /SKU-002/);
});
