'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { openApp } = require('./dom-harness.cjs');
const root = path.resolve(__dirname,'..');

test('UX 3.10 workflow follows actual source and comparison state', async () => {
  const a = openApp(root); assert.match(a.get('ux-progress').textContent, /baseline and a revision/);
  await a.input('before','id,v\n1,a'); assert.match(a.get('ux-progress').textContent,/revision/);
  await a.input('after','id,v\n1,b'); assert.equal(a.get('ux-step-rules').disabled,false);
  await a.get('compare').click(); assert.equal(a.get('ux-step-results').disabled,false);
});


test('UX 3.11 pair preview is atomic and requires current confirmation', async () => {
  const a = openApp(root); await a.get('example').click();
  a.get('ux-pair-before').value='id,v\n2,x'; a.get('ux-pair-after').value='id,v\n2,y';
  await a.get('ux-pair-preview').click(); assert.equal(a.get('before-name').textContent,'inventory-before.csv');
  await a.get('ux-pair-apply').click(); assert.equal(a.get('before-name').textContent,'pair-before.csv');
  await a.get('compare').click(); assert.match(a.get('counts').textContent,/1changed/);
});


test('UX 3.12 order example runs real reconciliation with documented counts', async () => {
  const a = openApp(root); await a.get('ux-orders').click();
  assert.match(a.get('counts').textContent,/2changed/); assert.match(a.get('counts').textContent,/1added/);
  assert.equal(a.controls('key').find(x=>x.checked).value,'order_id');
});


test('UX 3.13 previews label sample and total counts without comparing', async () => {
 const a=openApp(root); await a.input('before','id,v\n1,x\n2,y'); assert.match(a.get('ux-preview-before').textContent,/Previewing 2 of 2/); assert.match(a.get('ux-preview-before').textContent,/id/); assert.equal(a.get('ux-step-results').disabled,true);
});


test('UX 3.14 collapse preserves rule drafts and puts advanced tools after results', async () => {
 const a=openApp(root); a.get('acceptance-book').value='retained draft'; a.get('ux-advanced').open=true; await a.get('ux-collapse').click(); assert.equal(a.get('ux-advanced').open,false); assert.equal(a.get('acceptance-book').value,'retained draft'); assert.equal(a.get('major-panel').parentNode.id,'ux-advanced');
});


test('UX 3.15 candidate inspection is non-mutating and selection can be restored', async () => {
 const a=openApp(root); await a.get('example').click(); a.get('ux-candidate').value='item'; await a.get('ux-candidate-inspect').click(); assert.equal(a.controls('key').find(x=>x.checked).value,'id'); await a.get('ux-candidate-apply').click(); assert.equal(a.controls('key').find(x=>x.checked).value,'item'); await a.get('ux-candidate-undo').click(); assert.equal(a.controls('key').find(x=>x.checked).value,'id');
});


test('UX 3.16 preflight preserves side-only schema evidence', async () => {
 const a=openApp(root); await a.input('before','id,old\n1,x'); await a.input('after','id,new\n1,y'); assert.match(a.get('ux-schema-columns').textContent,/Shared: 1/); assert.match(a.get('ux-schema-columns').textContent,/Before only: 1/); assert.match(a.get('ux-schema-columns').textContent,/After only: 1/);
});


test('UX 3.17 handoff totals filter actual entries', async () => {
 const a=openApp(root); await a.get('ux-orders').click(); const changed=a.get('ux-handoff-counts').children.find(x=>x.textContent==='2 changed entries'); await changed.click(); assert.equal(a.get('type-filter').value,'changed'); assert.match(a.get('visible-count').textContent,/Showing 2 of 5/);
});


test('UX 3.18 equal data offers a working unchanged action', async () => {
 const a=openApp(root); await a.input('before','id,v\n1,x'); await a.input('after','id,v\n1,x'); await a.get('compare').click(); assert.match(a.get('ux-result-empty').textContent,/No differences/); await a.get('ux-empty-recover').click(); assert.equal(a.get('type-filter').value,'unchanged'); assert.match(a.get('visible-count').textContent,/Showing 1/);
});


test('UX 3.19 removing one chip preserves other filters', async () => {
 const a=openApp(root); await a.get('ux-orders').click(); a.get('type-filter').value='changed'; a.get('text-filter').value='Ada'; await a.get('text-filter').fire('input'); await a.get('ux-clear-text-filter').click(); assert.equal(a.get('type-filter').value,'changed'); assert.equal(a.get('text-filter').value,'');
});


test('UX 3.20 field focus counts real filtered changes', async () => {
 const a=openApp(root); await a.get('ux-orders').click(); a.get('type-filter').value='changed'; a.get('field-filter').value='total'; await a.get('field-filter').fire('change'); assert.match(a.get('ux-field-count').textContent,/1 matching/); assert.match(a.get('records').textContent,/ORD-101/);
});


test('UX 3.21 full-field toggle reveals unchanged original fields', async () => {
 const a=openApp(root); await a.get('ux-orders').click(); const toggle=a.all().find(x=>x.className==='ux-full-toggle'); assert.ok(toggle); await toggle.click(); const detail=a.all().find(x=>x.className==='ux-full-fields'&&!x.hidden); assert.ok(detail); assert.match(detail.textContent,/customer/);
});


test('UX 3.22 line lookup includes continuation lines in quoted CSV', async () => {
 const a=openApp(root); await a.input('before','id,v\n1,"first\nsecond"'); await a.input('after','id,v\n1,new'); await a.get('compare').click(); a.get('ux-line-number').value='3'; await a.get('ux-line-find').click(); assert.match(a.get('ux-line-output').textContent,/1 matching/); assert.match(a.get('ux-line-output').textContent,/second/);
});


test('UX 3.23 entry navigation stays inside filters and stops at boundaries', async () => {
 const a=openApp(root); await a.get('ux-orders').click(); a.get('type-filter').value='changed'; await a.get('type-filter').fire('change'); assert.equal(a.get('ux-previous').disabled,true); await a.get('ux-next').click(); assert.match(a.get('ux-position').textContent,/Entry 2 of 2/); assert.equal(a.get('ux-next').disabled,true);
});


test('UX 3.24 frequency shortcut opens the same real field evidence', async () => {
 const a=openApp(root); await a.get('ux-orders').click(); const b=a.get('ux-field-frequency').children.find(x=>x.textContent.startsWith('total:')); assert.ok(b); await b.click(); assert.equal(a.get('field-filter').value,'total'); assert.match(a.get('records').textContent,/ORD-101/);
});


test('UX 3.25 unresolved queue distinguishes blank and ambiguous keys without pairing', async () => {
 const a=openApp(root); await a.input('before','id,v\n,x\n9,a\n9,b'); await a.input('after','id,v\n,y\n9,c\n9,d'); await a.get('compare').click(); assert.match(a.get('ux-unresolved-list').textContent,/Empty key/); assert.match(a.get('ux-unresolved-list').textContent,/Before lines: 3, 4/); await a.get('ux-unresolved-focus').click(); assert.equal(a.get('type-filter').value,'unresolved');
});


test('UX 3.26 selection persists across filters and clears on source changes', async () => {
 const a=openApp(root); await a.get('ux-orders').click(); const box=a.controls('ux-selected')[0]; box.checked=true; await box.fire('change'); a.get('type-filter').value='unchanged'; await a.get('type-filter').fire('change'); assert.match(a.get('ux-selection-count').textContent,/1 entries selected/); await a.input('before','id,v\n1,x'); assert.match(a.get('ux-selection-count').textContent,/0 entries selected/);
});


test('UX 3.27 worklist is enabled only for a real selection', async () => {
 const a=openApp(root); await a.get('ux-orders').click(); assert.equal(a.get('ux-worklist-download').disabled,true); const box=a.controls('ux-selected')[0]; box.checked=true; await box.fire('change'); assert.equal(a.get('ux-worklist-download').disabled,false);
});


test('UX 3.28 cancel keeps sources while confirm starts a clean workflow', async () => {
 const a=openApp(root); await a.get('ux-orders').click(); await a.get('ux-reset-request').click(); await a.get('ux-reset-cancel').click(); assert.equal(a.get('before-name').textContent,'orders-before.csv'); await a.get('ux-reset-request').click(); await a.get('ux-reset-accept').click(); assert.equal(a.get('before-name').textContent,'Choose your baseline'); assert.equal(a.get('compare').disabled,true); assert.match(a.get('ux-progress').textContent,/baseline and a revision/);
});


test('UX 3.29 handoff requires current comparison and invalidates on source edits', async () => {
 const a=openApp(root); assert.equal(a.get('ux-summary-download').disabled,true); await a.get('ux-orders').click(); assert.equal(a.get('ux-summary-download').disabled,false); await a.input('after','id,v\n1,x'); assert.equal(a.get('ux-summary-download').disabled,true);
});

test('workflow source step follows the missing side and a cancelled demo preserves data', async () => {
  const app = openApp(root);
  await app.input('before', 'id,v\n1,external');
  let focused = false;
  app.get('after-file').focus = () => { focused = true; };
  await app.get('ux-step-sources').click();
  assert.equal(focused, true);
  app.context.confirm = () => false;
  await app.get('example').click();
  assert.equal(app.get('before-name').textContent, 'before.csv');
  await app.get('acceptance-demo').click();
  assert.equal(app.get('before-name').textContent, 'before.csv');
});
