'use strict';
const fs=require('node:fs'),{chromium,firefox}=require('playwright');
const engine=process.env.ENGINE||'chromium',out='rig184-reset-'+engine,origin='http://127.0.0.1:8765';fs.mkdirSync(out,{recursive:true});
const report={scope:'Real registered public table/disc renderer, synthetic state and shell; independent trusted desktop text reset test. Actual PR86 baseline vs reset listener, no touch-device acceptance.',engine,results:[],errors:[]};
const scan=()=>({physical:statusSnap().phys,overlays:[...document.querySelectorAll('[data-fg-status-overlay]')].map(e=>({key:e.getAttribute('data-fg-status-overlay'),rects:[...e.children].map(n=>{let r=n.getBoundingClientRect();return [r.x,r.y,r.width,r.height]})})),actions:[...actions],names:[...document.querySelectorAll('[data-fg-status-handle]')].filter(e=>e.matches('strong')).map(e=>{let r=e.getBoundingClientRect();return {name:e.textContent,rect:[r.x,r.y,r.width,r.height],hidden:e.hasAttribute('data-fg-status-source')}})});
const namePoint=(owner)=>{let row=document.querySelector('.extra-seat[data-back-owner="'+owner+'"],.fg-table-seat[data-back-owner="'+owner+'"]');let e=row?.querySelector('strong[data-fg-status-handle]');if(!e)return null;let r=e.getBoundingClientRect();for(let a of [.5,.2,.8])for(let b of [.5,.2,.8]){let x=r.x+r.width*a,y=r.y+r.height*b;if(document.elementFromPoint(x,y)?.closest('[data-fg-status-handle]')===e)return [x,y]}return null};
const rectEq=(x,y,t=.8)=>x&&y&&x.length===y.length&&x.every((v,i)=>Math.abs(v-y[i])<=t);
(async()=>{const browser=await (engine==='firefox'?firefox:chromium).launch({headless:false,args:engine==='chromium'?['--no-sandbox','--disable-background-networking']:[]});try{
const ctx=await browser.newContext({reducedMotion:'reduce'});await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());const p=await ctx.newPage();p.on('pageerror',e=>report.errors.push(String(e)));
for(const [w,h,scale] of [[1024,768,.750733],[1363,936,1],[1920,975,1]])for(const mode of ['thirtyone','ninetynine','connectfour','reversi'])for(const count of (['thirtyone','ninetynine'].includes(mode)?[2,8]:[2])){
 const id=[w+'x'+h,mode,count].join('-'),pair={id};await p.setViewportSize({width:w,height:h});
 for(const arm of ['parent','candidate']){
  await p.goto(origin+'/reset-'+arm+'.html?mode='+mode+'&count='+count+'&scale='+scale);await p.waitForFunction(()=>document.querySelector('.extra-seat strong[data-fg-status-handle],.fg-table-seat strong[data-fg-status-handle]'),null,{timeout:5000}).catch(()=>{});await p.waitForTimeout(180);
  const before=await p.evaluate(scan),first=await p.evaluate(namePoint,'local');if(!first){pair[arm]={before,error:'local hit missing',readiness:await p.evaluate(()=>({innerWidth,pointerFine:matchMedia('(pointer:fine)').matches,screen:screen.getBoundingClientRect().toJSON(),state:gameState.status,handles:document.querySelectorAll('[data-fg-status-handle]').length,local:localSeat()?.outerHTML.slice(0,1600)}))};await p.screenshot({path:out+'/'+id+'-'+arm+'-missing.png'});continue;}
  const drag=async (point,dest)=>{await p.mouse.move(...point);await p.mouse.down();await p.mouse.move(...dest,{steps:10});await p.mouse.up();await p.waitForTimeout(450)};
  await drag(first,[w*.42,h*.38]);const afterLocal=await p.evaluate(scan),second=await p.evaluate(namePoint,'bot1');if(!second){pair[arm]={before,afterLocal,error:'opponent hit missing'};continue}
  await drag(second,[w*.67,h*.58]);const both=await p.evaluate(scan);await p.screenshot({path:out+'/'+id+'-'+arm+'-both.png'});
  // Determine dragged local overlay by the previously observed key; double-click
  // its actual visible ghost center, never invoke page reset internals.
  const local=both.overlays.find(o=>o.key===afterLocal.overlays[0]?.key),r=local?.rects[0];
  if(!r){pair[arm]={before,afterLocal,both,error:'missing local ghost'};continue}
  await p.mouse.dblclick(r[0]+r[2]/2,r[1]+r[3]/2,{delay:80});await p.waitForTimeout(200);const reset=await p.evaluate(scan);
  await p.screenshot({path:out+'/'+id+'-'+arm+'-reset.png'});
  const other=both.overlays.find(o=>o.key!==local.key),still=reset.overlays.find(o=>o.key===other?.key);
  await p.evaluate(({mode,count})=>fixture(mode,count,'rig182-next'),{mode,count});await p.waitForTimeout(120);const room=await p.evaluate(scan);
  pair[arm]={before,afterLocal,both,reset,room,localReset:!reset.overlays.some(o=>o.key===local.key),opponentUnchanged:!!other&&!!still&&other.rects.length===still.rects.length&&other.rects.every((v,i)=>rectEq(v,still.rects[i])),physicalStationary:before.physical.length===reset.physical.length&&before.physical.every((v,i)=>rectEq(v[1],reset.physical[i][1])),noAction:before.actions.length===reset.actions.length,roomReset:room.overlays.length===0};
 }
 report.results.push(pair);fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2));
}
await ctx.close();
}finally{await browser.close();fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2))}
})().catch(e=>{report.errors.push(String(e.stack||e));fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2));process.exitCode=1});
