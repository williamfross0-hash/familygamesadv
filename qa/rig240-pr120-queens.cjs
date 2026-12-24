const {chromium}=require('playwright'),fs=require('fs');
const out='rig240-pr120-queens-native';fs.mkdirSync(out,{recursive:true});
const report={scope:'PR120 exact public renderer and styles, modeled 651x700 two-seat shell; deterministic duplicate group, legal trade, Dragon drawing/wait/defense. Actual encrypted fitter and peer/device not tested.',cases:[],errors:[]};
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const dims=s=>s.rendered.map(c=>c.rect.slice(2));
const overlaps=(a,b)=>Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0])>.1&&Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1])>.1;
const probes=s=>s.rendered.every(c=>c.probe.every(x=>x.contained));
const ids=s=>s.state.rack.map(c=>c.id);
const labelId=s=>s.rendered.map(c=>[c.id,c.label,c.tag]);
(async()=>{const browser=await chromium.launch({headless:false});report.browser=browser.version();
try {for(const arm of ['unsorted','grouped']){
 const context=await browser.newContext({viewport:{width:651,height:700},deviceScaleFactor:1,reducedMotion:'reduce'});
 await context.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:8767/')?route.continue():route.abort());
 const page=await context.newPage(),result={arm,errors:[],states:{},checks:{},blocked:[]};page.on('pageerror',e=>result.errors.push(String(e)));
 const wait=()=>page.waitForFunction(()=>document.querySelector('.fg-hand-sorts button'));
 const step=async name=>{await wait();await page.mouse.move(1,1);await page.waitForTimeout(240);const s=await page.evaluate(()=>qa.sample());result.states[name]=s;await page.screenshot({path:out+'/'+arm+'-'+name+'.png'});return s};
 const click=async locator=>{await locator.click({timeout:2500});};
 const byName=name=>page.getByRole('button',{name,exact:true});
 try{
 await page.goto('http://127.0.0.1:8767/rig240-pr120-queens.html');const start=await step('start');
 if(arm==='grouped')await click(byName('Group sort'));
 const group=await step('group');
 result.checks.visualOrder=equal(group.visual,arm==='grouped'?[10,13,11,12,14]:[10,11,12,13,14]);
 result.checks.orderAndNodeIdentity=equal(ids(group),ids(start))&&equal(labelId(group),labelId(start))&&group.rendered.every(c=>c.sameNode);
 result.checks.sameDimensions=equal(dims(group),dims(start));
 result.checks.groupNoOverlap=group.rendered.every((c,i)=>group.rendered.every((d,j)=>i===j||!overlaps(c.rect,d.rect)));
 result.checks.groupProbeHit=probes(group);
 if(arm==='grouped'){await click(byName('Group sort'));const reset=await step('reset');result.checks.resetVisualAndPosition=equal(reset.visual,start.visual)&&reset.rendered.every((c,i)=>c.order===''&&!c.break&&c.sameNode&&equal(c.rect,start.rendered[i].rect))&&reset.sort.pressed==='false';await click(byName('Group sort'));}
 await click(byName('Trade cards'));const trade=await step('trade');
 result.checks.tradeActive=trade.state.trade&&trade.state.phase==='Choose a card or a number trade'&&equal(trade.visual,group.visual);
 // Click actual UI cards in DOM identity order. Sorting must not alter the card IDs.
 const cardById=id=>page.locator('#card-hand-dock .special-rack>.special-face').nth(ids(trade).indexOf(id));
 await click(cardById(10));await click(cardById(13));await step('trade-selected');await click(byName('Trade selected cards'));const waitState=await step('refill-wait');
 result.checks.exactDuplicateDiscard=equal(waitState.state.discard.map(c=>c.id),[10,13])&&equal(ids(waitState),[11,12,14,1030,1031])&&waitState.state.turn===1&&waitState.state.actions.some(a=>a.type==='specialGroup'&&equal(a.ids,[10,13]));
 const dragonWait=waitState.rendered.find(c=>c.id===1031);
 result.checks.dragonWaitRendered=dragonWait?.label==='Dragon'&&dragonWait.tag==='SPAN';
 result.checks.dragonWaitHit=dragonWait?.probe.every(p=>p.contained);
 // A waiting span is non-actionable even when physically hit. No synthetic click.
 await page.evaluate(()=>qa.botAction('Play Knight'));await step('opponent-knight');await page.evaluate(()=>qa.botAction('Choose Heart Queen'));const defend=await step('dragon-legal');
 const dragon=defend.rendered.find(c=>c.id===1031);
 result.checks.dragonLegalAvailable=defend.state.turn===0&&defend.state.phase==='Defend or allow the knight'&&dragon?.label==='Dragon'&&dragon.tag==='BUTTON';
 result.checks.dragonLegalHit=dragon?.probe.every(p=>p.contained);
 await click(page.locator('#card-hand-dock .special-rack>.special-face').nth(ids(defend).indexOf(1031)));const after=await step('dragon-defended');
 result.checks.dragonDefenseState=after.state.turn===0&&after.state.attack===null&&after.state.phase==='Play a card or trade'&&equal(after.state.won,[[0],[]])&&after.state.discard.some(c=>c.id===1031)&&after.state.rack.length===5;
 result.checks.rootStable=Object.values(result.states).every(s=>equal(s.root,[0,0,651,700]));
 result.checks.noCardShrink=Object.values(result.states).every(s=>s.rendered.every(c=>equal(c.rect.slice(2),start.rendered[0].rect.slice(2))));
 result.checks.zeroPageErrors=result.errors.length===0;
 }catch(e){result.exception=String(e.stack||e);try{await page.screenshot({path:out+'/'+arm+'-exception.png'})}catch{}}
 report.cases.push(result);fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2));await context.close();}
}finally{await browser.close()}
let checks=report.cases.flatMap(x=>Object.entries(x.checks));console.log(JSON.stringify({browser:report.browser,cases:report.cases.map(x=>({arm:x.arm,checks:x.checks,errors:x.errors,exception:x.exception})),passed:checks.filter(x=>x[1]===true).length,total:checks.length}));
if(report.cases.length!==2||report.cases.some(x=>x.exception||x.errors.length)||checks.some(x=>x[1]!==true))process.exitCode=1;
})().catch(e=>{report.errors.push(String(e.stack||e));fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2));process.exitCode=1});
