'use strict';
// Native Firefox/GTK isolated fixture. No emulated media, visibility, runtime or account.
const {firefox}=require('playwright'),fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),assert=require('node:assert/strict');
const output='frog-qa-evidence',origin='http://127.0.0.1:8765',url=origin+'/frog-rig174-authored-restart-preview.html?qa=rig174-authored-restart';
fs.mkdirSync(output,{recursive:true});const tmp=fs.mkdtempSync('/tmp/rig172-firefox-');
const report={scope:'Actual native Firefox/GTK X11 isolated poster-first alternative fixture, real system preference/native input and native X11 lossless recorded pixels. No ordinary runtime, authentication, browser media emulation, visibility override or normal user preferences.',checks:[],events:[],recordings:[],started:new Date().toISOString()};
const delay=ms=>new Promise(r=>setTimeout(r,ms));
function cmd(exe,args){return cp.execFileSync(exe,args,{encoding:'utf8',timeout:8000,maxBuffer:2e6}).trim()}
function record(name,evidence){let x={name,time:new Date().toISOString(),evidence};report.events.push(x);console.log(JSON.stringify(x));return x}
async function test(name,fn){try{let evidence=await fn();report.checks.push({name,ok:true,evidence});console.log(JSON.stringify({name,ok:true,evidence}));return true}catch(e){report.checks.push({name,ok:false,evidence:String(e.stack||e)});console.log(JSON.stringify({name,ok:false,evidence:String(e.stack||e)}));process.exitCode=1;return false}}
async function until(name,fn,ms=10000){let deadline=Date.now()+ms,lastError;do{try{let value=await fn();if(value)return value}catch(e){lastError=String(e)}await delay(80)}while(Date.now()<deadline);throw Error(name+' timed out lastError='+lastError)}
function preferences(){return {gsettings:cmd('gsettings',['get','org.gnome.desktop.interface','enable-animations']),gtk:cmd('gtk-query-settings',['gtk-enable-animations']),xsettings:fs.readFileSync(process.env.RIG171_XSETTINGS_FILE,'utf8').trim(),xsettingsActive:!!process.env.RIG171_XSETTINGS_PID}}
async function nativeSetting(enabled){cmd('gsettings',['set','org.gnome.desktop.interface','enable-animations',String(enabled)]);let p=path.join(process.env.XDG_CONFIG_HOME,'gtk-3.0');fs.mkdirSync(p,{recursive:true});fs.writeFileSync(path.join(p,'settings.ini'),'[Settings]\ngtk-enable-animations='+String(enabled)+'\n');fs.writeFileSync(process.env.RIG171_XSETTINGS_FILE,'Gtk/EnableAnimations '+(enabled?1:0)+'\n');process.kill(Number(process.env.RIG171_XSETTINGS_PID),'SIGHUP');await delay(300);const native=preferences();assert.equal(native.gsettings,String(enabled));assert.ok(native.gtk.endsWith(enabled?'TRUE':'FALSE'));return native}
const state=page=>page.evaluate(()=>({userAgent:navigator.userAgent,at:performance.now(),hidden:document.hidden,visibility:document.visibilityState,focus:document.hasFocus(),reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,viewport:[innerWidth,innerHeight],dpr:devicePixelRatio,screen:[mozInnerScreenX,mozInnerScreenY,screenX,screenY,outerWidth,outerHeight],cards:[...document.querySelectorAll('#fixture img.rank-creature')].map(im=>{let r=im.getBoundingClientRect();return {id:im.closest('[data-qa-card]').dataset.qaCard,rect:[r.x,r.y,r.width,r.height],src:im.getAttribute('src'),nativeOrigin:im.dataset.nativeUrl,restart:im.dataset.nativeRestart,visible:im.dataset.motionVisible,mode:im.dataset.livingTempo,frameCount:im.dataset.frameCount,cycleMs:im.dataset.cycleMs,decoded:im.complete&&im.currentSrc===new URL(im.src,document.baseURI).href&&im.naturalWidth>0,natural:[im.naturalWidth,im.naturalHeight]}}),events:window.__rig172Events||[]}));
function route(s,still,requireVisible=true){return s.cards.length===4&&s.cards.every(c=>{const m=c.id.startsWith('compact')?'thumb':'game',rank=c.id.endsWith('6')?'6':'7',n=m==='game'?256:96,cycles=rank==='6'?[28,m==='game'?1530:2460]:[29,m==='game'?1580:2540];return c.frameCount===String(cycles[0])&&c.cycleMs===String(cycles[1])&&(still?c.src==='living-actions/native/frog-repairs-rig173/frog-'+rank+'-'+m+'-still.webp':c.src.startsWith('blob:')&&!!c.restart&&c.nativeOrigin==='living-actions/native/frog-repairs-rig173/frog-'+rank+'-'+m+'.webp')&&c.mode===m&&(!requireVisible||c.visible==='true')&&c.decoded&&c.natural[0]===n&&c.natural[1]===n})}
async function expected(page,name,fn){let last;try{return await until(name,async()=>{last=await state(page);return fn(last)&&last})}catch(e){record('last actual '+name,last);throw e}}
function windowState(id){return {active:cmd('xprop',['-root','_NET_ACTIVE_WINDOW']),window:cmd('xprop',['-id',id,'_NET_WM_STATE','WM_STATE']),info:cmd('xwininfo',['-id',id]).split('\n').filter(x=>/Map State:|Width:|Height:|Absolute upper-left/.test(x)).map(x=>x.trim())}}
async function instrument(page){await page.evaluate(()=>{
 window.__rig172Events=[];let frames=[];
 const sample=()=>[...document.querySelectorAll('#fixture img.rank-creature')].map(im=>{let r=im.getBoundingClientRect();return{id:im.closest('[data-qa-card]').dataset.qaCard,src:im.getAttribute('src'),nativeOrigin:im.dataset.nativeUrl,restart:im.dataset.nativeRestart,visible:im.dataset.motionVisible,decoded:im.complete&&im.currentSrc===new URL(im.src,document.baseURI).href&&im.naturalWidth>0,rect:[r.x,r.y,r.width,r.height]}});
 const log=(kind,other)=>window.__rig172Events.push({kind,t:performance.now(),hidden:document.hidden,reduced:matchMedia('(prefers-reduced-motion:reduce)').matches,...other});
 document.addEventListener('visibilitychange',()=>log('visibilitychange',{cards:sample()}));
 matchMedia('(prefers-reduced-motion:reduce)').addEventListener('change',()=>log('prefers-reduced-motion',{cards:sample()}));
 document.addEventListener('load',e=>{const im=e.target;if(im?.matches?.('#fixture img.rank-creature'))log('image-load',{src:im.getAttribute('src'),key:im.closest('[data-qa-card]').dataset.qaCard,cards:sample()})},true);
 new MutationObserver(recs=>{for(let r of recs){if(r.type==='attributes'&&r.target.matches('#fixture img.rank-creature'))log('source/route-change',{key:r.target.closest('[data-qa-card]').dataset.qaCard,attribute:r.attributeName,old:r.oldValue,new:r.target.getAttribute(r.attributeName)});else if(r.type==='childList'&&[...r.addedNodes].some(n=>n.nodeType===1&&(n.matches?.('img.rank-creature')||n.querySelector?.('img.rank-creature'))))log('card-insert',{cards:sample()})}}).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeOldValue:true,attributeFilter:['src','data-motion-visible']});
 document.addEventListener('click',e=>{let id=e.target.id;if(id==='start'||id==='return'){let begin=performance.now();log('native-click-'+id,{trusted:e.isTrusted,cards:sample()});const pull=t=>{frames.push({t,ms:t-begin,cards:sample(),scrollY:scrollY});if(t-begin<2200)requestAnimationFrame(pull);else window.__rig172Events.push({kind:'animation-frame-observation-'+id,t,frames:frames.splice(0)})};requestAnimationFrame(pull)}},true);
 return true
})}
async function launch(label){
 const context=await firefox.launchPersistentContext(path.join(tmp,label),{headless:false,viewport:null,env:{...process.env,MOZ_ENABLE_WAYLAND:'0',GDK_BACKEND:'x11'},args:['--no-remote']});
 await context.route('**/*',r=>{let uri=new URL(r.request().url());return uri.origin===origin?r.continue():r.abort()});
 let page=context.pages()[0]||await context.newPage();await page.goto(url.split('?')[0]);let ungated=await page.evaluate(()=>({startHidden:document.querySelector('#start').hidden,imgs:document.querySelectorAll('img.rank-creature').length,scripts:[...document.scripts].filter(x=>x.src).map(x=>x.src)}));assert.deepEqual(ungated,{startHidden:true,imgs:0,scripts:[]});record('ungated isolated alternative',ungated);await page.goto(url);let gated=await page.evaluate(()=>({startHidden:document.querySelector('#start').hidden,imgs:document.querySelectorAll('img.rank-creature').length,scripts:[...document.scripts].filter(x=>x.src).map(x=>x.src)}));assert.deepEqual(gated,{startHidden:false,imgs:0,scripts:[]});record('gated pre-start isolated alternative',gated);
 let id=await until('native Firefox X11 window',()=>{let row=cmd('wmctrl',['-lp']).split('\n').find(x=>x.includes('Frog 6/7'));return row&&row.split(/\s+/)[0]});
 cmd('wmctrl',['-ir',id,'-e','0,0,0,2010,1160']);cmd('xdotool',['windowactivate','--sync',id]);
 await delay(500);await instrument(page);
 record('native launch '+label,{browserVersion:context.browser()?.version()||'persistent Firefox',window:windowState(id),native:preferences(),document:await state(page)});
 return {context,page,id}
}
async function physicalClick(page,id,selector){
 let p=await page.locator(selector).evaluate(el=>{let r=el.getBoundingClientRect();return{x:mozInnerScreenX+r.x+r.width/2,y:mozInnerScreenY+r.y+r.height/2,rect:[r.x,r.y,r.width,r.height],viewport:[innerWidth,innerHeight],dpr:devicePixelRatio}});
 assert.equal(p.dpr,1,'native X11 coordinate mapping requires DPR=1');assert.ok(p.rect[0]>=0&&p.rect[1]>=0&&p.rect[1]+p.rect[3]<=p.viewport[1]);
 cmd('xdotool',['windowactivate','--sync',id]);cmd('xdotool',['mousemove','--sync',String(Math.round(p.x)),String(Math.round(p.y)),'click','1']);return p
}
function captureGeometry(s){
 let [sx,sy]=s.screen,[w,h]=s.viewport;assert.equal(s.dpr,1);
 let rw=Math.min(w,1100),rh=Math.min(h,1040),x=Math.floor(sx+(w-rw)/2),y=Math.floor(sy);
 // Root X11 screen 2048×1200. Crop fixed CSS viewport center, no resizing.
 assert.ok(x>=0&&y>=0&&x+rw<=2048&&y+rh<=1200);return {x,y,w:Math.floor(rw),h:Math.floor(rh),viewport:s.viewport,viewportOrigin:[sx,sy]}
}
async function capture(page,name,seconds,action,geometry=null){
 const before=await state(page),g=geometry||captureGeometry(before),file=path.join(output,name+'.mp4'),log=path.join(output,name+'.ffmpeg.log'),started=Date.now();
 const ff=cp.spawn('ffmpeg',['-hide_banner','-loglevel','info','-f','x11grab','-draw_mouse','0','-framerate','60','-video_size',g.w+'x'+g.h,'-i',process.env.DISPLAY+'+'+g.x+','+g.y,'-t',String(seconds),'-c:v','libx264rgb','-crf','0','-preset','ultrafast','-threads','2','-fps_mode','passthrough','-movflags','+faststart','-y',file],{stdio:['ignore',fs.openSync(log,'w'),fs.openSync(log,'a')]});
 let value,error,actionAt=null;const close=new Promise(resolve=>ff.on('close',(code,signal)=>resolve({code,signal})));
 await delay(650);
 try{if(action){actionAt=Date.now();value=await action()}}catch(e){error=e}
 const result=await close,ended=Date.now();let after=await state(page);
 const rec={name,file:path.basename(file),geometry:g,captureStarted:started,actionAt,captureEnded:ended,createResult:result,byteSize:fs.existsSync(file)?fs.statSync(file).size:0,before,after,actionResult:value};
 report.recordings.push(rec);console.log(JSON.stringify({capture:name,geometry:g,result,bytes:rec.byteSize,beforeCards:before.cards,afterCards:after.cards}));if(error)throw error;assert.equal(result.code,0);assert.ok(rec.byteSize>1000);return rec
}
async function resize(page,g,t){
 await page.locator('#gameSize').selectOption(String(g));await page.locator('#thumbSize').selectOption(String(t));
 // Largest fixture is lower down the page; real viewport geometry only.
 await page.evaluate(()=>window.scrollTo(0,0));
 let s=await state(page);
 if(!s.cards.every(c=>c.rect[1]>=0&&c.rect[1]+c.rect[3]<=s.viewport[1])){
  await page.evaluate(()=>{let b=[...document.querySelectorAll('#fixture img.rank-creature')];let min=b[0].getBoundingClientRect().top,max=b[b.length-1].getBoundingClientRect().bottom;window.scrollBy(0,Math.max(0,max-innerHeight+22))});
  s=await expected(page,'all native visible at '+g+'/'+t,s=>route(s,false)&&s.cards.every(c=>c.rect[1]>=0&&c.rect[1]+c.rect[3]<=s.viewport[1]));
 }
 s=await expected(page,'native resized fixture '+g+'/'+t,s=>route(s,false));
 assert.ok(s.cards.every(c=>c.rect[2]===(c.mode==='game'?g:t)&&c.rect[3]===(c.mode==='game'?g:t)));
 return s
}
async function visualStable(page,name,state0){
 const rect=await page.locator('#game-grid').boundingBox(),crypto=require('node:crypto'),hash=b=>crypto.createHash('sha256').update(b).digest('hex');
 let a=hash(await page.screenshot({clip:rect}));await delay(750);let b=hash(await page.screenshot({clip:rect}));assert.equal(a,b,'poster artwork actual screenshot pixel hash remains stationary');await page.screenshot({path:path.join(output,name+'.png')});return {state:state0,pixelHash:a};
}
(async()=>{
 const original=preferences().gsettings;let browser,second;
 try {
  record('native settings original',preferences());record('native no reduced startup setting',await nativeSetting(true));
  browser=await launch('normal');const {page,id}=browser;
  await test('Actual cold fixture Start first-paint capture, physical click, source/event timeline and native playback',async()=>{
   const rec=await capture(page,'authored-restart-cold-64-35',9,()=>physicalClick(page,id,'#start'));
   const after=await expected(page,'cold native 4 decoded routes',s=>route(s,false)&&!s.reduced);assert.ok(after.events.some(e=>e.kind==='native-click-start'&&e.trusted));assert.ok(after.events.some(e=>e.kind==='animation-frame-observation-start'));return {recording:rec.name,after,captureGeometry:rec.geometry}
  });
  await test('Actual offscreen return first-paint capture and source/event timeline',async()=>{
   const before=await resize(page,64,35);
   await page.locator('#offscreen').click();let paused=await expected(page,'all offscreen exact posters',s=>route(s,true,false)&&s.cards.every(c=>c.visible==='false'));
   await page.locator('#return').scrollIntoViewIfNeeded();let rec=await capture(page,'authored-restart-return-64-35',5,()=>physicalClick(page,id,'#return'));
   let after=await expected(page,'return all native',s=>route(s,false));assert.ok(after.cards.every(c=>before.cards.find(b=>b.id===c.id).src!==c.src),'fresh blob URL on actual offscreen return');assert.ok(after.events.some(e=>e.kind==='native-click-return'&&e.trusted));assert.ok(after.events.some(e=>e.kind==='animation-frame-observation-return'));return {paused,after,recording:rec.name,geometry:rec.geometry}
  });
  await test('Actual authored continuous native 112/56 capture',async()=>{
   await resize(page,112,56);const rec=await capture(page,'authored-native-112-56',10,null);
   assert.ok(route(rec.after,false));return {recording:rec.name,geometry:rec.geometry}
  });
  await test('Actual authored continuous native 256/96 capture',async()=>{
   await resize(page,256,96);const rec=await capture(page,'authored-native-256-96',10,null);
   assert.ok(route(rec.after,false));return {recording:rec.name,geometry:rec.geometry}
  });
  await resize(page,64,35);
  await test('Genuine native Firefox background tab/restore',async()=>{
   const before=await state(page);
   let actual;try{
    cmd('xdotool',['windowactivate','--sync',id]);cmd('xdotool',['key','--clearmodifiers','ctrl+t']);await delay(1200);
    actual=await expected(page,'actual native Firefox background tab',s=>s.hidden&&route(s,true,false)&&s.cards.every(c=>c.visible==='false'));
    return {background:actual,window:windowState(id)};
   }finally{
    cmd('xdotool',['windowactivate','--sync',id]);cmd('xdotool',['key','--clearmodifiers','ctrl+shift+Tab']);await delay(300);
    const restored=await expected(page,'native Firefox tab restore',s=>!s.hidden&&route(s,false));
    record('Firefox tab restored',{restored,fresh:restored.cards.every(c=>before.cards.find(b=>b.id===c.id).src!==c.src)});
    if(actual)assert.ok(restored.cards.every(c=>before.cards.find(b=>b.id===c.id).src!==c.src),'fresh native restart after actual hidden tab');
   }
  });
  await test('Alternative fixture actual native Firefox hidden window and restore',async()=>{
   cmd('xdotool',['windowminimize',id]);await delay(450);const minimized=windowState(id);assert.ok(/_NET_WM_STATE_HIDDEN|Iconic|IsUnMapped/.test(minimized.window+' '+minimized.info.join(' ')));
   record('actual minimized Firefox X11 window independent of browser polling',minimized);await delay(1200);record('actual minimized Firefox after passive wait',windowState(id));
   try{const paused=await expected(page,'actual minimized Firefox hidden and exact mode stills',s=>s.hidden&&route(s,true,false)&&s.cards.every(c=>c.visible==='false'));
   cmd('xdotool',['windowmap',id]);cmd('xdotool',['windowactivate','--sync',id]);const restored=await expected(page,'actual Firefox visible native restore',s=>!s.hidden&&route(s,false));return{minimized,paused,restored}}finally{cmd('xdotool',['windowmap',id]);cmd('xdotool',['windowactivate','--sync',id])}
  });
  await test('Genuine dynamic native Firefox OS reduced preference',async()=>{
   const before=await state(page);assert.ok(route(before,false));
   const native=await nativeSetting(false);record('native Firefox OS preference disabled',native);
   try{
    const reduced=await expected(page,'actual dynamically reduced Firefox posters',s=>s.reduced&&route(s,true));
    const stationary=await visualStable(page,'firefox-dynamic-reduced',reduced);
    const restoredSetting=await nativeSetting(true);
    const restored=await expected(page,'actual dynamic Firefox motion restored',s=>!s.reduced&&route(s,false));assert.ok(restored.cards.every(c=>before.cards.find(b=>b.id===c.id).src!==c.src));return{native,stationary,restoredSetting,restored}
   }finally{await nativeSetting(true)}
  });
  await test('Genuine native Firefox startup reduced preference',async()=>{
   await browser.context.close();browser=null;await nativeSetting(false);
   second=await launch('reduced-startup');await physicalClick(second.page,second.id,'#start');
   const reduced=await expected(second.page,'actual Firefox native startup reduced route',s=>s.reduced&&route(s,true));
   return visualStable(second.page,'firefox-native-startup-reduced',reduced);
  });
 }finally{
  if(browser)await browser.context.close().catch(()=>{});if(second)await second.context.close().catch(()=>{});await nativeSetting(original==='true');record('restored disposable native system setting',preferences());
 }
})().catch(e=>{report.checks.push({name:'top level',ok:false,evidence:String(e.stack||e)});console.log(e);process.exitCode=1}).finally(()=>{report.finished=new Date().toISOString();fs.writeFileSync(path.join(output,'authored-restart-firefox-report.json'),JSON.stringify(report,null,2));console.log('RIG174 AUTHORED FRESH RESTART FIREFOX TOTAL',report.checks.length,'FAILED',report.checks.filter(c=>!c.ok).length)});
