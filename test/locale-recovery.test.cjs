'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { openApp } = require('./dom-harness.cjs');
const root = path.resolve(__dirname, '..');
test('first open declares Simplified Chinese', async () => {
  assert.match(fs.readFileSync(path.join(root, 'src/template.html'), 'utf8'), /<html lang="zh-CN">/);
});
