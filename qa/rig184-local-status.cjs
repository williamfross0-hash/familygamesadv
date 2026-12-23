'use strict';
const {chromium,firefox}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const engine=process.env.ENGINE||'chromium',o='rig184-local-status-'+engine;fs.mkdirSync(o,{recursive:true});
(async()=>{const b=await({chromium,firefox})[engine].launch({headless:false});const results=[];try{
for(const [W,H] of [[320,568],[568,320],[390,844],[651,700],[1024,768],[1920,975]])for(const count of [2,8])for(const mode of ['thirtyone','ninetynine']){
 const id=[W,H,count,mode].join('-'),row={id};for(const arm of ['parent','candidate']){
  const c=await b.newContext({viewport:{width:W,height:H}}),p=await c.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(String(e)));
  try{await p.goto('http://127.0.0.1:8765/local-'+arm+'.html?mode='+mode+'&count='+count);await p.waitForTimeout(120);
   const s=await p.evaluate(()=>{
    const rect=e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]},hit=e=>{const [x,y,w,h]=rect(e),q=document.elementFromPoint(x+w/2,y+h/2);return !!q&&e.contains(q)};
    const own=localSeat(),other=[...document.querySelectorAll('.extra-seat')].filter(e=>e!==own);
    return {localHand:own.querySelectorAll('.nn-hand .counted-deck').length,localCount:own.querySelector('.nn-card-count')?.textContent,localName:own.querySelector('.nn-name')?.textContent,botHands:other.map(e=>e.querySelectorAll('.nn-hand .counted-deck').length),botRects:other.map(e=>[...e.querySelectorAll('.nn-hand .counted-deck')].map(rect)),publicRack:[...document.querySelectorAll('#card-hand-dock .castle-card')].map(rect),actions:[...document.querySelectorAll('#card-hand-dock button:not([disabled])')].map(e=>({text:e.textContent,rect:rect(e),hit:hit(e)})),scroll:[screen.scrollHeight,screen.clientHeight,screen.scrollWidth,screen.clientWidth]};
   });
   await p.screenshot({path:path.join(o,id+'-'+arm+'.png')});
   s.errors=errors;row[arm]=s;
   const visible=await p.evaluate(()=>{const e=[...document.querySelectorAll('#card-hand-dock button:not([disabled])')].find(e=>{const r=e.getBoundingClientRect(),q=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return q&&e.contains(q)});if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]});
   if(visible){await p.mouse.click(...visible);s.actionCallback=await p.evaluate(()=>actions.length);}else s.actionCallback=0;
  }catch(e){row[arm]={error:String(e)};process.exitCode=1;}
  finally{await c.close();}
 }
 const a=row.parent,d=row.candidate;
 row.ok=!a.error&&!d.error&&!a.errors.length&&!d.errors.length&&a.localHand===1&&d.localHand===0&&d.localCount===a.localCount&&d.localName===a.localName&&d.botHands.length===count-1&&d.botHands.every(n=>n===1)&&JSON.stringify(a.botRects.map(x=>x.map(r=>r.slice(2))))===JSON.stringify(d.botRects.map(x=>x.map(r=>r.slice(2))))&&JSON.stringify(a.publicRack.map(r=>r.slice(2)))===JSON.stringify(d.publicRack.map(r=>r.slice(2)));
 if(!row.ok)process.exitCode=1;console.log(id,row.ok,a.localHand,d.localHand,a.actionCallback,d.actionCallback);results.push(row)
}
}finally{await b.close();fs.writeFileSync(path.join(o,'report.json'),JSON.stringify(results,null,2))}})().catch(e=>{console.error(e);process.exitCode=1});
