'use strict';
// HFCARE N27 feedback #1 browser regression against a throwaway, seeded, local API.
// Requires Playwright and a freshly created synthetic DB. Do not use a real or shared DB.
// HFCARE_TEST_SYNTHETIC_DB=1 HFCARE_TEST_BASE_URL=http://127.0.0.1:<port>
// HFCARE_TEST_NURSE_PASSWORD=<generated-local-demo-password> BROWSER_BIN=<chromium>
// node tests/web_mvp_intake_visit_type_review.cjs
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const path = require('node:path');
const fs = require('node:fs');
const { chromium } = require('playwright');
const base = new URL(process.env.HFCARE_TEST_BASE_URL || 'http://127.0.0.1:8000');
assert.equal(base.protocol, 'http:');
assert(['127.0.0.1', 'localhost', '[::1]'].includes(base.hostname), 'only run against a loopback API');
assert.equal(process.env.HFCARE_TEST_SYNTHETIC_DB, '1', 'requires a disposable synthetic database');
const username = process.env.HFCARE_TEST_NURSE_USERNAME || 'nurse_demo';
const password = process.env.HFCARE_TEST_NURSE_PASSWORD;
assert(password, 'set the synthetic nurse credential locally');
let token;
async function request(method, pathname, payload, expected) {
  const res = await fetch(new URL('/api/v1' + pathname, base), {
    method, redirect: 'error',
    headers: {
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
      ...(payload !== undefined ? { 'Content-Type': 'application/json' } : {})
    },
    ...(payload !== undefined ? { body: JSON.stringify(payload) } : {})
  });
  assert.equal(res.status, expected, method + ' ' + pathname + ' status');
  return expected === 204 ? null : res.json();
}
async function visits(id) {
  return (await request('GET', '/patients/' + id + '/visits', undefined, 200)).items;
}
async function loginBrowser(page) {
  await page.goto(base.href);
  await page.locator('#login-username').fill(username);
  await page.locator('#login-password').fill(password);
  await page.locator('#btn-login-submit').click();
  await page.waitForURL('**/#/nurse/intake');
}
async function screenshotModal(page, label) {
  const dir = process.env.HFCARE_TEST_SCREENSHOT_DIR;
  if (dir) {
    fs.mkdirSync(dir, {recursive:true});
    await page.locator('.modal').first().screenshot({path:path.join(dir,label + '.png')});
  }
}
async function openIntakeVisit(page, patient) {
  await page.goto(new URL('/#/nurse/intake', base).href);
  await page.locator('#nurse-intake-search').fill(patient.fullName);
  const btn = page.locator('[data-nurse-create-visit="' + patient.id + '"]:visible').first();
  await btn.waitFor();
  await btn.click();
  await page.locator('#mv-type').waitFor();
}
async function assertChoice(page, value, label) {
  const choice = await page.locator('#mv-type option').evaluateAll(opts => opts.map(o => ({value:o.value, text:o.textContent.trim()})));
  assert.deepEqual(choice, [{value, text:label}], 'intake dropdown exposes only the applicable outpatient type');
  assert.equal(await page.locator('#mv-type').inputValue(), value);
}
async function submitVisit(page) {
  await page.locator('[data-action="submit-create-visit"]').click();
  await page.waitForURL('**/#/visits/*');
  return page.url().split('#/visits/')[1].split('/')[0];
}

(async () => {
  const auth = await request('POST', '/auth/login', {username, password}, 200);
  assert.equal(auth.user.role, 'nurse');
  token = auth.accessToken;
  const suffix = crypto.randomBytes(6).toString('hex');
  const newPt = await request('POST', '/patients', {fullName:'SYNTHETIC INTAKE NEW ' + suffix, sex:'female', birthDate:'1955-06-15'}, 201);
  const legacyPt = await request('POST', '/patients', {fullName:'SYNTHETIC LEGACY VISIT ' + suffix, sex:'female', birthDate:'1955-06-15'}, 201);
  const legacy = await request('POST', '/patients/' + legacyPt.id + '/visits', {
    visitDate:new Date().toISOString(), visitType:'acute_inpatient'
  }, 201);
  assert.equal(legacy.visitType, 'acute_inpatient', 'legacy API contract unchanged');
  const browser = await chromium.launch({headless:true, ...(process.env.BROWSER_BIN ? {executablePath:process.env.BROWSER_BIN} : {})});
  const context = await browser.newContext();
  const errors = [];
  try {
    if (process.env.HFCARE_TEST_BASELINE_APP) {
      const beforeContext = await browser.newContext();
      try {
        const before = await beforeContext.newPage();
        await before.route('**/app.js', route => route.fulfill({path:process.env.HFCARE_TEST_BASELINE_APP, contentType:'application/javascript'}));
        await loginBrowser(before);
        await openIntakeVisit(before, newPt);
        assert.deepEqual(await before.locator('#mv-type option').evaluateAll(opts => opts.map(o => o.value)), ['outpatient_new','acute_inpatient']);
        await screenshotModal(before, '01-before-visit-type');
        console.log('PASS browser baseline: previous source exposed outpatient_new and acute_inpatient.');
      } finally { await beforeContext.close(); }
    }
    const page = await context.newPage();
    page.on('pageerror', e => errors.push(e.name || 'PageError'));
    await loginBrowser(page);
    await openIntakeVisit(page, newPt);
    await assertChoice(page, 'outpatient_new', 'Khám mới');
    await screenshotModal(page, '02-after-intake-first');
    // A stale/injected value is rejected by the UI before an API request.
    const injected = await page.evaluate(() => {
      const select = document.getElementById('mv-type');
      const button = document.querySelector('[data-action="submit-create-visit"]');
      if (!select || !button) throw Error('intake modal no longer visible');
      const option = document.createElement('option');
      option.value = 'acute_inpatient'; option.textContent = 'SYNTHETIC STALE VALUE';
      select.append(option); select.value = 'acute_inpatient';
      const saved = select.value;
      button.click();
      return { value:saved, error:document.querySelector('[data-create-visit-error="1"]')?.textContent || '' };
    });
    assert.equal(injected.value, 'acute_inpatient');
    assert.match(injected.error, /Khám mới hoặc Tái khám/);
    await page.locator('[data-create-visit-error="1"]').waitFor();
    assert.match(await page.locator('[data-create-visit-error="1"]').textContent(), /Khám mới hoặc Tái khám/);
    assert.equal((await visits(newPt.id)).length, 0, 'stale choice did not create a visit');
    await assertChoice(page, 'outpatient_new', 'Khám mới');
    const first = await submitVisit(page);
    assert.equal((await visits(newPt.id)).find(v => v.id === first)?.visitType, 'outpatient_new');
    // Save/submit first through actual API to avoid an active draft blocking later create.
    // Read patient visit rowVersion from list; use real draft endpoint with If-Match.
    const firstVisit = (await request('GET','/visits/' + first,undefined,200)).visit;
    const vitals = {chieu_cao_cm:160,can_nang_kg:64,huyet_ap_tam_thu:120,huyet_ap_tam_truong:80,mach:75};
    const save = await fetch(new URL('/api/v1/visits/' + first + '/draft',base),{
      method:'PUT', headers:{Authorization:'Bearer ' + token,'Content-Type':'application/json','If-Match':'"' + firstVisit.rowVersion + '"'},
      body:JSON.stringify({values:Object.entries(vitals).map(([fieldCode,valueNum])=>({fieldCode,valueNum}))})
    });
    assert.equal(save.status,200,'save synthetic first visit');
    await request('POST','/visits/' + first + '/submit',undefined,200);
    await openIntakeVisit(page, newPt);
    await assertChoice(page, 'follow_up', 'Tái khám');
    await screenshotModal(page, '03-after-intake-follow-up');
    const next = await submitVisit(page);
    assert.equal((await visits(newPt.id)).find(v => v.id === next)?.visitType, 'follow_up');

    // Existing historical records are not relabelled/deleted by removing a create option.
    await page.goto(new URL('/#/patients/' + legacyPt.id, base).href);
    await page.getByText('Đợt cấp / Nhập viện', {exact:false}).first().waitFor();
    await page.locator('[data-action="open-create-visit"]').click();
    await page.locator('#mv-type').waitFor();
    await assertChoice(page, 'follow_up', 'Tái khám');
    assert.equal((await visits(legacyPt.id)).find(v => v.id === legacy.id)?.visitType, 'acute_inpatient');
    assert.deepEqual(errors, [], 'browser had no uncaught page errors');
    console.log('PASS intake browser: applicable Khám mới/Tái khám only; stale choice rejected; both create through HTTP; legacy acute record and display remain intact.');
  } finally {
    await context.close();
    await browser.close();
    await request('POST', '/auth/logout', undefined, 204);
  }
})().catch(err => {
  // Log assertion only, not authenticated response body, generated password or token.
  console.error(err.name + ': ' + err.message);
  process.exitCode = 1;
});

