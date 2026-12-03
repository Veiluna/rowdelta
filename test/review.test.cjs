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

test('v1.13.0 provides its new view', () =>
  assert.ok(C.reviewModes.some((item) => item.id === 'shares')));
