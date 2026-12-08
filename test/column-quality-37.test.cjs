'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { parseCSV, columnQuality } = require('../src/core.js');

test('default lowercase detects case-only collisions without trimming or locale equivalences', () => {
  const quality = columnQuality(parseCSV('id,v\n1,NE\n2,ne\n3," NE "\n4,ne\n5,Ä\n6,ä\n7,SS\n8,ß'), 'v');
  assert.deepEqual(quality.caseGroups.map(group => [group.value, group.variants.map(x => x.value)]), [['ne', ['NE', 'ne']], ['ä', ['Ä', 'ä']]]);
  assert.equal(quality.distinct, 7);
});
