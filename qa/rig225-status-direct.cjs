const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict');
const out='rig225-status-direct-native';fs.mkdirSync(out,{recursive:true});
const report={scope:'PR119 isolated direct-mode leave/cleanup only; exact public Sleeping Queens renderer + unchanged baseline layout CSS, existing guard vs rollback. Frozen actual scale/model shell/menu; not actual app, fitter, real menu, layout or global release PASS.',cases:[],comparisons:[],errors:[]};
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const sizes=s=>s.art.map(a=>a.slice(2));
const geometry=s=>[s.status,s.art,s.dock,s.table,s.source,s.overlay,s.free,s.path,s.inlineOffsets,s.actionCount,s.rack];
const residueFree=s=>[s.source,s.overlay,s.free,s.path,s.inlineOffsets].every(n=>n===0);
const modeNull=e=>/null/i.test(e.message)&&/mode/i.test(e.message)&&/portalParts/.test(e.stack)&&/clearPosition/.test(e.stack);
async function run(browser,arm,scenario){
 const ctx=await browser.newContext({viewport:{width:1280,height:750},deviceScaleFactor:1,reducedMotion:'reduce'});
 await ctx.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:8765/')?r.continue():r.abort());
 const page=await ctx.newPage(),row={arm,scenario,steps:{},errors:[],assertions:{},pointers:[]};
 let phase='initial';
 page.on('pageerror',e=>row.errors.push({phase,message:e.message,stack:e.stack}));
 report.cases.push(row);
 const pointer=async(selector,index=0)=>{
  let hit=await page.evaluate(({selector,index})=>{
   const n=document.querySelectorAll(selector)[index];
   if(!n)return {selector,index,ok:false,why:'not found'};
   const r=n.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
   return {selector,index,x,y,ok:r.width>0&&r.height>0&&x>0&&x<innerWidth&&y>0&&y<innerHeight&&n.contains(document.elementFromPoint(x,y))};
  },{selector,index});
  row.pointers.push({phase,...hit});
  assert(hit.ok,'physical pointer target occluded '+JSON.stringify(hit));return hit;
 };
 const step=async label=>{
  phase=label;await page.mouse.move(1,1);await page.waitForTimeout(180);
  row.steps[label]=await page.evaluate(()=>qa.snapshot());
  await page.screenshot({path:out+'/'+arm+'-'+scenario+'-'+label+'.png'});
  return row.steps[label];
 };
 const drag=async(index,x,y)=>{
  phase='drag-'+index;const pos=await pointer('.special-seat-status strong[data-fg-status-handle]',index);
  await page.mouse.move(pos.x,pos.y);await page.mouse.down();await page.mouse.move(x,y,{steps:12});await page.mouse.up();
 };
 try{
  await page.goto('http://127.0.0.1:8765/rig225-status-direct.html?arm='+arm);
  await page.waitForFunction(()=>document.querySelector('.fg-hand-sorts')&&document.querySelectorAll('.special-seat-status strong[data-fg-status-handle]').length===5);
  const initial=await step('initial');
  await drag(1,920,470);const moved=await step('opponent-dragged');
  await drag(0,290,450);const both=await step('both-dragged');
  row.assertions.initialArt=initial.art.length===17&&initial.art.every(a=>Math.abs(a[2]-54.265625)<.15&&Math.abs(a[3]-74.984375)<.15);
  row.assertions.directPath=moved.source===0&&moved.overlay===0&&moved.free>0&&both.free>moved.free&&both.path>0;
  row.assertions.independentNames=!eq(initial.status[1],moved.status[1])&&!eq(initial.status[0],both.status[0])&&eq(moved.status[1],both.status[1]);
  row.assertions.noSizeOrActionChange=[moved,both].every(s=>eq(sizes(s),sizes(initial))&&s.actionCount===0&&eq(s.rack,initial.rack));
  let last=both;
  if(scenario==='after-reset'){
   for(const n of [1,0]){
    phase='reset-'+n;const t=await pointer('.special-seat-status strong[data-fg-status-handle]',n);
    await page.mouse.dblclick(t.x,t.y);last=await step('reset-'+n);
   }
   row.assertions.resetBeforeLeave=residueFree(last)&&eq(geometry(initial),geometry(last));
  }
  phase='leave-click';const leave=await pointer('#leave');
  await page.mouse.click(leave.x,leave.y);
  const menu=await step('menu');
  for(let i=0;i<4;i++){phase='menu-stale-mutation';await page.evaluate(()=>qa.pulse());await page.waitForTimeout(80);}
  const final=await step('menu-settled');
  row.assertions.modeledMenuVisible=final.state===null&&final.screenHidden&&!final.menuHidden&&menu.leaveCallbacks===1&&final.leaveCallbacks===1&&final.actionCount===0;
  row.assertions.cleanMenu=residueFree(menu)&&residueFree(final);
  row.assertions.noModeErrors=row.errors.length===0;
  row.assertions.baselineReproduction=arm==='candidate'||row.errors.some(modeNull);
  phase='enter-click';const enter=await pointer('#enter');await page.mouse.click(enter.x,enter.y);
  await page.waitForFunction(()=>document.querySelectorAll('.special-seat-status strong[data-fg-status-handle]').length===5);
  const reentered=await step('reentered');
  row.assertions.cleanReentry=residueFree(reentered)&&eq(geometry(initial),geometry(reentered))&&reentered.code==='native-second-round'&&reentered.enterCallbacks===1&&reentered.actionCount===0;
  row.assertions.noOtherErrors=row.errors.every(modeNull);
  if(arm==='candidate')row.assertions.noModeErrors=row.errors.length===0;
 }catch(e){row.exception=String(e.stack||e);report.errors.push(row.exception)}finally{await ctx.close();fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2));}
}
(async()=>{const browser=await chromium.launch({headless:false});try{
 for(const scenario of ['after-reset','while-free'])for(const arm of ['baseline','candidate'])await run(browser,arm,scenario);
 for(const scenario of ['after-reset','while-free']){
 const a=report.cases.find(r=>r.scenario===scenario&&r.arm==='baseline'),b=report.cases.find(r=>r.scenario===scenario&&r.arm==='candidate');
 const keys=Object.keys(a.steps).filter(s=>!s.startsWith('menu')&&s!=='reentered');
 report.comparisons.push({scenario,preLeave:keys.length>0&&keys.every(k=>b.steps[k]&&eq(geometry(a.steps[k]),geometry(b.steps[k]))),stages:keys});
 }
 }finally{await browser.close();fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2));}
 const baselineOK=report.cases.filter(r=>r.arm==='baseline').every(r=>!r.exception&&r.assertions.baselineReproduction&&r.assertions.noOtherErrors&&r.assertions.modeledMenuVisible);
 const candidateOK=report.cases.filter(r=>r.arm==='candidate').every(r=>!r.exception&&Object.values(r.assertions).every(Boolean));
 if(report.cases.length!==4||!baselineOK||!candidateOK||report.comparisons.some(r=>!r.preLeave))process.exitCode=1;
})().catch(e=>{report.errors.push(String(e.stack||e));fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2));process.exitCode=1});
