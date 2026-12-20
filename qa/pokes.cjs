const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const context=vm.createContext({Math:Object.create(Math)});
vm.runInContext(fs.readFileSync(path.resolve(__dirname,'../mascot-pokes.js'),'utf8'),context);
const {mascotPokes:effects,mascotPeeks:peeks,mascotFlight:flight}=vm.runInContext('({mascotPokes,mascotPeeks,mascotFlight})',context);
assert.deepEqual(Array.from(effects.ids().slice(0,3),id=>effects.get(id).label),['Boop','Beep','Squish']);
assert.equal(effects.get('cannon').caption,'Beeped by');assert.strictEqual(effects.get('unrecognized'),effects.get('bump'));
assert.equal(effects.ids().length,12);assert.equal(peeks.ids().length,13);
for(const registry of [effects,peeks])for(const id of registry.ids()){
 const e=registry.get(id);assert.equal(e.flightMs,5000,id);assert.ok(e.actionMs>0);assert.equal(e.stillDuration-e.flightMs-e.actionMs,2000,id);
 for(const [w,h] of [[1920,1080],[390,844],[568,320]])for(const [x,y] of [[w/2,h/2],[32,32],[w-32,h-32]]){
  const a=flight(w,h,x,y,40,e.above,()=>.25),b=flight(w,h,x,y,40,e.above,()=>.8);
  assert.equal(a[0].offset,0);assert.equal(a.at(-1).offset,1);assert.notDeepEqual(a[0],b[0]);
  for(let n=1;n<a.length;n++)assert.ok(a[n].offset>=a[n-1].offset);
  if(e.above){assert.equal(a.at(-1).x,x);assert.equal(a.at(-1).y,y-40);assert.ok(a.at(-2).y<a.at(-1).y);}
  else {assert.equal(a.at(-1).y,y);assert.ok(Math.abs(a.at(-1).x-x)>40);}
 }
}
effects.register('visit',{label:'Visit',caption:'Visited by',play(){}});assert.ok(effects.ids().includes('visit'));assert.throws(()=>effects.register('visit',{label:'Visit',caption:'Visited by',play(){}}));
console.log('25 visits: 5-second randomized paths, action and 2-second hold; approach direction across three viewports passed');

const element=()=>({style:{},classList:{add(){},remove(){}},append(){},prepend(){},remove(){},querySelector(){return null;},animate(frames,opts){assert.ok(opts.duration>0);assert.ok(frames.length>=2);return {cancel(){}};}});
context.document={createElement:element};
for(const registry of [effects,peeks])for(const id of registry.ids().filter(x=>x!=='visit')){
 const effect=registry.get(id),scheduled=[];
 effect.play({layer:element(),visitor:element(),target:element(),x:130,y:110,vx:185,vy:110,side:1,size:50,actionMs:effect.actionMs,after(ms,fn){assert.ok(ms>=0&&ms<=effect.actionMs);scheduled.push(fn);}});
 for(const fn of scheduled)fn();
}
const ledger=vm.createContext({saveWallet(){},GAME_MODES:{},gameState:null});
vm.runInContext(fs.readFileSync(path.resolve(__dirname,'../coin-statement.js'),'utf8'),ledger);
let state={ftr_wallet_v1:JSON.stringify({coins:500000,statement:[]})};
ledger.window={familyProfile:{read:k=>state[k],writeFields:changes=>Object.assign(state,changes),flush:async()=>{}}};
ledger.loadWallet=()=>JSON.parse(state.ftr_wallet_v1);ledger.updateWalletDisplays=()=>{};ledger.showToast=()=>{};
assert.equal(ledger.claimNameBonus('rumpelstiltskin'),false);
assert.equal(ledger.claimNameBonus('Rumpelstiltskin'),true);
assert.equal(ledger.loadWallet().coins,1500000);
assert.equal(ledger.loadWallet().statement.at(-1).delta,1000000);
assert.equal(ledger.claimNameBonus('Rumpelstiltskin'),false);
assert.equal(ledger.loadWallet().coins,1500000);
const creature=fs.readFileSync(path.resolve(__dirname,'../royal-decks.js'),'utf8').split('const animateCardPath=')[0];
vm.runInContext(creature,context);
for(const kind of ['bird','flying-insect','crawl'])for(let i=0;i<52;i++){
 const points=vm.runInContext('creatureLoop('+i+','+JSON.stringify(kind)+')',context);
 assert.ok(Math.hypot(points[0][0]-points.at(-1)[0],points[0][1]-points.at(-1)[1])<1e-8);
 for(let k=1;k<points.length;k++){assert.ok(Math.abs(points[k][2]-points[k-1][2])<25);assert.ok(Math.abs(points[k][0])<=28);assert.ok(Math.abs(points[k][1])<=30);}
}
console.log('All action callbacks, one-time coin receipt, and continuous creature loops passed');
