'use strict';
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path');
const out='rig184-battleship-native';fs.mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch({headless:false,args:['--no-sandbox']}),rows=[];try{
for(const [W,H] of [[320,568],[568,320],[390,844],[651,700],[1024,768],[1920,975]]){
 const row={W,H};for(const arm of ['parent','candidate']){
  const c=await b.newContext({viewport:{width:W,height:H}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));
  try{await p.goto('http://127.0.0.1:8765/fleet-'+arm+'.html');await p.waitForTimeout(120);
   const initial=await p.evaluate(()=>snap());await p.screenshot({path:path.join(out,W+'-'+H+'-'+arm+'-target.png')});
   for(const i of [0,99])if(initial.cells[i].hit&&!initial.cells[i].disabled){const [x,y,w,h]=initial.cells[i].rect;await p.mouse.click(x+w/2,y+h/2);}
   const after=await p.evaluate(()=>snap()), toggle=p.getByRole('button',{name:'Show my fleet'});const tb=await toggle.boundingBox();const toggleHit=await p.evaluate(({x,y,width,height})=>document.elementFromPoint(x+width/2,y+height/2)?.closest('button')?.textContent==='Show my fleet',tb);
   let own=null,back=null;
   if(toggleHit){await p.mouse.click(tb.x+tb.width/2,tb.y+tb.height/2);own=await p.evaluate(()=>snap());await p.screenshot({path:path.join(out,W+'-'+H+'-'+arm+'-own.png')});
   const t=p.getByRole('button',{name:'Show target sea'}),bb=await t.boundingBox();if(bb){await p.mouse.click(bb.x+bb.width/2,bb.y+bb.height/2);back=await p.evaluate(()=>snap())}}
   row[arm]={initial,after,own,back,toggleHit,errors};
  }catch(e){row[arm]={error:String(e),errors};process.exitCode=1;}finally{await c.close()}
 }
 const d=row.candidate;row.ok=!d.error&&!d.errors.length&&d.initial.cells.length===100&&d.initial.labels.length===20&&d.after.actions.length===2&&d.own?.hulls.length===5&&d.own.cells.every(e=>e.disabled)&&d.back?.cells.length===100;
 if(!row.ok)process.exitCode=1;rows.push(row);console.log(W,H,row.ok,d.after?.actions.length,!!d.own,d.initial?.labels.length);
}
}finally{await b.close();fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(rows,null,2));}})().catch(e=>{console.error(e);process.exitCode=1});
