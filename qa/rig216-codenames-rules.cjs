const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const source=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
const c=vm.createContext({console,setTimeout,clearTimeout,performance});
vm.runInContext(`
var window=globalThis; var isHost=true,isHostDisconnected=false,myPlayerId='local';
var gameState={status:'playing',mode:'codenames',players:[]},familyGames={},GAME_MODES={},familyTurnGuides={},fgOriginalCalls=0;
var s=0; Math.random=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
var telemetry={broadcasts:0,schedules:0,toasts:[]};
function startKids(){} function fgMoves(){fgOriginalCalls++;return []} function fgView(){} function renderFamily(){}
function applyFamilyAction(){fgOriginalCalls++} function broadcastState(){telemetry.broadcasts++} function scheduleBotIfNeeded(){telemetry.schedules++}
function sendToastToPlayer(...a){telemetry.toasts.push(a)} function fgZeros(){return gameState.players.map(()=>0)}
function fgFinish(g,score,gameOver,reason){g.score=score;g.note=reason;gameState.status='finished';}
function dummy(){return {dataset:{},style:{},classList:{add(){}},options:[],children:[],querySelector:()=>dummy(),cloneNode:()=>dummy(),add(){},after(){},insertBefore(){},append(){}}}
function $(id){return dummy()} function cardElement(){return dummy()} var document={querySelector:()=>dummy()};
function Option(text,value){this.text=text;this.value=value}
var familyStrategySets=[['basic','','','','','']]; function registerBoardShop(c){return ()=>c.themes[0]}
function validateSet(){} function fillHeartsBotPasses(){}
`,c);
for(const f of ['table-games.js','atelier.js','atelier-codenames.js','tile-turns.js'])vm.runInContext(source(f),c,{filename:f});
const res=vm.runInContext(`
(()=>{
const a={matches:0,blueInitial:0,redInitial:0,clueTurns:0,guessTurns:0,botClueTurns:0,botGuessTurns:0,manualValid:0,illegalRejected:0,privateKeyChecks:0,activeChoiceChecks:0,finished:0,delayRange:[Infinity,-Infinity],byCount:{},fallbackAssociation:0,firstBotClueExamples:[]};
const require=(bool,msg)=>{if(!bool)throw Error(msg)};
for(let n=4;n<=8;n++){
 const by=a.byCount[n]={matches:0,blueInitial:0,redInitial:0,finished:0,clueTurns:0,guessTurns:0};
 for(let seed=1;seed<=300;seed++){
  s=(seed<<16)+(n*0x102);gameState={status:'playing',mode:'codenames',turnIndex:0,players:Array.from({length:n},(_,i)=>({id:i?'bot'+i:'local',name:i?'Bot '+i:'Local',connected:true,isBot:!!i,rack:[]})),family:{id:'round-'+n+'-'+seed,turn:1,discard:[]}};
  const g=gameState.family; startKids(g,'codenames'); a.matches++;by.matches++;
  const starting=g.public.team;
  if(starting===1){a.blueInitial++;by.blueInitial++;}else{a.redInitial++;by.redInitial++;}
  require(gameState.turnIndex===starting,'starting actor wrong');
  for(let iter=0;iter<120&&gameState.status==='playing';iter++){
   const seat=gameState.turnIndex, actor=gameState.players[seat], view=fgView(seat), choices=fgMoves(seat), phase=g.phase,t=g.public;
   require(actor.connected,'missing actor');require(choices.length>0,'empty active moves');require(view.choices.length===choices.length,'choices not mapped');
   require(t.words.length===25,'board count');require(t.revealed.filter(c=>c!==null).length===25-t.revealed.filter(c=>c===null).length,'board');
   for(let i=0;i<n;i++){
    const v=fgView(i);require(i===seat||v.choices.length===0,'inactive leak');a.activeChoiceChecks++;
    require((i<2)===(Array.isArray(v.intel)),'private key leak');a.privateKeyChecks++;
   }
   if(actor.isBot){const delay=window.botPlayDelay({mode:'codenames',phase});a.delayRange=[Math.min(a.delayRange[0],delay),Math.max(a.delayRange[1],delay)];require(delay>=8000&&delay<=12000,'delay range');}
   if(phase==='Give a clue'){
    require(seat===t.team,'clue spymaster mismatch');require(choices.length===1,'clue move count');require(choices[0].label.startsWith('Use suggested clue · '),'suggested clue missing');
    a.clueTurns++;by.clueTurns++;if(actor.isBot)a.botClueTurns++;
    if(choices[0].label.includes('association'))a.fallbackAssociation++;
    if(iter===0&&starting===1&&a.firstBotClueExamples.length<10)a.firstBotClueExamples.push({n,seed,actor:seat,choice:choices[0].label,weight:choices[0].weight});
    if(seat===0&&iter%2===0){
     const stale=g.turn, toastN=telemetry.toasts.length;applyFamilyAction(actor.id,{type:'atelierClue',round:g.id,turn:g.turn,word:t.words.find((_,i)=>t.revealed[i]===null),count:1});
     require(g.turn===stale&&g.phase===phase&&telemetry.toasts.length===toastN+1,'uncovered word accepted');a.illegalRejected++;
     const oldB=telemetry.broadcasts,oldS=telemetry.schedules;
     applyFamilyAction(actor.id,{type:'atelierClue',round:g.id,turn:g.turn,word:'association',count:1});
     require(g.turn===stale+1&&telemetry.broadcasts===oldB+1&&telemetry.schedules===oldS+1,'manual dispatch failed');a.manualValid++;
    } else {choices[0].run();g.turn++}
    require(g.phase==='Guess a word'&&gameState.turnIndex>=2&&gameState.turnIndex%2===t.team&&!!t.clue,'clue did not advance');
   }else{
    a.guessTurns++;by.guessTurns++;if(actor.isBot)a.botGuessTurns++;
    require(seat>=2&&seat%2===t.team,'guess operative mismatch');
    const before=t.revealed.filter(c=>c!==null).length;const move=[...choices].sort((x,y)=>y.weight-x.weight)[0];
    move.run();g.turn++;require(t.revealed.filter(c=>c!==null).length===before+(move.label==='Guess'?1:0),'guess reveal wrong');
   }
  }
  require(gameState.status==='finished','would not finish');a.finished++;by.finished++;
 }
}
return a;
})()
`,c);
console.log(JSON.stringify(res,null,2));
