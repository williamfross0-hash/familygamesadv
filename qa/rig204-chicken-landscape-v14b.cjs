'use strict';
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const out='rig204-chicken-landscape-v14b-evidence',origin='http://127.0.0.1:8877';fs.mkdirSync(out,{recursive:true});
const report={scope:'Observed PR99 568×320 header labels/order and prior 55px shell sizes; synthetic shell with real public rules/renderer and trusted native taps, not actual normal-menu or human network gameplay.',cases:[],errors:[]};
const strict=r=>r&&r.sw<=r.cw&&r.sh<=r.ch;
const inspect=p=>p.evaluate(()=>{
 const head=document.querySelector('#screen-game>header'),g=readEvidence(),rect=e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]},contained=(a,b)=>b[0]>=a[0]-.1&&b[1]>=a[1]-.1&&b[0]+b[2]<=a[0]+a[2]+.1&&b[1]+b[3]<=a[1]+a[3]+.1;
 const controls=[...document.querySelectorAll('#screen-game>header :is(button,select),#card-hand-dock :is(.dock-controls,.fg-hand-sorts) button')].filter(e=>!e.disabled&&e.getClientRects().length).map(e=>{const r=rect(e);return {label:e.textContent,rect:r,hit:e.contains(document.elementFromPoint(r[0]+r[2]/2,r[1]+r[3]/2))}});
 const text=[...head.querySelectorAll('b,small,button')].filter(e=>e.getClientRects().length).map(e=>{const x=document.createRange();x.selectNodeContents(e);return {label:e.textContent,ink:[...x.getClientRects()].map(r=>[r.x,r.y,r.width,r.height]),rect:rect(e)}});
 const e=g.current,all=e.artRects.map(a=>[a.short,a.long]),hr=rect(head),body=[0,0,innerWidth,innerHeight],area=rect(document.querySelector('#tabletop-area')),dock=rect(document.querySelector('#card-hand-dock'));
 return {g,controls,text,header:hr,headerContained:contained(body,hr)&&text.every(x=>x.ink.every(a=>contained(hr,a))),headerScroll:[head.scrollWidth,head.clientWidth,head.scrollHeight,head.clientHeight],headerOverlap:hr[1]+hr[3]>Math.min(area[1],dock[1])+.1,controlsPass:controls.every(c=>Math.min(...c.rect.slice(2))>=43.9&&c.hit&&contained(body,c.rect)),art:all,localMoves:fgMoves(gameState.turnIndex).map(m=>m.label),publicCount:1+gameState.family.public.arms.reduce((n,a)=>n+a.tiles.length,0),stock:gameState.family.stock.length,turn:gameState.family.turn,seat:gameState.turnIndex,rack:gameState.players[0].rack.length};
});
const wait=async p=>{await p.waitForFunction(()=>!document.querySelector('.deal-flight,#screen-game [data-incoming]'),null,{timeout:30000});await p.waitForTimeout(100)};
(async()=>{const browser=await chromium.launch({headless:false,args:['--no-sandbox','--disable-background-networking']});try{
for(const [n,paid,style] of [[5,false,'ivory'],[5,true,'bamboo'],[8,false,'obsidian'],[8,true,'sea-glass']]){
 const id=[568,320,n,paid,style].join('-'),record={id,arms:{},errors:[]};
 for(const arm of ['baseline','candidate']){
 const ctx=await browser.newContext({viewport:{width:568,height:320},hasTouch:true}),p=await ctx.newPage();const errors=[];p.on('pageerror',e=>errors.push(String(e)));
 await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
 try{
 await p.goto(origin+'/rig204-chicken-landscape-'+arm+'.html?style='+style+(paid?'&paid':''),{waitUntil:'domcontentloaded'});await p.locator('#seats-choice').selectOption(String(n));await p.locator('#start').tap();await p.locator('#screen-game:not([hidden])').waitFor();
 const first=await inspect(p);await p.screenshot({path:path.join(out,id+'-'+arm+'-first.png')});await wait(p);const settled=await inspect(p);await p.screenshot({path:path.join(out,id+'-'+arm+'-settled.png')});
 const steps={first,settled};
 // Deterministic original stock rejects the opening center in the local rack.
 // Trusted native taps exercise actual public rule callbacks.
 const draw=p.getByRole('button',{name:'Draw one domino',exact:true});
 if(await draw.count()&&await draw.isEnabled()){
  await draw.tap();await wait(p);steps.draw=await inspect(p);await p.screenshot({path:path.join(out,id+'-'+arm+'-draw.png')});
  const pass=p.getByRole('button',{name:'Pass',exact:true});if(await pass.count()&&await pass.isEnabled()){await pass.tap();await wait(p);steps.pass=await inspect(p);await p.screenshot({path:path.join(out,id+'-'+arm+'-pass.png')});}
 }
 record.arms[arm]={steps,errors};
 }catch(e){record.arms[arm]={errors:[...errors,String(e.stack||e)]};await p.screenshot({path:path.join(out,id+'-'+arm+'-ERROR.png')}).catch(()=>{});}finally{await ctx.close()}
 }
 const a=record.arms.baseline?.steps,b=record.arms.candidate?.steps;try{
 assert.ok(a&&b,'both arms captured');assert.equal(record.arms.baseline.errors.length,0);assert.equal(record.arms.candidate.errors.length,0);
 for(const phase of ['first','settled','draw','pass']){
  if(!a[phase]&&!b[phase])continue;assert.ok(a[phase]&&b[phase],phase+' same callbacks');
  const m=b[phase],g=m.g.current;
  assert.ok(m.headerContained&&!m.headerOverlap&&m.headerScroll[0]<=m.headerScroll[1]&&m.headerScroll[2]<=m.headerScroll[3],phase+' header no clip/overlap');
  assert.ok(m.controlsPass,phase+' all enabled native control hit sizes: '+JSON.stringify(m.controls));
  assert.ok(strict(g.screen)&&strict(g.dock)&&strict(g.area),phase+' strict geometry');
  assert.ok(g.chain.h>=g.center.h,phase+' center fully allocated');
  assert.equal(m.art.length,a[phase].art.length,phase+' art count');
  assert.ok(m.art.every((r,i)=>r.every((v,k)=>Math.abs(v-a[phase].art[i][k])<.1)),phase+' exact physical art preserved');
 }
 assert.ok(b.draw&&b.draw.stock===b.settled.stock-1&&b.draw.rack===b.settled.rack+1,'trusted draw callback stock/rack');
 assert.ok(b.pass&&b.pass.seat!==b.draw.seat&&b.pass.turn===b.draw.turn+1,'trusted pass turn advance');
 record.ok=true;
 }catch(e){record.ok=false;record.error=String(e.stack||e);process.exitCode=1}
 fs.writeFileSync(path.join(out,id+'.json'),JSON.stringify(record,null,2));report.cases.push({id,ok:record.ok,error:record.error});console.log(id,record.ok,record.error||'PASS');
}
}finally{await browser.close();fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2))}})().catch(e=>{report.errors.push(String(e.stack||e));fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));process.exitCode=1});
