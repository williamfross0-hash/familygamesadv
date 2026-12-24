/* Rig222 visual-only continuation. Requires the unchanged Rig221 V30/V31
   fixture server and browser runtime. No gameplay inputs, no hit replays,
   no production or DEV deployment. Fail closed on unstable frames. */
const fs=require('fs'), path=require('path'), {chromium}=require('playwright');
const cases=require('./cases.json');
const origin='http://127.0.0.1:8765';
const out=path.resolve(process.argv[2]||'rig224-cash-aba-evidence');
fs.mkdirSync(out,{recursive:true});
const report={scope:'Same-document A/B/A z-index only public fixture; synthetic state. Both natural starting arms; not live game or physical device.',cases:[],errors:[]};
async function main(){
 const browser=await chromium.launch({headless:false,args:['--no-sandbox','--disable-background-networking']});
 try{
  for(const p of cases){
   const {w,h,count,header,mode,scenario,realShell,inspectLot,ownership}=p.c;
   const params={mode,count,phase:scenario==='late'?'late':'early',header,realShell:'1',paid:'1',dice:'1'};
   if(scenario==='bot')params.bot='1';
   if(scenario==='highcash')params.highCash='1';
   if(inspectLot!==undefined){params.inspectLot=inspectLot;params.ownership=ownership;}
   else if(!['pick','early','late','bot','highcash'].includes(scenario))params.scenario=scenario;
   if(!realShell)throw Error('Unexpected fixture scope');
   const row={id:p.id,study:p.study,priorPixelDiff:p.priorPixelDiff,arms:{}};
   for(const arm of ['baseline','candidate']){
    // Fresh matched context removes previous navigation/focus/hover state.
    const ctx=await browser.newContext({viewport:{width:w,height:h},reducedMotion:'reduce',hasTouch:p.study==='shell-target'});
    try{
     await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
     const page=await ctx.newPage();
     const session=await ctx.newCDPSession(page); let layerEvent=null;
     session.on('LayerTree.layerTreeDidChange',v=>{layerEvent=v;});
     await session.send('LayerTree.enable');
     page.on('pageerror',e=>report.errors.push({id:p.id,arm,error:String(e)}));
     // Neutral pointer before and after navigation. Check that it does not hover a control.
     await page.mouse.move(1,1);
     await page.goto(origin+'/rig201v20-cash-paid-shell-'+arm+'.html?'+new URLSearchParams(params),{waitUntil:'load'});
     await page.waitForFunction(()=>window.runtimeSnap&&runtimeSnap().actualSpaces>0);
     await page.waitForFunction(()=>[...document.querySelectorAll('.estate-token')].every(x=>x.classList.contains('fg-cutout')));
     await page.mouse.move(1,1);
     await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
     await page.waitForTimeout(130);
     const state=await page.evaluate(()=>({
       viewport:[innerWidth,innerHeight],dpr:devicePixelRatio,history:runtimeSnap().history,
       neutralTarget:document.elementFromPoint(1,1)?.tagName??null,
       hoveredInteractive:[...document.querySelectorAll('button:hover,a:hover,input:hover,select:hover,[role="button"]:hover')].map(e=>e.textContent.trim()),
       focusedInteractive:!!document.activeElement?.matches('button,a,input,select,[role="button"]'),
       split:!!document.querySelector('.estate-deed[data-fg-cash-deed-split]'),
       deed:document.querySelector('.estate-deed')?.innerText??null,
       rects:Object.fromEntries(['.estate-deed','#card-hand-dock>.castle-panel','.estate-deed[data-fg-cash-deed-split]>span:first-of-type'].map(s=>{const r=document.querySelector(s)?.getBoundingClientRect();return [s,r?[r.x,r.y,r.width,r.height]:null]}))
     }));
     if(state.hoveredInteractive.length||state.focusedInteractive||!state.split||state.history.length)throw Error('Unmatched or non-neutral fixture state '+JSON.stringify(state));
     if(inspectLot!==undefined&&!state.deed?.includes('SPACE '+(inspectLot+1)))throw Error('Wrong inspected deed '+state.deed);
     const selector='.estate-deed[data-fg-cash-deed-split]>span:first-of-type';
     const expected=arm==='baseline'?'4':'6';
     const original=await page.evaluate(sel=>{
       const e=document.querySelector(sel);
       return {computed:getComputedStyle(e).zIndex,value:e.style.getPropertyValue('z-index'),priority:e.style.getPropertyPriority('z-index'),inline:e.getAttribute('style')};
     },selector);
     if(original.computed!==expected)throw Error('unexpected natural z-index '+JSON.stringify(original));
     const phases=[];
     for(const phase of ['A','B','A2']){
       if(phase==='B')await page.evaluate(({selector,expected})=>document.querySelector(selector).style.setProperty('z-index',expected==='4'?'6':'4','important'),{selector,expected});
       if(phase==='A2')await page.evaluate(({selector,original})=>{
         const el=document.querySelector(selector);
         if(original.value)el.style.setProperty('z-index',original.value,original.priority);else el.style.removeProperty('z-index');
       },{selector,original});
       await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
       await page.waitForTimeout(130);
       const paint=await page.evaluate(sel=>{
         const p=document.querySelector(sel),dock=document.querySelector('#card-hand-dock>.castle-panel');
         const props=['position','zIndex','opacity','transform','filter','backdropFilter','isolation','mixBlendMode','contain','willChange','overflow','fontFamily','fontSize','fontWeight','fontStyle','lineHeight','color','backgroundColor','textShadow','webkitFontSmoothing','boxShadow'];
         const view=e=>{let s=getComputedStyle(e),r=e.getBoundingClientRect();return {tag:e.tagName,id:e.id,className:e.className,text:e.textContent.trim().slice(0,150),rect:[r.x,r.y,r.width,r.height],css:Object.fromEntries(props.map(k=>[k,s[k]]))}};
         const targets=[p,dock,...dock.querySelectorAll('button,h3,.castle-prompt,.action-prompt')];
         const selected=[...new Set(targets.flatMap(e=>{let a=[];while(e&&e!==document.documentElement){a.push(e);e=e.parentElement;}return a;}))];
         return {zIndex:getComputedStyle(p).zIndex,history:runtimeSnap().history,neutral:document.elementFromPoint(1,1)?.tagName,interactiveHovered:[...document.querySelectorAll('button:hover,a:hover,input:hover,select:hover,[role="button"]:hover')].length,focusedInteractive:!!document.activeElement?.matches('button,a,input,select,[role="button"]'),targets:selected.map(view)};
       },selector);
       const want=phase==='B'?(expected==='4'?'6':'4'):expected;
       if(paint.zIndex!==want||paint.history.length||paint.interactiveHovered||paint.focusedInteractive)throw Error('state mismatch '+JSON.stringify(paint));
       for(let i=0;i<3;i++){await page.screenshot({path:path.join(out,p.id+'-'+arm+'-'+phase+'-'+i+'.png')});await page.waitForTimeout(80);}
       const layers=structuredClone(layerEvent?.layers||[]);
       const reasons=[];
       for(const l of layers){try{reasons.push({layerId:l.layerId,...await session.send('LayerTree.compositingReasons',{layerId:l.layerId})});}catch(e){reasons.push({layerId:l.layerId,error:String(e)});}}
       const snap=await session.send('DOMSnapshot.captureSnapshot',{computedStyles:['position','z-index','opacity','transform','isolation','will-change','filter','font-family','font-size','color','background-color'],includePaintOrder:true,includeDOMRects:true});
       fs.writeFileSync(path.join(out,p.id+'-'+arm+'-'+phase+'-paint.json'),JSON.stringify({paint,layers,reasons,snapshot:snap},null,2));
       phases.push({phase,paint,layerCount:layers.length,reasonErrors:reasons.filter(r=>r.error).length});
     }
     row.arms[arm]={state,original,phases};
    }finally{await ctx.close();}
   }
   report.cases.push(row);
   fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));
  }
 }finally{await browser.close();}
}
main().catch(e=>{report.errors.push(String(e.stack||e));process.exitCode=1}).finally(()=>fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)));
