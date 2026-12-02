'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../src/core.js');
const run = (a, b, extra = {}) => C.compare(C.parseCSV('id,n\n' + a), C.parseCSV('id,n\n' + b), { keys: ['id'], tolerances: [{ column: 'n', absolute: '0.1' }], ...extra });
test('absolute tolerances compare exact decimal boundaries and preserve original values', () => {
  const result = run('1,1.0', '1,1.1'); assert.equal(result.counts.unchanged, 1);
  assert.equal(result.records[0].after[0].values[1], '1.1');
  assert.equal(run('1,1.0', '1,1.10000000000000000001').counts.changed, 1);
  assert.equal(run('1,1e2', '1,100.1').counts.unchanged, 1);
  assert.equal(run('1,-1.0', '1,-.9').counts.unchanged, 1);
  assert.equal(run('1,9007199254740993', '1,9007199254740994').counts.changed, 1);
});
test('tolerances never coerce blanks, non-numbers or keys, and never match ambiguous duplicates', () => {
  for (const [a, b] of [['', '0'], ['abc', '0'], ['0x10', '16'], ['Infinity', '1'], [' 1', '1']]) assert.equal(run('1,' + a, '1,' + b).counts.changed, 1);
  assert.equal(run('01,1', '1,1').counts.added, 1);
  assert.equal(run('k,1\nk,1', 'k,1.1\nk,1.1').counts.unresolved, 1);
  assert.throws(() => run('1,1', '1,2', { tolerances: [{ column: 'id', absolute: '1' }] }), /key/i);
  assert.throws(() => run('1,1', '1,2', { tolerances: [{ column: 'n', absolute: '-1' }] }), /tolerance/i);
});
