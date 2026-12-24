const {chromium}=require('playwright'),fs=require('fs');
const path=require('path'); const out=path.join(__dirname,'rig242-pr120-combined-native');fs.mkdirSync(out,{recursive:true});
const report={scope:'Exact PR120 public runtime renderer/dependencies, modeled 651×700 prior native shell and 1024×768 hypothetical desktop shell; real native pointer drag and selected duplicate trade, cancel/remount and settling probe. Not encrypted app, WAN, physical or layout certification.',cases:[],errors:[]};
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b), ids=s=>s.state.rack.map(c=>c.id), picked=s=>s.rendered.filter(c=>c.selected).map(c=>c.id);
(async()=>{const browser=await chromium.launch({headless:false,args:['--no-sandbox']});report.browser=browser.version();
 try {for(const [w,h] of [[651,700],[1024,768]])for(const arm of ['unsorted','grouped']){
 const label=w+'-'+arm, ctx=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,reducedMotion:'reduce'}), page=await ctx.newPage();
 await ctx.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:18242/')?r.continue():r.abort());
 const r={label,checks:{},states:{},errors:[]};page.on('pageerror',e=>r.errors.push(String(e)));
 const byName=name=>page.getByRole('button',{name,exact:true}),sample=()=>page.evaluate(()=>qa.sample());
 const step=async(name,delay=140)=>{if(delay)await page.waitForTimeout(delay);const s=await sample();r.states[name]=s;await page.screenshot({path:out+'/'+label+'-'+name+'.png'});return s;};
 const cards=page.locator('#card-hand-dock .special-rack>.special-face');
 const startDrag=async()=>{const b=await cards.nth(0).boundingBox();const target=await page.evaluate(()=>{const e=document.querySelector('#castle-table>.castle-panel');const r=e.getBoundingClientRect();for(const f of [.2,.4,.6])for(const k of [.2,.4,.6]){const x=r.left+r.width*f,y=r.top+r.height*k;if(x>=0&&y>=0&&x<innerWidth&&y<innerHeight&&e.contains(document.elementFromPoint(x,y)))return{x,y}}throw Error('No hit inside table');});await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down();await page.mouse.move(target.x,target.y,{steps:16});return target;};
 const selectPair=async()=>{await cards.nth(0).click();await cards.nth(3).click();};
 try {
 await page.goto('http://127.0.0.1:18242/rig242-pr120-combined.html');await byName('Group sort').waitFor();if(arm==='grouped')await byName('Group sort').click();await byName('Trade cards').click();await byName('Trade selected cards').waitFor();await selectPair();const selected=await step('selected');
 r.checks.pickedExactIds=eq(picked(selected),[10,13])&&eq(ids(selected),[10,11,12,13,14]);
 r.checks.expectedVisualOrder=eq(selected.visual,arm==='grouped'?[10,13,11,12,14]:[10,11,12,13,14]);
 await startDrag();const dragging=await step('dragging',0);r.checks.twoGhostCardsAndLegalTarget=dragging.gesture.ghost===1&&dragging.gesture.ghostCards===2&&dragging.gesture.dropReady===1;
 await page.keyboard.press('Escape');await page.mouse.up();const escaped=await step('escaped',450);
 r.checks.escapeNoCommitAndClean=eq(ids(escaped),ids(selected))&&eq(escaped.state.actions,selected.state.actions)&&escaped.gesture.ghost===0&&escaped.gesture.dropReady===0;
 // Model legitimate render replacement during in-flight drag. Old DOM must not commit stale selected pair.
 r.checks.escapeRetainsSelectedPair=eq(picked(escaped),[10,13]);
 // Preserve strict failure but restore pair with real pointer selection to exercise independent remaining checks.
 for(const id of picked(escaped).filter(id=>![10,13].includes(id)))await cards.nth(ids(escaped).indexOf(id)).click();
 for(const id of [10,13].filter(id=>!picked(escaped).includes(id)))await cards.nth(ids(escaped).indexOf(id)).click();
 const restored=await step('escape-reselected');r.checks.reselectAfterEscape=eq(picked(restored),[10,13]);
 await startDrag();await step('stale-drag',0);await page.evaluate(()=>qa.render());await page.mouse.move(11,11);await page.mouse.up();const remount=await step('remount',450);
 r.checks.remountNoCommitAndClean=eq(ids(remount),ids(selected))&&eq(remount.state.actions,selected.state.actions)&&remount.gesture.ghost===0&&remount.gesture.dropReady===0&&picked(remount).length===0;
 r.checks.sortPersistOnRemount=eq(remount.visual,selected.visual)&&remount.sort.pressed===selected.sort.pressed;
 await selectPair();await startDrag();await step('legal-drag',0);await page.mouse.up();
 const settling=[];for(let i=0;i<12;i++){const s=await sample(),dragon=s.rendered.find(c=>c.id===1031);settling.push({i,dragon,actions:s.state.actions.length,turn:s.state.turn});await page.waitForTimeout(30);}r.settling=settling;
 const after=await step('after',150);
 const action=after.state.actions.filter(a=>a.type==='specialGroup');
 r.checks.exactlyOneLegalDragCallback=action.length===1&&eq(action[0].ids,[10,13])&&action[0].turn===selected.state.token;
 r.checks.refillAndTurnExact=eq(ids(after),[11,12,14,1030,1031])&&eq(after.state.discard.map(c=>c.id),[10,13])&&after.state.turn===1;
 r.checks.cleanDragMarkers=after.gesture.ghost===0&&after.gesture.dropReady===0;
 r.checks.settledDragonHit=after.rendered.find(c=>c.id===1031)?.probe.every(p=>p.contained)===true;
 r.checks.dimensionInvariant=Object.values(r.states).every(s=>s.rendered.every(c=>eq(c.rect.slice(2),selected.rendered[0].rect.slice(2))));
 r.checks.rootStable=Object.values(r.states).every(s=>eq(s.root,[0,0,w,h]));
 r.checks.zeroPageErrors=r.errors.length===0;
 }catch(e){r.exception=String(e.stack||e);await page.screenshot({path:out+'/'+label+'-exception.png'}).catch(()=>{});}
 report.cases.push(r);fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2));await ctx.close();
 }
 }finally{await browser.close();}
 const checks=report.cases.flatMap(c=>Object.entries(c.checks));
 console.log(JSON.stringify({browser:report.browser,cases:report.cases.map(c=>({label:c.label,checks:c.checks,errors:c.errors,exception:c.exception,settling:c.settling?.map(s=>[s.i,s.dragon?.probe.map(p=>p.contained)])})),passed:checks.filter(c=>c[1]===true).length,total:checks.length},null,2));
 if(report.cases.some(c=>c.exception||c.errors.length)||checks.some(c=>c[1]!==true))process.exitCode=1;
})().catch(e=>{report.errors.push(String(e.stack||e));fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2));process.exitCode=1});
