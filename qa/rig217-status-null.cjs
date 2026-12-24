const {chromium,firefox}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs');
const engine=process.env.ENGINE||'chromium',out='rig217-status-null-'+engine;
fs.mkdirSync(out,{recursive:true});const report={scope:'Exact status-drag source, native synthetic stale DOM lifecycle; not actual menu. Baseline reproduces error, candidate must suppress without losing active UNO portal or cleanup.',engine,cases:[],errors:[]};
(async()=>{
 const browser=await (engine==='firefox'?firefox:chromium).launch({headless:false,args:engine==='chromium'?['--no-sandbox']:[]});
 try{
  for(const arm of ['baseline','candidate'])for(const scenario of ['null','undefined','leave']){
   const ctx=await browser.newContext({viewport:{width:1280,height:800},hasTouch:false});
   await ctx.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:8765/')?r.continue():r.abort());
   const page=await ctx.newPage(),c={arm,scenario,errors:[],snapshots:[]};report.cases.push(c);
   page.on('pageerror',e=>c.errors.push({message:e.message,stack:e.stack}));
   await page.goto('http://127.0.0.1:8765/rig217-status-null.html?arm='+arm+'&scenario='+scenario);
   await page.waitForTimeout(150);
   const snap=()=>page.evaluate(()=>qa.snap());c.snapshots.push({label:'initial',...await snap()});
   if(scenario==='leave'){
    const name=page.locator('.table-seat strong');const r=await name.boundingBox();
    assert(await name.evaluate(x=>x.hasAttribute('data-fg-status-handle')));
    await page.mouse.move(r.x+r.width/2,r.y+r.height/2);await page.mouse.down();await page.mouse.move(740,220,{steps:10});await page.mouse.up();await page.waitForTimeout(80);
    const active=await snap();c.snapshots.push({label:'dragged',...active});
    assert.equal(active.sources,2);assert.equal(active.overlays,1);assert.deepEqual(active.cardRects,c.snapshots[0].cardRects);assert.equal(c.errors.length,0); 
    await page.screenshot({path:out+'/'+arm+'-'+scenario+'-active.png'});
    await page.evaluate(()=>qa.leave());await page.waitForTimeout(150);c.snapshots.push({label:'leave',...await snap()});
   }
   for(let i=0;i<4;i++){await page.evaluate(()=>qa.pulse());await page.waitForTimeout(70);}
   const final=await snap();c.snapshots.push({label:'final',...final});await page.screenshot({path:out+'/'+arm+'-'+scenario+'-final.png'});
   assert(final.menuVisible&&final.menuHit&&final.screenHidden);
   assert.equal(final.state,scenario==='undefined'?'undefined':'null');
   if(arm==='baseline'){
     assert(c.errors.length>=1&&c.errors.every(e=>/gameState|mode|null|undefined/i.test(e.message)&&/portalParts|status-drag-baseline/.test(e.stack??'')),JSON.stringify(c));
   }else{
     assert.equal(c.errors.length,0,JSON.stringify(c));assert.equal(final.sources,0);assert.equal(final.overlays,0);assert.equal(final.paths,0);assert.equal(final.free,0);
   }
   c.pass=true;await ctx.close();console.log(arm,scenario,'PASS',c.errors.length,'pageerrors');
  }
 }finally{await browser.close();}
})().catch(e=>{report.errors.push(String(e.stack||e));console.error(e);process.exitCode=1;}).finally(()=>fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2)));
