'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../src/core.js');
const left = C.parseCSV('id,a,b\n1,x,q\n2,y,r\nk,a,t\nk,b,t\n,z,u');
const right = C.parseCSV('id,a,b\n1,y,z\n3,y,r\nk,c,t\nk,d,t\n,z,u');
const result = C.compare(left, right, { keys: ['id'] });
const modes = C.reviewModes;
test('every shipped review view has value-free, deterministic output', () => {
  for (const mode of modes) {
    const options = { side: 'before', line: 2, key: ['1'], width: 2, path: '' };
    const value = C.review(result, left, right, mode.id, options);
    assert.deepEqual(value, C.review(result, left, right, mode.id, options));
    assert.equal(value.mode, mode.id);
    assert.ok(Array.isArray(value.items));
    assert.ok(!JSON.stringify(value).includes('"x"'), mode.id);
    assert.ok(!JSON.stringify(value).includes('"q"'), mode.id);
    assert.ok(value.scope);
  }
});
test('review views retain evidence boundaries and empty denominators', () => {
  const blank = C.parseCSV('id,a\n');
  const empty = C.compare(blank, blank, { keys: ['id'] });
  for (const mode of modes)
    assert.doesNotThrow(() =>
      C.review(empty, blank, blank, mode.id, {
        side: 'before',
        line: 9,
        key: ['missing'],
        width: 99,
      }),
    );
  const get = (id, opts = {}) => C.review(result, left, right, id, opts).items;
  if (modes.some((m) => m.id === 'types'))
    assert.equal(get('types').find((x) => x.type === 'unresolved').entries, 3);
  if (modes.some((m) => m.id === 'cochange'))
    assert.equal(
      get('cochange').find((x) => x.fields.join(',') === 'a,b').entries,
      1,
    );
  if (modes.some((m) => m.id === 'field-cross'))
    assert.deepEqual(
      get('field-cross').find((x) => x.column === 'id'),
      { column: 'id', changed: 0, added: 1, removed: 1 },
    );
  if (modes.some((m) => m.id === 'width-filter')) {
    assert.equal(get('width-filter', { width: 2 }).length, 1);
    assert.equal(get('width-filter', { width: 99 }).length, 0);
  }
  if (modes.some((m) => m.id === 'line')) {
    assert.equal(get('line', { side: 'before', line: 2 }).length, 1);
    assert.equal(get('line', { side: 'after', line: 99 }).length, 0);
  }
  if (modes.some((m) => m.id === 'key')) {
    assert.equal(get('key', { key: ['1'] }).length, 1);
    assert.equal(get('key', { key: ['01'] }).length, 0);
  }
  if (modes.some((m) => m.id === 'blanks'))
    assert.equal(get('blanks')[0].blankRows, 1);
  if (modes.some((m) => m.id === 'density'))
    assert.equal(C.review(empty, blank, blank, 'density').items[0].rate, null);
  if (modes.some((m) => m.id === 'shares'))
    assert.equal(
      get('shares').find((x) => x.type === 'unresolved').fraction,
      3 / 6,
    );
  if (modes.some((m) => m.id === 'index'))
    assert.equal(
      get('index').some(
        (x) => x.beforeLines.includes(5) && x.afterLines.includes(5),
      ),
      true,
    );
  if (modes.some((m) => m.id === 'index'))
    assert.equal(
      get('index').find((x) => x.type === 'unresolved').changedFields,
      null,
    );
  if (modes.some((m) => m.id === 'widths'))
    assert.deepEqual(get('widths'), [{ width: 2, entries: 1 }]);
  if (modes.some((m) => m.id === 'side')) {
    assert.equal(
      get('side', { side: 'before' }).some((x) => x.type === 'added'),
      false,
    );
    assert.equal(
      get('side', { side: 'after' }).some((x) => x.type === 'removed'),
      false,
    );
  }
  if (modes.some((m) => m.id === 'residual'))
    assert.equal(
      get('residual').some((x) => x.beforeRows === 2 && x.afterRows === 2),
      true,
    );
  if (modes.some((m) => m.id === 'mapping'))
    assert.deepEqual(get('mapping'), [
      { before: 'id', after: 'id', exactKeyText: true },
    ]);
  if (modes.some((m) => m.id === 'unmapped'))
    assert.deepEqual(get('unmapped'), []);
  if (modes.some((m) => m.id === 'distinct'))
    assert.equal(
      get('distinct').find((x) => x.side === 'before' && x.column === 'id')
        .distinctNonempty,
      3,
    );
  if (modes.some((m) => m.id === 'buckets'))
    assert.deepEqual(
      get('buckets').find((x) => x.side === 'before' && x.column === 'id'),
      {
        side: 'before',
        column: 'id',
        singletons: 2,
        repeated2to4: 1,
        repeated5plus: 0,
        denominator: 3,
      },
    );
  assert.throws(() => C.review(result, left, right, 'unknown'));
});
test('unmatched column review respects consumed explicit mappings', () => {
  if (!modes.some((mode) => mode.id === 'unmapped')) return;
  const a = C.parseCSV('key,a\nLEFTUNMATCHED,x'),
    b = C.parseCSV('key,z\nx,RIGHTUNMATCHED');
  const compared = C.compare(a, b, {
    keys: ['a'],
    columnMapping: [{ before: 'a', after: 'key' }],
  });
  assert.deepEqual(C.review(compared, a, b, 'unmapped').items, [
    { side: 'before', column: 'key' },
    { side: 'after', column: 'z' },
  ]);
});
test('exact-key input is opt-in and malformed JSON errors do not disclose input', async () => {
  if (!modes.some((mode) => mode.id === 'key')) return;
  const { openApp } = require('./dom-harness.cjs');
  const path = require('node:path');
  const app = openApp(path.resolve(__dirname, '..'));
  await app.input('before', 'id,v\nSECRET_KEY_DEMO,x');
  await app.input('after', 'id,v\nSECRET_KEY_DEMO,y');
  await app.get('compare').click();
  assert.equal(app.get('review-key').value, '');
  app.get('review-mode').value = 'key';
  app.get('review-key').value = '[SECRET_KEY_DEMO]';
  await app.get('review-run').click();
  assert.doesNotMatch(app.get('review-output').textContent, /SECRET_KEY_DEMO/);
});
test('large legitimate index streams do not use variadic append', () => {
  if (!modes.some((mode) => mode.id === 'index')) return;
  const large = { ...result, records: Array(130000).fill(result.records[0]) };
  assert.equal(C.review(large, left, right, 'index').items.length, 130000);
});
test('co-change reports only field pairs that changed together', () => {
  if (!modes.some((mode) => mode.id === 'cochange')) return;
  const a = C.parseCSV('id,a,b,c\n1,old,b,c'),
    b = C.parseCSV('id,a,b,c\n1,new,b,c\n2,added,b,c');
  assert.deepEqual(
    C.review(C.compare(a, b, { keys: ['id'] }), a, b, 'cochange').items,
    [],
  );
});
test('synthetic review resets comparison rules for reproducible counts', async () => {
  if (!modes.some((mode) => mode.id === 'demo')) return;
  const { openApp } = require('./dom-harness.cjs');
  const path = require('node:path');
  const app = openApp(path.resolve(__dirname, '..'));
  await app.get('example').click();
  const ignored = app.controls('ignore').find((item) => item.value === 'stock');
  ignored.checked = true;
  await ignored.fire('change');
  await app.get('compare').click();
  await app.get('review-demo').click();
  const summary = JSON.parse(app.get('review-output').textContent);
  assert.equal(summary.items[0].counts.changed, 2);
  assert.equal(summary.items[0].counts.unchanged, 1);
  assert.equal(
    app.controls('ignore').some((item) => item.checked),
    false,
  );
});

test('v1.30.0 provides its new view', () =>
  assert.ok(C.reviewModes.some((item) => item.id === 'summary')));
