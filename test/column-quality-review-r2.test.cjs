'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { openApp } = require('./dom-harness.cjs');

const root = path.resolve(__dirname, '..');
const book = maxBasisPoints => JSON.stringify({
  schema: 'rowdelta.column-quality-rules/1', rules: [{ before: 'v', after: 'v', maxBasisPoints }]
});
const fixture = async () => {
  const app = openApp(root);
  await app.input('before', 'v\nA\nB');
  await app.input('after', 'v\nA\nB');
  const picker = app.get('quality-rules-import');
  const select = name => {
    let finish;
    const pending = new Promise(resolve => { finish = resolve; });
    picker.value = 'C:\\fakepath\\' + name;
    picker.files = [{ name, text: () => pending }];
    return { finish, completed: picker.fire('change') };
  };
  const save = async percent => {
    app.get('quality-rule-threshold').value = percent;
    await app.get('quality-rule-save').click();
  };
  const decisions = app.get('quality-rule-decisions');
  return { picker, select, save, decisions };
};

test('saving during an import preserves the saved rule and allows reselecting the same file', async () => {
  const { picker, select, save, decisions } = await fixture();
  const original = select('rules.json');
  await save('50');
  original.finish(book(1000));
  await original.completed;
  assert.match(decisions.textContent, /50%/);
  assert.equal(picker.value, '');
  const retry = select('rules.json');
  assert.equal(picker.value, '');
  retry.finish(book(1000));
  await retry.completed;
  assert.match(decisions.textContent, /10%/);
});

test('deleting while a file is pending leaves rules empty and keeps its input reusable', async () => {
  const { picker, select, save, decisions } = await fixture();
  await save('50');
  const first = select('rules.json');
  const deletion = decisions.children[0].children.find(child => child.tagName === 'BUTTON');
  await deletion.click();
  first.finish(book(1000));
  await first.completed;
  assert.match(decisions.textContent, /No quality rules saved/);
  assert.equal(picker.value, '');
});

test('a later import survives an earlier completion and an invalid retry leaves the last valid book', async () => {
  const { picker, select, decisions } = await fixture();
  const earlier = select('first.json');
  const later = select('second.json');
  assert.equal(picker.value, '');
  earlier.finish(book(2000));
  await earlier.completed;
  assert.match(decisions.textContent, /No quality rules saved/);
  later.finish(book(3000));
  await later.completed;
  assert.match(decisions.textContent, /30%/);
  const invalid = select('second.json');
  invalid.finish('{');
  await invalid.completed;
  assert.match(decisions.textContent, /30%/);
  assert.equal(picker.value, '');
});
