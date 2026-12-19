const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const source=read('shop-studio.js'),helper=source.slice(source.indexOf('  function orderPlayerSeats('),source.indexOf('  function decorate(){'));
let screen={dataset:{pieceType:'crazyeights'},querySelectorAll(){return []}};
const context=vm.createContext({$:()=>screen,getComputedStyle:p=>p.style,myPlayerId:'',Map,Set});
vm.runInContext(helper,context);
let cases=0;
for(const style of [{display:'flex',flexDirection:'row'},{display:'flex',flexDirection:'column'},{display:'grid',gridAutoFlow:'row',gridTemplateColumns:'100px 100px'},{display:'grid',gridAutoFlow:'row',gridTemplateColumns:'100px'}]){
 const expected=style.flexDirection==='column'||style.gridTemplateColumns==='100px'?'last':'first';
 for(let n=2;n<=8;n++)for(let i=0;i<n;i++){
  const parent={style,tagName:'DIV',closest:()=>null},players=Array.from({length:n},(_,j)=>({tagName:'DIV',parentElement:parent,dataset:{}}));
  context.myPlayerId=String(i);const groups=new Map(players.map((p,j)=>[String(j),new Set([p])]));
  context.orderPlayerSeats(groups);assert.equal(players[i].dataset.fgSeatOrder,expected);
  for(let j=0;j<n;j++)if(j!==i)assert.equal(players[j].dataset.fgSeatOrder,undefined);
  cases++;
 }
}
for(const board of [true,false]){
 screen.dataset.pieceType=board?'chess':'tile';
 const parent={style:{display:'flex',flexDirection:'row'},tagName:'DIV',closest:()=>board?{}:null},players=[0,1].map(()=>({tagName:'DIV',parentElement:parent,dataset:{}}));
 context.myPlayerId='0';context.orderPlayerSeats(new Map(players.map((p,j)=>[String(j),new Set([p])])));
 assert.equal(players[0].dataset.fgSeatOrder,undefined);
}
assert.match(read('shop-studio.css'),/\[data-fg-seat-order="first"\]\{order:-1!important\}/);
assert.match(read('shop-studio.css'),/\[data-fg-seat-order="last"\]\{order:1!important\}/);
assert.doesNotMatch(read('play-design.css'),/crazyeights[^\n]+data-local-pet[^\n]+order:1/);
assert.match(read('craps.js'),/seat\.dataset\.fgSeatOwner=String\(gameState\.players\[j\]\.id\)/);
screen.dataset.pieceType='crazyeights';
for(const n of [5,6,7,8]){
 const parent={style:{display:'grid',gridAutoFlow:'row',gridTemplateColumns:'100px 100px'},tagName:'DIV',closest:()=>null};
 const players=Array.from({length:n},(_,j)=>({tagName:'DIV',parentElement:parent,dataset:{},style:{setProperty(k,v){this.rank=Number(v)}},getBoundingClientRect(){return {top:Math.floor(j/2)*50,bottom:Math.floor(j/2)*50+45}}}));
 parent.children=players;context.myPlayerId='1';context.orderPlayerSeats(new Map(players.map((p,j)=>[String(j),new Set([p])])));
 assert.equal(players[1].style.rank,Math.floor((n-1)/2)*2);
}
console.log('PASS '+cases+' player-relative layouts; tile and board rail ordering preserved');
