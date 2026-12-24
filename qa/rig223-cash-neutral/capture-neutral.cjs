/* Rig222 visual-only continuation. Requires the unchanged Rig221 V30/V31
   fixture server and browser runtime. No gameplay inputs, no hit replays,
   no production or DEV deployment. Fail closed on unstable frames. */
const fs=require('fs'), path=require('path'), {chromium}=require('playwright');
const cases=require('./affected.json');
const origin='http://127.0.0.1:8765';
const out=path.resolve(process.argv[2]||'rig222-cash-neutral-evidence');
fs.mkdirSync(out,{recursive:true});
const report={scope:'Native screenshot-only isolated public fixture; synthetic state. Not live game or physical device.',cases:[],errors:[]};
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
     for(let i=0;i<3;i++){await page.screenshot({path:path.join(out,p.id+'-'+arm+'-'+i+'.png')});await page.waitForTimeout(80);}
     row.arms[arm]=state;
    }finally{await ctx.close();}
   }
   report.cases.push(row);
   fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));
  }
 }finally{await browser.close();}
}
main().catch(e=>{report.errors.push(String(e.stack||e));process.exitCode=1}).finally(()=>fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)));
