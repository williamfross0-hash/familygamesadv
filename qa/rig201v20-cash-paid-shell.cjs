const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const out='rig201v20-cash-paid-native-evidence',origin='http://127.0.0.1:8765';fs.mkdirSync(out,{recursive:true});
const cases=[];const study=process.argv[2]||'shell';
if(study==='shell'){
 for(const [w,h,header,counts] of [[320,568,148,[5,8]],[568,320,94,[7,8]],[1024,768,76,[8]]])
 for(const mode of ['life','monopoly'])
 for(const count of counts)
 for(const scenario of ['early','bot','late'])
 cases.push({w,h,header,count,mode,scenario,realShell:true});
for(const [w,h,header] of [[320,568,148],[568,320,94],[1024,768,76]])for(const mode of ['life','monopoly'])for(const scenario of (mode==='life'?['career','home','wedding','family']:['buy','auction','manage','debt'])) cases.push({w,h,header,count:8,mode,scenario,realShell:true});
 for(const [w,h,header,counts] of [[320,568,148,[5,8]],[568,320,94,[7,8]]])for(const count of counts)cases.push({w,h,header,count,mode:'monopoly',scenario:'highcash',realShell:true});
}else{
 for(const [w,h,header,counts] of [[320,568,89,[5,6,7,8]],[568,320,37,[7,8]],[390,844,89,[8]],[651,700,89,[8]],[700,740,89,[8]],[651,844,89,[8]]])
 for(const mode of ['life','monopoly'])for(const count of counts)for(const scenario of ['pick','early','late']) cases.push({w,h,header,count,mode,scenario,realShell:false});
 for(const [w,h,header] of [[320,568,89],[568,320,37]])for(const mode of ['life','monopoly'])for(const count of [7,8])for(const scenario of (mode==='life'?['career','home','wedding','family']:['buy','auction','manage','debt'])) cases.push({w,h,header,count,mode,scenario,realShell:false});
}
const report={scope:'Headed Chromium isolated public actual rule/render callbacks, synthetic state. Actual observed stable dock heading, action prompt, dock-cards, dock-details and separate status banner; measured live header height modeled (banner parent inferred), not ordinary gameplay.',study,pairs:[],errors:[],v24:'V23 preserved exact leases; fix positioned token cutout containing block, explicit medium name grid and 33px Life bill paint row. Estimated shadow envelope not pixel alpha; screenshot required.'};
const snap=()=>{const r=el=>{const b=el.getBoundingClientRect(),s=getComputedStyle(el);return {rect:[b.x,b.y,b.width,b.height],scroll:[el.clientWidth,el.scrollWidth,el.clientHeight,el.scrollHeight],zoom:el.currentCSSZoom,display:s.display,grid:s.gridTemplateRows,text:el.textContent.slice(0,200)}};
 const q=s=>document.querySelector(s),full=runtimeSnap(),panel=q('#card-hand-dock>.castle-panel');
 return {...full,shell:r(q('.fg-board-table')),screenInfo:r(q('#screen-game')),header:r(q('#screen-game>header')),right:r(q('.fg-seats-right')),status:r(q('#turn-status-text')),banner:r(q('#meld-status-banner')),statusInk:(()=>{const n=q('#turn-status-text'),z=document.createRange();z.selectNodeContents(n);return [...z.getClientRects()].map(b=>[b.x,b.y,b.width,b.height])})(),anchor:document.querySelector('#screen-game').hasAttribute('data-fg-paid-cash-anchor'),actualMascots:[...document.querySelectorAll('.studio-pet[data-local-pet]>.seat-portrait,.fg-local-mascot')].map(e=>({portrait:r(e),style:getComputedStyle(e).visibility,opacity:getComputedStyle(e).opacity,placeholder:e.classList.contains('fg-local-placeholder')})),panel:r(panel),heading:panel.querySelector('h3')?r(panel.querySelector('h3')):null,seatScroll:full.seats.map(s=>s.scroll),tokenPaint:[...document.querySelectorAll('.fg-table-seat .estate-token')].map(e=>{const st=getComputedStyle(e),ps=getComputedStyle(e,'::before'),z=e.currentCSSZoom||1,rr=r(e).rect;return {rect:rr,position:st.position,cutout:e.classList.contains('fg-cutout'),pseudo:[ps.position,ps.content,Number.parseFloat(ps.width)*z,Number.parseFloat(ps.height)*z,ps.backgroundImage!=='none'],parent:e.closest('.fg-table-seat')?.getBoundingClientRect().height}}),seatDom:[...document.querySelectorAll('.fg-table-seat')].map(e=>({seat:r(e),grid:getComputedStyle(e).gridTemplateAreas,children:[...e.children].map(c=>({class:c.className,display:getComputedStyle(c).display,rect:r(c).rect,font:getComputedStyle(c).fontSize,lineHeight:getComputedStyle(c).lineHeight}))})),dockScroll:r(q('#card-hand-dock')).scroll};};
(async()=>{
const browser=await chromium.launch({headless:false,args:['--no-sandbox','--disable-background-networking']});
try{const ctx=await browser.newContext({viewport:{width:320,height:568},reducedMotion:'reduce',hasTouch:study==='shell'});await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());const page=await ctx.newPage();page.on('pageerror',e=>report.errors.push(String(e)));
for(const c of cases){
 let {w,h,header,count,mode,scenario,realShell}=c,id=[w+'x'+h,mode,count,scenario].join('-'),pair={id,c};
 await page.setViewportSize({width:w,height:h});
 const params={mode,count,phase:scenario==='pick'?'pick':scenario==='late'?'late':'early',header};
 if(realShell){params.realShell='1';params.paid='1';}
 if(scenario==='bot')params.bot='1';
 if(scenario==='highcash')params.highCash='1'; 
 if(!['pick','early','late','bot','highcash'].includes(scenario)) params.scenario=scenario;
 if(realShell&&mode==='monopoly'&&scenario!=='pick') params.dice='1';
 for(const arm of ['baseline','candidate']){
  await page.goto(origin+'/rig201v20-cash-paid-shell-'+arm+'.html?'+new URLSearchParams(params),{waitUntil:'load'});
  await page.waitForFunction(()=>window.runtimeSnap&&runtimeSnap().actualSpaces>0);
  await page.waitForFunction(()=>[...document.querySelectorAll('.estate-token')].every(x=>x.classList.contains('fg-cutout')));
  await page.waitForTimeout(130);
  const s=await page.evaluate(snap);
  let o={snap:s};
  if(realShell)await page.screenshot({path:path.join(out,id+'-'+arm+'.png')});
  // The original full set of choices stays in the action dialog if grouped.
  const trigger=s.actions.find(x=>x.label.startsWith('Choose action'));
  let actions=s.actions;
  if(trigger?.centerHit){
   await page.touchscreen.tap(trigger.rect[0]+trigger.rect[2]/2,trigger.rect[1]+trigger.rect[3]/2).catch(()=>page.mouse.click(trigger.rect[0]+trigger.rect[2]/2,trigger.rect[1]+trigger.rect[3]/2));
   await page.waitForTimeout(45);
   o.pages=[];
   for(let i=0;i<30;i++){
    const z=await page.evaluate(()=>{const d=document.querySelector('.fg-cash-action-sheet');if(!d?.open)return null;const r=e=>{let b=e.getBoundingClientRect();return[b.x,b.y,b.width,b.height]},collect=s=>[...d.querySelectorAll(s)].map(e=>{let b=r(e),hit=document.elementFromPoint(b[0]+b[2]/2,b[1]+b[3]/2);return {label:e.textContent,disabled:e.disabled,rect:b,centerHit:e===hit||e.contains(hit)}});return {actions:collect('.fg-cash-action-sheet-list>button'),controls:collect('.fg-cash-action-sheet-nav>button'),extent:[d.clientWidth,d.scrollWidth,d.clientHeight,d.scrollHeight]}});
    if(!z)break;
    o.pages.push(z);
    if(realShell)await page.screenshot({path:path.join(out,id+'-'+arm+'-sheet-'+i+'.png')});
    const next=page.getByRole('button',{name:'Next',exact:true});if(await next.isDisabled())break;await next.click();
   }
   if(o.pages.length){const prev=page.getByRole('button',{name:'Previous',exact:true});while(!await prev.isDisabled())await prev.click();const cancel=page.getByRole('button',{name:'Cancel',exact:true});await cancel.click();o.cancelled=await page.evaluate(()=>!document.querySelector('.fg-cash-action-sheet').open&&runtimeSnap().history.length===0);await page.mouse.click(trigger.rect[0]+trigger.rect[2]/2,trigger.rect[1]+trigger.rect[3]/2);actions=o.pages[0].actions;}
  }
  const btn=actions.find(a=>a.centerHit&&!a.disabled);if(btn){await page.mouse.click(btn.rect[0]+btn.rect[2]/2,btn.rect[1]+btn.rect[3]/2);await page.waitForTimeout(100);o.after=await page.evaluate(snap);}
  pair[arm]=o;
 }
 report.pairs.push(pair);
 fs.writeFileSync(path.join(out,id+'.json'),JSON.stringify(pair));
 console.log(id,'dock',pair.baseline.snap.dockScroll.join('/'),'->',pair.candidate.snap.dockScroll.join('/'),'screens',pair.candidate.snap.screenScroll,'actions',pair.candidate.snap.actions.map(x=>[x.label,x.centerHit]),'count',pair.candidate.after?.history.length??0);
}
await ctx.close();}finally{await browser.close();fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report))}
})().catch(e=>{report.errors.push(String(e.stack||e));fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report));console.error(e);process.exitCode=1})
