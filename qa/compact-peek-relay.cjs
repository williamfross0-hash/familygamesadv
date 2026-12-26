'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'..','table-social.js'),'utf8');
function fixture(local,compact){
 const sent=[],received=[],nodes=[];let time=1000;
 function el(tag){const e={tag,children:[],value:'',disabled:false,style:{},attributes:{},className:'',open:false,append(...xs){this.children.push(...xs)},before(x){this.parentElement.append(x)},add(x){this.children.push(x)},replaceChildren(...xs){this.children=xs;this.value=xs[0]?.value||''},setAttribute(k,v){this.attributes[k]=v},matches(){return this.open},showPopover(){this.open=true},hidePopover(){this.open=false},getBoundingClientRect(){return {bottom:30,top:0,left:1}},offsetHeight:80,offsetWidth:80,classList:{toggle(){}}};nodes.push(e);return e;}
 const header=el('header'),chat=el('button');chat.parentElement=header;
 const players=['a','b','c','bot','offline'].map(id=>({id,name:id,connected:id!=='offline',isBot:id==='bot',studio:compact.includes(id)?{compactNoReceive:true}:{}}));
 const conn=Object.fromEntries(players.filter(p=>p.id!=='a').map(p=>[p.id,{open:true,_playerId:p.id}]));
 const ctx={document:{body:el('body'),createElement:el},Option:function(text,value){this.text=text;this.value=value},$:()=>chat,innerHeight:500,innerWidth:500,gameState:{players,status:'playing'},myPlayerId:local,isHost:local==='a',isHostDisconnected:false,guestConns:conn,hostConn:{id:'host'},window:{mascotVisits:{pick:()=> 'penguin',react:(player,phrase,pet)=>received.push({id:player.id,phrase,pet})}},performance:{now:()=>time},renderCurrentScreen(){},cleanupNetworking(){},handleGuestMessage(){},updateTableWait(){},sanitizeStateForPlayer(){return{}},renderLobby(){},renderRoundSummary(){},getPlayerById:id=>players.find(p=>p.id===id),sendPeerMessage:(peer,msg)=>sent.push({peer:peer._playerId||peer.id,...msg})};
 vm.createContext(ctx);vm.runInContext(source,ctx);
 const peek=nodes.find(n=>n.textContent==='Peek'),recipient=nodes.find(n=>n.attributes['aria-label']==='Peek recipient'),hug=nodes.find(n=>n.textContent==='HUG');
 const options=()=>recipient.children.map(x=>x.value);
 const render=()=>ctx.renderCurrentScreen();
 const flag=(id,on)=>{players.find(p=>p.id===id).studio=on?{compactNoReceive:true}:{};render();};
 const tap=(to)=>{time+=1000;peek.onclick();recipient.value=to;hug.onclick();};
 const packet=(from,to)=>{time+=1000;ctx.handleGuestMessage(conn[from],{type:'room_react',reaction:12,to});};
 return {ctx,sent,received,peek,recipient,options,render,flag,tap,packet,players};
}
const h=fixture('a',['a','c']);h.render();assert.deepEqual(h.options(),['','b']);h.tap('');assert.equal(h.sent.length,1);assert.equal(h.sent[0].peer,'b');h.tap('c');assert.equal(h.sent.length,1);
h.packet('b','a');assert.equal(h.received.length,0);h.packet('b','');assert.equal(h.sent.length,1);h.flag('a',false);h.packet('b','a');assert.equal(h.received.length,1);assert.equal(h.received[0].id,'b');
h.flag('c',false);assert.deepEqual(h.options(),['','b','c']);h.packet('b','');assert.equal(h.received.length,2);assert.equal(h.sent.at(-1).peer,'c');
const g=fixture('b',['b','c']);g.render();assert.deepEqual(g.options(),['','a']);g.tap('');assert.equal(g.sent[0].type,'room_react');g.tap('c');assert.equal(g.sent.length,1);
g.flag('a',true);assert.equal(g.peek.disabled,true);g.flag('a',false);assert.equal(g.peek.disabled,false);g.tap('a');assert.equal(g.sent.at(-1).to,'a');
assert.deepEqual(Array.from(vm.runInContext("socialOpponents('a').map(p=>p.id)",h.ctx)),['b','c']);
console.log('Exact full table-social VM PASS: menu, send, relay, stale recipient, restoration, host/guest, bot/offline exclusion; modeled network only.');
