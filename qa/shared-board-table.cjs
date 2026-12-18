const assert=require('assert');
class Node {constructor(tag){this.tag=tag;this.children=[];this.dataset={};this.style={setProperty:(k,v)=>this.style[k]=v};this.attrs={};}append(...nodes){for(const n of nodes){if(n.parent)n.parent.children=n.parent.children.filter(x=>x!==n);n.parent=this;this.children.push(n);}}setAttribute(k,v){this.attrs[k]=v;}}
global.window=global;global.document={createElement:t=>new Node(t)};
require('../shared-board.js');
for(let n=2;n<=8;n++)for(let mine=0;mine<n;mine++){
 const stage=new Node('stage'),board=new Node('board');stage.append(board);const players=Array.from({length:n},(_,i)=>({name:'P'+i,id:'player-'+i}));
 const shell=FGBoardTable.surround(stage,board,players,mine,0,(el,s)=>el.append(new Node('piece')),players.map((p,i)=>1500+i*187),[500,100,50,20,10,5,1]);
 const left=shell.children[0].children[0].children,right=shell.children[2].children[0].children;const seats=[...left,...right];assert.equal(left.length,Math.ceil(n/2));assert.equal(right.length,Math.floor(n/2));assert(left.length<=4&&right.length<=4);assert.equal(seats.length,n);assert.equal(new Set(seats.map(s=>s.dataset.seat)).size,n);assert.equal(left[0].dataset.seat,String(mine));assert.equal(shell.children[1].children[0],board);assert.equal(seats.filter(s=>s.attrs['aria-current']==='true').length,1);
 for(const seat of seats){assert.equal(seat.dataset.backOwner,players[Number(seat.dataset.seat)].id);const sum=seat.children[2].children.reduce((total,stack)=>{const [count,denom]=stack.title.split(' × $');return total+Number(count)*Number(denom.replaceAll(',',''));},0);assert.equal(sum,1500+Number(seat.dataset.seat)*187);}
}
for(const [cash,denoms] of [[1500,[500,100,50,20,10,5,1]],[100000,[100000,50000,20000,10000,5000,1000,500,100,50,20,10,5,1]]]){
 const parent=new Node('seat');FGBoardTable.stacks(parent,cash,denoms);assert(parent.children[1].children.length>=5);
 assert.equal(parent.children[1].children.reduce((sum,stack)=>{const [n,d]=stack.title.split(' × $');return sum+Number(n)*Number(d.replaceAll(',',''));},0),cash);
}
// Adopted strategy rows are bound to the same outer mascot seat.
{const players=[{id:'a',name:'A'},{id:'b',name:'B'}],rows=[new Node('row'),new Node('row')];const shell=FGBoardTable.surround(new Node('stage'),new Node('board'),players,1,0,null,null,null,{rows});assert.equal(shell.children[0].children[0].children[0].dataset.backOwner,'b');assert.equal(shell.children[0].children[0].children[0].children[0],rows[1]);}
console.log('PASS 35 seating/viewer combinations; balanced player rails, all seats and exact money denominations');
