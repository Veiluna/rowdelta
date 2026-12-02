'use strict';
const fs = require('node:fs');
const path = require('node:path');
const cp = require('node:child_process');
const root = path.resolve(__dirname, '..');
let count = 0;
for (const folder of ['src', 'test', 'scripts']) {
  for (const name of fs.readdirSync(path.join(root, folder))) {
    if (!/\.(?:c?js)$/.test(name)) continue;
    const file = path.join(root, folder, name);
    cp.execFileSync(process.execPath, ['--check', file], { stdio: 'inherit' });
    const text = fs.readFileSync(file, 'utf8');
    if (/\t|[ \t]+$/m.test(text)) throw new Error(`Whitespace error: ${file}`);
    if (/\beval\s*\(|\.innerHTML\s*=/.test(text)) throw new Error(`Unsafe DOM/code API: ${file}`);
    count++;
  }
}
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
if (/(?:src|href)=["']https?:|@import|on(?:click|error|load)=/i.test(html)) throw new Error('Standalone artifact contains external resources or inline event handlers.');
console.log(`Syntax, whitespace, safe DOM, offline artifact checks passed (${count} files).`);
