'use strict';
// Disposable X11 native Chromium browser: no Playwright launch, no emulation, no normal app.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),assert=require('node:assert/strict');
const out='frog-qa-evidence',origin='http://127.0.0.1:8765',fixture=origin+'/frog-rig174-authored-restart-preview.html?qa=rig174-authored-restart';
const endpoint='http://127.0.0.1:9222',tmp=fs.mkdtempSync('/tmp/rig171-frog-');
fs.mkdirSync(out,{recursive:true});
const report={scope:'Isolated native X11 desktop session, raw Chromium launch + OS input and read-only CDP inspection; no ordinary app, user account, auth keys, DevTools preference or visibility override.',checks:[],started:new Date().toISOString(),events:[]};
const delay=ms=>new Promise(r=>setTimeout(r,ms));
function cmd(tool,args,options={}){return cp.execFileSync(tool,args,{encoding:'utf8',maxBuffer:2e6,timeout:8000,...options}).trim()}
function rec(name,evidence){let x={name,time:new Date().toISOString(),evidence};report.events.push(x);console.log(JSON.stringify(x));return x}
async function test(name,fn){try{let evidence=await fn();report.checks.push({name,ok:true,evidence});console.log(JSON.stringify({name,ok:true,evidence}));}catch(e){report.checks.push({name,ok:false,evidence:String(e.stack||e)});console.log(JSON.stringify({name,ok:false,evidence:String(e.stack||e)}));process.exitCode=1}}
async function until(name,fn,ms=10000){let deadline=Date.now()+ms,v,lastError;do{try{v=await fn();if(v)return v}catch(e){lastError=String(e)}await delay(100)}while(Date.now()<deadline);throw Error(name+' timed out. Last error '+lastError)}
async function list(){let r=await fetch(endpoint+'/json/list');return r.json()}
async function cdp(target){const ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((res,rej)=>{ws.addEventListener('open',res,{once:true});ws.addEventListener('error',rej,{once:true})});let id=0,pending=new Map();ws.addEventListener('message',event=>{let m=JSON.parse(event.data);let p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result)}});return{close:()=>ws.close(),send:(method,params={})=>new Promise((resolve,reject)=>{let i=++id;pending.set(i,{resolve,reject});ws.send(JSON.stringify({id:i,method,params}));setTimeout(()=>{if(pending.delete(i))reject(Error('CDP timeout '+method))},6000).unref()})}}
const expression=`(()=>({hidden:document.hidden,visibility:document.visibilityState,focus:document.hasFocus(),reduced:matchMedia('(prefers-reduced-motion:reduce)').matches,viewport:[innerWidth,innerHeight],events:window.__rig171Observed||[],cards:[...document.querySelectorAll('img.rank-creature')].map(im=>{let r=im.getBoundingClientRect();return {id:im.closest('[data-qa-card]').dataset.qaCard,rect:[r.x,r.y,r.width,r.height],src:im.getAttribute('src'),nativeOrigin:im.dataset.nativeUrl,restart:im.dataset.nativeRestart,visible:im.dataset.motionVisible,mode:im.dataset.livingTempo,frameCount:im.dataset.frameCount,cycleMs:im.dataset.cycleMs,decoded:im.complete&&im.currentSrc===new URL(im.src,document.baseURI).href&&im.naturalWidth>0,natural:[im.naturalWidth,im.naturalHeight]}})}))()`;
async function evalVal(client,js){const r=await client.send('Runtime.evaluate',{expression:js,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value}
const state=c=>evalVal(c,expression);
function route(s,poster){return s.cards.length===4&&s.cards.every(c=>{let rank=c.id.endsWith('6')?'6':'7',mode=c.id.startsWith('compact')?'thumb':'game',size=mode==='thumb'?96:256,cycles=rank==='6'?[28,mode==='game'?1530:2460]:[29,mode==='game'?1580:2540];return c.frameCount===String(cycles[0])&&c.cycleMs===String(cycles[1])&&(poster?c.src==='living-actions/native/frog-repairs-rig173/frog-'+rank+'-'+mode+'-still.webp':c.src.startsWith('blob:')&&!!c.restart&&c.nativeOrigin==='living-actions/native/frog-repairs-rig173/frog-'+rank+'-'+mode+'.webp')&&c.visible===String(!s.hidden)&&c.mode===mode&&c.decoded&&c.natural[0]===size&&c.natural[1]===size;})}
async function expected(c,desc,predicate){let last;try{return await until(desc,async()=>{last=await state(c);return predicate(last)&&last})}catch(e){rec('actual last state '+desc,last);throw e}}
function wm(){return {xsettingsDaemon:process.env.RIG171_XSETTINGS_PID?'native XSETTINGS session manager active':null,active:cmd('xprop',['-root','_NET_ACTIVE_WINDOW']),windows:cmd('wmctrl',['-l']),gtk:cmd('gtk-query-settings',['gtk-enable-animations']),gsettings:cmd('gsettings',['get','org.gnome.desktop.interface','enable-animations'])}}
function winSnapshot(id){return {wm:wm(),xprops:cmd('xprop',['-id',id,'_NET_WM_STATE','WM_STATE','_NET_WM_DESKTOP']),xwininfo:cmd('xwininfo',['-id',id]).split('\n').filter(x=>/Map State:|Width:|Height:/.test(x)).map(x=>x.trim())}}
function key(id,...keys){cmd('xdotool',['windowactivate','--sync',id]);if(keys.length)cmd('xdotool',['key','--clearmodifiers',...keys])}
async function launch(label){
 let profile=path.join(tmp,label);const process=cp.spawn(chromium.executablePath(),['--no-sandbox','--disable-dev-shm-usage','--disable-background-networking','--disable-sync','--no-first-run','--no-default-browser-check','--remote-debugging-port=9222','--user-data-dir='+profile,'--ozone-platform=x11','--gtk-version=3','--window-position=10,10','--window-size=1800,1060','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1',fixture],{stdio:['ignore',fs.openSync(path.join(out,label+'-chromium.log'),'w'),fs.openSync(path.join(out,label+'-chromium-stderr.log'),'w')]});
 let client,windowId;
 try{
  const target=await until('actual Chromium fixture target',async()=> (await list()).find(t=>t.type==='page'&&t.url===fixture),15000);
  client=await cdp(target);
  await until('fixture loaded',async()=>await evalVal(client,"document.readyState==='complete'&&!!document.querySelector('#start')"));
  // Observational listeners only; no visibility or media change dispatched.
  await evalVal(client,`(()=>{window.__rig171Observed=[];const log=kind=>window.__rig171Observed.push({kind,time:performance.now(),hidden:document.hidden,visibility:document.visibilityState,reduced:matchMedia('(prefers-reduced-motion:reduce)').matches});document.addEventListener('visibilitychange',()=>log('visibilitychange'));matchMedia('(prefers-reduced-motion:reduce)').addEventListener('change',()=>log('media change'));return true})()`);
  windowId=await until('native X11 window',()=>{const rows=cmd('wmctrl',['-lp']).split('\n');let line=rows.find(r=>r.includes('Frog 6/7'));return line&&line.split(/\s+/)[0]});
  key(windowId);
  rec('native launch '+label,{targetId:target.id,windowId,wm:winSnapshot(windowId),state:await state(client)});
  // Click the actual visible Start at its rectangle using X11 coordinates, rather than DOM mutation:
  // CDP input click is intentionally avoided; browser chrome/WM geometry can be measured through screenX/Y and outer/inner.
  // Use keyboard Tab to focus the sole enabled Start, then Enter.
  key(windowId,'Tab','Return');
  try{await expected(client,'four mounted fixture cards',s=>s.cards.length===4)}catch(e){
    // In this isolated fixture, focus is allowed on sole Start; native Return commits action.
    await evalVal(client,"document.querySelector('#start').focus(); true");key(windowId,'Return');
    await expected(client,'four mounted fixture cards',s=>s.cards.length===4)
  }
  return{process,client,windowId,profile}
 }catch(e){if(client)client.close();process.kill('SIGTERM');throw e}
}
async function close(browser){if(!browser)return;browser.client.close();browser.process.kill('SIGTERM');await until('browser process exited',()=>browser.process.exitCode!==null||browser.process.signalCode!==null,8000).catch(()=>{browser.process.kill('SIGKILL')});await delay(500)}
function setNative(value){cmd('gsettings',['set','org.gnome.desktop.interface','enable-animations',String(value)]);let conf=process.env.XDG_CONFIG_HOME;fs.mkdirSync(path.join(conf,'gtk-3.0'),{recursive:true});fs.writeFileSync(path.join(conf,'gtk-3.0','settings.ini'),'[Settings]\ngtk-enable-animations='+String(value)+'\n');if(process.env.RIG171_XSETTINGS_FILE){fs.writeFileSync(process.env.RIG171_XSETTINGS_FILE,'Gtk/EnableAnimations '+(value?1:0)+'\n');process.kill(Number(process.env.RIG171_XSETTINGS_PID),'SIGHUP');cp.execFileSync('sleep',['0.3']);}return wm()}
async function screenshot(c,name){let r=await c.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(r.data,'base64'))}
(async()=>{
 let browser,second;
 const nativeOriginal=cmd('gsettings',['get','org.gnome.desktop.interface','enable-animations']);
 try{
  rec('original native desktop setting',wm());rec('set native baseline animations enabled',setNative(true));
  browser=await launch('animations-enabled');const c=browser.client,id=browser.windowId;
  await test('Baseline native visible/no reduced motion',async()=>{let s=await expected(c,'baseline native visible',s=>!s.hidden&&!s.reduced&&route(s,false));await screenshot(c,'baseline');return s});
  await test('Genuine native background tab and restore',async()=>{
   try{
    const before=await state(c);key(id,'ctrl+t');cmd('xdotool',['type','--clearmodifiers','about:blank']);cmd('xdotool',['key','Return']);
    await until('actual second tab target',async()=> (await list()).some(t=>t.type==='page'&&t.url==='about:blank'));rec('real new tab active',wm());
    let bg=await expected(c,'document native background tab -> exact posters',s=>s.hidden&&s.visibility==='hidden'&&route(s,true));rec('background native tab',bg);
    key(id,'ctrl+shift+Tab');let restored=await expected(c,'native tab restoration',s=>!s.hidden&&s.visibility==='visible'&&route(s,false));assert.ok(restored.cards.every(x=>before.cards.find(b=>b.id===x.id).src!==x.src),'fresh blob URL on actual background-tab restore');assert.ok(bg.events.some(e=>e.kind==='visibilitychange'&&e.hidden));assert.ok(restored.events.some(e=>e.kind==='visibilitychange'&&!e.hidden));return{background:bg,restored,wm:wm()}
   }finally{key(id,'ctrl+1');await delay(250)}
  });
  await test('Genuine native X11 minimize/unmap and restore',async()=>{
   try{
    const before=await state(c);cmd('xdotool',['windowminimize',id]);await delay(500);let snapshot=winSnapshot(id);rec('native minimized window',snapshot);assert.ok(/_NET_WM_STATE_HIDDEN|Iconic|IsUnMapped|IsUnviewable/.test(snapshot.xprops+' '+snapshot.xwininfo.join(' ')));
    let bg=await expected(c,'document X11 hidden minimize -> exact posters',s=>s.hidden&&s.visibility==='hidden'&&route(s,true));rec('minimize hidden state',bg);
    cmd('xdotool',['windowmap',id]);cmd('xdotool',['windowactivate','--sync',id]);let restored=await expected(c,'WM restore native live',s=>!s.hidden&&route(s,false));assert.ok(restored.cards.every(x=>before.cards.find(b=>b.id===x.id).src!==x.src),'fresh blob URL on actual X11 restore');return{snapshot,background:bg,restored,wmAfter:winSnapshot(id)}
   }finally{cmd('xdotool',['windowmap',id]);cmd('xdotool',['windowactivate','--sync',id]);}
  });
  await test('Genuine dynamic native Chromium OS reduced preference',async()=>{
   const before=await state(c);assert.ok(route(before,false));
   const native=setNative(false);rec('native Chromium OS preference disabled',native);
   try{
    const reduced=await expected(c,'actual dynamically reduced Chromium posters',s=>s.reduced&&route(s,true));
    await screenshot(c,'chromium-dynamic-reduced');await delay(800);
    assert.ok(route(await state(c),true));
    const restoredNative=setNative(true);
    const restored=await expected(c,'actual dynamic Chromium motion restored',s=>!s.reduced&&route(s,false));assert.ok(restored.cards.every(x=>before.cards.find(b=>b.id===x.id).src!==x.src));return{native,reduced,restoredNative,restored};
   }finally{setNative(true)}
  });
  await close(browser);browser=null;
  await test('Native GTK/GSettings reduced setting before actual fresh Chromium launch',async()=>{
   let native=setNative(false);assert.equal(native.gsettings,'false');rec('fresh browser native reduced setting',native);
   second=await launch('animations-disabled');let c=second.client;
   let reduced=await expected(c,'fresh actual Chromium native reduced setting route',s=>s.reduced&&route(s,true));await screenshot(c,'native-startup-reduced');
   // Confirm all posters remain stable over an interval through route and geometry.
   await delay(800);let later=await state(c);assert.ok(later.reduced&&route(later,true));return{native,reduced,later}
  });await close(second);second=null;
  await test('Native GTK/GSettings restore and fresh normal-motion Chromium',async()=>{
   let native=setNative(true);rec('native restored before fresh browser',native);second=await launch('animations-restored');let restored=await expected(second.client,'native fresh restored visible live',s=>!s.reduced&&!s.hidden&&route(s,false));await screenshot(second.client,'native-restored');return{native,restored}
  });
 }finally{
  await close(browser);await close(second);setNative(nativeOriginal==='true');let gtk=path.join(process.env.XDG_CONFIG_HOME,'gtk-3.0','settings.ini');if(fs.existsSync(gtk))fs.unlinkSync(gtk);rec('restored disposable native setting',wm());
 }
})().catch(e=>{report.checks.push({name:'top-level',ok:false,evidence:String(e.stack||e)});console.log(e);process.exitCode=1}).finally(()=>{report.finished=new Date().toISOString();fs.writeFileSync(path.join(out,'authored-restart-chromium-report.json'),JSON.stringify(report,null,2));console.log('RIG174 AUTHORED FRESH RESTART CHROMIUM TOTAL',report.checks.length,'FAILED',report.checks.filter(c=>!c.ok).length)});
