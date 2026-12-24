const {chromium}=require('playwright'), fs=require('node:fs'), assert=require('node:assert/strict');
const modes=['sleepingqueens','sushigo','uno','skipbo','gin','drawdominoes'],out='rig226-hand-sort-native';fs.mkdirSync(out,{recursive:true});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const browser=await chromium.launch({headless:false,args:['--no-sandbox']});const result={scope:'native browser, exact unmodified hand-sort script vs QA-only copy of proposed one-line fallback, model shell and markup/game callback; not real game rules/artwork/device',browser:browser.version(),cases:[]};
try{
for(const mode of modes){
 const cases=[];
 for(const arm of ['baseline','proposal']){
  const page=await browser.newPage({viewport:{width:1024,height:768},deviceScaleFactor:1});let errors=[],steps=[],failures=[],meta={mode,arm};
  page.on('pageerror',e=>errors.push(String(e)));
  const check=(ok,name)=>{if(!ok)failures.push(name)};
  const settle=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r)))));
  const snap=()=>page.evaluate(()=>window.qa.snap());
  const stage=async(name,fn,file)=>{const before=errors.length;await fn();await settle();const s=await snap();steps.push({name,errors:errors.slice(before),s});if(file)await page.screenshot({path:out+'/'+mode+'-'+arm+'-'+file+'.png'});return s};
  const call=name=>page.evaluate(name=>window.qa.render(name),name);
  try{
   await page.goto('http://127.0.0.1:8765/rig226-hand-sort.html?mode='+mode+'&arm='+arm);
   await settle();const initial=await snap();steps.push({name:'empty-boot',errors:[...errors],s:initial});
   check(initial.barCount===0,'empty-no-control');check(errors.length===(arm==='baseline'?1:0),'initial-error-count');
   let a=await stage('single-panel',()=>call('single'));check(a.barCount===0,'single-no-control');check(steps.at(-1).errors.length===(arm==='baseline'?1:0),'single-error-count');
   a=await stage('two-empty-panels',()=>call('two-empty'));check(a.barCount===0,'two-empty-no-control');check(steps.at(-1).errors.length===0,'two-empty-no-error');
   const config=await page.evaluate(()=>qa.config);
   let initialFull=await stage('table-hand',()=>call('table-hand'),'table-initial');
   check(initialFull.barCount===1&&initialFull.visual.join(',')==='0,1,2,3,4','table-mount');
   const sort=()=>page.locator('.fg-hand-sorts button[data-key="'+config.key+'"]').click();
   const sorted=await stage('sort',sort,'table-sorted');
   check(sorted.barCount===1&&sorted.originalNodes&&JSON.stringify(sorted.dom)===JSON.stringify(initialFull.dom),'sort-original-dom-identity');
   check(JSON.stringify(sorted.visual)===JSON.stringify(config.groups),'sort-arrangement');
   check(JSON.stringify(sorted.card.map(x=>x.r.slice(2)))===JSON.stringify(initialFull.card.map(x=>x.r.slice(2))),'no-art-size-change');
   check(sorted.button.some(b=>b[0]===config.key&&b[1]==='true'),'sort-pressed');
   const idx=config.groups[0];let ix=await page.locator('.test-card[data-index="'+idx+'"]').boundingBox();
   check(!!ix&&await page.evaluate(({x,y,idx})=>document.elementFromPoint(x,y)?.closest('.test-card')?.dataset.index===String(idx),{x:ix.x+ix.width/2,y:ix.y+ix.height/2,idx}),'true-hit');
   let acted=await stage('selected-by-pointer',()=>page.mouse.click(ix.x+ix.width/2,ix.y+ix.height/2));
   check(acted.actions.length===1&&acted.actions[0].index===idx&&acted.actions[0].id==='card-'+idx,'original-index-callback');
   let repainted=await stage('same-hand-repaint',()=>page.evaluate(()=>qa.repaint()));
   check(repainted.barCount===1&&JSON.stringify(repainted.visual)===JSON.stringify(config.groups)&&repainted.actions.length===1,'sort-persists-repaint-no-new-action');
   let restored=await stage('sort-reset',sort,'table-restored');
   check(JSON.stringify(restored.visual)===JSON.stringify(initialFull.visual)&&JSON.stringify(restored.card.map(x=>x.r))===JSON.stringify(initialFull.card.map(x=>x.r)),'toggle-physical-reset');
   let dock=await stage('dock-panel',()=>call('dock-panel'),'dock-panel');
   check(dock.barCount===1&&dock.dom.length===5,'dock-panel-mounted');
   let direct=await stage('dock-direct-face',()=>call('dock-face'),'dock-direct');
   check(direct.barCount===1&&direct.dom.length===5,'dock-direct-mounted');
   let ds=await stage('dock-sort',sort,'dock-sorted');
   check(ds.barCount===1&&JSON.stringify(ds.visual)===JSON.stringify(config.groups),'dock-sort');
   let leave=await stage('menu-leave',()=>page.locator('#leave').click(),'menu');
   check(leave.hidden&&leave.state===null&&leave.leaves===1&&leave.actions.length===1&&leave.barCount===0,'safe-leave');
   let entry=await stage('menu-reentry-single',()=>page.locator('#enter').click());
   check(!entry.hidden&&entry.state==='playing'&&entry.entries===1&&entry.barCount===0,'safe-reentry-single');
   check(steps.at(-1).errors.length===(arm==='baseline'?1:0),'reentry-error-count');
   let re=await stage('reentry-dock',()=>call('dock-panel'),'reentry');
   check(re.barCount===1&&JSON.stringify(re.visual)===JSON.stringify(config.groups)&&re.actions.length===1,'reentry-sorted-no-unintended-callback');
   check(errors.length===(arm==='baseline'?3:0)&&errors.every(x=>x.includes('querySelector is not a function')),'strict-error-count-and-type');
   check(steps.every(x=>x.s.scroll[0]===x.s.scroll[2]&&x.s.scroll[1]===x.s.scroll[3]&&x.s.dock[0]===x.s.dock[1]&&x.s.table[0]===x.s.table[1]),'no-model-scroll');
  }catch(e){failures.push('harness '+e.stack)}
  cases.push({mode,arm,errors,failures,steps});result.cases.push(cases.at(-1));await page.close();
 }
 const paired=cases[0].steps.length===cases[1].steps.length&&cases[0].steps.every((x,i)=>x.name===cases[1].steps[i].name&&JSON.stringify(x.s)===JSON.stringify(cases[1].steps[i].s));
 result[mode+'PairStateExact']=paired;
}
}finally{await browser.close();fs.writeFileSync(out+'/report.json',JSON.stringify(result,null,2))}console.log(JSON.stringify({cases:result.cases.map(x=>({mode:x.mode,arm:x.arm,errors:x.errors.length,failures:x.failures})),pairs:modes.map(m=>[m,result[m+'PairStateExact']])},null,2));if(result.cases.some(x=>x.failures.length)||modes.some(m=>!result[m+'PairStateExact']))process.exitCode=1
})().catch(e=>{console.error(e);process.exitCode=1});
