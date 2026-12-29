'use strict';
// Deterministic frontend regression for feedback #1. Executes actual app.js
// rendering and click-handler code in an isolated Node VM with a fake DOM/API.
// This is NOT a browser/E2E test. Optional BASELINE_APP points to verified old app.js.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function loadApp(filename) {
  let source = fs.readFileSync(filename, 'utf8');
  const tail = '  boot();\n})(typeof window !== \'undefined\' ? window : globalThis);';
  assert(source.includes(tail), 'app entry point changed; revisit test hook');
  source = source.replace(tail,
    '  global.__intakeTest = { state, renderModal, formatVisitType };\n})(typeof window !== \'undefined\' ? window : globalThis);');
  const handlers = [];
  const elements = {
    'modal-backdrop': {hidden:true},
    'modal-dialog': {innerHTML:''},
    'mv-date': {value:'2026-12-29T12:34'},
    'mv-type': {value:''},
    'mv-his': {value:''},
    'mv-reason': {value:''}
  };
  const calls = [];
  const document = {
    addEventListener(name, fn) { if (name === 'click') handlers.push(fn); },
    getElementById(id) { return elements[id] || null; },
    querySelector() { return null; },
    querySelectorAll() { return []; }
  };
  // A valid branch reaches createVisit; the fake API rejects to stop before
  // navigation and toast rendering. The payload is captured for assertions.
  const window = {
    ApiClient: {
      async createVisit(id, payload) {
        calls.push({id, payload: JSON.parse(JSON.stringify(payload))});
        throw {status:409, detail:'Synthetic fake-API stop after capture'};
      }
    },
    history:{state:{},replaceState(){}},
    location:{hash:'#/nurse/intake',href:'http://localhost/#/nurse/intake'},
    addEventListener(){},matchMedia(){return {addEventListener(){},matches:false};},
    localStorage:{getItem(){return null;}},sessionStorage:{getItem(){return null;}}
  };
  vm.runInNewContext(source,{window,document,console,setTimeout,clearTimeout,URL,URLSearchParams},{filename});
  assert(window.__intakeTest);
  const {state,renderModal,formatVisitType} = window.__intakeTest;
  const click = handlers.find(fn=>fn.constructor.name==='AsyncFunction');
  assert(click,'missing app async click handler');
  const target = {id:'test-button',closest(){return this;},
    getAttribute(k){return k==='data-action'?'submit-create-visit':null;},
    hasAttribute(k){return k==='data-action';},
    setAttribute(){}};
  function modal(hasVisits) {
    state.user={role:'nurse'};
    state.publishedFormVersionLabel='v2.1';
    state.modal={type:'create-visit',patientId:'synthetic-vm-id',hasVisits,error:'',
      data:{visitDateLocal:'2026-12-29T12:34',visitType:hasVisits?'follow_up':'outpatient_new',externalVisitCode:''}};
    renderModal();
    const html=elements['modal-dialog'].innerHTML;
    const select=html.match(/<select id="mv-type"[^>]*>([\s\S]*?)<\/select>/);
    assert(select,'visit type select missing');
    return [...select[1].matchAll(/<option value="([^"]+)"[^>]*>([\s\S]*?)<\/option>/g)]
      .map(m=>({value:m[1],label:m[2]}));
  }
  async function submit(value, hasVisits) {
    modal(hasVisits);
    elements['mv-type'].value=value;
    await click({target,preventDefault(){},stopPropagation(){}});
    return state.modal.error;
  }
  return {modal,submit,calls,formatVisitType};
}

(async () => {
  const app = process.env.CURRENT_APP || path.resolve(__dirname,'../web/app.js');
  if(process.env.BASELINE_APP) {
    const baseline=loadApp(process.env.BASELINE_APP);
    assert(baseline.modal(false).some(x=>x.value==='acute_inpatient'));
    assert(baseline.modal(true).some(x=>x.value==='acute_inpatient'));
    console.log('PASS VM baseline: Cấp cứu present in both previous create-visit dropdowns.');
  }
  const cur=loadApp(app);
  assert.deepEqual(cur.modal(false),[{value:'outpatient_new',label:'Khám mới'}]);
  assert.deepEqual(cur.modal(true),[{value:'follow_up',label:'Tái khám'}]);
  assert.equal(cur.formatVisitType('acute_inpatient'),'Đợt cấp / Nhập viện','existing record rendering unchanged');
  for(const [value,hasVisits] of [['acute_inpatient',false],['acute_inpatient',true],['follow_up',false],['outpatient_new',true],['',false]]) {
    assert.match(await cur.submit(value,hasVisits),/Khám mới hoặc Tái khám/);
  }
  assert.equal(cur.calls.length,0,'invalid and stale types never call API');
  await cur.submit('outpatient_new',false);
  await cur.submit('follow_up',true);
  assert.deepEqual(cur.calls.map(c=>c.payload.visitType),['outpatient_new','follow_up']);
  console.log('PASS VM patched: expected options and API payloads; 5 invalid/stale branches rejected without API; legacy acute label unchanged.');
})().catch(e=>{console.error(e.name+': '+e.message);process.exitCode=1});

