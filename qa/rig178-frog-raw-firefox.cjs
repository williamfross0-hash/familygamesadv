'use strict';
// Raw native Firefox process without Playwright/CDP/BiDi connected. Observation only via same-origin
// loopback fixture beacons. No visibility/media overrides, account, external app, or normal runtime.
const {firefox}=require('playwright'), fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),http=require('node:http'),assert=require('node:assert/strict');
const out='frog-qa-evidence',tmp=fs.mkdtempSync('/tmp/rig174-raw-firefox-'),root=process.cwd(),port=8767;
const startup=process.argv[2]||'normal',browserPath=process.env.RIG175_STOCK_FIREFOX||firefox.executablePath();assert.ok(['normal','reduced'].includes(startup));
const fixture='/frog-rig177-swap-preview.html',url='http://127.0.0.1:'+port+fixture+'?qa=rig177-swap&variant=fix';
const report={startup,browserPath,scope:'Raw native headed Firefox binary; no Playwright launch/protocol/CDP/state mutation. Only synthetic loopback fixture and observational beacons; real WM/key/mouse/GTK settings.',checks:[],events:[],states:[],started:new Date().toISOString()};
const delay=ms=>new Promise(r=>setTimeout(r,ms));
function cmd(exe,args){return cp.execFileSync(exe,args,{encoding:'utf8',timeout:10000,maxBuffer:2e6}).trim()}
function rec(name,evidence){let x={name,evidence,time:new Date().toISOString()};report.events.push(x);console.log(JSON.stringify(x));return x}
async function test(name,fn){try{let evidence=await fn();report.checks.push({name,ok:true,evidence});console.log('PASS',name);return true}catch(e){report.checks.push({name,ok:false,evidence:String(e.stack||e)});console.log('FAIL',name,String(e));process.exitCode=1;return false}}
async function until(name,predicate,ms=11000){const end=Date.now()+ms;do{let v=await predicate();if(v)return v;await delay(80)}while(Date.now()<end);rec('last state '+name,report.states.at(-1));throw Error(name+' timed out')}
const observe=`<script>
(()=>{let queued=false;
 function take(kind){try{const st=document.querySelector('#start'),r=st?.getBoundingClientRect(),m=matchMedia('(prefers-reduced-motion:reduce)');
 const event={kind,t:performance.now(),userAgent:navigator.userAgent,hidden:document.hidden,visibility:document.visibilityState,focus:document.hasFocus(),reduced:m.matches,viewport:[innerWidth,innerHeight],screen:[mozInnerScreenX,mozInnerScreenY],dpr:devicePixelRatio,
 start:st&&!st.hidden&&r?.width>0?[r.x,r.y,r.width,r.height]:null,
 cards:[...document.querySelectorAll('#fixture img.rank-creature')].map(im=>{let b=im.getBoundingClientRect(),slot=im.parentElement.getBoundingClientRect(),plate=im.closest('.castle-card').getBoundingClientRect();return {layout:[im.offsetWidth,im.offsetHeight],slot:[slot.x,slot.y,slot.width,slot.height],plate:[plate.x,plate.y,plate.width,plate.height],transform:getComputedStyle(im).transform,id:im.closest('[data-qa-card]').dataset.qaCard,src:im.getAttribute('src'),nativeOrigin:im.dataset.nativeUrl,restart:im.dataset.nativeRestart,mode:im.dataset.livingTempo,visible:im.dataset.motionVisible,frames:im.dataset.frameCount,duration:im.dataset.cycleMs,natural:[im.naturalWidth,im.naturalHeight],decoded:im.complete&&im.naturalWidth>0&&im.currentSrc===new URL(im.src,document.baseURI).href,rect:[b.x,b.y,b.width,b.height]}})};
 navigator.sendBeacon('/__rig174_observed',JSON.stringify(event));
 }catch(e){}}
 const schedule=()=>{if(!queued){queued=true;setTimeout(()=>{queued=false;take('mutation')},20)}};
 document.addEventListener('visibilitychange',()=>take('visibilitychange'));window.addEventListener('focus',()=>take('focus'));window.addEventListener('blur',()=>take('blur'));
 matchMedia('(prefers-reduced-motion:reduce)').addEventListener('change',()=>take('mediachange'));
 document.addEventListener('click',e=>{if(e.target.id==='start')take('trusted-start:'+e.isTrusted)},true);
 new MutationObserver(schedule).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['src','hidden','data-motion-visible','data-native-restart']});document.addEventListener('load',schedule,true);
 setInterval(()=>take('periodic'),300);take('initial');
})();
</script>`;
let sequence=0;
const server=http.createServer((req,res)=>{
 const route=new URL(req.url,'http://127.0.0.1').pathname;
 if(route==='/__rig174_observed'&&req.method==='POST'){
  let body='';req.on('data',b=>body+=b);req.on('end',()=>{try{let x=JSON.parse(body);report.states.push({seq:++sequence,receivedAt:Date.now(),...x})}catch{}res.writeHead(204);res.end()});return;
 }
 if(route==='/rig175-native-tab-witness'){
  res.writeHead(200,{'content-type':'text/html','content-security-policy':"default-src 'none'; script-src 'unsafe-inline'; connect-src 'self'"});res.end('<!doctype html><title>Rig175 native tab witness</title><h1>Actual native alternate tab</h1><script>let witness=()=>navigator.sendBeacon("/__rig174_observed",JSON.stringify({kind:"native-alt-page",hidden:document.hidden,visibility:document.visibilityState,focus:document.hasFocus(),href:location.href}));witness();window.addEventListener("focus",witness);setInterval(witness,300);</script>');return
 }
 const file=path.join(root,route);
 if(route===fixture){let html=fs.readFileSync(file,'utf8');assert.ok(html.includes('</body></html>'));res.writeHead(200,{'content-type':'text/html'});res.end(html.replace('</body></html>',observe+'</body></html>'));return}
 // Strict allowlist; never ordinary app/static account data.
 if(!(/^\/(?:frog-rig174-authored-preview-studio|frog-rig175-tuned-dwell-living|frog-rig177-swap-selection-living)\.js$/.test(route)||/^\/living-actions\/native\/frog-repairs-rig173\/frog-[67]-(?:game|thumb)(?:-still)?\.webp$/.test(route))){res.writeHead(404);res.end();return}
 res.writeHead(200,{'content-type':route.endsWith('.webp')?'image/webp':'text/javascript'});fs.createReadStream(file).pipe(res);
});
function prefs(){return {gsettings:cmd('gsettings',['get','org.gnome.desktop.interface','enable-animations']),gtk:cmd('gtk-query-settings',['gtk-enable-animations']),xsettings:fs.readFileSync(process.env.RIG171_XSETTINGS_FILE,'utf8').trim()}}
async function nativeSetting(enabled){cmd('gsettings',['set','org.gnome.desktop.interface','enable-animations',String(enabled)]);let p=path.join(process.env.XDG_CONFIG_HOME,'gtk-3.0');fs.mkdirSync(p,{recursive:true});fs.writeFileSync(path.join(p,'settings.ini'),'[Settings]\ngtk-enable-animations='+String(enabled)+'\n');fs.writeFileSync(process.env.RIG171_XSETTINGS_FILE,'Gtk/EnableAnimations '+(enabled?1:0)+'\n');process.kill(Number(process.env.RIG171_XSETTINGS_PID),'SIGHUP');await delay(400);let q=prefs();assert.equal(q.gsettings,String(enabled));assert.ok(q.gtk.endsWith(enabled?'TRUE':'FALSE'));return q}
function box(c,n,m){let [x,y,w,h]=c.rect,[sx,sy,sw,sh]=c.slot,[px,py,pw,ph]=c.plate,size=m==='game'?64:35;return c.layout.join()===n+','+n&&c.transform!=='none'&&Math.abs(w-size)<.05&&Math.abs(h-size)<.05&&Math.abs(x-sx)<.05&&Math.abs(y-sy)<.05&&Math.abs(w-sw)<.05&&Math.abs(h-sh)<.05&&x>=px-.05&&y>=py-.05&&x+w<=px+pw+.05&&y+h<=py+ph+.05}
function route(s,poster){return s.cards?.length===4&&s.cards.every(c=>{let rank=c.id.slice(-1),m=c.id.startsWith('compact')?'thumb':'game',n=m==='game'?256:96,count=rank==='6'?28:29,time=rank==='6'?(m==='game'?1530:2460):(m==='game'?1580:2540);let native='living-actions/native/frog-repairs-rig173/frog-'+rank+'-'+m+'.webp';return c.nativeOrigin===native&&c.mode===m&&c.frames===String(count)&&c.duration===String(time)&&c.decoded&&c.natural.join()===n+','+n&&(poster?c.src===native.replace('.webp','-still.webp'):c.src.startsWith('blob:')&&!!c.restart)&&c.visible===String(!s.hidden)&&(s.hidden||box(c,n,m))})}
function win(id){return {active:cmd('xprop',['-root','_NET_ACTIVE_WINDOW']),window:cmd('xprop',['-id',id,'_NET_WM_STATE','WM_STATE']),info:cmd('xwininfo',['-id',id]).split('\n').filter(x=>/Map State:|Width:|Height:/.test(x)).map(x=>x.trim())}}
async function expect(desc,after,fn){return until(desc,()=>report.states.findLast(x=>x.seq>after&&fn(x)))}
function active(id){let current=cmd('xprop',['-root','_NET_ACTIVE_WINDOW']).match(/0x[0-9a-f]+/i)?.[0];return current&&Number(current)===Number(id)}
async function activate(id){cmd('wmctrl',['-ia',id]);await until('window active by WM',()=>active(id),4000)}
function key(key){cmd('xdotool',['key','--clearmodifiers',key])}
function windows(){return cmd('wmctrl',['-lp']);}
async function launch(label){
 const profile=path.join(tmp,label);fs.mkdirSync(profile);
 // No media, animation, occlusion, visibility, automation, or fingerprint preference.
 const pref={ 'browser.shell.checkDefaultBrowser':false,'browser.startup.homepage_override.mstone':'ignore','browser.aboutwelcome.enabled':false,'browser.newtabpage.enabled':false,'browser.tabs.warnOnClose':false,'toolkit.telemetry.enabled':false,'datareporting.policy.dataSubmissionEnabled':false,'app.update.enabled':false,'browser.search.suggest.enabled':false };
 fs.writeFileSync(path.join(profile,'user.js'),Object.entries(pref).map(([k,v])=>'user_pref('+JSON.stringify(k)+','+JSON.stringify(v)+');').join('\n'));
 let seq=sequence;const p=cp.spawn(browserPath,['--new-instance','--no-remote','-profile',profile,'--new-window',url],{env:{...process.env,GDK_BACKEND:'x11',MOZ_ENABLE_WAYLAND:'0'},stdio:['ignore',fs.openSync(path.join(out,label+'-raw-firefox-stdout.log'),'w'),fs.openSync(path.join(out,label+'-raw-firefox-stderr.log'),'w')]});
 try{
  const id=await until('actual raw Firefox X11 window',()=>{let row=cmd('wmctrl',['-lp']).split('\n').find(x=>x.includes('Frog 6/7'));return row&&row.trim().split(/\s+/)[0]},20000);
  cmd('wmctrl',['-ir',id,'-e','0,0,0,2010,1160']);await activate(id);await delay(500);
  const s=await expect('raw initial fixture visible after native layout settled',sequence,x=>!x.hidden&&!!x.start&&x.viewport[0]>1000);
  assert.equal(s.dpr,1);let [x,y,w,h]=s.start;cmd('xdotool',['mousemove',String(Math.round(s.screen[0]+x+w/2)),String(Math.round(s.screen[1]+y+h/2))]);await delay(100);cmd('xdotool',['click','1']);
  await expect('trusted native OS click',s.seq,x=>x.kind==='trusted-start:true');rec('raw Firefox started',{label,id,prefs:prefs(),window:win(id),initial:s});
  return {id,p};
 }catch(e){p.kill('SIGTERM');throw e}
}
async function close(b){if(!b)return;b.p.kill('SIGTERM');await until('raw Firefox process exited',()=>b.p.exitCode!==null||b.p.signalCode!==null,6000).catch(()=>{b.p.kill('SIGKILL')});await delay(400)}
function screenshot(s,name){const [sx,sy]=s.screen,[w,h]=s.viewport;let x=Math.floor(sx+(w-1050)/2),y=Math.floor(sy),height=Math.min(950,h);cmd('ffmpeg',['-y','-v','error','-f','x11grab','-draw_mouse','0','-video_size','1050x'+height,'-i',process.env.DISPLAY+'+'+x+','+y,'-frames:v','1',path.join(out,name+'.png')]);return {x,y,w:1050,h:height}}
(async()=>{
 await new Promise(resolve=>server.listen(port,'127.0.0.1',resolve));
 const original=prefs().gsettings;let b;
 try {
  rec('binary',{browserPath,version:cmd(browserPath,['--version'])});
  if(startup==='reduced'){
   const native=await nativeSetting(false);let seq=sequence;b=await launch('raw-reduced');
   await test('Raw Firefox genuine startup OS reduced isolated fresh WM/session',async()=>{let reduced=await expect('raw reduced startup',seq,x=>x.reduced&&route(x,true));return {native,reduced,g:screenshot(reduced,'raw-firefox-startup-reduced')}});
   return
  }
  rec('system baseline',await nativeSetting(true));b=await launch('raw-normal');let id=b.id;
  await test('Raw Firefox baseline actual native decoded',async()=>{let s=await expect('baseline',0,x=>!x.hidden&&!x.reduced&&route(x,false));return {state:s,nativeScreen:screenshot(s,'raw-firefox-normal')}});
  await test('Native alternate tab with explicit title, URL, focus and original hidden/restore',async()=>{
   const before=report.states.findLast(x=>route(x,false));await activate(id);key('ctrl+t');await delay(250);key('ctrl+l');
   cmd('xdotool',['type','--clearmodifiers','http://127.0.0.1:'+port+'/rig175-native-tab-witness']);key('Return');
   let hidden;
   try{
    const alt=await expect('alternate loopback page actual beacon',before.seq,x=>x.kind==='native-alt-page'&&x.focus&&x.href.endsWith('/rig175-native-tab-witness'));
    const wm=await until('active witness browser title',()=>{const w=windows();return w.includes('Rig175 native tab witness')&&active(id)&&w});
    rec('actual selected native alternate tab',{alt,wm});
    hidden=await expect('original genuine hidden native document exact posters',before.seq,x=>x.hidden&&route(x,true));return {hidden,wm,alt}
   }finally{
    let afterSeq=sequence;
    if(windows().includes('Rig175 native tab witness')||!windows().includes('Frog 6/7'))key('ctrl+w');
    await until('original active browser title restored',()=>windows().includes('Frog 6/7')&&active(id));
    let restored=await expect('original visible native restore',afterSeq,x=>!x.hidden&&route(x,false));
    let fresh=restored.cards.every(c=>before.cards.find(z=>z.id===c.id).src!==c.src);rec('raw actual tab restore',{state:restored,fresh});if(hidden)assert.ok(fresh)
   }
  });
  await test('Raw Firefox actual minimized X11 and restore',async()=>{
   const before=report.states.findLast(x=>route(x,false));cmd('xdotool',['windowminimize',id]);await delay(600);let wm=win(id);rec('raw Firefox minimized actual WM',wm);assert.ok(/_NET_WM_STATE_HIDDEN|Iconic|IsUnMapped/.test(wm.window+' '+wm.info.join(' ')));
   let hidden;try{hidden=await expect('real minimized Firefox hidden',before.seq,x=>x.hidden&&route(x,true));return {hidden,wm}}finally{let afterSeq=sequence;cmd('xdotool',['windowmap',id]);await activate(id);let restored=await expect('raw WM restored',afterSeq,x=>!x.hidden&&route(x,false));let fresh=restored.cards.every(c=>before.cards.find(z=>z.id===c.id).src!==c.src);rec('raw WM restore',{state:restored,fresh});if(hidden)assert.ok(fresh);}
  });
  await test('Raw Firefox real dynamic GTK/GSettings reduced then normal',async()=>{
   const before=report.states.findLast(x=>route(x,false)),native=await nativeSetting(false);rec('raw Firefox actual system disabled',native);
   try{const reduced=await expect('actual dynamic reduced',before.seq,x=>x.reduced&&route(x,true));const g=screenshot(reduced,'raw-firefox-dynamic-reduced');await delay(700);const restoredNative=await nativeSetting(true);const restored=await expect('actual dynamic reduced restored',reduced.seq,x=>!x.reduced&&route(x,false));assert.ok(restored.cards.every(c=>before.cards.find(z=>z.id===c.id).src!==c.src));return{native,reduced,g,restoredNative,restored}}finally{await nativeSetting(true)}
  });
 }finally{await close(b);await nativeSetting(original==='true');rec('restored disposable system setting',prefs());server.close()}
})().catch(e=>{report.checks.push({name:'top-level',ok:false,evidence:String(e.stack||e)});console.error(e);process.exitCode=1;server.close()}).finally(()=>{report.finished=new Date().toISOString();fs.writeFileSync(path.join(out,'raw-firefox-report.json'),JSON.stringify(report,null,2));console.log('RIG178 RAW FIREFOX',report.checks.length,'FAILED',report.checks.filter(x=>!x.ok).length)});
