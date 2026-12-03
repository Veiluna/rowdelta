'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { openApp } = require('./dom-harness.cjs');
const C = require('../src/core.js');
const root = path.resolve(__dirname, '..');
const major = Number(require('../package.json').version.split('.')[0]);
const policy = JSON.stringify({ schema: 'rowdelta.rules/1', rules: [{ id: 'local-policy', kind: 'max-unresolved', limit: 100 }] });

test('review R1: custom rule drafts and imported policies survive every comparison render', async () => {
  const app = openApp(root);
  await app.get('example').click();
  app.get('acceptance-book').value = policy;
  await app.get('example').click();
  assert.equal(app.get('acceptance-book').value, policy);
  await app.input('before', 'id,v\n1,x');
  await app.input('after', 'id,v\n1,y');
  await app.get('compare').click();
  assert.equal(app.get('acceptance-book').value, policy);
  const file = app.get('acceptance-import');
  file.files = [{ text: async () => policy }];
  await file.fire('change');
  await app.get('compare').click();
  assert.equal(JSON.parse(app.get('acceptance-book').value).rules[0].id, 'local-policy');
  assert.equal(app.get('acceptance-output').textContent, 'Comparison changed. Run acceptance rules again.');
  await app.get('acceptance-run').click();
  assert.equal(JSON.parse(app.get('acceptance-output').textContent).checks[0].rule.id, 'local-policy');
});

test('review R4: retained documentation links and release scope are truthful', () => {
  const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
  assert.ok(!/Download offline HTML v1\.30\.0\]\([^)]*\/v[23]\./.test(readme));
  assert.ok(!readme.includes('This version adds only the review view named above'));
});

if (major === 3) {
  test('review R2: imported snapshots work before CSV and survive recomputation and capture', async () => {
    const app = openApp(root);
    assert.ok(app.get('snapshot-before'), 'snapshot workspace exists before any CSV comparison');
    const data = C.parseCSV('id,v\n1,x');
    const snapshot = JSON.stringify(C.reconciliationSnapshot(C.compare(data, data, { keys: ['id'] }), data, data));
    app.get('snapshot-before').value = snapshot;
    app.get('snapshot-after').value = snapshot;
    await app.get('snapshot-compare').click();
    const output = app.get('snapshot-output').textContent;
    assert.equal(JSON.parse(output).compatible, true);
    await app.get('example').click();
    assert.equal(app.get('snapshot-before').value, snapshot);
    assert.equal(app.get('snapshot-after').value, snapshot);
    assert.equal(app.get('snapshot-output').textContent, output);
    await app.input('before', 'id,v\n1,x');
    await app.input('after', 'id,v\n1,y');
    await app.get('compare').click();
    assert.equal(app.get('snapshot-before').value, snapshot);
    assert.equal(app.get('snapshot-after').value, snapshot);
    await app.get('snapshot-save').click();
    assert.equal(app.get('snapshot-before').value, snapshot);
  });

  test('review R3: cross-metric contradictions cannot create fabricated snapshot deltas', () => {
    const data = C.parseCSV('id,v\n1,x');
    const snapshot = C.reconciliationSnapshot(C.compare(data, data, { keys: ['id'] }), data, data);
    if (snapshot.metrics.fields) {
      const bad = JSON.parse(JSON.stringify(snapshot));
      bad.metrics.fields.find(row => row.identity[0] === 'v').count = 9000;
      assert.throws(() => C.loadSnapshot(bad));
    }
    if (snapshot.metrics['blank-lines']) {
      const bad = JSON.parse(JSON.stringify(snapshot));
      bad.metrics['blank-lines'].push({ identity: ['before', '2'], count: 1 });
      assert.throws(() => C.loadSnapshot(bad));
    }
    if (snapshot.metrics['key-quality']) {
      const bad = JSON.parse(JSON.stringify(snapshot));
      bad.metrics['key-quality'].find(row => row.identity[1] === 'duplicateRows').count = 1;
      assert.throws(() => C.loadSnapshot(bad));
    }
    if (snapshot.metrics.widths) {
      const bad = JSON.parse(JSON.stringify(snapshot));
      bad.metrics.widths.push({ identity: ['1'], count: 1 });
      assert.throws(() => C.loadSnapshot(bad));
    }
    if (snapshot.metrics.cochange) {
      const bad = JSON.parse(JSON.stringify(snapshot));
      bad.metrics.cochange.push({ identity: ['id', 'v'], count: 1 });
      assert.throws(() => C.loadSnapshot(bad));
    }
  });
}
