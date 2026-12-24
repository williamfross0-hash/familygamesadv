const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync(require('node:path').resolve(__dirname,'../shop-studio.js'),'utf8');
const slice=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b));
const code=[
 slice('  function myStudio(){','  const serialize='),
 slice('  function seat(id){','  const beforeMessage='),
 slice('  let seatOrderGroups;','  function orderPlayerSeats('),
 slice('  function opponents(){','  function refreshPoke('),
 slice('  function sendPoke(){','  function localBadge('),
 slice('  let reactions=[],','  document.addEventListener(\'visibilitychange\'')
].join('\n');
const rect=(left,top,width,height)=>({left,top,width,height,right:left+width,bottom:top+height});
function client(id){
 let art=rect(40,488,80,80),ink=rect(6,505,83,56),visits=[],messages=[],toasts=[],attrs=new Set();
 const screen={dataset:{pieceType:'life'},toggleAttribute(k,v){v?attrs.add(k):attrs.delete(k)},querySelectorAll(sel){return sel.startsWith('.studio-pet:not')?[]:[{getBoundingClientRect:()=>ink,closest:()=>null}]}};
 const peers=['a','b','bot'].map(pid=>({id:pid,name:pid,connected:true,isBot:pid==='bot',studio:{pets:['penguin']}}));
 const c={innerWidth:320,innerHeight:568,gameState:{code:'room',mode:'life',roundNumber:1,status:'playing',players:peers},
 myPlayerId:id,isHost:true,hostConn:{open:true},guestConns:{a:{id:'a'},b:{id:'b'}},wallet:{receivePokes:true,receiveReactions:true},document:{hidden:false,querySelectorAll:()=>[{getBoundingClientRect:()=>art}]},
 window:{showRoomReaction(sender,...args){visits.push(['corePeek',sender]);}},matchMedia:()=>({matches:c.innerWidth<=600||c.innerHeight<=500&&c.innerWidth<=1023}),visibleScreen:()=>true,equippedPets:()=>['penguin'],myPets:()=>['penguin'],withDefault:x=>x,seatPets:x=>x,design:()=>({}),owned:()=>false,catalog:new Map(),getPlayerById:pid=>peers.find(p=>p.id===pid),broadcastState(){},sendPeerMessage(conn,p){messages.push(p)},queueMicrotask:fn=>fn(),refreshPoke(){},dismiss(){},socialOpponents:pid=>peers.filter(p=>p.id!==pid&&!p.isBot),poke:{disabled:false},target:{value:''},animation:{value:'bump'},onePet:x=>x[0],focusOutgoingPoke(){},crypto:{randomUUID:()=> '12345678-1234-1234-1234-123456789abc'},showToast:s=>toasts.push(s),receive:(from,p)=>vm.runInContext('showPoke('+JSON.stringify(from)+',"penguin","bump",'+JSON.stringify(from)+')',c),
 decorate(){},localPortrait(){},paintMascot(){},mascotPeeks:{get:x=>({kind:'peek',id:x})},mascotPokes:{get:x=>({kind:'poke',id:x})},
 startMascotVisit(opts){visits.push([opts.effect.kind,opts.name]);return {stop(){visits.push(['stop']);opts.onDone();}}}};
 c.screen=screen;c.activePoke=null;c.incomingPokeFocus=null;
 vm.createContext(c);vm.runInContext(code,c);
 return {c,attrs,peers,visits,messages,toasts,run:s=>vm.runInContext(s,c),ink:r=>ink=r};
}
const a=client('a'),b=client('b');
assert(a.run('compactMascotKey(screen)'));assert(a.run('compactMascotCollision(screen)'));
a.run('markCompactMascots(screen,true)');assert(a.attrs.has('data-compact-mascots-off'));assert.equal(a.peers[0].studio.compactNoReceive,true);
assert.equal(a.c.wallet.receivePokes,true);assert.equal(a.c.wallet.receiveReactions,true);
a.run('sendPoke()');assert.equal(a.messages.length,1);assert.equal(a.messages[0].packet.kind,'poke');
b.run('route("a","b",{kind:"poke"})');assert.deepEqual(b.visits,[['poke','a']]);
a.run('route("b","a",{kind:"poke"})');a.run('showPoke("b","penguin","bump","b")');
a.run('window.mascotVisits.react({id:"b",name:"b"},"HUG","penguin")');a.run('window.showRoomReaction("b",1)');
assert.deepEqual(a.visits,[]);
b.peers[0].studio.compactNoReceive=true;
assert.equal(b.run('opponents().length'),0);b.run('sendPoke()');assert.equal(b.messages.length,0);
a.c.innerWidth=1024;a.c.innerHeight=768;assert.equal(a.run('compactMascotKey(screen)'),'');
a.run('markCompactMascots(screen,false)');assert(!a.attrs.has('data-compact-mascots-off'));assert.equal(a.peers[0].studio.compactNoReceive,undefined);
a.run('window.mascotVisits.react({id:"b",name:"b"},"HUG","penguin")');a.run('showPoke("b","penguin","bump","b")');a.run('window.showRoomReaction("b",1)');
assert.deepEqual(a.visits,[['peek','b'],['poke','b'],['corePeek','b']]);
a.run('markCompactMascots(screen,true)');assert.equal(a.visits.filter(x=>x[0]==='stop').length,2);
a.run('markCompactMascots(screen,false)');a.c.wallet.receivePokes=false;a.c.wallet.receiveReactions=false;
a.run('showPoke("b","penguin","bump","b")');a.run('window.mascotVisits.react({id:"b",name:"b"},"HUG","penguin")');
assert.equal(a.visits.filter(x=>x[0]==='poke'||x[0]==='peek').length,2);
a.c.innerWidth=320;a.c.innerHeight=568;a.ink(rect(0,0,10,10));assert.equal(a.run('compactMascotCollision(screen)'),false);
a.c.screen.dataset.pieceType='lantern';assert.equal(a.run('compactMascotKey(screen)'),'');
console.log('PASS exact source VM: compact collision, advertised Poke block, outbound Poke, incoming Poke/Peek guard, mid-visit cancellation, desktop restoration, saved Block Popups, bot exclusion and Lantern exclusion. Mocked transport, not normal-menu multiplayer.');
