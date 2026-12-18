const assert=require('assert');
class Node {constructor(tag){this.tag=tag;this.children=[];this.dataset={};this.style={setProperty:(k,v)=>this.style[k]=v};this.attrs={};}append(...nodes){for(const n of nodes){if(n.parent)n.parent.children=n.parent.children.filter(x=>x!==n);n.parent=this;this.children.push(n);}}setAttribute(k,v){this.attrs[k]=v;}}
global.window=global;global.document={createElement:t=>new Node(t)};
require('../shared-board.js');
for(let n=2;n<=8;n++)for(let mine=0;mine<n;mine++){
 const stage=new Node('stage'),board=new Node('board');stage.append(board);const players=Array.from({length:n},(_,i)=>({name:'P'+i}));
 const shell=FGBoardTable.surround(stage,board,players,mine,0,(el,s)=>el.append(new Node('piece')),players.map((p,i)=>1500+i*187),[500,100,50,20,10,5,1]);
 const seats=shell.children.slice(0,4).flatMap(x=>x.children);assert.equal(seats.length,n);assert.equal(new Set(seats.map(s=>s.dataset.seat)).size,n);assert.equal(shell.children[3].children[0].dataset.seat,String(mine));assert.equal(shell.children[4].children[0],board);assert.equal(seats.filter(s=>s.attrs['aria-current']==='true').length,1);
 for(const seat of seats){const sum=seat.children[2].children.reduce((total,stack)=>{const [count,denom]=stack.title.split(' × $');return total+Number(count)*Number(denom.replaceAll(',',''));},0);assert.equal(sum,1500+Number(seat.dataset.seat)*187);}
}
for(const [cash,denoms] of [[1500,[500,100,50,20,10,5,1]],[100000,[100000,50000,20000,10000,5000,1000,500,100,50,20,10,5,1]]]){
 const parent=new Node('seat');FGBoardTable.stacks(parent,cash,denoms);assert(parent.children[1].children.length>=5);
 assert.equal(parent.children[1].children.reduce((sum,stack)=>{const [n,d]=stack.title.split(' ×  seating/viewer combinations; all player seats and exact money denominations');
);return sum+Number(n)*Number(d.replaceAll(',',''));},0),cash);
}
console.log('PASS 35 seating/viewer combinations; all player seats and exact money denominations');
