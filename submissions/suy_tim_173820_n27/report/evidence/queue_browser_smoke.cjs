'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { performance } = require('node:perf_hooks');
const url = new URL(process.env.HFCARE_TEST_BASE_URL);
assert.equal(url.hostname, '127.0.0.1');
assert.equal(url.protocol, 'http:');
assert.equal(process.env.HFCARE_TEST_SYNTHETIC_DB, '1');
const doctor = process.env.HFCARE_TEST_DOCTOR_PASSWORD;
const nurse = process.env.HFCARE_TEST_NURSE_PASSWORD;
assert(doctor && nurse, 'Generated credentials required in environment');
const sleep = ms => new Promise(resolve => setTimeout(resolve,ms));
async function until(predicate, name, max=7000) {
  const end=performance.now()+max;
  while (performance.now()<end) {
    if (await predicate()) return;
    await sleep(40);
  }
  throw new Error('Timeout: '+name);
}
async function api(method,path,token,payload,expected=200) {
  const headers={};
  if(token) headers.Authorization='Bearer '+token;
  if(payload!==undefined) headers['Content-Type']='application/json';
  const res=await fetch(new URL('/api/v1'+path,url),{method,headers,
    ...(payload!==undefined ? {body:JSON.stringify(payload)} : {})});
  assert.equal(res.status,expected,method+' '+path.split('?')[0]+' HTTP status');
  return expected===204?null:res.json();
}
(async()=>{
  const d=(await api('POST','/auth/login',null,{username:'doctor_demo',password:doctor})).accessToken;
  const n=(await api('POST','/auth/login',null,{username:'nurse_demo',password:nurse})).accessToken;
  assert.equal((await api('GET','/visit-queue',d)).items.length,0,'Disposable queue initially empty');
  const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_BIN});
  const context=await browser.newContext();
  const page=await context.newPage();
  let holdNext=false, held=null, count=0, active=0, peak=0;
  const started=[],errors=[];
  page.on('pageerror', e=>errors.push(e.name));
  await page.route('**/api/v1/visit-queue**', async route=>{
    if(route.request().method()!=='GET') return route.continue();
    count++;active++;peak=Math.max(peak,active);started.push(performance.now());
    const willHold=holdNext;
    if(willHold)holdNext=false;
    try {
      const response=await route.fetch();
      if(willHold) await new Promise(resolve=>{held={release:resolve,count};});
      await route.fulfill({response});
    } finally {active--;}
  });
  async function release(){
    const gate=held;
    assert(gate);held=null;
    gate.release();
    await until(()=>active===0,'held request released');
  }
  try{
    await page.goto(url.href);
    await page.locator('#login-username').fill('doctor_demo');
    await page.locator('#login-password').fill(doctor);
    await page.locator('#btn-login-submit').click();
    await page.waitForURL('**/#/queue');
    await page.locator('[data-empty-queue="true"]').waitFor();
    assert.match(await page.locator('[data-queue-refresh-meta]').textContent(),/3 giây/);
    assert.match(await page.locator('.empty-state__desc').textContent(),/mỗi 3 giây/);
    await until(()=>active===0 && count>=1,'initial queue');
    const initial=count;
    holdNext=true;
    await until(()=>held!==null,'automatic refresh');
    assert.equal(count,initial+1);
    const delta=Math.round(started[started.length-1]-started[started.length-2]);
    assert(delta>=2000&&delta<=5500,'automatic poll runs near three seconds');
    const during=count;
    await sleep(3500);
    assert.equal(count,during,'slow pending refresh never overlapped next tick');
    await page.locator('[data-action="reload-queue"]:visible').first().click();
    await sleep(250);
    assert.equal(count,during,'explicit refresh waits rather than overlapping');
    await release();
    assert(count>=during+1,'manual refresh fetched after previous');
    assert.equal(peak,1,'only one queued GET pending');
    console.log('PASS queue UI: actual poll observed '+delta+' ms; both labels 3s; held response >3.5s; manual refresh waits then fetches; maximum pending GET=1.');

    // Preserve the account menu/DOM through at least two background poll cycles,
    // including a genuinely new synthetic item supplied through the backend.
    const menuButton=page.locator('[data-action="toggle-account-menu"]:visible').first();
    await menuButton.click();
    await page.locator('#account-menu').waitFor({state:'visible'});
    await page.evaluate(()=>{window.__testMenuNode=document.getElementById('account-menu');window.__testMenuFocus=document.activeElement;});
    const menuCount=count;
    const menuStart=performance.now();
    const p=await api('POST','/patients',n,{fullName:'SYNTHETIC QUEUE CHECK',sex:'female',birthDate:'1955-06-15'},201);
    const v=await api('POST','/patients/'+p.id+'/visits',n,{visitDate:new Date().toISOString()},201);
    const vital={chieu_cao_cm:160,can_nang_kg:64,huyet_ap_tam_thu:120,huyet_ap_tam_truong:80,mach:75};
    const draft=await fetch(new URL('/api/v1/visits/'+v.id+'/draft',url),{method:'PUT',headers:{
      Authorization:'Bearer '+n,'Content-Type':'application/json','If-Match':'"'+v.rowVersion+'"'
    },body:JSON.stringify({values:Object.entries(vital).map(([fieldCode,valueNum])=>({fieldCode,valueNum}))})});
    assert.equal(draft.status,200);
    assert.equal((await api('POST','/visits/'+v.id+'/submit',n)).status,'waiting');
    await sleep(Math.max(0, 6500-(performance.now()-menuStart)));
    assert(count>=menuCount+2,'account menu remained open across at least two queue requests');
    assert(await page.locator('#account-menu').isVisible(),'account menu remains visible');
    assert(await page.evaluate(()=>document.getElementById('account-menu')===window.__testMenuNode && document.activeElement===window.__testMenuFocus),'menu DOM and focus unchanged');
    assert.equal(await page.locator('[data-queue-visit-id="'+v.id+'"]:visible').count(),0,'new queue row deferred while menu open');
    await menuButton.click();
    await page.locator('#account-menu').waitFor({state:'hidden'});
    await page.locator('[data-queue-visit-id="'+v.id+'"]:visible').first().waitFor({timeout:10000});
    console.log('PASS queue UI: account menu node/focus retained ≥6.5s and ≥2 actual poll requests; new synthetic row deferred while menu open, appears after close without manual reload.');

    await until(()=>active===0,'ready for route cleanup');
    holdNext=true;
    await until(()=>held!==null,'pending poll for navigation');
    await page.evaluate(()=>{location.hash='#/my-visits';});
    await page.waitForURL('**/#/my-visits');
    await page.locator('[data-queue-refresh-meta]').waitFor({state:'detached'});
    const before=count;
    await release();
    await sleep(3500);
    assert.equal(count,before,'no queue poll after route exit');
    assert.equal(await page.locator('[data-queue-refresh-meta]').count(),0,'late response did not restore queue DOM');
    assert.equal(peak,1);
    console.log('PASS queue UI: held real response after route exit cannot rerender queue or trigger later GET.');

    // Cache isolation: leave a visible queue item in the browser, log out, claim
    // that item in the distinct API session, then hold the next login's first GET.
    await page.evaluate(()=>{location.hash='#/queue';});
    await page.waitForURL('**/#/queue');
    await page.locator('[data-queue-visit-id="'+v.id+'"]:visible').first().waitFor({timeout:10000});
    await until(()=>active===0,'ready to logout');
    await menuButton.click();
    await page.locator('#account-menu [data-action="logout"]').click();
    await page.locator('#login-username').waitFor({state:'visible'});
    assert.equal(await page.locator('[data-queue-visit-id="'+v.id+'"]').count(),0);
    const loggedOutCount=count;
    await sleep(3500);
    assert.equal(count,loggedOutCount,'no queue poll while logged out');
    assert.equal((await api('POST','/visits/'+v.id+'/claim',d)).status,'in_progress');
    holdNext=true;
    await page.locator('#login-username').fill('doctor_demo');
    await page.locator('#login-password').fill(doctor);
    await page.locator('#btn-login-submit').click();
    await page.waitForURL('**/#/queue');
    await until(()=>held!==null,'next session first queue request');
    assert.equal(await page.locator('[data-queue-visit-id="'+v.id+'"]').count(),0,'no stale cached item visible before next session response');
    await release();
    await page.locator('[data-empty-queue="true"]').waitFor();
    assert.equal(peak,1);
    assert.deepEqual(errors,[]);
    console.log('PASS queue UI: logout stopped polling; previous queue item not visible during next login held response; new empty queue renders; no page errors.');
  } finally {
    if(held){held.release();held=null;}
    await context.close();await browser.close();
    await api('POST','/auth/logout',d,undefined,204);
    await api('POST','/auth/logout',n,undefined,204);
  }
})().catch(e=>{ console.error(e.name+': '+e.message); process.exitCode=1; });
