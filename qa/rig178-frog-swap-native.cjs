'use strict';
// Headed stock Chrome and bundled native Firefox hosted inside a disposable real X11 session.
// Only local fixture, no app scripts/account, no media or visibility overrides; actual compositor capture.
const {firefox,chromium}=require('playwright'),fs=require('node:fs'),cp=require('node:child_process'),path=require('node:path'),assert=require('node:assert/strict');
const variant=process.env.RIG177_VARIANT, engine=process.env.RIG177_ENGINE;
assert.ok(['baseline','fix'].includes(variant));assert.ok(['firefox','chrome'].includes(engine));
const out='frog-qa-evidence',base='http://127.0.0.1:8765',url=base+'/frog-rig177-swap-preview.html?qa=rig177-swap&variant='+variant;
const report={variant,engine,checks:[],captures:[],states:[],scope:'Isolated QA actual headed X11 compositor. No normal game or production.'};
fs.mkdirSync(out,{recursive:true});const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function state(page){return page.evaluate(()=>({at:performance.now(),hidden:document.hidden,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,viewport:[innerWidth,innerHeight],dpr:devicePixelRatio,screen:[screenX,screenY,outerWidth,outerHeight],cards:[...document.querySelectorAll('#fixture img.rank-creature')].map(im=>{let r=im.getBoundingClientRect(),slot=im.parentElement.getBoundingClientRect();return {id:im.closest('[data-qa-card]').dataset.qaCard,placement:im.closest('#shop-cardfaces-grid')?'thumb':'game',expectedSize:Number(document.querySelector(im.closest('#shop-cardfaces-grid')?'#thumbSize':'#gameSize').value),src:im.getAttribute('src'),current:im.currentSrc,route:im.dataset.nativeUrl,still:im.dataset.nativeStill,restart:im.dataset.nativeRestart,failed:im.dataset.nativeFailed,livingFrame:im.dataset.livingFrame,mode:im.dataset.livingTempo,visible:im.dataset.motionVisible,complete:im.complete,natural:[im.naturalWidth,im.naturalHeight],rect:[r.x,r.y,r.width,r.height],slot:[slot.x,slot.y,slot.width,slot.height]}}),decode:window.__rig177DecodeTrace,mutations:window.__rig177MutationTrace,clicks:window.__rig177Clicks}));}
function native(c){const n=c.placement==='game'?256:96,p=c.expectedSize;return c.placement===c.mode&&c.visible==='true'&&!c.failed&&c.src.startsWith('blob:')&&c.src===c.current&&c.route.endsWith('frog-'+c.id.slice(-1)+'-'+c.mode+'.webp')&&!!c.restart&&c.complete&&c.natural.join()===n+','+n&&c.rect.every((x,i)=>Math.abs(x-c.slot[i])<.05)&&Math.abs(c.rect[2]-p)<.05;}
function ownPoster(c){const n=c.mode==='game'?256:96;return c.placement===c.mode&&c.src===c.still&&c.current.endsWith(c.still)&&c.complete&&c.natural.join()===n+','+n;}
async function until(page,label,p,ms=7000){let s;const deadline=Date.now()+ms;do{s=await state(page);if(p(s)){report.states.push({label,state:s});return s;}await wait(60)}while(Date.now()<deadline);report.states.push({label:'TIMEOUT '+label,state:s});throw Error('Timeout '+label);}
function all(s){return s.cards.length===4&&s.cards.every(native);}
function sw(before,s){return s.cards.every(c=>before.cards.some(b=>c.id===b.id&&c.placement!==b.placement&&c.src!==b.src));}
async function check(label,fn){try{const data=await fn();report.checks.push({label,ok:true,data});console.log('PASS',label);return data;}catch(e){report.checks.push({label,ok:false,error:String(e.stack||e)});process.exitCode=1;console.log('FAIL',label,String(e));}}
async function click(page,sel){await page.locator(sel).click();}
async function capture(page,name,action){
 const before=await state(page),file=path.join(out,name+'.mp4'),log=fs.openSync(path.join(out,name+'.log'),'w');
 const ff=cp.spawn('ffmpeg',['-hide_banner','-loglevel','info','-f','x11grab','-draw_mouse','0','-framerate','60','-video_size','2048x1200','-i',process.env.DISPLAY+'+0,0','-t','7','-c:v','libx264rgb','-crf','0','-preset','ultrafast','-threads','2','-fps_mode','passthrough','-y',file],{stdio:['ignore',log,log]});
 const closed=new Promise(r=>ff.once('close',r));await wait(650);let error;
 try{await action();}catch(e){error=e;}
 const code=await closed;fs.closeSync(log);const after=await state(page);report.captures.push({name,before,after,code,bytes:fs.existsSync(file)?fs.statSync(file).size:0});assert.equal(code,0);if(error)throw error;return after;
}
(async()=>{
 const browser=engine==='firefox'?firefox:chromium;
 let context,page;
 try{
 context=await browser.launchPersistentContext(fs.mkdtempSync('/tmp/rig177-native-'),{headless:false,viewport:null, ...(engine==='chrome'?{channel:'chrome',args:['--start-maximized','--ozone-platform=x11','--gtk-version=3']}:{}),env:{...process.env,GDK_BACKEND:'x11',MOZ_ENABLE_WAYLAND:'0'}});
 await context.route('**/*',r=>new URL(r.request().url()).origin===base?r.continue():r.abort());
 page=context.pages()[0]||await context.newPage();
 await page.goto(url);await page.evaluate(()=>{window.__rig177Clicks=[];document.addEventListener('click',e=>window.__rig177Clicks.push({t:performance.now(),id:e.target.id,trusted:e.isTrusted}),true);});
 let id;for(let k=0;k<30&&!id;k++){id=cp.execFileSync('wmctrl',['-lp'],{encoding:'utf8'}).split('\n').find(r=>r.includes('Frog 6/7'))?.trim().split(/\s+/)[0];if(!id)await wait(200);}assert.ok(id);
 cp.execFileSync('wmctrl',['-ir',id,'-b','add,maximized_vert,maximized_horz']);await wait(500);
 await click(page,'#start');let first=await until(page,'cold exact native',all);assert.ok(first.clicks.some(c=>c.id==='start'&&c.trusted));
 await check('Actual warm swap from visible native',async()=>{
  const before=await state(page);await capture(page,'warm-swap',()=>click(page,'#swap'));
  const after=await state(page);
  assert.ok(after.clicks.some(c=>c.id==='swap'&&c.trusted));
  if(variant==='baseline'){
   const errors=after.cards.filter(c=>c.failed==='true'&&ownPoster(c));
   const at=after.clicks.findLast(c=>c.id==='swap').t;
   const requests=after.decode.filter(e=>e.kind==='request'&&e.t>=at);
   assert.equal(requests.length,4);
   const pairs=requests.map(q=>({q,result:after.decode.find(r=>r.id===q.id&&r.kind!=='request')}));
   assert.equal(new Set(requests.map(e=>e.key)).size,4);
   if(engine==='firefox'){
    assert.equal(errors.length,4,'Firefox original baseline must reproduce all four failures');
    assert.ok(pairs.every(({q,result})=>q.src===q.nativeStill&&q.currentSrc.startsWith('blob:')&&!q.complete&&result?.kind==='rejected'&&result.name==='EncodingError'));
    return {negativeControl:'strict 4/4 reproduced',failed:errors.length,pairs};
   }
   // Native Chrome selects the new exact poster immediately in the prior observed run.
   // Require scoped fresh-route completion, not a waived baseline assertion.
   assert.equal(errors.length,0);
   assert.ok(all(after)&&sw(before,after)&&pairs.every(({q,result})=>q.src===q.nativeStill&&q.currentSrc===new URL(q.nativeStill,base+'/').href&&q.complete&&q.natural[0]>0&&result?.kind==='resolved'));
   return {negativeControl:'Chrome non-reproduction with exact immediate selection + 4 fresh routes',failed:0,pairs};
  }
  assert.ok(all(after)&&sw(before,after),'candidate actual fresh swapped modes did not resume');
  return {fresh:after.cards.length};
 });
 await page.screenshot({path:path.join(out,'settled-after-swap.png')});
 if(variant==='fix'){
  await check('Repeat 5 rapid swaps, final mode fresh and no sticky native failure',async()=>{
   let before=await until(page,'pre rapid',all);
   for(let k=0;k<5;k++)await click(page,'#swap');
   const s=await until(page,'rapid final',s=>all(s)&&sw(before,s));
   return s.cards.map(c=>[c.id,c.mode,c.restart]);
  });
  await check('Independent hide/unhide after swap; only visible mode native',async()=>{
   const before=await until(page,'pre hide',all);await click(page,'#hideCompact');
   const hidden=await until(page,'all exact compact posters',s=>s.cards.every(c=>c.placement==='thumb'?ownPoster(c)&&c.visible==='false':native(c)));
   await click(page,'#hideCompact');const s=await until(page,'fresh restored compact',s=>all(s)&&s.cards.filter(c=>c.placement==='thumb').every(c=>c.src!==before.cards.find(b=>b.id===c.id).src));return {hidden:hidden.cards,fresh:s.cards};
  });
  await check('Actual hide during mode swap and restore',async()=>{
   // Real desktop reduced detection is separately preserved from Rig176; this job does not alter it.
   // Use actual two trusted controls to cancel swap while hidden, then verify exact restored mode.
   let before=await until(page,'pre pending hide',all);
   await click(page,'#swap');await click(page,'#hideGame');
   await until(page,'hidden game new exact posters',s=>s.cards.every(c=>c.placement==='game'?ownPoster(c)&&c.visible==='false':native(c)));
   await click(page,'#hideGame');let s=await until(page,'all after cancel/restart',s=>all(s)&&sw(before,s));return s.cards.map(c=>[c.id,c.mode,c.restart]);
  });
  await check('Actual remount removes old nodes and starts fresh routes',async()=>{
   let before=await until(page,'pre remount',all);await click(page,'#remount');
   let s=await until(page,'remount settled',s=>all(s)&&s.cards.every(c=>c.src!==before.cards.find(b=>b.id===c.id).src&&c.placement===(c.id.startsWith('game')?'game':'thumb')));return s.cards;
  });
  await page.screenshot({path:path.join(out,'settled-after-remount.png')});
  for (const [g,t] of [[112,56],[256,96]]) {
   await check('Actual warm swap at '+g+'/'+t+' physical artwork size; retain exact geometry',async()=>{
     await page.locator('#gameSize').selectOption(String(g));await page.locator('#thumbSize').selectOption(String(t));
     await page.evaluate(()=>window.scrollTo(0,0));
     const before=await until(page,'pre large/swap '+g+'/'+t,s=>all(s)&&s.cards.every(c=>c.rect[1]>=0&&c.rect[1]+c.rect[3]<=s.viewport[1]));
     const after=await capture(page,'warm-swap-'+g+'-'+t,()=>click(page,'#swap'));
     assert.ok(all(after)&&sw(before,after));
     return after.cards;
   });
  }
 }
}finally{if(page)report.final=await state(page).catch(()=>null);if(context)await context.close();}
})().catch(e=>{report.checks.push({label:'top-level',ok:false,error:String(e.stack||e)});process.exitCode=1;console.error(e)}).finally(()=>fs.writeFileSync(path.join(out,'rig178-native-report.json'),JSON.stringify(report,null,2)));
