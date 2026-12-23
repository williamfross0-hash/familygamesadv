'use strict';
const fs=require('node:fs'),{chromium}=require('playwright');
const out='rig184-action-evidence',origin='http://127.0.0.1:8765';fs.mkdirSync(out,{recursive:true});
const baseline=fs.readFileSync('rig184-parent-table-games.css','utf8');
const report={scope:'Exact checked-out full practice menu, normal loader and original gameplay. Candidate appended CSS only; baseline substitutes exact parent CSS; native Chromium at real CSS viewports. Touch uses browser emulation, not physical device.',pairs:[],errors:[]};
const cases=[{w:1024,h:768,count:2},{w:1024,h:768,count:8},{w:1363,h:936,count:2},{w:1920,h:975,count:8},{w:651,h:700,count:8},{w:390,h:844,count:2,touch:true},{w:320,h:568,count:8,touch:true},{w:568,h:320,count:2,touch:true},{w:844,h:390,count:8,touch:true}];
const getSnap=()=>{let r=e=>{let q=e.getBoundingClientRect();return [q.x,q.y,q.width,q.height]};let screen=document.querySelector('#screen-game'),d=document.querySelector('#card-hand-dock');let buttons=[...d.querySelectorAll('button:not(:disabled),.dock-cards .castle-card')].filter(e=>e.getBoundingClientRect().width>0).map(e=>{let a=r(e),x=a[0]+a[2]/2,y=a[1]+a[3]/2,h=document.elementFromPoint(x,y);return {label:e.getAttribute('aria-label')||e.textContent.trim(),cls:e.className,rect:a,hit:!!h&&(h===e||e.contains(h)),fullyVisible:a[0]>=0&&a[1]>=0&&a[0]+a[2]<=innerWidth+.5&&a[1]+a[3]<=innerHeight+.5}});return {viewport:[innerWidth,innerHeight],mode:screen.dataset.pieceType,scale:getComputedStyle(screen).zoom,dock:{rect:r(d),scroll:[d.scrollWidth-d.clientWidth,d.scrollHeight-d.clientHeight]},buttons,status:d.querySelector('.action-prompt')?.textContent,art:[...screen.querySelectorAll('.castle-card,.counted-deck,.counted-pile,.studio-pet[data-local-pet]')].filter(e=>e.getBoundingClientRect().width&&e.getBoundingClientRect().height).map(e=>({cls:e.className,rect:r(e)})),seats:[...screen.querySelectorAll('.extra-seat')].map(e=>r(e)),ghost:document.querySelectorAll('[data-fg-status-ghost]').length}};
async function run(browser,c,mode,arm){
 const id=[c.w+'x'+c.h,c.count,mode,arm].join('-'),errors=[],missing=[];
 const ctx=await browser.newContext({viewport:{width:c.w,height:c.h},hasTouch:!!c.touch,isMobile:!!c.touch,deviceScaleFactor:1,reducedMotion:'reduce'});
 if(arm==='baseline')await ctx.route('**/table-games.css?*',route=>route.fulfill({status:200,contentType:'text/css',body:baseline}));
 const p=await ctx.newPage();p.on('pageerror',e=>errors.push(String(e)));p.on('response',r=>{if(r.status()>=400&&r.url().startsWith(origin))missing.push([r.status(),r.url()])});p.on('requestfailed',r=>{if(r.resourceType()==='script'||r.resourceType()==='stylesheet')errors.push('network '+r.url()+' '+r.failure()?.errorText)});
 try{
  await p.goto(origin+'/?practice&qa=rig184-native-action',{waitUntil:'domcontentloaded',timeout:60000});
  await p.getByRole('combobox',{name:'Game Mode'}).waitFor({timeout:60000});
  const label=mode==='thirtyone'?'Thirty-One (2–8 players)':'Ninety-Nine (2–8 players)';
  await p.getByRole('combobox',{name:'Game Mode'}).selectOption({label});
  await p.getByRole('button',{name:'🤖 Play Solo vs. AI Bots (Offline)'}).click();
  for(let i=2;i<c.count;i++)await p.getByRole('button',{name:'+ Add AI Bot',exact:true}).click();
  await p.getByRole('button',{name:new RegExp('Deal Cards & Start Game \\('+c.count+' Players\\)')}).click();
  await p.waitForFunction(()=>document.querySelector('#screen-game')?.classList.contains('hidden')===false&&document.querySelector('#card-hand-dock .action-prompt')?.textContent.includes('Your turn'),{},{timeout:65000});
  await p.waitForTimeout(300);
  let before=await p.evaluate(getSnap);await p.screenshot({path:out+'/'+id+'-before.png'});
  let target=mode==='thirtyone'?before.buttons.find(b=>/Draw from stock/i.test(b.label)):before.buttons.find(b=>b.cls.includes('castle-card'));
  let result={before,errors,missing,actionTarget:target||null};
  if(target?.hit&&target.fullyVisible){const [x,y,w,h]=target.rect;if(c.touch)await p.touchscreen.tap(x+w/2,y+h/2);else await p.mouse.click(x+w/2,y+h/2);await p.waitForTimeout(300);result.after=await p.evaluate(getSnap);await p.screenshot({path:out+'/'+id+'-after.png'});}
  // No scrollIntoView: reachability is measured at the original physical screen.
  return result;
 }catch(e){await p.screenshot({path:out+'/'+id+'-error.png'}).catch(()=>{});return {error:String(e.stack||e),errors,missing,visible:(await p.locator('body').innerText().catch(()=>'' )).slice(0,600)}}
 finally{await ctx.close()}
}
(async()=>{const browser=await chromium.launch({headless:false,args:['--no-sandbox','--disable-background-networking']});try{
 for(const c of cases)for(const mode of ['thirtyone','ninetynine']){
 const id=[c.w+'x'+c.h,c.count,mode].join('-');let pair={id,c,mode};
 for(const arm of ['baseline','candidate'])pair[arm]=await run(browser,c,mode,arm);
 report.pairs.push(pair);fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2));console.log(id,JSON.stringify({base:pair.baseline.error||pair.baseline.before?.dock,cand:pair.candidate.error||pair.candidate.before?.dock}));
 }
 }finally{await browser.close();fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2))}
 if(report.pairs.some(p=>p.baseline.error||p.candidate.error))process.exitCode=1;
})().catch(e=>{report.errors.push(String(e.stack||e));fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2));process.exitCode=1});
