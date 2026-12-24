/* QA-only: Rig224 exact three diagnostic cases, no runtime source changes.
   z6 retains purpose hit; independently promote dock and/or mascot with
   will-change:opacity (avoids transform/filter-induced fixed CBs). */
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const cases=require('./cases.json'),origin='http://127.0.0.1:8765';
const out=path.resolve(process.argv[2]||'rig225-cash-layers-evidence');fs.mkdirSync(out,{recursive:true});
const report={scope:'Isolated headed Chromium modeled fixtures; QA-only inline will-change:opacity; not live or physical device.',cases:[],errors:[]};
const sel={split:'.estate-deed[data-fg-cash-deed-split]>span:first-of-type',dock:'#card-hand-dock',mascot:'.fg-local-mascots'};
const phases=[['z4-reference',false,false,4],['z6-native',false,false,6],['z6-dock',true,false,6],['z6-mascot',false,true,6],['z6-both',true,true,6],['z6-restored',false,false,6],['z4-restored',false,false,4]];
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
async function main(){
 const browser=await chromium.launch({headless:false,args:['--no-sandbox','--disable-background-networking']});
 try{for(const p of cases){
 const {w,h,count,header,mode,scenario,realShell,inspectLot,ownership}=p.c,params={mode,count,phase:scenario==='late'?'late':'early',header,realShell:'1',paid:'1',dice:'1'};
 if(scenario==='bot')params.bot='1';if(scenario==='highcash')params.highCash='1';if(inspectLot!==undefined){params.inspectLot=inspectLot;params.ownership=ownership}else if(!['pick','early','late','bot','highcash'].includes(scenario))params.scenario=scenario;
 if(!realShell)throw Error('unexpected fixture scope');
 const row={id:p.id,study:p.study,phases:[]},ctx=await browser.newContext({viewport:{width:w,height:h},reducedMotion:'reduce',hasTouch:p.study==='shell-target'});
 try{
 await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());const page=await ctx.newPage();page.on('pageerror',e=>report.errors.push({id:p.id,error:String(e)}));
 const cdp=await ctx.newCDPSession(page);let latest=[];cdp.on('LayerTree.layerTreeDidChange',v=>latest=v.layers||[]);await cdp.send('LayerTree.enable');
 await page.mouse.move(1,1);await page.goto(origin+'/rig201v20-cash-paid-shell-candidate.html?'+new URLSearchParams(params),{waitUntil:'load'});
 await page.waitForFunction(()=>window.runtimeSnap&&runtimeSnap().actualSpaces>0);await page.waitForFunction(()=>[...document.querySelectorAll('.estate-token')].every(x=>x.classList.contains('fg-cutout')));
 await page.mouse.move(1,1);
 const settle=async()=>{await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});await page.waitForTimeout(130)};await settle();
 let originals=await page.evaluate(sel=>{let out={};for(const [k,s] of Object.entries(sel)){const e=document.querySelector(s);if(!e)throw Error('missing '+s);const prop=k==='split'?'z-index':'will-change';out[k]={prop,value:e.style.getPropertyValue(prop),priority:e.style.getPropertyPriority(prop),computed:getComputedStyle(e).getPropertyValue(prop),attribute:e.getAttribute('style')}}return out},sel);
 if(originals.split.computed!=='6'||originals.dock.computed!=='auto'||originals.mascot.computed!=='auto')throw Error('unexpected initial inline '+JSON.stringify(originals));
 if(inspectLot!==undefined&&!(await page.locator('.estate-deed').innerText()).includes('SPACE '+(inspectLot+1)))throw Error('wrong deed');
 const set=async(dock,mascot,z)=>page.evaluate(({sel,originals,dock,mascot,z})=>{for(const [k,s] of Object.entries(sel)){let e=document.querySelector(s),o=originals[k];let trial=k==='split'?z===4?'4':null:(k==='dock'?dock:mascot)?'opacity':null;if(trial)e.style.setProperty(o.prop,trial,'important');else if(o.value)e.style.setProperty(o.prop,o.value,o.priority);else e.style.removeProperty(o.prop);}}, {sel,originals,dock,mascot,z});
 for(const [name,dock,mascot,z] of phases){
 await set(dock,mascot,z);await settle();
 const state=await page.evaluate(snap,{sel});
 if(state.target.split.z!==String(z)||state.target.dock.willChange!==(dock?'opacity':'auto')||state.target.mascot.willChange!==(mascot?'opacity':'auto')||state.interactiveHovered||state.runtime.history.length)throw Error('unexpected state '+name);
 for(let i=0;i<2;i++){await page.screenshot({path:path.join(out,p.id+'-'+name+'-'+i+'.png')});await page.waitForTimeout(80);}
 const layers=structuredClone(latest),reasons=[];for(const l of layers){try{reasons.push({layerId:l.layerId,...await cdp.send('LayerTree.compositingReasons',{layerId:l.layerId})})}catch(e){reasons.push({layerId:l.layerId,error:String(e)})}}
 const snapshot=await cdp.send('DOMSnapshot.captureSnapshot',{computedStyles:['position','z-index','opacity','transform','will-change'],includePaintOrder:true,includeDOMRects:true});
 // Temporarily insert inert zero-opacity fixed probes, read actual viewport positions, remove.
 const probes=await page.evaluate(sel=>Object.fromEntries(['dock','mascot'].map(k=>{let root=document.querySelector(sel[k]),e=document.createElement('i');e.style.cssText='position:fixed;left:11px;top:7px;width:1px;height:1px;opacity:0;pointer-events:none;display:block;margin:0;padding:0;border:0;';root.append(e);let r=e.getBoundingClientRect(),ret=[r.x,r.y,r.width,r.height];e.remove();return[k,ret]})),sel);
 // Focusability and target hit checks without gameplay callbacks: keyboard traversal, record no scrolling, then blur.
 const beforeFocus=await page.evaluate(()=>({active:document.activeElement.tagName,history:runtimeSnap().history,scroll:[scrollX,scrollY,document.querySelector('#card-hand-dock').scrollTop]}));
 const focus=[];for(let i=0;i<8;i++){await page.keyboard.press('Tab');focus.push(await page.evaluate(()=>{let e=document.activeElement;return {tag:e.tagName,id:e.id,cls:String(e.className),text:e.textContent.trim().slice(0,120),scroll:[scrollX,scrollY,document.querySelector('#card-hand-dock').scrollTop],history:runtimeSnap().history}}));if(focus.at(-1).tag==='BODY')break;}
 await page.evaluate(()=>{document.activeElement?.blur();const b=document.body,old=b.getAttribute('tabindex');b.setAttribute('tabindex','-1');b.focus({preventScroll:true});if(old===null)b.removeAttribute('tabindex');else b.setAttribute('tabindex',old);});await page.mouse.move(1,1);
 const focusAfter=await page.evaluate(()=>({active:document.activeElement.tagName,history:runtimeSnap().history,scroll:[scrollX,scrollY,document.querySelector('#card-hand-dock').scrollTop]}));
 fs.writeFileSync(path.join(out,p.id+'-'+name+'.json'),JSON.stringify({state,layers,reasons,snapshot,probes,beforeFocus,focus,focusAfter}));
 row.phases.push({name,layerCount:layers.length,reasonErrors:reasons.filter(r=>r.error).length,purposeHits:state.hits.filter(x=>x.kind==='purpose').map(x=>x.ok),interactiveHits:state.hits.filter(x=>x.kind==='interactive').map(x=>x.ok),probes,focus,focusAfter});
 }
 // One actual purpose click/touch per independent z6 control configuration after neutral evidence,
 // with no click if not hit. Stable zero callback history required; report fail rather than hide.
 row.purposeProbes=[];for(const [name,dock,mascot,z] of phases.filter(x=>x[3]===6&&x[0]!=='z6-restored')){
 await set(dock,mascot,z);await settle();
 const probe=await page.evaluate(sel=>{let el=document.querySelector(sel.split),r=document.createRange();r.selectNodeContents(el);let b=r.getClientRects()[0],x=b.x+b.width/2,y=b.y+b.height/2,t=document.elementFromPoint(x,y);return {x,y,hit:t===el||el.contains(t),history:runtimeSnap().history}},sel);
 if(probe.hit){if(p.study==='shell-target')await page.touchscreen.tap(probe.x,probe.y);else await page.mouse.click(probe.x,probe.y);await page.waitForTimeout(30)};const after=await page.evaluate(()=>runtimeSnap().history);row.purposeProbes.push({name,...probe,after,historyExact:JSON.stringify(probe.history)===JSON.stringify(after)});await page.mouse.move(1,1);
 }
 }finally{await ctx.close()};report.cases.push(row);fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));
 }}finally{await browser.close()}
}
main().catch(e=>{report.errors.push(String(e.stack||e));process.exitCode=1}).finally(()=>fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)));
