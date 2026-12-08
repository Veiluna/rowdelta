'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { parseCSV, columnQuality } = require('../src/core.js');

test('embedded line breaks are identified independently of spaces and other fields', () => {
  const data = parseCSV('id,v,other\r\n1,"a\r\nb",x\r\n2,"  ",x\r\n3,x,"a\nb"\r\n4,"\r",x\r\n5,x,x');
  assert.deepEqual(columnQuality(data, 'v').multilineLines, [2, 7]);
  assert.deepEqual(columnQuality(data, 'v').whitespaceLines, [4, 7]);
  assert.deepEqual(columnQuality(data, 'other').multilineLines, [5]);
});
