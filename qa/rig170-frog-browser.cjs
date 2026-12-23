'use strict';
// Isolated fixture acceptance only. Does not load normal app, profile, encrypted code or auth keys.
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const out = 'frog-qa-evidence';
fs.mkdirSync(out,{recursive:true});
const root='http://127.0.0.1:8765';
const pagePath='/frog-rig169-equipped-preview.html';
const scope='Playwright Chromium responsive viewport and browser reduced-motion emulation, isolated synthetic fixture; NOT physical devices, OS settings, ordinary equipped gameplay, normal runtime activation or production acceptance.';
let report={scope,started:new Date().toISOString(),checks:[],failures:[],notes:[]};
const add=(name,ok,evidence)=>{const item={name,ok,evidence};report.checks.push(item);if(!ok)report.failures.push(item);console.log(JSON.stringify(item));};
async function check(name,fn){try{add(name,true,await fn());}catch(e){add(name,false,String(e.stack||e));}}
const info=page=>page.evaluate(()=>{
 const g=document.querySelector('#readout'),off=document.querySelector('#offreadout');
 return {viewport:[innerWidth,innerHeight],dpr:devicePixelRatio,hidden:document.hidden,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,gate:document.querySelector('#gateMessage').textContent,
 cards:[...document.querySelectorAll('img.rank-creature')].map(im=>{
 const r=im.getBoundingClientRect();return {card:im.closest('[data-qa-card]')?.dataset.qaCard,placement:im.closest('dialog')?'modal':im.closest('#shop-cardfaces-grid')?'compact':'game',rank:im.closest('[data-qa-card]')?.dataset.rank,rect:[r.x,r.y,r.width,r.height],visible:im.dataset.motionVisible,tempo:im.dataset.livingTempo,src:im.getAttribute('src'),decoded:im.complete&&im.currentSrc===new URL(im.src,document.baseURI).href&&im.naturalWidth>0,natural:[im.naturalWidth,im.naturalHeight],frames:im.dataset.frameCount,cycle:im.dataset.cycleMs};
 }),readout:g?.innerText,offreadout:off?.innerText,scroll:[scrollX,scrollY],extent:[document.documentElement.scrollWidth,document.documentElement.scrollHeight]};
});
async function poll(page,fn,arg,timeout=7500){
 const until=Date.now()+timeout;
 do {if(await page.evaluate(fn,arg))return true;await new Promise(r=>setTimeout(r,100));} while(Date.now()<until);
 throw Error('Timed out reading actual page state: '+JSON.stringify(arg));
}
async function waitRoute(page,selector,poster,mode,expectedVisible=!poster){
 await poll(page,({selector,poster,mode,expectedVisible})=>{
 const images=[...document.querySelectorAll(selector+' img.rank-creature')];
 return images.length===2&&images.every(im=>{
 const rank=im.closest('[data-qa-card]').dataset.rank,d=im.dataset;
 const want='living-actions/native/frog-repairs-rig166/frog-'+rank+'-'+mode+(poster?'-still':'')+'.webp';
 return d.livingTempo===mode&&d.motionVisible===String(expectedVisible)&&im.getAttribute('src')===want&&im.complete&&im.currentSrc===new URL(want,document.baseURI).href&&im.naturalWidth===(mode==='thumb'?96:256)&&im.naturalHeight===im.naturalWidth&&d.frameCount==='26'&&d.cycleMs===(mode==='thumb'?'2300':'1430');
 });},{selector,poster,mode,expectedVisible});
}
(async()=>{
 let browser=await chromium.launch({headless:process.env.HEADED!=='1',args:['--no-sandbox']});
 const context=await browser.newContext({viewport:{width:1366,height:936},deviceScaleFactor:1,recordVideo:{dir:out,size:{width:1366,height:936}}});
 // No off-origin request; no credentials, no external account or persistence service.
 await context.route('**/*',route=>{const u=new URL(route.request().url());return u.origin===root?route.continue():route.abort();});
 let page=await context.newPage();
 let captured=[];
 page.on('request',r=>captured.push(r.url()));
 page.on('pageerror',e=>report.notes.push('Page error: '+String(e)));
 await check('wrong and absent query do not start or request candidate scripts/art',async()=>{
 for(const query of ['', '?qa=wrong']){captured.length=0;await page.goto(root+pagePath+query);assert.equal(await page.locator('#start').isVisible(),false);assert.equal(await page.locator('img.rank-creature').count(),0);assert.equal(captured.filter(u=>/frog-rig169-preview-|frog-repairs-rig166/.test(u)).length,0);}
 return '2 query cases, no candidate requests';
 });
 await check('exact query requires explicit Start — no candidate resources pre-start',async()=>{
 captured.length=0;await page.goto(root+pagePath+'?qa=rig169');assert.equal(await page.locator('#start').isVisible(),true);assert.equal(await page.locator('img.rank-creature').count(),0);
 assert.equal(captured.filter(u=>/frog-rig169-preview-|frog-repairs-rig166/.test(u)).length,0);return {preStartRequests:captured};
 });
 await check('actual candidate decorator default game64/compact35',async()=>{
 await page.locator('#start').click();await waitRoute(page,'#game-grid',false,'game');await waitRoute(page,'#shop-cardfaces-grid',false,'thumb');let v=await info(page);assert.ok(v.cards.every(c=>c.rect[2]===(c.tempo==='game'?64:35)));await page.screenshot({path:path.join(out,'default-actual.png')});return v;
 });
 await check('native runtime actual loops game112/compact56 and timing sample',async()=>{
 await page.locator('#gameSize').selectOption('112');await page.locator('#thumbSize').selectOption('56');
 await waitRoute(page,'#game-grid',false,'game');await waitRoute(page,'#shop-cardfaces-grid',false,'thumb');
 const bounds=await page.locator('#game-grid').boundingBox(), compact=await page.locator('#shop-cardfaces-grid').boundingBox();
 const clip={x:Math.floor(Math.min(bounds.x,compact.x)),y:Math.floor(bounds.y),width:Math.ceil(Math.max(bounds.x+bounds.width,compact.x+compact.width)-Math.min(bounds.x,compact.x)),height:Math.ceil(compact.y+compact.height-bounds.y)};
 await page.screenshot({path:path.join(out,'loop-enlarged.png')});
 const t0=Date.now(),times=[],hashes=[];let i=0;
 // Capture actual rendered pixels in sequential screenshot series, no frame injection.
 while(Date.now()-t0<7000&&i<145){const a=Date.now();const buf=await page.screenshot({clip,animations:'allow',path:path.join(out,'actual-loop-'+String(i).padStart(3,'0')+'.png')});times.push(Date.now()-t0);hashes.push(require('node:crypto').createHash('sha256').update(buf).digest('hex'));i++;if(Date.now()-a<45) await new Promise(r=>setTimeout(r,45-(Date.now()-a)));}
 const deltas=times.slice(1).map((v,k)=>v-times[k]);const duration=times[times.length-1]-times[0],unique=new Set(hashes).size;
 assert.ok(duration>4600&&unique>=8);return {durationMs:duration,frames:i,distinct:unique,maxGapMs:Math.max(...deltas),medianGapMs:deltas.sort((a,b)=>a-b)[Math.floor(deltas.length/2)],rawCapturedAt:times,geometry:await info(page),qualification:'Actual screenshots and continuous browser recording, not frame-accurate seam certification; inspect artifact visual sequences separately.'};
 });
 await check('native source-size game256 and compact96 actual rendered samples',async()=>{
 await page.setViewportSize({width:1920,height:1080});await page.locator('#gameSize').selectOption('256');await page.locator('#thumbSize').selectOption('96');
 await waitRoute(page,'#game-grid',false,'game');await waitRoute(page,'#shop-cardfaces-grid',false,'thumb');let v=await info(page);assert.ok(v.cards.every(c=>c.rect[2]===(c.tempo==='game'?256:96)));
 const hashes=[];const start=Date.now();let i=0;while(Date.now()-start<4800&&i<50){let b=await page.screenshot({path:path.join(out,'source-size-'+String(i++).padStart(2,'0')+'.png'),animations:'allow'});hashes.push(require('node:crypto').createHash('sha256').update(b).digest('hex'));}
 assert.ok(new Set(hashes).size>=5);return {geometry:v,sampledFrames:i,unique:new Set(hashes).size,durationMs:Date.now()-start};
 });
 await page.setViewportSize({width:1366,height:936});await page.locator('#gameSize').selectOption('112');await page.locator('#thumbSize').selectOption('56');
 await check('physical scroll all samples offscreen and return',async()=>{
 await page.locator('#offscreen').click();await waitRoute(page,'#game-grid',true,'game');await waitRoute(page,'#shop-cardfaces-grid',true,'thumb');let gone=await info(page);
 assert.ok(gone.cards.every(c=>c.rect[1]+c.rect[3]<=0||c.rect[1]>=gone.viewport[1]));await page.screenshot({path:path.join(out,'offscreen-poster.png')});
 await page.locator('#return').click();await waitRoute(page,'#game-grid',false,'game');await waitRoute(page,'#shop-cardfaces-grid',false,'thumb');return {gone,returned:await info(page)};
 });
 await check('hide group mount and restore',async()=>{
 await page.locator('#hideGame').check();await waitRoute(page,'#game-grid',true,'game');let hidden=await info(page);assert.ok(hidden.cards.filter(c=>c.placement==='game').every(c=>c.rect[2]===0&&c.rect[3]===0));
 await page.locator('#hideGame').uncheck();await waitRoute(page,'#game-grid',false,'game');return {hidden,restored:await info(page)};
 });
 await check('modal background poster and modal native, close resumes',async()=>{
 await page.locator('#showModal').click();await waitRoute(page,'#game-grid',true,'game');await waitRoute(page,'#shop-cardfaces-grid',true,'thumb');await waitRoute(page,'#modal-grid',false,'game');let modal=await info(page);await page.screenshot({path:path.join(out,'modal.png')});await page.locator('#closeModal').click();await waitRoute(page,'#game-grid',false,'game');await waitRoute(page,'#shop-cardfaces-grid',false,'thumb');assert.equal(await page.locator('#modal-grid img').count(),0);return {modal,restored:await info(page)};
 });
 // Always close a still-open modal after a failure so independent checks can proceed.
 if(await page.locator('#modal').evaluate(e=>e.open)) await page.locator('#closeModal').click();
 await check('actual tempo swap and remount mode-specific route',async()=>{
 let initial=await info(page);await page.locator('#swap').click();await waitRoute(page,'#game-grid',false,'game');await waitRoute(page,'#shop-cardfaces-grid',false,'thumb');let swapped=await info(page);assert.ok(swapped.cards.filter(c=>c.placement==='game').every(c=>c.card.startsWith('compact-')));await page.locator('#remount').click();await waitRoute(page,'#game-grid',false,'game');await waitRoute(page,'#shop-cardfaces-grid',false,'thumb');let remounted=await info(page);assert.ok(remounted.cards.filter(c=>c.placement==='game').every(c=>c.card.startsWith('game-')));return {initial,swapped,remounted};
 });
 await check('real Chromium reduced-motion browser emulation (not physical OS)',async()=>{
 await page.emulateMedia({reducedMotion:'reduce'});await waitRoute(page,'#game-grid',true,'game',true);await waitRoute(page,'#shop-cardfaces-grid',true,'thumb',true);let reduced=await info(page);assert.equal(reduced.reduced,true);await page.screenshot({path:path.join(out,'reduced-browser-emulation.png')});const crop=await page.locator('#game-grid').boundingBox(),h=v=>require('node:crypto').createHash('sha256').update(v).digest('hex');const a=h(await page.screenshot({clip:crop}));await new Promise(r=>setTimeout(r,750));const b=h(await page.screenshot({clip:crop}));assert.equal(a,b,'Reduced-motion game pixels unchanged over 750ms');
 await page.emulateMedia({reducedMotion:'no-preference'});await waitRoute(page,'#game-grid',false,'game');await waitRoute(page,'#shop-cardfaces-grid',false,'thumb');let restored=await info(page);assert.equal(restored.reduced,false);return {reduced,restored};
 });
 await check('actual browser visibility background and restore (no override)',async()=>{
 const other=await context.newPage();try{await other.bringToFront();await poll(page,()=>document.hidden,{},6000);
 await waitRoute(page,'#game-grid',true,'game');await waitRoute(page,'#shop-cardfaces-grid',true,'thumb');let background=await info(page);await page.bringToFront();await poll(page,()=>!document.hidden,{},6000);await waitRoute(page,'#game-grid',false,'game');await waitRoute(page,'#shop-cardfaces-grid',false,'thumb');return {background,restored:await info(page)};}finally{await other.close();}
 });
 await page.bringToFront();
 await page.locator('#gameSize').selectOption('64');await page.locator('#thumbSize').selectOption('35');
 for(const [label,w,h] of [['HD',1920,1080],['min-desktop',1024,768],['tablet-portrait',768,1024],['tablet-landscape',1024,768],['phone-portrait',390,844],['phone-landscape',844,390],['small-phone',320,568],['small-phone-landscape',568,320]])await check('fixture responsive viewport emulation '+label,async()=>{
 await page.setViewportSize({width:w,height:h});let snapshots={};
 for(const [sel,mode] of [['#game-grid','game'],['#shop-cardfaces-grid','thumb']]){
 await page.locator(sel).scrollIntoViewIfNeeded();await waitRoute(page,sel,false,mode);let v=await info(page),two=v.cards.filter(c=>c.tempo===mode);assert.equal(two.length,2);
 assert.ok(two.every(c=>c.rect[0]>=0&&c.rect[0]+c.rect[2]<=w&&c.rect[1]>=-1&&c.rect[1]+c.rect[3]<=h+1));
 assert.ok(v.extent[0]<=w);snapshots[mode]=v;await page.screenshot({path:path.join(out,label+'-'+mode+'.png')});
 }
 return snapshots;
 });
 await context.close();await browser.close();
})().catch(e=>add('runner top-level',false,String(e.stack||e))).finally(()=>{report.finished=new Date().toISOString();fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));console.log('TOTAL',report.checks.length,'FAILED',report.failures.length);if(report.failures.length)process.exitCode=1;});
