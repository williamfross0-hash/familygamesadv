'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const file=process.argv[2]||path.resolve(__dirname,'../chicken-foot-first-paint.js');
const script=fs.readFileSync(file,'utf8');
const unlock=fs.readFileSync(process.argv[3]||path.resolve(__dirname,'../unlock.js'),'utf8');
assert(!unlock.includes('chicken-foot-fit.js?'),'withdrawn normal shared fitter stays unloaded');
assert.match(unlock,/<script src="skipbo-fit\.js\?v=[^"]+"><\/script><link rel="stylesheet" href="yahtzee-compact-v11\.css\?v=1"><link rel="stylesheet" href="thirtyone-round-end-compact-v3\.css\?v=1"><link rel="stylesheet" href="status-turn-hotfix\.css\?v=1"><script src="status-turn-hotfix\.js\?v=3-active-visible1-heading1"><\/script><script src="chicken-foot-first-paint\.js\?v=portrait-rail-first1"><\/script><\/body>/,'hook must install after existing renderer wrappers');
let mode='hidden',ready=false,decorate=false,queue=[],overflow=251,fitCount=0,log=[],narrow=true,rosterSize=8,failFit=false;
const screen={hidden:false,classList:{contains:k=>k==='hidden'&&mode==='hidden'},get clientWidth(){return mode==='hidden'?0:320},get clientHeight(){return mode==='hidden'?0:568},dataset:{pieceType:'chickenfoot'}};
const roster={dataset:{get seatCount(){return String(rosterSize)}}};
const board={querySelector(sel){return ready?(sel.endsWith('domino-seats')?roster:{}):null}};
const dock={get clientWidth(){return 313},get clientHeight(){return 113},get scrollHeight(){return overflow},querySelector(){return ready?{}:null}};
const state={status:'lobby',mode:'chickenfoot',players:Array.from({length:8},()=>({})),family:{id:'deal1',hand:1},roundNumber:1,code:'fixture'};
const ctx={console:{warn:(...x)=>log.push('fit deferred')},gameState:state,$:id=>({'screen-game':screen,'castle-table':board,'card-hand-dock':dock})[id],matchMedia:()=>({get matches(){return narrow}}),
 fitTabletopCards(){fitCount++;log.push('fit');assert.equal(mode,'visible');assert(ready&&decorate,'settle only after full assembled and decorated table');if(failFit)throw Error('fixture fit failure');overflow=113;},
 showScreen(id){log.push('show:'+id);mode=id==='screen-game'?'visible':'hidden';return 'show-result';},
 renderGameTable(){ready=true;overflow=251;log.push('render table');decorate=true;queue.push('existing normal fit');return 'table-result';},
 renderCurrentScreen(){log.push('current begin');if(state.status==='playing'){ctx.showScreen('screen-game');ctx.renderGameTable();}else ctx.showScreen('screen-lobby');log.push('current outer decoration');decorate=state.status==='playing';return 'current-result';}};
vm.createContext(ctx);vm.runInContext(script,ctx);
assert.equal(ctx.renderCurrentScreen(),'current-result');assert.equal(fitCount,0);
state.status='playing';decorate=false;ready=false;assert.equal(ctx.renderCurrentScreen(),'current-result');
assert.equal(dock.scrollHeight,113,'first completed render settled within same synchronous transaction');
assert.equal(fitCount,1);assert.deepEqual(log.slice(-5),['current begin','show:screen-game','render table','current outer decoration','fit']);
assert.equal(queue.length,1,'existing normal fit scheduling not disabled');
ctx.renderCurrentScreen();assert.equal(fitCount,1,'ordinary in-deal render uses existing scheduler');
state.family.id='deal2';ctx.renderCurrentScreen();assert.equal(fitCount,2,'new deal gets its own prepaint pass');
// Direct render first while hidden; the later show boundary must settle.
ctx.showScreen('screen-lobby');state.family.id='deal3';ctx.renderGameTable();assert.equal(fitCount,2);assert.equal(ctx.showScreen('screen-game'),'show-result');assert.equal(fitCount,3);
// Visible first, then direct render, with no stale readiness.
ctx.showScreen('screen-lobby');state.family.id='deal4';ready=true;decorate=true;ctx.showScreen('screen-game');assert.equal(fitCount,3,'stale rendered table must not consume next-deal entry');assert.equal(ctx.renderGameTable(),'table-result');assert.equal(fitCount,4);
// Outside scope, do not touch generic fitting.
narrow=false;state.family.id='deal5';ctx.renderCurrentScreen();assert.equal(fitCount,4);
narrow=true;state.mode='drawdominoes';ctx.renderCurrentScreen();assert.equal(fitCount,4);
state.mode='chickenfoot';state.players=Array.from({length:4},()=>({}));rosterSize=4;ctx.renderCurrentScreen();assert.equal(fitCount,4);
state.players=Array.from({length:8},()=>({}));rosterSize=7;ctx.renderCurrentScreen();assert.equal(fitCount,4,'stale seat roster not eligible');
rosterSize=8;ctx.renderCurrentScreen();assert.equal(fitCount,5,'correct assembled roster can settle');
state.family.id='deal6';failFit=true;assert.equal(ctx.renderCurrentScreen(),'current-result','optional entry fit failure must not abort game render');assert.equal(fitCount,6);assert(log.includes('fit deferred'));failFit=false;ctx.renderCurrentScreen();assert.equal(fitCount,7,'fit error leaves entry retryable');
console.log('PASS narrow Chicken Foot first-start synchronous settlement after complete outer rendering, alternate show/render ordering, scope, readiness, normal scheduler and same-deal deduplication. Actual first-painted frame remains HOLD.');
