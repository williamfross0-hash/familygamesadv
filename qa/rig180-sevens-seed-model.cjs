function run(seed){
  function random(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
  let cards=Array.from({length:52},(_,i)=>({rank:2+i%13===14?1:2+i%13,suit:Math.floor(i/13)}));
  for(let i=cards.length-1;i>0;i--){let j=Math.floor(random()*(i+1));[cards[i],cards[j]]=[cards[j],cards[i]]}
   cards.reverse();let racks=Array.from({length:8},()=>[]); for(let i=0;i<cards.length;i++)racks[i%8].push(cards[i]);
  let turn=racks.findIndex(r=>r.some(c=>c.rank===7&&c.suit===1)), rows=[null,null,null,null], local=false;
  for(let i=0;i<250;i++){
    let r=racks[turn],first=rows.every(x=>!x);
    let k=r.findIndex(c=>{let row=rows[c.suit];return row?c.rank===row[0]-1||c.rank===row[1]+1:c.rank===7&&(!first||c.suit===1)});
    if(turn===0)local=true;
    if(k>=0){let c=r.splice(k,1)[0], row=rows[c.suit]||[7,7];rows[c.suit]=[Math.min(c.rank,row[0]),Math.max(c.rank,row[1])];if(local&&rows.some(x=>x&&x[1]-x[0]===12))return [i+1,rows];if(!r.length)return null;}
    turn=(turn+1)%8;
  }
}
for(let seed=1;seed<1000;seed++){let r=run(seed);if(r){console.log(seed,r);break;}}
