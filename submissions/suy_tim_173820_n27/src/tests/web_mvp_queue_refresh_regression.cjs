'use strict';
// Run from src/: node tests/web_mvp_queue_refresh_regression.cjs
// Actual functions extracted from app.js with fake timers and deferred/mock API.
// This does not contact a live API or use credentials.
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const app = fs.readFileSync(path.resolve(__dirname, '../web/app.js'), 'utf8');
new vm.Script(app, { filename: 'app.js' });
function extract(start, end) {
  const a = app.indexOf(start), b = app.indexOf(end);
  assert(a >= 0 && b > a);
  return app.slice(a, b);
}
const timer=extract('  let queuePollTimer = null;', '  function captureInputFocus(input)');
const loader=extract('  async function loadVisitQueue(options)', '  async function loadMyVisits()');
assert((app.match(/QUEUE_POLL_MS \/ 1000/g) || []).length >= 2);
assert(!app.includes('Tự làm mới 15 giây') && !app.includes('mỗi 15 giây khi Nhân viên'));
const sources=timer+'\n'+loader+'\nglobal.Hooks={startQueuePolling,stopQueuePolling,loadVisitQueue,resetQueueSession};';
let timers=new Map(),nextTimer=0,requests=[],active=0,maxActive=0,renders=0,authErrors=[],grant=true;
const menu={hidden:true}, meta={innerHTML:''};
const document={getElementById:()=>menu,querySelector:()=>meta};
const state={screen:'queue',user:{id:'fixture-doctor'},loggingOut:false,queue:{items:[{id:'initial'}],loading:false,error:'',lastUpdatedAt:null,claimingId:null}};
const global={location:{hash:'#/queue'},setInterval(fn,ms){const id=++nextTimer;timers.set(id,{fn,ms});return id;},clearInterval(id){timers.delete(id);}};
const api={listVisitQueue(params){assert.deepEqual(JSON.stringify(params),'{}');active++;maxActive=Math.max(maxActive,active);let resolve,reject;const raw=new Promise((res,rej)=>{resolve=res;reject=rej;});requests.push({resolve,reject});return raw.finally(()=>{active--;});}};
const context=vm.createContext({global,state,api,document,ICONS:{clock:'clock'},esc:String,formatDateTime:String,hasPermission(p){assert.equal(p,'queue.read');return grant;},render(){renders++;},handleAuthOrError(e){authErrors.push(e.status);if(e.status===401){state.user=null;state.screen='login';}else state.screen='forbidden';}});
vm.runInContext(sources,context);
const hook=global.Hooks, flush=async()=>{for(let i=0;i<6;i++) await Promise.resolve();};
const tick=()=>{for(const t of timers.values())t.fn();};
const resolveLast=id=>requests.at(-1).resolve({items:[{id}]});
async function resetActive(){hook.stopQueuePolling();global.location.hash='#/queue';state.screen='queue';state.user={id:'fixture-doctor'};state.loggingOut=false;state.queue.claimingId=null;grant=true;hook.startQueuePolling();await flush();}
(async()=>{
  hook.startQueuePolling();assert.equal(timers.size,1);assert.equal([...timers.values()][0].ms,3000);
  hook.startQueuePolling();assert.equal(timers.size,1);assert.equal([...timers.values()][0].ms,3000);
  console.log('PASS 1: active queue configured 3000 ms, restart replaces timer');
  tick();assert.equal(requests.length,1);tick();tick();assert.equal(requests.length,1);
  const manual=hook.loadVisitQueue({silent:false});assert.equal(requests.length,1);
  resolveLast('background');await flush();assert.equal(requests.length,2);assert.equal(active,1);
  resolveLast('manual');await manual;await flush();assert.equal(state.queue.items[0].id,'manual');assert.equal(maxActive,1);assert.equal(state.queue.loading,false);
  console.log('PASS 2: slow background skips repeated ticks; manual refresh waits then fetches fresh; max active=1');
  state.queue.claimingId='fixture-claim';tick();await hook.loadVisitQueue({silent:false});assert.equal(requests.length,2);state.queue.claimingId=null;
  console.log('PASS 3: skip while claim is pending');
  tick();assert.equal(requests.length,3);const pendingManual=hook.loadVisitQueue({silent:false});const beforeRenders=renders;
  global.location.hash='#/my-visits';state.screen='my-visits';hook.stopQueuePolling();assert.equal(timers.size,0);resolveLast('stale');await pendingManual;await flush();assert.equal(requests.length,3);assert.equal(state.queue.items[0].id,'manual');assert.equal(renders,beforeRenders);hook.startQueuePolling();assert.equal(timers.size,0);
  console.log('PASS 4: leaving queue clears timer, suppresses stale result and queued manual refresh');
  await resetActive();tick();assert.equal(requests.length,4);const oldErrorCount=authErrors.length;hook.stopQueuePolling();state.loggingOut=true;global.location.hash='#/login';state.screen='login';state.user=null;requests.at(-1).reject({status:401,detail:'old session'});await flush();assert.equal(authErrors.length,oldErrorCount);assert.equal(timers.size,0);
  console.log('PASS 5: logout/route transition suppresses stale auth error');
  await resetActive();tick();requests.at(-1).reject({status:403,detail:'synthetic forbidden'});await flush();assert.equal(authErrors.at(-1),403);assert.equal(state.screen,'forbidden');assert.equal(timers.size,0);
  console.log('PASS 6: valid-session 403 invokes existing handler and tears down timer');
  await resetActive();tick();requests.at(-1).reject({status:500,detail:'synthetic network failure'});await flush();const n=requests.length;tick();assert.equal(requests.length,n+1);resolveLast('retry');await flush();assert.equal(state.queue.items[0].id,'retry');assert.equal(maxActive,1);
  console.log('PASS 7: failed silent request releases lock; subsequent tick succeeds');
  grant=false;tick();assert.equal(timers.size,0);const prev=requests.length;await hook.loadVisitQueue({silent:false});assert.equal(requests.length,prev);assert.equal(maxActive,1);
  console.log('PASS 8: current permission guard prevents calls and stops timer');
  await resetActive();
  hook.stopQueuePolling(); const initialCount=requests.length;
  const initial=(async()=>{await hook.loadVisitQueue();hook.startQueuePolling();})();
  const pending=hook.loadVisitQueue(); assert.equal(requests.length,initialCount+1);
  resolveLast('initial-route');await flush();assert.equal(requests.length,initialCount+2);
  resolveLast('manual-latest');await Promise.all([initial,pending]);await flush();
  assert.equal(state.queue.items[0].id,'manual-latest');
  console.log('PASS 9: initial route load and concurrent manual refresh retain latest result after timer restart');
  const renderBefore=renders;tick();resolveLast('manual-latest');await flush();assert.equal(renders,renderBefore);assert(meta.innerHTML.includes('3 giây'));
  console.log('PASS 10: unchanged silent update only refreshes timestamp, no full render');
  menu.hidden=false;tick();resolveLast('new-while-menu-open');await flush();assert.equal(renders,renderBefore);
  menu.hidden=true;tick();resolveLast('new-while-menu-open');await flush();assert.equal(renders,renderBefore+1);
  console.log('PASS 11: changed data deferred while account menu open, flushed after close even if next response unchanged');
  state.modal={type:'change-password'};tick();resolveLast('new-while-modal-open');await flush();assert.equal(renders,renderBefore+1);
  state.modal=null;tick();resolveLast('new-while-modal-open');await flush();assert.equal(renders,renderBefore+2);
  console.log('PASS 12: changed data deferred while modal open, flushed after close');
  const beforeSwitch=requests.length;tick();assert.equal(requests.length,beforeSwitch+1);
  const oldQueue=state.queue;hook.resetQueueSession();assert.equal(timers.size,0);assert.notEqual(state.queue,oldQueue);assert.equal(state.queue.items.length,0);assert.equal(state.queue.claimingId,null);assert.equal(state.queue.lastUpdatedAt,null);
  state.user={id:'fixture-other-doctor'};hook.startQueuePolling();const fresh=hook.loadVisitQueue();
  assert.equal(requests.length,beforeSwitch+1);resolveLast('stale-previous-session');await flush();assert.equal(requests.length,beforeSwitch+2);assert.equal(state.queue.items.length,0);
  resolveLast('new-session');await fresh;await flush();assert.equal(state.queue.items[0].id,'new-session');assert.equal(maxActive,1);
  console.log('PASS 13: reset clears old queue cache and old response cannot populate new user session');
  console.log('SUCCESS: 13 deterministic scenarios; whole app parses; max API request overlap=1. Mocked API & fake timers; not browser/backend runtime.');
})().catch(e=>{console.error(e);process.exit(1);});
