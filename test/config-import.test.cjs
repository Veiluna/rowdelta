'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../src/core.js');
const { openApp } = require('./dom-harness.cjs');
const path = require('node:path');
const left = 'id,region,memo\n01,US,a', right = 'id,region,memo\n01,US,b';
const options = { keys: ['region'], ignoreColumns: ['id'], trimValues: true, ignoreCase: true };
const configuration = () => C.exportConfig(C.parseCSV(left), C.parseCSV(right), options);
test('configuration import validates exact source headers and rejects unsupported or malformed rules', () => {
  const before = C.parseCSV(left), after = C.parseCSV(right), text = configuration();
  assert.deepEqual(C.importConfig(text, before, after).rules.keys, ['region']);
  assert.throws(() => C.importConfig(text, C.parseCSV('id,other,memo\n01,x,a'), after), /header/i);
  for (const modify of [config => { config.extra = 1; }, config => { config.rules.ignoreCase = 'false'; }, config => { config.rules.keys = ['missing']; }, config => { config.delimiters.before = '|'; }]) {
    const config = JSON.parse(text); modify(config); assert.throws(() => C.importConfig(JSON.stringify(config), before, after));
  }
});
test('import preserves configured separators when single-column input permits multiple separators', () => {
  const before = C.parseCSV('id\n01'), after = C.parseCSV('id\n01');
  const text = C.exportConfig(C.parseCSV('id\n01', ';'), after, { keys: ['id'] });
  assert.equal(C.importConfig(text, before, after).delimiters.before, ';');
});
async function importInto(app, text) {
  const bytes = Buffer.from(text); const input = app.get('import-config');
  input.files = [{ name: 'rules.json', arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) }];
  await input.fire('change');
}
test('successful import restores rules; failed import preserves current settings and result view', async () => {
  const app = openApp(path.resolve(__dirname, '..')); await app.input('before', left); await app.input('after', right);
  await importInto(app, configuration());
  assert.equal(app.controls('key').find(node => node.value === 'region').checked, true);
  assert.equal(app.controls('key').find(node => node.value === 'id').checked, false);
  assert.equal(app.controls('ignore').find(node => node.value === 'id').checked, true);
  assert.equal(app.get('ignore-case').checked, true);
  await app.get('compare').click(); const resultText = app.get('records').textContent;
  await importInto(app, '{"bad":true}');
  assert.match(app.get('error').textContent, /Config:/);
  assert.equal(app.get('results').hidden, false); assert.equal(app.get('records').textContent, resultText);
  assert.equal(app.controls('key').find(node => node.value === 'region').checked, true);
  assert.equal(app.controls('ignore').find(node => node.value === 'id').checked, true);
});
test('an asynchronous config read cannot overwrite a newer rule change', async () => {
  const app = openApp(path.resolve(__dirname, '..')); await app.input('before', left); await app.input('after', right);
  let finish; const pendingRead = new Promise(resolve => { finish = resolve; });
  const input = app.get('import-config'); input.files = [{ name: 'rules.json', arrayBuffer: () => pendingRead }];
  const pending = input.fire('change');
  app.get('ignore-case').checked = true; await app.get('ignore-case').fire('change');
  const bytes = Buffer.from(configuration()); finish(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)); await pending;
  assert.match(app.get('error').textContent, /changed while reading/i);
  assert.equal(app.controls('key').find(node => node.value === 'id').checked, true);
  assert.equal(app.get('ignore-case').checked, true);
});

test('imported composite key order is visible and drives the record identity', async () => {
  const app = openApp(path.resolve(__dirname, '..'));
  await app.input('before', left); await app.input('after', right);
  const config = JSON.parse(configuration());
  config.rules.keys = ['region', 'id']; config.rules.ignoreColumns = [];
  await importInto(app, JSON.stringify(config));
  assert.deepEqual(app.controls('key').filter(node => node.checked).map(node => node.value), ['region', 'id']);
  await app.get('compare').click();
  app.get('type-filter').value = 'all'; await app.get('type-filter').fire('change');
  const values = C.parseCSV(left).rows[0].values;
  assert.ok(app.get('records').textContent.includes(JSON.stringify(values[1]) + ' / ' + JSON.stringify(values[0])));
});

