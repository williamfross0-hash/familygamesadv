'use strict';
// Final distinct gate additions only. Unmerged QA branch; fixture-only, no auth or app.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const output='frog-qa-evidence',root='http://127.0.0.1:8765',url=root+'/frog-rig169-equipped-preview.html?qa=rig169';
fs.mkdirSync(output,{recursive:true});
const report={scope:'Isolated candidate fixture only: actual Chromium browser visibility and uninterrupted captured playback; not physical devices/OS or ordinary equipped gameplay.',checks:[],started:new Date().toISOString()};
function result(name,ok,evidence){report.checks.push({name,ok,evidence});console.log(JSON.stringify({name,ok,evidence}));if(!ok)process.exitCode=1;}
async function test(name,fn){try{result(name,true,await fn())}catch(e){result(name,false,String(e.stack||e))}}
async function poll(page,fn,arg={},ms=7500){let until=Date.now()+ms;do{if(await page.evaluate(fn,arg)) return;await new Promise(r=>setTimeout(r,100));}while(Date.now()<until);throw Error('Timed out actual condition '+JSON.stringify(arg));}
const state=page=>page.evaluate(()=>({hidden:document.hidden,visibility:document.visibilityState,reduced:matchMedia('(prefers-reduced-motion:reduce)').matches,viewport:[innerWidth,innerHeight],cards:[...document.querySelectorAll('img.rank-creature')].map(im=>{let r=im.getBoundingClientRect();return{key:im.closest('[data-qa-card]').dataset.qaCard,rect:[r.x,r.y,r.width,r.height],src:im.getAttribute('src'),visible:im.dataset.motionVisible,mode:im.dataset.livingTempo,frameCount:im.dataset.frameCount,cycleMs:im.dataset.cycleMs,decoded:im.complete&&im.currentSrc===new URL(im.src,document.baseURI).href&&im.naturalWidth>0,natural:[im.naturalWidth,im.naturalHeight]}})}));
async function routes(page,poster=false){await poll(page,poster=>{const imgs=[...document.querySelectorAll('img.rank-creature')];return imgs.length===4&&imgs.every(im=>{let rank=im.closest('[data-qa-card]').dataset.rank,m=im.closest('#shop-cardfaces-grid')?'thumb':'game',src='living-actions/native/frog-repairs-rig166/frog-'+rank+'-'+m+(poster?'-still':'')+'.webp';return im.getAttribute('src')===src&&im.dataset.motionVisible===String(!poster)&&im.dataset.livingTempo===m&&im.complete&&im.currentSrc===new URL(src,document.baseURI).href&&im.naturalWidth===(m==='thumb'?96:256)&&im.naturalHeight===im.naturalWidth;});},poster)}
async function fixture(browser,video=false){const ctx=await browser.newContext({viewport:{width:1920,height:1080},deviceScaleFactor:1,...(video?{recordVideo:{dir:output,size:{width:1920,height:1080}}}:{})});await ctx.route('**/*',r=>new URL(r.request().url()).origin===root?r.continue():r.abort());let page=await ctx.newPage();await page.goto(url);await page.locator('#start').click();await routes(page,false);return{ctx,page}}
(async()=>{
 // No future user device/browser setting touched. Enable ordinary browser backgrounding by not adding Playwright disabling defaults.
 const browser=await chromium.launch({headless:false,args:['--no-sandbox'],ignoreDefaultArgs:['--disable-background-timer-throttling','--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding']});
 await test('Actual background/tab or OS window minimize lifecycle (no visibility override)',async()=>{
 const {ctx,page}=await fixture(browser),cdp=await ctx.newCDPSession(page);
 let other=null,windowId,method='tab-switch',observation;
 try{
  const original=await state(page);other=await ctx.newPage();await other.bringToFront();
  try{await poll(page,()=>document.hidden,{},3000);}
  catch{method='actual headed Chromium window minimized via native Browser window bounds';await page.bringToFront();const win=await cdp.send('Browser.getWindowForTarget');windowId=win.windowId;await cdp.send('Browser.setWindowBounds',{windowId,bounds:{windowState:'minimized'}});await poll(page,()=>document.hidden,{},6000);}
  await routes(page,true);observation=await state(page);assert.equal(observation.hidden,true);assert.equal(observation.visibility,'hidden');
  if(windowId!==undefined){await cdp.send('Browser.setWindowBounds',{windowId,bounds:{windowState:'normal'}});windowId=undefined;}
  if(other){await other.close();other=null;}await page.bringToFront();await poll(page,()=>!document.hidden,{},6000);await routes(page,false);return{method,original,background:observation,restored:await state(page)};
 }finally{if(windowId!==undefined)await cdp.send('Browser.setWindowBounds',{windowId,bounds:{windowState:'normal'}}).catch(()=>{});if(other)await other.close().catch(()=>{});await ctx.close();}
 });
 for(const [g,m] of [[64,35],[112,56],[256,96]])await test('Clean actual uninterrupted playback recording '+g+'/'+m,async()=>{
  const {ctx,page}=await fixture(browser,true);let v=page.video(),start,end,begin,finish;
  try{
   await page.locator('#gameSize').selectOption(String(g));await page.locator('#thumbSize').selectOption(String(m));await routes(page,false);
   start=await state(page);assert.equal(start.hidden,false);assert.ok(start.cards.every(c=>{let r=c.rect;return r[2]===(c.mode==='game'?g:m)&&r[0]>=0&&r[1]>=0&&r[0]+r[2]<=1920&&r[1]+r[3]<=1080;}));
   // This uninterrupted interval has NO clip screenshots, DOM mutations, viewport changes or test clicks.
   begin=Date.now();await new Promise(r=>setTimeout(r,7800));finish=Date.now();await routes(page,false);end=await state(page);assert.equal(end.hidden,false);
   assert.deepEqual(start.cards.map(c=>c.rect),end.cards.map(c=>c.rect));assert.ok(finish-begin>=7800);
  }finally{await ctx.close();}
  const name='uninterrupted-'+g+'-'+m+'.webm';await v.saveAs(path.join(output,name));await v.delete();
  return {file:name,quietDurationMs:finish-begin,capturedVideoBytes:fs.statSync(path.join(output,name)).size,start,end,qualification:'Visual inspection of recorded actual playback is separate; browser and source readiness verified before/after; no screenshot-induced reframe during interval.'};
 });
 await browser.close();
})().catch(e=>result('top-level',false,String(e.stack||e))).finally(()=>{report.finished=new Date().toISOString();fs.writeFileSync(path.join(output,'final-report.json'),JSON.stringify(report,null,2));console.log('FINAL TOTAL',report.checks.length,'FAILED',report.checks.filter(x=>!x.ok).length)});
