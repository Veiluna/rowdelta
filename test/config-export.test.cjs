'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../src/core.js');
test('configuration export contains only headers, resolved delimiters and validated editable rules', () => {
  const before = C.parseCSV('id;v;memo\n01;PRIVATE_RECORD_VALUE;x', ';'); before.name = 'PRIVATE_FILENAME.csv';
  const after = C.parseCSV('account\tcost\tmemo\n01\t2\ty', '\t');
  const options = { keys: ['id'], ignoreColumns: ['memo'], tolerances: [{ column: 'v', absolute: '0.1' }], columnMapping: [{ before: 'id', after: 'account' }, { before: 'v', after: 'cost' }], query: 'PRIVATE_SEARCH' };
  const text = C.exportConfig(before, after, options), config = JSON.parse(text);
  assert.equal(config.kind, 'comparison-config'); assert.equal(config.formatVersion, 1);
  assert.deepEqual(config.headers.before, ['id', 'v', 'memo']); assert.equal(config.delimiters.after, '\t');
  assert.equal(config.rules.tolerances[0].absolute, '0.1');
  for (const value of ['PRIVATE_RECORD_VALUE', 'PRIVATE_FILENAME', 'PRIVATE_SEARCH', 'records', 'viewFilter']) assert.equal(text.includes(value), false);
  assert.equal(text, C.exportConfig(before, after, options));
  assert.throws(() => C.exportConfig(before, after, { keys: ['missing'] }), /key/i);
});
