'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../src/core.js');
test('candidate key profiles expose empty rows and repeated value groups separately per side', () => {
  const before = C.parseCSV('id,v\n01,a\n01,b\n1,c\n ,d\n,e');
  const after = C.parseCSV('v,id\na,01\nb,1');
  const profile = C.keyProfiles(before, after).find(item => item.column === 'id');
  assert.deepEqual(profile.before, { rows: 5, emptyRows: 2, duplicateGroups: 1, duplicateRows: 2, distinctNonEmpty: 2, unique: false });
  assert.deepEqual(profile.after, { rows: 2, emptyRows: 0, duplicateGroups: 0, duplicateRows: 0, distinctNonEmpty: 2, unique: true });
  assert.equal(C.keyProfiles(before, C.parseCSV('other\nx')).length, 0);
});
