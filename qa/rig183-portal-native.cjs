'use strict';
const fs=require('node:fs'),path=require('node:path'),{chromium,firefox}=require('playwright');
const engine=process.env.ENGINE||'chromium',out='rig183-portal-'+engine,origin='http://127.0.0.1:8765';fs.mkdirSync(out,{recursive:true});
const report={engine,scope:'Current DEV PR86 exact runtime; action reachability full enabled-button native hit scan. Actual native public table-games original renderFamily (registration UI stub only) + disc-games registered callbacks, actual shared-board and styles, default board art; synthetic state/core card/deck helpers and action collector, not gameplay. Parent original vs exact PR86 patched JS. Native Chromium+Firefox desktop, Chromium emulated coarse touch CDP; no physical devices.',pairs:[],touch:[],errors:[]};
const same=(a,b,t=.5)=>a&&b&&a.length===b.length&&a.every((x,i)=>Math.abs(x-b[i])<=t);
const rel=(r,b)=>[r[0]-b[0],r[1]-b[1],r[2],r[3]];
function diagnostics(a,b){return a.source.map((s,i)=>{const g=b.ghost[i],v=g?.visual;return {name:s.text,sourceZoom:s.currentZoom,actualCSSZoom:s.cssZoom,visualZoom:v?.currentZoom??null,sourceLines:s.ink.length,ghostLines:v?.ink.length??null,wrapperSize:same(s.rect.slice(2),g?.wrapper.slice(2)),visualSize:same(s.rect.slice(2),v?.rect.slice(2)),inkMatch:!!v&&s.ink.length===v.ink.length&&s.ink.every((r,j)=>same(rel(r,s.rect),rel(v.ink[j],g.wrapper),1))}})}
const physical=(a,b)=>a.phys.length===b.phys.length&&a.phys.every((x,i)=>same(x[1],b.phys[i][1],.5));
const actPoint=()=>{let results=[];for(const el of document.querySelectorAll('#screen-game button:not(:disabled)')){let r=el.getBoundingClientRect(),samples=[];for(const fx of [.5,.2,.8])for(const fy of [.5,.2,.8]){let x=r.x+r.width*fx,y=r.y+r.height*fy;if(x<0||x>=innerWidth||y<0||y>=innerHeight)continue;let h=document.elementFromPoint(x,y);if(h?.closest('button')===el){samples.push([x,y]);break}}results.push({text:el.textContent,cls:el.className,rect:[r.x,r.y,r.width,r.height],point:samples[0]||null});}let a=results.find(e=>e.point&&/disc-cell|castle-action|castle-card/.test(e.cls))||results.find(e=>e.point);return {point:a?.point||null,target:a||null,all:results}};
const handlePoint=()=>{let el=localSeat().querySelector('strong[data-fg-status-handle]');if(!el)return null;let r=el.getBoundingClientRect();for(const f of [.2,.5,.8])for(const fy of [.5,.2,.8]){let x=r.x+r.width*f,y=r.y+r.height*fy;if(document.elementFromPoint(x,y)?.closest('[data-fg-status-handle]')===el)return [x,y]}return null};
(async()=>{const browser=await (engine==='firefox'?firefox:chromium).launch({headless:false,args:engine==='chromium'?['--no-sandbox','--disable-background-networking','--disable-sync']:[]});try{
 const ctx=await browser.newContext({viewport:{width:1024,height:768},reducedMotion:'reduce'});await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
 const page=await ctx.newPage();page.on('pageerror',e=>report.errors.push(String(e)));
 for(const p of [{w:1024,h:768,scale:.750733},{w:1024,h:768,scale:1},{w:1363,h:936,scale:1},{w:1920,h:975,scale:1}])for(const mode of ['thirtyone','ninetynine','connectfour','reversi'])for(const count of (mode==='thirtyone'||mode==='ninetynine'?[2,8]:[2])){
  const id=[p.w+'x'+p.h,p.scale,mode,count].join('-'),pair={id,case:{...p,mode,count}};
  await page.setViewportSize({width:p.w,height:p.h});
  for(const arm of ['parent','candidate']){
   const query=new URLSearchParams({mode,count,scale:p.scale});
   await page.goto(origin+'/portal-'+arm+'.html?'+query,{waitUntil:'load'});await page.waitForTimeout(150);
   await page.waitForFunction(()=>!!localSeat().querySelector('strong[data-fg-status-handle]'),{}, {timeout:3000}).catch(()=>{});
   const snap=()=>page.evaluate(()=>statusSnap()),before=await snap(),hit=await page.evaluate(handlePoint);
   if(!hit){pair[arm]={before,hit:null};continue;}
   await page.screenshot({path:path.join(out,id+'-'+arm+'-before.png')});
   const dest=[Math.min(p.w-40,hit[0]+155),Math.min(p.h-40,Math.max(40,hit[1]+(hit[1]<p.h/2?85:-85)))];
   await page.mouse.move(...hit);await page.mouse.down();await page.mouse.move(...dest,{steps:12});await page.mouse.up();await page.waitForTimeout(120);
   const moved=await snap();await page.screenshot({path:path.join(out,id+'-'+arm+'-moved.png')});
   const click=await page.evaluate(actPoint);if(click.point)await page.mouse.click(...click.point);const afterAction=await snap();
   await page.evaluate(({mode,count})=>fixture(mode,count,'rig182-a'),{mode,count});await page.waitForTimeout(120);const redraw=await snap();
   await page.evaluate(({mode,count})=>fixture(mode,count,'rig182-next'),{mode,count});await page.waitForTimeout(120);const reset=await snap();
   pair[arm]={before,hit,dest,moved,redraw,reset,diag:diagnostics(before,moved),redrawDiag:diagnostics(before,redraw),physicalSame:physical(before,moved)&&physical(before,redraw)&&physical(before,reset),positionPersists:moved.ghost.length===before.source.length&&moved.ghost.every((g,i)=>same(g.wrapper,redraw.ghost[i]?.wrapper,1)),roomReset:reset.ghost.length===0,actionPoint:click,actionDispatched:afterAction.actions.length-before.actions.length};
  }
  report.pairs.push(pair);fs.writeFileSync(path.join(out,id+'.json'),JSON.stringify(pair,null,2));
 }
 await ctx.close();
 if(engine==='chromium'){
 const touch=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:1,reducedMotion:'reduce'});await touch.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
 const page=await touch.newPage(),cdp=await touch.newCDPSession(page);page.on('pageerror',e=>report.errors.push(String(e)));
 for(const p of [{w:390,h:844},{w:844,h:390},{w:1024,h:768}])for(const mode of ['thirtyone','ninetynine','connectfour','reversi']){
  const count=2,id=['touch',p.w+'x'+p.h,mode,count].join('-'),item={id};await page.setViewportSize({width:p.w,height:p.h});
  for(const arm of ['parent','candidate']){
   await page.goto(origin+'/portal-'+arm+'.html?'+new URLSearchParams({mode,count,scale:1}),{waitUntil:'load'});await page.waitForTimeout(150);
   const snap=()=>page.evaluate(()=>statusSnap()),before=await snap(),r=before.source[0].rect,x=r[0]+r[2]/2,y=r[1]+r[3]/2;
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
   for(let k=1;k<=5;k++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+k*8,y:y+k*3}]});
   await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(120);
   const moved=await snap(),click=await page.evaluate(actPoint);if(click.point)await page.touchscreen.tap(...click.point);const afterAction=await snap();
   item[arm]={before,moved,afterAction,noGhost:!moved.ghost.length,physicalSame:physical(before,moved),actionPoint:click,actionDispatched:afterAction.actions.length-before.actions.length};
   await page.screenshot({path:path.join(out,id+'-'+arm+'.png')});
  }
  report.touch.push(item);fs.writeFileSync(path.join(out,id+'.json'),JSON.stringify(item,null,2));
 }
 await touch.close();
 }
}finally{await browser.close();fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2))}})().catch(e=>{report.errors.push(String(e.stack||e));fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));console.error(e);process.exitCode=1});
