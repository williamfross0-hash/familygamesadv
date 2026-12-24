const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const out='rig201v20-cash-paid-native-evidence',origin='http://127.0.0.1:8765';fs.mkdirSync(out,{recursive:true});
const cases=[];const study=process.argv[2]||'shell';
if(study==='hit-layer-deeds'){
 cases.push({w:568,h:320,header:94,count:8,mode:'monopoly',scenario:'crowded-deed-31-hotel',realShell:true,inspectLot:31,ownership:'hotel'},{w:320,h:568,header:148,count:8,mode:'monopoly',scenario:'crowded-deed-31-hotel',realShell:true,inspectLot:31,ownership:'hotel'});
}else if(study==='hit-layer-shell'){
 cases.push({w:320,h:568,header:148,count:8,mode:'monopoly',scenario:'early',realShell:true});
}else if(study==='deeds'||study==='deeds-target'){
 for(const [w,h,header,count] of [[320,568,148,8],[568,320,94,7],[568,320,94,8],[1024,768,76,8]])
 for(const [inspectLot,ownership] of [[39,'vacant'],[31,'hotel'],[34,'mortgaged'],[35,'owned'],[12,'owned'],[10,'vacant']])
 cases.push({w,h,header,count,mode:'monopoly',scenario:'crowded-deed-'+inspectLot+'-'+ownership,realShell:true,inspectLot,ownership});
}else if(study==='shell'||study==='shell-target'){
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
// Target all prior known expanded compact and original shell visual failures.
if(study==='deeds-target')for(let i=cases.length-1;i>=0;i--)if(cases[i].w===1024)cases.splice(i,1);
if(study==='shell-target')for(let i=cases.length-1;i>=0;i--){
 const c=cases[i],keep=c.w===320&&c.mode==='monopoly'&&
  ((c.count===5&&['early','bot','highcash'].includes(c.scenario))||
   (c.count===8&&['early','bot','manage','debt','highcash'].includes(c.scenario)));
 if(!keep)cases.splice(i,1);
}
const report={scope:'Headed Chromium isolated public actual rule/render callbacks, synthetic state. Actual observed stable dock heading, action prompt, dock-cards, dock-details and separate status banner; measured live header height modeled (banner parent inferred), not ordinary gameplay.',study,pairs:[],errors:[],v24:'V23 preserved exact leases; fix positioned token cutout containing block, explicit medium name grid and 33px Life bill paint row. Estimated shadow envelope not pixel alpha; screenshot required.'};
const snap=()=>{const r=el=>{const b=el.getBoundingClientRect(),s=getComputedStyle(el);return {rect:[b.x,b.y,b.width,b.height],scroll:[el.clientWidth,el.scrollWidth,el.clientHeight,el.scrollHeight],zoom:el.currentCSSZoom,display:s.display,grid:s.gridTemplateRows,text:el.textContent.slice(0,200)}};
 const q=s=>document.querySelector(s),full=runtimeSnap(),panel=q('#card-hand-dock>.castle-panel');
 // Audit actual rendered physical text sizes before any change to the older source guard.
 // Exact text + semantic scope + occurrence preserves repeated balances/buttons.
 const fonts=[];
 const regions=[['seat','.fg-table-seat'],['deed','.estate-deed'],['dock','#card-hand-dock'],['status','#meld-status-banner'],['rail','.fg-seats-right']];
 for(const [region,sel] of regions)for(const [i,root] of [...document.querySelectorAll(sel)].entries()){
  const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  for(let n=walk.nextNode();n;n=walk.nextNode()){
    const text=n.textContent.trim();if(!text)continue;
    const el=n.parentElement,st=getComputedStyle(el),z=el.currentCSSZoom||1;
    if(st.display==='none'||st.visibility!=='visible'||!el.getClientRects().length)continue;
    if(region==='rail'&&el.closest('#card-hand-dock,.estate-deed,.fg-table-seat,#meld-status-banner'))continue;
    const range=document.createRange();range.selectNodeContents(n);
    const rects=[...range.getClientRects()].map(r=>[r.x,r.y,r.width,r.height]).filter(r=>r[2]&&r[3]);
    if(!rects.length)continue;
    const role=el.closest('.fg-seat-name,.fg-cash-total,.fg-seat-detail,.fg-bill-tray,.estate-occupants,.estate-deed,.action-prompt,#turn-status-text,.fg-cash-sheet-side,button,h3')?.className||el.tagName;
    fonts.push({region,i,role:String(role),text,font:parseFloat(st.fontSize),zoom:z,physical:parseFloat(st.fontSize)*z,family:st.fontFamily,weight:st.fontWeight,line:st.lineHeight,transform:st.transform,rects});
  }
 }

 const deed=q('.estate-deed'),center=q('.estate-center'),occlusion=[];
 if(deed){const walk=document.createTreeWalker(deed,NodeFilter.SHOW_TEXT);for(let n=walk.nextNode();n;n=walk.nextNode()){if(!n.textContent.trim())continue;const el=n.parentElement,range=document.createRange();range.selectNodeContents(n);for(const b of range.getClientRects()){if(!b.width||!b.height)continue;const samples=[.2,.5,.8].map(f=>document.elementFromPoint(b.left+f*b.width,b.top+b.height/2));occlusion.push({text:n.textContent,rect:[b.x,b.y,b.width,b.height],railField:el.matches('.estate-deed[data-fg-cash-deed-split]>span:first-of-type'),hits:samples.map(x=>({hit:x?.className??null,ok:!!x&&(x===el||el.contains(x))}))});}}}
 return {...full,fonts,deedSplit:!!deed?.hasAttribute('data-fg-cash-deed-split'),deedOcclusion:occlusion,splitField:deed?.hasAttribute('data-fg-cash-deed-split')?r(deed.querySelector(':scope>span:first-of-type')):null,shell:r(q('.fg-board-table')),screenInfo:r(q('#screen-game')),header:r(q('#screen-game>header')),right:r(q('.fg-seats-right')),status:r(q('#turn-status-text')),banner:r(q('#meld-status-banner')),statusInk:(()=>{const n=q('#turn-status-text'),z=document.createRange();z.selectNodeContents(n);return [...z.getClientRects()].map(b=>[b.x,b.y,b.width,b.height])})(),anchor:document.querySelector('#screen-game').hasAttribute('data-fg-paid-cash-anchor'),actualMascots:[...document.querySelectorAll('.studio-pet[data-local-pet]>.seat-portrait,.fg-local-mascot')].map(e=>({portrait:r(e),style:getComputedStyle(e).visibility,opacity:getComputedStyle(e).opacity,placeholder:e.classList.contains('fg-local-placeholder')})),panel:r(panel),heading:panel.querySelector('h3')?r(panel.querySelector('h3')):null,seatScroll:full.seats.map(s=>s.scroll),tokenPaint:[...document.querySelectorAll('.fg-table-seat .estate-token')].map(e=>{const st=getComputedStyle(e),ps=getComputedStyle(e,'::before'),z=e.currentCSSZoom||1,rr=r(e).rect;return {rect:rr,position:st.position,cutout:e.classList.contains('fg-cutout'),pseudo:[ps.position,ps.content,Number.parseFloat(ps.width)*z,Number.parseFloat(ps.height)*z,ps.backgroundImage!=='none'],parent:e.closest('.fg-table-seat')?.getBoundingClientRect().height}}),seatDom:[...document.querySelectorAll('.fg-table-seat')].map(e=>({seat:r(e),grid:getComputedStyle(e).gridTemplateAreas,children:[...e.children].map(c=>({class:c.className,display:getComputedStyle(c).display,rect:r(c).rect,font:getComputedStyle(c).fontSize,lineHeight:getComputedStyle(c).lineHeight}))})),dockScroll:r(q('#card-hand-dock')).scroll};};
(async()=>{
const browser=await chromium.launch({headless:false,args:['--no-sandbox','--disable-background-networking']});
try{const ctx=await browser.newContext({viewport:{width:320,height:568},reducedMotion:'reduce',hasTouch:study.startsWith('shell')||study==='hit-layer-shell'});await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());const page=await ctx.newPage();page.on('pageerror',e=>report.errors.push(String(e)));
for(const c of cases){
 let {w,h,header,count,mode,scenario,realShell}=c,id=[w+'x'+h,mode,count,scenario].join('-'),pair={id,c};
 await page.setViewportSize({width:w,height:h});
 const params={mode,count,phase:scenario==='pick'?'pick':scenario==='late'?'late':'early',header};
 if(realShell){params.realShell='1';params.paid='1';}
 if(scenario==='bot')params.bot='1';
 if(scenario==='highcash')params.highCash='1'; 
 if(c.inspectLot!==undefined){params.inspectLot=c.inspectLot;params.ownership=c.ownership;}else if(!['pick','early','late','bot','highcash'].includes(scenario)) params.scenario=scenario;
 if(realShell&&mode==='monopoly'&&scenario!=='pick') params.dice='1';
 for(const arm of ['baseline','candidate']){
  await page.goto(origin+'/rig201v20-cash-paid-shell-'+arm+'.html?'+new URLSearchParams(params),{waitUntil:'load'});
  await page.waitForFunction(()=>window.runtimeSnap&&runtimeSnap().actualSpaces>0);
  await page.waitForFunction(()=>[...document.querySelectorAll('.estate-token')].every(x=>x.classList.contains('fg-cutout')));
  await page.waitForTimeout(130);
  const s=await page.evaluate(snap);
  if(c.inspectLot!==undefined){
   const ink=await page.evaluate(()=>document.querySelector('.estate-deed').innerText);
   if(!ink.includes('SPACE '+(c.inspectLot+1)))throw Error('unexpected real deed: '+ink);
  }
  let o={snap:s};
  if(realShell)await page.screenshot({path:path.join(out,id+'-'+arm+'.png')});
  if(study.startsWith('hit-layer')&&arm==='candidate'){
   o.hitLayer=await page.evaluate(()=>{
    const target=document.querySelector('.estate-deed[data-fg-cash-deed-split]>span:first-of-type');if(!target)return {missing:true};
    const rect=b=>[b.x,b.y,b.width,b.height];
    const desc=e=>{if(!e)return null;const st=getComputedStyle(e);return {tag:e.tagName,id:e.id,className:String(e.className),rect:rect(e.getBoundingClientRect()),pointerEvents:st.pointerEvents,background:st.backgroundColor,opacity:st.opacity,zIndex:st.zIndex,position:st.position,containsTarget:e.contains(target),isTarget:e===target}};
    const lines=[],words=[],walker=document.createTreeWalker(target,NodeFilter.SHOW_TEXT);
    for(let n=walker.nextNode();n;n=walker.nextNode()){
     const range=document.createRange();range.selectNodeContents(n);
     for(const b of range.getClientRects())for(const f of [.2,.5,.8]){
      const x=b.left+b.width*f,y=b.top+b.height/2;
      lines.push({text:n.textContent,rect:rect(b),x,y,stack:document.elementsFromPoint(x,y).slice(0,10).map(desc)});
     }
     for(const m of n.textContent.matchAll(/\S+/g)){range.setStart(n,m.index);range.setEnd(n,m.index+m[0].length);for(const b of range.getClientRects())words.push({word:m[0],rect:rect(b)});}
    }
    window.__rig220Bypass=[];const seen=new Set();
    for(const line of lines){
     for(let i=0;i<8;i++){
      const top=document.elementFromPoint(line.x,line.y);if(!top||top===target||target.contains(top)||top.contains(target)||seen.has(top))break;
      seen.add(top);window.__rig220Bypass.push({el:top,style:top.getAttribute('style'),before:desc(top)});top.style.setProperty('pointer-events','none','important');
     }
    }
    return {target:desc(target),lines,words,bypassed:window.__rig220Bypass.map(x=>x.before),after:lines.map(l=>({x:l.x,y:l.y,stack:document.elementsFromPoint(l.x,l.y).slice(0,5).map(desc)}))};
   });
   await page.screenshot({path:path.join(out,id+'-candidate-hit-bypassed.png')});
   await page.evaluate(()=>{for(const {el,style} of window.__rig220Bypass||[]){if(style===null)el.removeAttribute('style');else el.setAttribute('style',style);}const e=document.querySelector('.estate-deed[data-fg-cash-deed-split]>span:first-of-type');if(e){window.__rig220Color=e.getAttribute('style');e.style.setProperty('color','transparent','important');}});
   await page.screenshot({path:path.join(out,id+'-candidate-transparent-ink.png')});
   await page.evaluate(()=>{const e=document.querySelector('.estate-deed[data-fg-cash-deed-split]>span:first-of-type');if(e){if(window.__rig220Color===null)e.removeAttribute('style');else e.setAttribute('style',window.__rig220Color);}});
   await page.screenshot({path:path.join(out,id+'-candidate-restored.png')});
  }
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
