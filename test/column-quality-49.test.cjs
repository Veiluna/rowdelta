'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { parseCSV, assessQualityRules, readQualityRules } = require('../src/core.js');

test('quality rules are reusable, inclusive at the threshold, and propagate unknown reasons', () => {
  const before = parseCSV('id,v\n1,\n2,A\n3,B\n4,C');
  const after = parseCSV('id,renamed\n1,\n2,');
  const rules = readQualityRules('{"schema":"rowdelta.column-quality-rules/1","rules":[{"before":"v","after":"renamed","maxBasisPoints":2500},{"before":"unknown","after":"renamed","maxBasisPoints":10000}]}');
  const report = assessQualityRules(before, after, rules);
  assert.deepEqual(report.map(item => [item.before.status, item.after.status]), [['pass', 'fail'], ['unknown', 'pass']]);
  assert.equal(report[1].before.reason, 'missing-column');
  const zero = parseCSV('id,renamed');
  assert.equal(assessQualityRules(before, zero, rules)[0].after.reason, 'no-rows');
  const other = parseCSV('id,renamed\n1,Z');
  assert.equal(assessQualityRules(before, other, rules)[0].after.status, 'pass');
  assert.throws(() => readQualityRules({ schema: rules.schema, rules: [{ before: 'v', after: 'v', maxBasisPoints: 10001 }] }));
  assert.throws(() => readQualityRules({ schema: rules.schema, rules: [rules.rules[0], rules.rules[0]] }));
});
