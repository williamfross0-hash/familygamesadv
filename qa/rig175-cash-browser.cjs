'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const out='rig175-cash-evidence',origin='http://127.0.0.1:8765';fs.mkdirSync(out,{recursive:true});
const report={scope:'Native Chromium, actual isolated FGBoardTable.surround renderer and CSS source; exact syncLocalMascots section, stub game-core drag helper/pose and synthetic tokens/names. Native status-drag.js actual interactions. No full game/auth/profile/native mascot pointer drag or production.',records:[],drag:[],errors:[]};
const snap=page=>page.evaluate(()=>{
 const rr=e=>{let r=e?.getBoundingClientRect();return r?[r.x,r.y,r.width,r.height]:null};
 const visible=e=>e?.getClientRects().length&&getComputedStyle(e).display!=='none';
 const seats=[...document.querySelectorAll('.fg-table-seat')].map(e=>{
  const r=rr(e),p=e.querySelector('.studio-pet>.seat-portrait'),text=[...e.querySelectorAll(':scope>.fg-seat-name,:scope>.fg-cash-total,:scope>.fg-seat-detail,:scope>.fg-bill-tray')].filter(visible).map(c=>({rect:rr(c),name:c.className,text:c.textContent,scroll:[c.scrollWidth,c.clientWidth,c.scrollHeight,c.clientHeight]}));
  const boxes=[...text.map(x=>x.rect),...(p?[rr(p)]:[])];
  const style=getComputedStyle(e),desc=e.hasAttribute('data-local-seat')?[...e.querySelectorAll('*')].map(c=>{const cs=getComputedStyle(c);return {tag:c.tagName,class:c.className,rect:rr(c),display:cs.display,visibility:cs.visibility,position:cs.position,margin:cs.margin,padding:cs.padding,overflow:cs.overflow,scroll:[c.scrollWidth,c.clientWidth,c.scrollHeight,c.clientHeight]}}):[];
  return {rect:r,p:rr(p),text,desc,css:{padding:style.padding,border:style.border,overflow:style.overflow,zoom:style.zoom,scroll:[e.scrollLeft,e.scrollTop]},grid:getComputedStyle(e).gridTemplateColumns,rows:getComputedStyle(e).gridTemplateRows,scroll:[e.scrollWidth,e.clientWidth,e.scrollHeight,e.clientHeight],local:e.hasAttribute('data-local-seat'),union:[Math.min(...boxes.map(b=>b[0])),Math.min(...boxes.map(b=>b[1])),Math.max(...boxes.map(b=>b[0]+b[2])),Math.max(...boxes.map(b=>b[1]+b[3]))]};
 });
 return {viewport:[innerWidth,innerHeight],screen:rr(document.querySelector('#screen-game')),screenScroll:[document.querySelector('#screen-game').scrollWidth,document.querySelector('#screen-game').scrollHeight],bodyScroll:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],seats,floating:rr(document.querySelector('.fg-local-mascot')),ghost:[...document.querySelectorAll('[data-fg-status-ghost]')].map(rr)};
});
function close(a,b,t=1.1){return Math.abs(a-b)<=t}
function inside(rect,outer,t=1.1){return rect[0]>=outer[0]-t&&rect[1]>=outer[1]-t&&rect[0]+rect[2]<=outer[0]+outer[2]+t&&rect[1]+rect[3]<=outer[1]+outer[3]+t}
function intersect(a,b){return Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0])>1&&Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1])>1}
function diagnostics(state){
 const local=state.seats.find(s=>s.local),p=local.p,f=state.floating,rect=local.rect;
 const problems=[];
 if(!inside(f,rect))problems.push('floating outside seat');
 if(local.text.some(e=>intersect(e.rect,f)))problems.push('floating intersects status');
 if(!close(p[2],f[2])||!close(p[3],f[3]))problems.push('placeholder size mismatch');
 if(!close(p[0],f[0])||!close(p[1],f[1]))problems.push('placeholder placement mismatch');
 if(state.seats.some(s=>s.scroll[0]>s.scroll[1]+1||s.scroll[2]>s.scroll[3]+1))problems.push('seat scroll extent');
 if(state.seats.some(s=>s.text.some(e=>!inside(e.rect,s.rect))))problems.push('text outside seat');
 if(state.seats.some(s=>!close(s.rect[2],rect[2])||!close(s.rect[3],rect[3])))problems.push('unequal seat dimensions');
 return problems;
}
(async()=>{const browser=await chromium.launch({headless:false,args:['--no-sandbox','--disable-background-networking','--disable-sync']});
 try{
 const context=await browser.newContext({viewport:{width:320,height:568},reducedMotion:'reduce'});await context.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());const page=await context.newPage();page.on('pageerror',e=>report.errors.push(String(e)));
 await page.goto(origin+'/status-cash-isolated-qa.html');
 for(const [width,height] of [[320,568],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1920,975]]){
  await page.setViewportSize({width,height});
  for(const mode of ['life','monopoly'])for(const seats of [2,8]){
   for(const variant of [true,false]){
    const id=[width+'x'+height,mode,seats,variant?'baseline':'candidate'].join('-');
    await page.evaluate(([m,n,v])=>fixture(m,n,true,v,'qa-'+m+'-'+n+'-'+v),[mode,seats,variant]);
    await page.waitForTimeout(120);const first=await snap(page);
    await page.evaluate(()=>syncLocalMascots());await page.waitForTimeout(120);
    const actual=await snap(page),problems=diagnostics(actual); const image=await page.locator('.fg-local-mascot img').evaluate(i=>[i.complete,i.naturalWidth]); if(!image[0]||image[1]<1)problems.push('mascot image failed load');
    report.records.push({id,first,actual,problems});console.log(id,problems.join(';')||'clean fixture');
    await page.screenshot({path:path.join(out,id+'.png')});fs.writeFileSync(path.join(out,id+'.json'),JSON.stringify({first,actual,problems},null,2));
   }
  }
 }
 // Native exact status portal drag + room reset on a synthetic Monopoly table.
 for(const mode of ['monopoly','life']){
  await page.evaluate(mode=>fixture(mode,2,true,false,'drag-a-'+mode),mode);await page.waitForTimeout(120);
  const initial=await snap(page),handle=page.locator('[data-local-seat] .fg-seat-name > strong[data-fg-status-handle]'),r=await handle.boundingBox();
  try{
    assert(r);await page.mouse.move(r.x+r.width/2,r.y+r.height/2);await page.mouse.down();await page.mouse.move(720,300,{steps:9});await page.mouse.up();await page.waitForTimeout(100);
    const moved=await snap(page);assert(moved.ghost.length>=2);
    assert.deepEqual(moved.floating,initial.floating,'status portal drag does not move mascot');
    assert.deepEqual(moved.seats.map(s=>s.rect),initial.seats.map(s=>s.rect),'seat boxes unchanged');
    await page.screenshot({path:path.join(out,mode+'-status-drag.png')});
    await page.evaluate(mode=>fixture(mode,2,true,false,'drag-a-'+mode),mode);await page.waitForTimeout(120);assert((await snap(page)).ghost.length>=2,'same room persists');
    await page.evaluate(mode=>fixture(mode,2,true,false,'drag-b-'+mode),mode);await page.waitForTimeout(120);assert.equal((await snap(page)).ghost.length,0,'room reset');
    // Exact local mascot keyboard + dblclick reset handler; pointer drag helper is stub.
    const mascot=page.locator('.fg-local-mascot'),before=(await snap(page)).floating;
    await mascot.focus();await page.keyboard.press('ArrowRight');await page.waitForTimeout(50);const after=(await snap(page)).floating;assert(close(after[0]-before[0],8));
    await mascot.dblclick();await page.waitForTimeout(50);assert.deepEqual((await snap(page)).floating,before);
    report.drag.push({mode,ok:true,initial,moved,keyboard:{before,after}});console.log('PASS actual native status drag/redraw/reset, mascot keyboard/reset',mode);
   }catch(e){report.drag.push({mode,ok:false,error:String(e.stack||e)});console.error('FAIL',mode,String(e));process.exitCode=1}
 }
 await context.close();
 }finally{await browser.close();fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));}
})().catch(e=>{report.errors.push(String(e.stack||e));fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));console.error(e);process.exitCode=1});
