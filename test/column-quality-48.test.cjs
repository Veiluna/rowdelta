'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { parseCSV, qualityEvidence } = require('../src/core.js');

test('quality evidence preserves column identities and missing reasons while omitting original values', () => {
  const before = parseCSV('id,old,customer\n1,SECRET-ALPHA,');
  const after = parseCSV('id,new,customer,after_only');
  const report = qualityEvidence(before, after, [{ before: 'old', after: 'new' }]);
  assert.equal(report.schema, 'rowdelta.column-quality/1');
  const entry = report.columns.find(item => item.before.column === 'old');
  assert.deepEqual(entry.before, { column: 'old', status: 'available', total: 1, empty: 0, nonempty: 1 });
  assert.deepEqual(entry.after, { column: 'new', status: 'no-rows', total: 0, empty: 0, nonempty: 0 });
  assert.equal(entry.emptyRateDelta, null);
  const oneSided = report.columns.find(item => item.after.column === 'after_only');
  assert.equal(oneSided.before.status, 'missing-column');
  assert.equal(oneSided.before.total, null);
  assert.ok(!JSON.stringify(report).includes('SECRET-ALPHA'));
});
