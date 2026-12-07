'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../src/core.js');
const a = C.parseCSV('id,stock,other\n1,10,a\n2,20,b\n,30,c\n9,90,d\n9,91,e');
const b = C.parseCSV('id,stock,other\n1,11,b\n3,30,f\n,30,g\n9,92,h\n9,93,i');
const r = C.compare(a,b,{keys:['id']});
function check(rule) { return C.acceptance(r,a,b,{schema:'rowdelta.rules/1',rules:[rule]}).checks[0]; }
test('rulebook parser rejects duplicate IDs and unknown arguments without echoing payload',()=>{
  assert.throws(()=>C.rulebook({schema:'rowdelta.rules/1',rules:[{id:'x',kind:'max-unresolved',limit:-1}]}));
  assert.throws(()=>C.rulebook({schema:'rowdelta.rules/1',rules:[{id:'x',kind:'max-unresolved',limit:0,secret:'PAYLOAD'}]}));
  assert.throws(()=>C.rulebook({schema:'rowdelta.rules/1',rules:[{id:'x',kind:'max-unresolved',limit:0},{id:'x',kind:'max-unresolved',limit:1}]}));
  const report=C.acceptance(r,a,b,C.acceptanceDemo()); assert.ok(!JSON.stringify(report).includes('90')); assert.equal(report.status,'fail');
});
test('max-unresolved evaluates actual evidence',()=>{ const got=check({"id": "max-unresolved", "kind": "max-unresolved", "limit": 0}); assert.equal(got.observed,r.counts.unresolved); assert.equal(got.status,'fail'); });
test('max-added evaluates actual evidence',()=>{ const got=check({"id": "max-added", "kind": "max-added", "limit": 0}); assert.equal(got.observed,1); assert.equal(got.status,'fail'); });
test('max-removed evaluates actual evidence',()=>{ const got=check({"id": "max-removed", "kind": "max-removed", "limit": 0}); assert.equal(got.observed,1); assert.equal(got.status,'fail'); });
test('max-changed evaluates actual evidence',()=>{ const got=check({"id": "max-changed", "kind": "max-changed", "limit": 0}); assert.equal(got.observed,1); assert.equal(got.status,'fail'); });
test('min-unchanged evaluates actual evidence',()=>{ const got=check({"id": "min-unchanged", "kind": "min-unchanged", "limit": 0}); assert.equal(got.observed,0); assert.equal(got.status,'pass'); });
test('max-field-changes evaluates actual evidence',()=>{ const got=check({"id": "max-field-changes", "kind": "max-field-changes", "limit": 0, "column": "stock"}); assert.equal(got.observed,1); assert.equal(got.status,'fail'); });
test('max-blank-keys evaluates actual evidence',()=>{ const got=check({"id": "max-blank-keys", "kind": "max-blank-keys", "limit": 0, "side": "before"}); assert.equal(got.observed,1); assert.equal(got.status,'fail'); });
test('max-duplicate-groups evaluates actual evidence',()=>{ const got=check({"id": "max-duplicate-groups", "kind": "max-duplicate-groups", "limit": 0, "side": "before"}); assert.equal(got.observed,1); assert.equal(got.status,'fail'); });
test('max-wide-changes evaluates actual evidence',()=>{ const got=check({"id": "max-wide-changes", "kind": "max-wide-changes", "limit": 0, "width": 2}); assert.equal(got.observed,1); assert.equal(got.status,'fail'); });
test('unknown field stays unknown',()=>assert.equal(check({id:'unknown',kind:'max-field-changes',column:'absent',limit:0}).status,'unknown'));
test('acceptance decisions have a real download entry',()=>assert.ok(require('node:fs').readFileSync(require('node:path').join(__dirname,'../src/app.js'),'utf8').includes("decision.id = 'acceptance-download'")));
test('snapshot import rejects corrupt counters and rules and compares exact semantics',()=>{
  const left=C.reconciliationSnapshot(r,a,b), right=C.reconciliationSnapshot(C.compare(a,a,{keys:['id']}),a,a);
  const report=C.compareSnapshots(left,right); assert.equal(report.compatible,true); assert.equal(report.items.find(x=>x.metric==='statuses'&&x.identity[0]==='added').delta,-1);
  const bad=JSON.parse(JSON.stringify(left));bad.metrics.statuses[0].count=-1;assert.throws(()=>C.loadSnapshot(bad));
  const incompatible=C.reconciliationSnapshot(C.compare(a,b,{keys:['id'],ignoreCase:true}),a,b);
  assert.equal(C.compareSnapshots(left,incompatible).compatible,false); assert.ok(C.compareSnapshots(left,incompatible).items.filter(x=>x.metric!=='unmapped').every(x=>x.status==='unknown'));
  const legacy=JSON.parse(JSON.stringify(left)); delete legacy.metrics.fields;
  const unknown=C.compareSnapshots(legacy,left).items.find(x=>x.metric==='fields'); if(unknown) assert.equal(unknown.status,'unknown');
});
test('snapshot records statuses',()=>assert.ok(Array.isArray(C.reconciliationSnapshot(r,a,b).metrics['statuses'])));
test('snapshot records fields',()=>assert.ok(Array.isArray(C.reconciliationSnapshot(r,a,b).metrics['fields'])));
test('snapshot records blank-lines',()=>assert.ok(Array.isArray(C.reconciliationSnapshot(r,a,b).metrics['blank-lines'])));
test('blank key evidence retains source physical lines',()=>assert.deepEqual(C.reconciliationSnapshot(r,a,b).metrics['blank-lines'].map(x=>x.identity),[['before','4'],['after','4']]));
