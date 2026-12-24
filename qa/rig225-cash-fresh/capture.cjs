/* QA-only fresh contexts. Two portraits, exact V30 z4, V31 z6 and
   V31 z6 + exact compact paid split-only stylesheet response append.
   No pre-capture focus/probe mutation; no runtime source changes. */
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const cases=require('./cases.json'),origin='http://127.0.0.1:8765';
const out=path.resolve(process.argv[2]||'rig225-cash-fresh-evidence');fs.mkdirSync(out,{recursive:true});
const report={scope:'QA-only fresh matched Chromium contexts (two portrait cases), baseline z4 vs z6 vs z6 + narrow pre-first-paint dock hint; keyboard actions fixture only.',cases:[],errors:[]};
const sel={split:'.estate-deed[data-fg-cash-deed-split]>span:first-of-type',dock:'#card-hand-dock',mascot:'.fg-local-mascots'};
const css='@media(max-width:359px) and (orientation:portrait){#screen-game[data-fg-paid-cash-anchor][data-piece-type="monopoly"]:has(.estate-center>.estate-deed[data-fg-cash-deed-split]) #card-hand-dock{will-change:opacity!important;}}';
const snap=({sel})=>{
 const q=s=>document.querySelector(s),rect=e=>{let r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]},visible=e=>e.getClientRects().length&&getComputedStyle(e).visibility==='visible'&&getComputedStyle(e).display!=='none';
 const all=[...document.querySelectorAll('*')],id=e=>e?all.indexOf(e):-1;
 const f=r=>[r.x,r.y,r.width,r.height];
 const target=Object.fromEntries(Object.entries(sel).map(([k,v])=>{let e=q(v);if(!e)throw Error('missing '+v);let s=getComputedStyle(e);return [k,{id:id(e),rect:rect(e),position:s.position,z:s.zIndex,willChange:s.willChange,transform:s.transform,opacity:s.opacity,pointer:s.pointerEvents,contain:s.contain,filter:s.filter,offsetParent:id(e.offsetParent)}]}));
 const geometry=all.filter(visible).map(e=>({id:id(e),tag:e.tagName,rect:rect(e),scroll:[e.clientWidth,e.scrollWidth,e.clientHeight,e.scrollHeight,e.scrollLeft,e.scrollTop],zoom:e.currentCSSZoom,offsetParent:id(e.offsetParent)}));
 const regions=['.estate-deed','#card-hand-dock','.fg-table-seat','#meld-status-banner','.fg-local-mascots'];
 const text=[],hits=[];
 for(const [region,s] of regions.entries())for(const e of document.querySelectorAll(s)){
  const walk=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);for(let n=walk.nextNode();n;n=walk.nextNode()){
   const el=n.parentElement,s=n.textContent.trim(),style=getComputedStyle(el);if(!s||!visible(el))continue;
   const range=document.createRange();range.selectNodeContents(n);const rr=[...range.getClientRects()].filter(b=>b.width&&b.height);if(!rr.length)continue;
   text.push({region,id:id(el),s,rects:rr.map(f),font:[style.fontSize,style.fontFamily,style.fontWeight,style.lineHeight,el.currentCSSZoom]});
   if(region===0)for(const b of rr)for(const x of [.2,.5,.8]){
    const p=[b.x+b.width*x,b.y+b.height/2],t=document.elementFromPoint(...p);hits.push({kind:el===q(sel.split)?'purpose':'deed',s,p,top:id(t),ok:t===el||el.contains(t)});
   }
  }
 }
 for(const e of all.filter(e=>visible(e)&&e.matches('button,a,input,select,[role="button"]'))){const r=e.getBoundingClientRect();if(!r.width||!r.height)continue;for(const x of [.2,.5,.8])for(const y of [.2,.5,.8]){const p=[r.x+r.width*x,r.y+r.height*y],t=document.elementFromPoint(...p);hits.push({kind:'interactive',s:e.textContent.trim(),id:id(e),p,top:id(t),ok:t===e||e.contains(t)})}}
 const fixed=all.filter(e=>visible(e)&&getComputedStyle(e).position==='fixed').map(e=>({id:id(e),rect:rect(e),ancestors:(()=>{let a=e.parentElement,found=[];while(a){let s=getComputedStyle(a);if(s.transform!=='none'||s.perspective!=='none'||s.filter!=='none'||s.backdropFilter!=='none'||/(paint|layout|strict|content)/.test(s.contain)||/(transform|perspective|filter|backdrop-filter|contain)/.test(s.willChange)||s.contentVisibility==='auto')found.push(id(a));a=a.parentElement;}return found})()}));
 return {viewport:[innerWidth,innerHeight,devicePixelRatio],target,geometry,text,hits,fixed,runtime:runtimeSnap(),interactiveHovered:[...document.querySelectorAll('button:hover,a:hover,input:hover,select:hover,[role="button"]:hover')].length,active:id(document.activeElement)};
};
const focusState=()=>{let e=document.activeElement,r=e.getBoundingClientRect(),d=document.querySelector('.fg-cash-action-sheet');return {tag:e.tagName,cls:String(e.className),id:e.id,adapter:e.closest('#card-hand-dock')?'dock':e.closest('.fg-cash-action-sheet')?'sheet':'other',text:e.textContent.trim().slice(0,120),rect:[r.x,r.y,r.width,r.height],sheetOpen:!!d?.open,disabled:!!e.disabled,scroll:[scrollX,scrollY,document.querySelector('#card-hand-dock').scrollTop,d?.scrollTop||0],history:runtimeSnap().history}};
async function main(){
 const browser=await chromium.launch({headless:false,args:['--no-sandbox','--disable-background-networking']});
 try{for(const p of cases){
 const {w,h,count,header,mode,scenario}=p.c,params={mode,count,phase:'early',header,realShell:'1',paid:'1',dice:'1'};if(scenario!=='early')params.scenario=scenario;
 const row={id:p.id,arms:{}};report.cases.push(row);
 for(const arm of ['baseline','native','dock']){
 const ctx=await browser.newContext({viewport:{width:w,height:h},reducedMotion:'reduce',hasTouch:true});try{
 let cssHits=0;await ctx.route('**/*',async r=>{
  const u=new URL(r.request().url());if(u.origin!==origin)return r.abort();
  if(arm==='dock'&&u.pathname==='/cash-status-compact.css'){const response=await r.fetch();if(!response.ok())throw Error('original CSS not accessible');cssHits++;return r.fulfill({status:response.status(),contentType:'text/css; charset=utf-8',body:(await response.text())+'\n'+css+'\n'});}
  return r.continue();
 });
 const page=await ctx.newPage();page.on('pageerror',e=>report.errors.push({id:p.id,arm,error:String(e)}));
 await page.mouse.move(1,1);await page.goto(origin+'/rig201v20-cash-paid-shell-'+(arm==='baseline'?'baseline':'candidate')+'.html?'+new URLSearchParams(params),{waitUntil:'load'});
 await page.waitForFunction(()=>window.runtimeSnap&&runtimeSnap().actualSpaces>0);await page.waitForFunction(()=>[...document.querySelectorAll('.estate-token')].every(x=>x.classList.contains('fg-cutout')));
 await page.mouse.move(1,1);await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});await page.waitForTimeout(130);
 const state=await page.evaluate(snap,{sel});
 if(state.runtime.history.length||state.interactiveHovered||state.target.split.z!==String(arm==='baseline'?4:6)||state.target.dock.willChange!==(arm==='dock'?'opacity':'auto')||cssHits!==(arm==='dock'?1:0))throw Error('Unexpected fresh state');
 // Capture neutral images before any focus, probe or sheet interaction.
 for(let i=0;i<3;i++){await page.screenshot({path:path.join(out,p.id+'-'+arm+'-'+i+'.png')});await page.waitForTimeout(80);}
 const probes=await page.evaluate(sel=>Object.fromEntries(['dock','mascot'].map(k=>{const root=document.querySelector(sel[k]),e=document.createElement('i');e.style.cssText='position:fixed;left:11px;top:7px;width:1px;height:1px;opacity:0;pointer-events:none;display:block;margin:0;padding:0;border:0;';root.append(e);const r=e.getBoundingClientRect(),ret=[r.x,r.y,r.width,r.height];e.remove();return[k,ret]})),sel);
 // Complete keyboard cycle through normal page, then actual keyboard legal callback.
 const focus=[],seen=new Set();let terminal='limit';
 for(let i=0;i<160;i++){
  await page.keyboard.press('Tab');const f=await page.evaluate(focusState);focus.push(f);
  if(f.tag==='BODY'){terminal='body';break;}const key=JSON.stringify([f.tag,f.cls,f.id,f.text,f.rect]);if(seen.has(key)){terminal='cycle';break;}seen.add(key);
 }
 const dockStops=focus.filter(f=>f.adapter==='dock');if(!dockStops.length||terminal==='limit')throw Error('No complete dock traversal '+terminal);
 const target=await page.evaluate(()=>{let e=[...document.querySelectorAll('#card-hand-dock button')].find(e=>!e.disabled&&e.getClientRects().length&&getComputedStyle(e).visibility==='visible');return e?{label:e.textContent.trim(),sheet:e.classList.contains('fg-cash-action-open')}:null});
 if(!target)throw Error('No legal dock target');
 let reached=false;for(let i=0;i<160;i++){await page.keyboard.press('Tab');const f=await page.evaluate(focusState);if(f.adapter==='dock'&&f.text===target.label){reached=true;break;}}
 if(!reached)throw Error('Keyboard failed to reach legal dock target '+JSON.stringify(target));
 await page.keyboard.press('Enter');await page.waitForTimeout(70);
 const sheet={expected:target.sheet,initial:await page.evaluate(focusState),pages:[],cancel:null,reopened:null};
 if(target.sheet){
  if(!sheet.initial.sheetOpen)throw Error('Keyboard failed to open action sheet');
  // Visit all action-sheet pages by actual keyboard; record focus and modal containment.
  for(let pageno=0;pageno<30;pageno++){
   const controls=await page.evaluate(()=>{const d=document.querySelector('.fg-cash-action-sheet'),r=e=>{let b=e.getBoundingClientRect();return [b.x,b.y,b.width,b.height]};return [...d.querySelectorAll('button')].map(e=>({text:e.textContent.trim(),disabled:e.disabled,rect:r(e),nav:!!e.closest('.fg-cash-action-sheet-nav')}))});
   const cycle=[await page.evaluate(focusState)],visited=new Set(),wanted=new Set(controls.filter(x=>!x.disabled).map(x=>x.text));let end='limit';
   for(let i=0;i<80;i++){await page.keyboard.press('Tab');const f=await page.evaluate(focusState);cycle.push(f);if(f.adapter!=='sheet'){if(f.tag==='BODY')continue;throw Error('focus escaped action sheet');}let key=JSON.stringify([f.tag,f.cls,f.id,f.text,f.rect]);if(visited.has(key)){end='cycle';break;}visited.add(key);if([...wanted].every(label=>cycle.some(x=>x.adapter==='sheet'&&x.text===label))){end='all-enabled';break;}}
   if(end==='limit'||![...wanted].every(label=>cycle.some(x=>x.adapter==='sheet'&&x.text===label)))throw Error('sheet focus incomplete');sheet.pages.push({controls,cycle,end});
   const next=controls.find(x=>x.text==='Next');if(!next||next.disabled)break;
   let reached=false;for(let i=0;i<80;i++){await page.keyboard.press('Tab');let f=await page.evaluate(focusState);if(f.adapter==='sheet'&&f.text==='Next'){reached=true;break;}}if(!reached)throw Error('Next keyboard missing');await page.keyboard.press('Enter');await page.waitForTimeout(60);
  }
  await page.keyboard.press('Escape');await page.waitForTimeout(30);sheet.cancel=await page.evaluate(focusState);if(sheet.cancel.sheetOpen||sheet.cancel.history.length)throw Error('Escape cancellation failed');
  // Return to dock opener through actual Tab; reopen, then select first legal action.
  reached=false;const cur=await page.evaluate(focusState);if(cur.adapter==='dock'&&cur.text===target.label)reached=true;
  for(let i=0;!reached&&i<160;i++){await page.keyboard.press('Tab');const f=await page.evaluate(focusState);if(f.adapter==='dock'&&f.text===target.label)reached=true;}
  if(!reached)throw Error('Reopen keyboard target missing');await page.keyboard.press('Enter');await page.waitForTimeout(60);sheet.reopened=await page.evaluate(focusState);if(!sheet.reopened.sheetOpen)throw Error('Reopen failed');
  const first=await page.evaluate(()=>[...document.querySelectorAll('.fg-cash-action-sheet-list>button')].find(e=>!e.disabled)?.textContent.trim());if(!first)throw Error('No legal sheet action');
  reached=(sheet.reopened.adapter==='sheet'&&sheet.reopened.text===first);for(let i=0;!reached&&i<80;i++){await page.keyboard.press('Tab');const f=await page.evaluate(focusState);if(f.adapter==='sheet'&&f.text===first)reached=true;}if(!reached)throw Error('Sheet first legal keyboard target missing');
  await page.keyboard.press('Enter');await page.waitForTimeout(100);
 }
 const after=await page.evaluate(()=>({state:runtimeSnap(),focus:(document.activeElement?.textContent||'').trim().slice(0,120),sheetOpen:!!document.querySelector('.fg-cash-action-sheet')?.open}));
 // Preserve failures in the output (no forced success, no real live action).
 row.arms[arm]={cssHits,state,probes,focus,terminal,dockStops,target,sheet,after,exactOneCallback:after.state.history.length===1};
 fs.writeFileSync(path.join(out,p.id+'-'+arm+'.json'),JSON.stringify(row.arms[arm]));
 }finally{await ctx.close();}
 }
 fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));
 }}finally{await browser.close()}
}
main().catch(e=>{report.errors.push(String(e.stack||e));process.exitCode=1}).finally(()=>fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)));
