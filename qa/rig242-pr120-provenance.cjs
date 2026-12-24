const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const out=path.join(__dirname,'rig242-drag-escape-native');fs.mkdirSync(out,{recursive:true});
const report={scope:'Exact shared game-drag and independent PR120 public Queens renderer, native mouse; 651×700 prior measured model and hypothetical 1024×768 shell. Escape trusted pointer provenance, delayed release, normal click after cancel. Not encrypted/actual/WAN/physical/layout evidence.',cases:[],errors:[]};
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),ids=s=>s.state.rack.map(c=>c.id),picked=s=>s.rendered.filter(c=>c.selected).map(c=>c.id);
(async()=>{const browser=await chromium.launch({headless:false});report.browser=browser.version();
try{for(const [w,h]of [[651,700],[1024,768]])for(const delay of [0,800]){
 const label=w+'-delay'+delay,ctx=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,reducedMotion:'reduce'}),page=await ctx.newPage(),r={label,checks:{},states:{},errors:[]};
 page.on('pageerror',e=>r.errors.push(String(e)));await ctx.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:18242/')?route.continue():route.abort());
 const byName=n=>page.getByRole('button',{name:n,exact:true}),cards=page.locator('#card-hand-dock .special-rack>.special-face'),sample=()=>page.evaluate(()=>qa.sample());
 const step=async name=>{const s=await sample();r.states[name]=s;await page.screenshot({path:out+'/'+label+'-'+name+'.png'});return s};
 try{
 await page.goto('http://127.0.0.1:18242/rig242-pr120-provenance.html');
 await byName('Group sort').click();await byName('Trade cards').click();await byName('Trade selected cards').waitFor();
 await cards.nth(0).click();await cards.nth(3).click();const before=await step('before');await page.evaluate(()=>qa.clearTrace());
 const b=await cards.nth(0).boundingBox();
 const target=await page.evaluate(()=>{const p=document.querySelector('#castle-table>.castle-panel'),r=p.getBoundingClientRect();for(const f of [.2,.4,.6])for(const k of [.2,.4,.6]){const x=r.left+r.width*f,y=r.top+r.height*k;if(x>=0&&y>=0&&x<innerWidth&&y<innerHeight&&p.contains(document.elementFromPoint(x,y)))return{x,y}}throw Error('No hit inside table');});
 await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down();await page.mouse.move(target.x,target.y,{steps:16});const drag=await step('drag');await page.keyboard.press('Escape');const escaped=await step('escape-keydown');if(delay)await page.waitForTimeout(delay);await page.mouse.up();const after=await step('pointerup');
 r.trace=await page.evaluate(()=>qa.trace.slice());r.checks.initialPair=eq(picked(before),[10,13]);r.checks.twoGhosts=drag.gesture.ghostCards===2&&drag.gesture.dropReady===1;
 r.checks.escapeKeyRetainsPair=eq(picked(escaped),[10,13])&&escaped.gesture.ghost===0&&escaped.gesture.dropReady===0;
 r.checks.escapeReleaseRetainsPair=eq(picked(after),[10,13]);r.checks.originalGameNoAction=eq(after.state.actions,before.state.actions)&&eq(ids(after),ids(before));
 // Capture exact trusted click provenance as evidence, not a required successful event.
 r.provenance={trustedCapturedClick:r.trace.find(e=>e.phase==='capture-before'&&e.type==='click'&&e.cardId===10&&e.isTrusted&&e.detail>0),trustedPointerUp:r.trace.find(e=>e.phase==='capture-before'&&e.type==='pointerup'),clickAfterListener:r.trace.find(e=>e.phase==='capture-after'&&e.type==='click'&&e.cardId===10),clickBubble:r.trace.find(e=>e.phase==='bubble'&&e.type==='click'&&e.cardId===10)};
 // New ordinary pointer click must still toggle an unaffected chosen card.
 const expected=picked(after).includes(13)?picked(after).filter(x=>x!==13):[...picked(after),13].sort((a,b)=>a-b);
 await cards.nth(3).click();const next=await step('normal-next-click');r.checks.normalNextClick=eq(picked(next),expected)&&eq(next.state.actions,before.state.actions);
 r.checks.canceledClickNeverBubbles=!r.trace.some(e=>e.type==='click'&&e.phase==='bubble'&&e.cardId===10);
 // A fresh keyboard or programmatic activation must still toggle its own selection.
 const toggle=(arr,id)=>arr.includes(id)?arr.filter(x=>x!==id):[...arr,id].sort((a,b)=>a-b);
 await cards.nth(0).focus();await page.keyboard.press('Enter');const key=await step('normal-keyboard');r.checks.keyboardClick=eq(picked(key),toggle(picked(next),10))&&eq(key.state.actions,before.state.actions);
 await cards.nth(0).evaluate(el=>el.click());const program=await step('programmatic-click');r.checks.programmaticClick=eq(picked(program),toggle(picked(key),10))&&eq(program.state.actions,before.state.actions);
 await page.keyboard.press('Escape');await cards.nth(0).click();const idle=await step('idle-escape-click');r.checks.idleEscapeNextClick=eq(picked(idle),toggle(picked(program),10))&&eq(idle.state.actions,before.state.actions);
 // A down/up with no drag distance never arms the new captured-drag cancellation guard.
 const b2=await cards.nth(0).boundingBox();await page.mouse.move(b2.x+b2.width/2,b2.y+b2.height/2);await page.mouse.down();await page.keyboard.press('Escape');await page.mouse.up();const unmoved=await step('unmoved-escape-click');
 r.checks.noDragEscapePreservesOrdinaryClick=eq(picked(unmoved),toggle(picked(idle),10))&&eq(unmoved.state.actions,before.state.actions);
 r.checks.zeroPageErrors=r.errors.length===0;
 }catch(e){r.exception=String(e.stack||e);await page.screenshot({path:out+'/'+label+'-exception.png'}).catch(()=>{});}
 report.cases.push(r);fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2));await ctx.close();
}}finally{await browser.close()}
const checks=report.cases.flatMap(c=>Object.entries(c.checks));console.log(JSON.stringify({browser:report.browser,cases:report.cases.map(c=>({label:c.label,checks:c.checks,errors:c.errors,exception:c.exception,provenance:c.provenance})),passed:checks.filter(c=>c[1]===true).length,total:checks.length},null,2));
if(report.cases.some(c=>c.exception||c.errors.length)||checks.some(c=>c[1]!==true))process.exitCode=1;
})().catch(e=>{report.errors.push(String(e.stack||e));fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2));process.exitCode=1});
