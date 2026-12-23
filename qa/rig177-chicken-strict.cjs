'use strict';
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const out='rig177-dock-strict-evidence',origin='http://127.0.0.1:8877';fs.mkdirSync(out,{recursive:true});
const report={scope:'Actual headed CI Chromium isolated PUBLIC table-games renderer/rules + tile-styles generic fit + actual PR80 first-paint wrapper on both arms with exact archived dock-reserve CSS baseline vs strict 0 tolerance+2px reserve candidate, synthetic outer authenticated-shell substitute (no private game code), controlled 330ms mock ordinary-fit schedule. NOT normal-menu gameplay, true deployed first-paint or release acceptance.',cases:[],errors:[]};
const noScroll=r=>r&&r.sw<=r.cw&&r.sh<=r.ch;
(async()=>{
 const b=await chromium.launch({headless:false,args:['--no-sandbox','--disable-background-networking','--disable-sync']});
 try{
 for(const [W,H,n] of [[320,568,5],[320,568,6],[320,568,7],[320,568,8],[359,640,8],[390,844,8],[568,320,8]])for(const variant of (W===320&&n===8?['baseline','candidate','preloaded']:['baseline','candidate'])){
  const name=[W,H,n,variant].join('-');const context=await b.newContext({viewport:{width:W,height:H}});await context.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(String(e)));let cdp,frames=[],record=false;
  try{
   await page.goto(origin+'/rig177-chicken-strict.html'+(variant==='baseline'?'?baseline':variant==='preloaded'?'?preload':''),{waitUntil:'load'});await page.locator('#seats-choice').selectOption(String(n));
   if(W===320&&n===8){
    cdp=await context.newCDPSession(page);cdp.on('Page.screencastFrame',p=>{const i=frames.length;if(record){const file=name+'-paint-frame-'+String(i).padStart(3,'0')+'.png';fs.writeFileSync(path.join(out,file),Buffer.from(p.data,'base64'));frames.push({file,timestamp:p.metadata.timestamp})}cdp.send('Page.screencastFrameAck',{sessionId:p.sessionId}).catch(()=>{})});
    record=true;await cdp.send('Page.startScreencast',{format:'png',everyNthFrame:1});await page.waitForTimeout(120);
   }
   await page.locator('#start').click();await page.locator('#screen-game:not([hidden])').waitFor();
   const initial=await page.evaluate(()=>readEvidence());
   await page.screenshot({path:path.join(out,name+'-early.png')});
   await page.waitForTimeout(430);const settled=await page.evaluate(()=>readEvidence());await page.screenshot({path:path.join(out,name+'-settled.png')});
   if(cdp){record=false;await cdp.send('Page.stopScreencast');fs.writeFileSync(path.join(out,name+'-frames.json'),JSON.stringify(frames,null,2))}
   const s=settled.snapshots.find(x=>x.stage==='entry-sync-return'),raf=settled.snapshots.find(x=>x.stage==='entry-rAF-before-paint'),later=settled.snapshots.find(x=>x.stage==='ordinary-later-fit');
   assert.ok(s&&raf&&later,'capture lifecycle');assert.equal(s.rack,Math.min(10,Math.floor(49/n)));assert.equal(s.players,n);assert.equal(s.active,1);assert.equal(s.turn,0);assert.ok(s.status.startsWith('Your turn'),s.status);
   const inScope=W<=359&&W<H&&n>=5;
   if(variant!=='baseline'&&W<=340&&W<H){assert.ok(noScroll(s.dock),'strict entry scrollbar');assert.ok(noScroll(later.dock),'strict settled scrollbar');}
   if(variant==='preloaded')assert.ok(settled.preloadReady,'fixture preloaded art decode');
   assert.equal(s.fitCalls,inScope?1:0,'synchronous exact candidate hook scope');assert.equal(raf.fitCalls,inScope?1:0,'before first isolate paint rAF');assert.ok(later.fitCalls>=1,'fallback scheduler retained');
   assert.equal(errors.length,0,errors.join('; '));
   let drawPass=null,longTree=null;
   if(W===320&&n===8){
    const draw=page.getByRole('button',{name:'Draw one domino',exact:true});await draw.click();await page.waitForTimeout(430);
    let drawn=await page.evaluate(()=>readEvidence());
    if(variant!=='baseline')assert.ok(noScroll(drawn.current.dock),'strict rack7 scrollbar');await page.screenshot({path:path.join(out,name+'-draw-seven.png')});
    assert.equal(drawn.current.rack,7);assert.equal(drawn.current.drawn,true);assert.equal(drawn.current.stock,s.stock-1);
    const pass=page.getByRole('button',{name:'Pass',exact:true});await pass.click();await page.waitForTimeout(430);
    let passed=await page.evaluate(()=>readEvidence());await page.screenshot({path:path.join(out,name+'-passed.png')});assert.equal(passed.current.turn,1);assert.equal(passed.current.rack,7);
    drawPass={drawn,passed};assert.equal(errors.length,0,errors.join('; '));
   }
   if(n===8&&variant!=='preloaded'&&((W===320&&H===568)||(W===568&&H===320))){
    const played=await page.evaluate(()=>advanceLegalTree(32));await page.waitForTimeout(450);
    const state=await page.evaluate(()=>longTreeEvidence());await page.screenshot({path:path.join(out,name+'-long-tree.png')});
    assert.ok(played.count>=20,'Legal sequence below 20 placements: '+played.count);assert.equal(state.tableTiles,played.count,'Every legal tile rendered');
    longTree={played,state};
   }
   fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify({initial,settled,drawPass,longTree,frames,errors},null,2));
   report.cases.push({name,ok:true,syncFit:s.fitCalls,firstRafFit:raf.fitCalls,laterFit:later.fitCalls,initialDock:[s.dock.cw,s.dock.ch,s.dock.sw,s.dock.sh],firstRafDock:[raf.dock.cw,raf.dock.ch,raf.dock.sw,raf.dock.sh],settledDock:[later.dock.cw,later.dock.ch,later.dock.sw,later.dock.sh],entryScreenNoScroll:noScroll(s.screen),entryDockNoScroll:noScroll(s.dock),entryRegionNoScroll:noScroll(s.area),settledDockNoScroll:noScroll(later.dock),drawRack:drawPass?.drawn.current?.rack,drawDock:drawPass&&[drawPass.drawn.current.dock.cw,drawPass.drawn.current.dock.ch,drawPass.drawn.current.dock.sw,drawPass.drawn.current.dock.sh],drawPassTurn:drawPass?.passed.current.turn,frames:frames.length,longTree:longTree&&{tiles:longTree.played.count,endpoints:longTree.state.endpoints,geometry:longTree.state.geometry,actionCount:longTree.played.actions.length}});
   console.log('PASS actual isolated lifecycle',name,'first dock',s.dock.ch,s.dock.sh,'settled',later.dock.ch,later.dock.sh);
  }catch(e){report.cases.push({name,ok:false,error:String(e.stack||e),errors});console.error('FAIL',name,e);process.exitCode=1;await page.screenshot({path:path.join(out,name+'-ERROR.png')}).catch(()=>{})}
  finally{if(cdp){record=false;await cdp.send('Page.stopScreencast').catch(()=>{})}await context.close()}
 }
 }finally{await b.close();fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2))}
})().catch(e=>{report.errors.push(String(e.stack||e));fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));console.error(e);process.exitCode=1});
