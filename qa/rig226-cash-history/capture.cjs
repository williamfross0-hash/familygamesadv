/* QA-only exact debt case. Compare first-paint V30 vs staged z6->z4,
   isolate prior focus/probe/layer order; precisely compare narrower dock
   opacity hint applying/removing declaratively as split state changes. */
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const origin='http://127.0.0.1:8765',out=path.resolve(process.argv[2]||'rig226-cash-history-evidence');fs.mkdirSync(out,{recursive:true});
const report={scope:'QA-only matched debt portrait history; isolated changing compositor hints and split lifecycle, not runtime or actual menu',contexts:[],errors:[]};
const sel={screen:'#screen-game',split:'.estate-deed[data-fg-cash-deed-split]>span:first-of-type',deed:'.estate-deed',dock:'#card-hand-dock',mascot:'.fg-local-mascots'};
const css='@media(max-width:359px) and (orientation:portrait){#screen-game[data-fg-paid-cash-anchor][data-piece-type="monopoly"]:has(.estate-center>.estate-deed[data-fg-cash-deed-split]) #card-hand-dock{will-change:opacity!important;}}';
const snap=sel=>{
 const q=s=>document.querySelector(s),r=e=>{let b=e.getBoundingClientRect();return [b.x,b.y,b.width,b.height]},style=e=>{if(!e)return null;let c=getComputedStyle(e);return {rect:r(e),z:c.zIndex,will:c.willChange,transform:c.transform,opacity:c.opacity}};
 const all=[...document.querySelectorAll('*')],id=e=>e?all.indexOf(e):-1,vis=e=>e.getClientRects().length&&getComputedStyle(e).visibility==='visible'&&getComputedStyle(e).display!=='none';
 const geometry=all.filter(vis).map(e=>({id:id(e),rect:r(e),scroll:[e.clientWidth,e.scrollWidth,e.clientHeight,e.scrollHeight,e.scrollLeft,e.scrollTop],zoom:e.currentCSSZoom,offsetParent:id(e.offsetParent)}));
 const fixed=all.filter(e=>vis(e)&&getComputedStyle(e).position==='fixed').map(e=>({id:id(e),rect:r(e)}));
 const dice=[...document.querySelectorAll('.estate-die,.estate-die *')].map(e=>({tag:e.tagName,cls:String(e.className),style:style(e),background:getComputedStyle(e).backgroundColor,shadow:getComputedStyle(e).boxShadow}));
 const runtime=runtimeSnap();for(const a of runtime.actions)delete a.centerHit;
 return {geometry,fixed,dice,runtime,split:style(q(sel.split)),dock:style(q(sel.dock)),mascot:style(q(sel.mascot)),active:document.activeElement.tagName,flag:q(sel.deed)?.hasAttribute('data-fg-cash-deed-split'),paid:q(sel.screen).hasAttribute('data-fg-paid-cash-anchor')};
};
const params=new URLSearchParams({mode:'monopoly',count:'8',phase:'early',header:'148',realShell:'1',paid:'1',dice:'1',scenario:'debt'});
async function main(){
 const browser=await chromium.launch({headless:false,args:['--no-sandbox','--disable-background-networking']});
 try{for(const arm of ['fresh-v30','late-neutral','late-prior-focus','declarative-guard']){
  const ctx=await browser.newContext({viewport:{width:320,height:568},reducedMotion:'reduce',hasTouch:true});try{
   await ctx.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin!==origin)return r.abort();if(arm==='declarative-guard'&&u.pathname==='/cash-status-compact.css'){const z=await r.fetch();if(!z.ok())throw Error('CSS not available');return r.fulfill({status:z.status(),contentType:'text/css; charset=utf-8',body:(await z.text())+'\n'+css+'\n'})}return r.continue()});
   const page=await ctx.newPage();page.on('pageerror',e=>report.errors.push({arm,error:String(e)}));
   await page.mouse.move(1,1);await page.goto(origin+'/rig201v20-cash-paid-shell-'+(arm==='fresh-v30'?'baseline':'candidate')+'.html?'+params,{waitUntil:'load'});
   await page.waitForFunction(()=>window.runtimeSnap&&runtimeSnap().actualSpaces>0);
   await page.waitForFunction(()=>[...document.querySelectorAll('.estate-token')].every(x=>x.classList.contains('fg-cutout')));
   await page.mouse.move(1,1);
   const settle=async()=>{await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});await page.waitForTimeout(130);};
   const row={arm,phases:[]};report.contexts.push(row);
   const capture=async name=>{await settle();const state=await page.evaluate(snap,sel);if(state.runtime.history.length)throw Error('unexpected callback');for(let i=0;i<2;i++){await page.screenshot({path:path.join(out,arm+'-'+name+'-'+i+'.png')});await page.waitForTimeout(80)}row.phases.push({name,state});};
   const props=async(z,dock,mascot)=>page.evaluate(({sel,z,dock,mascot})=>{for(const [k,v,p]of [['split',z,'z-index'],['dock',dock,'will-change'],['mascot',mascot,'will-change']]){const e=document.querySelector(sel[k]);if(!e)throw Error('target missing '+k);if(v)e.style.setProperty(p,v,'important');else e.style.removeProperty(p)}},{sel,z,dock,mascot});
   const perturb=async()=>{await page.evaluate(sel=>{for(const k of ['dock','mascot']){const e=document.createElement('i');e.style.cssText='position:fixed;left:11px;top:7px;width:1px;height:1px;opacity:0;pointer-events:none;';document.querySelector(sel[k]).append(e);e.getBoundingClientRect();e.remove()}},sel);
    for(let i=0;i<8;i++)await page.keyboard.press('Tab');await page.evaluate(()=>{document.activeElement?.blur();const b=document.body,o=b.getAttribute('tabindex');b.setAttribute('tabindex','-1');b.focus({preventScroll:true});if(o===null)b.removeAttribute('tabindex');else b.setAttribute('tabindex',o)});await page.mouse.move(1,1);
   };
   if(arm==='fresh-v30'){await capture('z4-start');continue}
   if(arm==='declarative-guard'){
     await capture('enabled');
     // QA-only temporarily remove and restore split flag (not gameplay); verify
     // selector relinquishes dock hint without style-attribute mutation.
     await page.evaluate(sel=>document.querySelector(sel.deed).removeAttribute('data-fg-cash-deed-split'),sel);await capture('split-off');
     await page.evaluate(sel=>document.querySelector(sel.deed).setAttribute('data-fg-cash-deed-split',''),sel);await capture('split-restored');
     if(row.phases[0].state.dock.will!=='opacity'||row.phases[1].state.dock.will!=='auto'||row.phases[2].state.dock.will!=='opacity')throw Error('split guard lifecycle mismatch');
     continue;
   }
   await capture('z6-first');
   const phases=[['z4-reference','4',null,null],['z6-native',null,null,null],['z6-dock',null,'opacity',null],['z6-mascot',null,null,'opacity'],['z6-both',null,'opacity','opacity'],['z6-restored',null,null,null],['z4-restored','4',null,null]];
   for(const [name,z,dock,mascot] of phases){await props(z,dock,mascot);await capture(name);if(arm==='late-prior-focus')await perturb()}
  }finally{await ctx.close()}
 }}finally{await browser.close()}
}
main().catch(e=>{report.errors.push(String(e.stack||e));process.exitCode=1}).finally(()=>fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)));
