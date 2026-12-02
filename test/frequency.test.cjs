'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../src/core.js');
test('field frequencies count known changes, additions and removals without guessing unresolved fields', () => {
  const result = C.compare(C.parseCSV('id,a,memo\n1,x,old\n2,r,x\nk,a,x\nk,b,x'), C.parseCSV('id,a,memo\n1,y,new\n3,r,x\nk,c,x\nk,d,x'), { keys: ['id'], ignoreColumns: ['memo'] });
  const summary = C.summarizeFields(result);
  assert.deepEqual(summary.find(field => field.column === 'a'), { column: 'a', changed: 1, added: 1, removed: 1, total: 3 });
  assert.deepEqual(summary.find(field => field.column === 'id'), { column: 'id', changed: 0, added: 1, removed: 1, total: 2 });
  assert.equal(summary.some(field => field.column === 'memo'), false);
  C.filterRecords(result, { type: 'added' }); assert.equal(C.summarizeFields(result)[0].total, 3);
});
