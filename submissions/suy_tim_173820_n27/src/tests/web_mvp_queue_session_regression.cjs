'use strict';
// Deterministic queue-session isolation regression; fake DOM/timers/API only.
// Run from src/: node tests/web_mvp_queue_session_regression.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const app = fs.readFileSync(path.resolve(__dirname, '../web/app.js'), 'utf8');
new vm.Script(app, {filename:'app.js'});
function extract(start,end) {
  const a=app.indexOf(start),b=app.indexOf(end,a+start.length);
  assert(a>=0&&b>a,'missing test source anchor: '+start);
  return app.slice(a,b);
}
const timer=extract('  let queuePollTimer = null;', '  function captureInputFocus(input)');
const loader=extract('  async function loadVisitQueue(options)', '  async function loadMyVisits()');
const auth=extract('  function handleAuthOrError(err, fallbackMsg)', '  function recordPublishedFormVersion(fv)');
const login=extract("    if (ev.target && ev.target.id === 'login-form') {", "\n  });\n\n  document.addEventListener('click'");
const logout=extract("    if (action === 'logout') {", "    if (action === 'close-modal') {");
const claim=extract('    const claimVisitId = target.getAttribute', '    // V2: Confirm ICD-suggested risk factor');
const sources=[timer,loader,auth,
  'async function runLogin(){const ev={target:{id:"login-form"},preventDefault(){}};'+login+'}',
  'async function runLogout(){const action="logout";'+logout+'}',
  'async function runClaim(id){const target={getAttribute(){return id;}};'+claim+'}',
  'global.Hooks={startQueuePolling,stopQueuePolling,resetQueueSession,loadVisitQueue,runLogin,runLogout,runClaim};'
].join('\n');
const state={screen:'queue',user:{id:'synthetic-old-user',role:'doctor'},loggingOut:false,
  login:{username:'',password:'',error:''},encounter:{dirty:false},
  queue:{items:[{id:'old-cache'}],loading:false,error:'',lastUpdatedAt:'old-time',claimingId:null}};
const timers=new Map();let counter=0,active=0,maxActive=0,nextUser=0;
const lists=[],claims=[],navigated=[],toasts=[];
const global={location:{hash:'#/queue'},setInterval(fn,ms){const id=++counter;timers.set(id,{fn,ms});return id;},clearInterval(id){timers.delete(id);}};
function pending(list){let resolve,reject; const p=new Promise((a,b)=>{resolve=a;reject=b;});list.push({resolve,reject});return p;}
const api={
  listVisitQueue(){active++;maxActive=Math.max(maxActive,active);return pending(lists).finally(()=>{active--;});},
  claimVisit(){return pending(claims);},
  async login(){return {user:{id:'synthetic-session-'+(++nextUser),role:'doctor'}};},
  async logout(){}
};
const document={getElementById(){return null;},querySelector(){return null;}};
const context=vm.createContext({state,global,document,api,ICONS:{clock:''},esc:String,formatDateTime:String,hasPermission(){return true;},render(){},
  toast(message){toasts.push(message);},navigate(hash){navigated.push(hash);global.location.hash=hash;state.screen=hash==='#/queue'?'queue':hash==='#/login'?'login':'encounter';},
  closeAccountMenu(){},getHomeHashForRole(){return '#/queue';},isVisitLockedError(){return false;}});
vm.runInContext(sources,context);
const hook=global.Hooks;
const flush=async()=>{for(let i=0;i<10;i++)await Promise.resolve();};
function assertEmpty(){assert.equal(state.queue.items.length,0);assert.equal(state.queue.lastUpdatedAt,null);assert.equal(state.queue.loading,false);assert.equal(state.queue.error,'');assert.equal(state.queue.claimingId,null);}
function tick(){for(const t of timers.values())t.fn();}
(async()=>{
  hook.startQueuePolling();tick();assert.equal(lists.length,1);
  const oldQueue=state.queue;
  await hook.runLogout();assert.notEqual(state.queue,oldQueue);assertEmpty();assert.equal(state.user,null);assert.equal(timers.size,0);
  await hook.runLogin();assertEmpty();
  const newLoad=hook.loadVisitQueue();assert.equal(lists.length,1);
  lists[0].resolve({items:[{id:'stale-other-user'}]});await flush();
  assert.equal(lists.length,2);assert.equal(state.queue.items.length,0);
  lists[1].resolve({items:[{id:'new-session-row'}]});await newLoad;
  assert.equal(state.queue.items[0].id,'new-session-row');assert.equal(maxActive,1);
  console.log('PASS 1: actual logout and login reset cache; stale response discarded; new account fetch isolated.');
  hook.startQueuePolling();tick();lists.at(-1).reject({status:401,detail:'synthetic expired'});
  await flush();assertEmpty();assert.equal(state.user,null);assert.equal(state.screen,'login');assert.equal(timers.size,0);
  console.log('PASS 2: actual current-session 401 clears queue cache and timer.');
  state.queue.items=[{id:'stale-cached-item'}];state.queue.lastUpdatedAt='stale';
  await hook.runLogin();assertEmpty();
  console.log('PASS 3: successful login itself clears old queue state.');
  for(const rejection of [false,true]){
    const oldClaim=hook.runClaim('old-claim');const oldPending=claims.at(-1);
    await hook.runLogout();await hook.runLogin();
    const nextClaim=hook.runClaim('fresh-claim');
    const beforeNav=navigated.length,beforeToast=toasts.length;
    if(rejection)oldPending.reject({status:401,detail:'old failure'});
    else oldPending.resolve({visit:{id:'old-visit',visitCode:'SYNTHETIC OLD'}});
    await oldClaim;assert.equal(state.queue.claimingId,'fresh-claim');
    assert.equal(navigated.length,beforeNav);assert.equal(toasts.length,beforeToast);assert(state.user);
    claims.at(-1).resolve({visit:{id:'fresh-visit',visitCode:'SYNTHETIC NEW'}});
    await nextClaim;assert.equal(navigated.at(-1),'#/visits/fresh-visit');
    await hook.runLogout();await hook.runLogin();
  }
  console.log('PASS 4: stale claim success/error cannot navigate, clear new claim or affect new session.');
  console.log('SUCCESS: 4 deterministic queue-session scenarios (five branches), fake DOM/API/timers, no live data.');
})().catch(err=>{console.error(err.name+': '+err.message);process.exitCode=1;});
