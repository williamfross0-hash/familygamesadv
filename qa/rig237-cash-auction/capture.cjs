// Rig237 independent two-choice V37 candidate; no route rewriting, no application or artwork interception.
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const out=path.resolve(process.argv[2]||'rig237-cash-twochoice-evidence');fs.mkdirSync(out,{recursive:true});
const origin='http://127.0.0.1:8765';
const report={scope:'Rig237 independent V37 ordinary two-choice Buy/Auction row; exact V36 action dependencies; local native rule fixture only',rows:[],errors:[]};
const snap=()=>{const q=s=>document.querySelector(s),r=e=>{if(!e)return null;const b=e.getBoundingClientRect();return [b.x,b.y,b.width,b.height]},extent=e=>e?[e.clientWidth,e.scrollWidth,e.clientHeight,e.scrollHeight,e.scrollLeft,e.scrollTop]:null;
 const collect=s=>[...document.querySelectorAll(s)].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility==='visible').map(e=>{const b=r(e);return{label:e.textContent.trim(),disabled:e.disabled,rect:b,inside:b[0]>=0&&b[1]>=0&&b[0]+b[2]<=innerWidth&&b[1]+b[3]<=innerHeight,hits:[.2,.5,.8].flatMap(x=>[.2,.5,.8].map(y=>{const p=document.elementFromPoint(b[0]+b[2]*x,b[1]+b[3]*y);return p===e||e.contains(p)})),font:[getComputedStyle(e).fontSize,e.currentCSSZoom,getComputedStyle(e).fontFamily]};});
 const rail=q('.fg-board-table>.fg-seats-right'),outer=q('.fg-board-table'),panel=q('#card-hand-dock>.stable-card-panel'),row=q('#card-hand-dock .estate-actions'),st=rail&&getComputedStyle(rail),text=(e)=>e?.textContent.trim();
 const side=rail?.querySelector('.fg-rail-tools'),note=side?.querySelector('p[data-cash-compact-summary]'),dock=q('#card-hand-dock');
 const css=(el,keys)=>el&&Object.fromEntries(keys.map(k=>[k,getComputedStyle(el).getPropertyValue(k)]));
 const ink=e=>{if(!e)return[];const range=document.createRange();range.selectNodeContents(e);return [...range.getClientRects()].map(b=>({rect:[b.x,b.y,b.width,b.height],hits:[.2,.5,.8].flatMap(x=>[.2,.5,.8].map(y=>{const hit=document.elementFromPoint(b.x+b.width*x,b.y+b.height*y);return hit===e||e.contains(hit)}))}))};
 const selector='#screen-game#screen-game[data-piece-type="monopoly"]:has(#card-hand-dock>.stable-card-panel>.estate-actions:empty):has(.fg-board-table:is([data-seat-count="7"],[data-seat-count="8"])>.fg-seats-right>.fg-rail-tools.estate-side:only-child>p[data-cash-compact-summary]:not([data-cash-compact-summary^="Due "]):only-child)';
 const n=note&&{note:r(note),side:r(side),noteExtent:extent(note),sideExtent:extent(side),label:text(note),original:note.dataset.cashCompactSummary,owner:note.parentElement.className,children:[...rail.children].map(e=>[e.tagName,e.className,[...e.children].map(c=>[c.tagName,c.dataset.cashCompactSummary||null])]),ink:ink(note),noteStyle:css(note,['display','visibility','font-size','font-family','font-weight','line-height','opacity','color','margin-top','margin-bottom']),heading:r(dock.querySelector('h3')),headingInk:ink(dock.querySelector('h3')),vars:css(q('#screen-game'),['--fg-rail-height','--fg-board-action-size','--fg-dock-bottom']),dock:r(dock),scope:document.querySelectorAll(selector).length};
 return {noteDiag:n,railDiag:{rail:r(rail),extent:extent(rail),padding:st?[st.paddingTop,st.paddingBottom]:null,table:r(outer),grid:outer&&getComputedStyle(outer).gridTemplateRows,panel:r(panel),row:r(row),rowChildren:row?.childNodes.length,buttons:row?.querySelectorAll('button').length,heading:text(panel?.querySelector('h3')),dockText:text(panel),screen:extent(q('#screen-game'))},runtime:runtimeSnap(),dialog:r(q('.fg-cash-action-sheet[open]')),dialogExtent:extent(q('.fg-cash-action-sheet[open]')),dock:collect('#card-hand-dock button'),actions:collect('.fg-cash-action-sheet[open] .fg-cash-action-sheet-list>button'),nav:collect('.fg-cash-action-sheet[open] .fg-cash-action-sheet-nav>button'),active:document.activeElement?.textContent.trim().slice(0,80),scroll:[scrollX,scrollY,document.documentElement.scrollWidth,document.documentElement.scrollHeight],fonts:[...document.querySelectorAll('.fg-table-seat,.fg-table-seat *,.estate-deed,.estate-deed *,.estate-dice,.estate-dice *')].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility==='visible').map(e=>[e.className,getComputedStyle(e).fontSize,e.currentCSSZoom])};
};

const selected=[
 {id:'360-7-paid-buy',w:360,h:568,count:7,paid:true,target:'Buy deed · $60'},
 {id:'360-8-free-auction',w:360,h:568,count:8,paid:false,target:'Auction deed'},
 {id:'380-7-free-buy',w:380,h:560,count:7,paid:false,target:'Buy deed · $60'},
 {id:'400-8-paid-auction',w:400,h:568,count:8,paid:true,target:'Auction deed'},
 {id:'380-7-free-auction',w:380,h:560,count:7,paid:false,target:'Auction deed'},
 {id:'400-7-paid-auction',w:400,h:560,count:7,paid:true,target:'Auction deed'},
 {id:'400-8-paid-buy',w:400,h:568,count:8,paid:true,target:'Buy deed · $60'},
 {id:'401-8-paid',w:401,h:568,count:8,paid:true,excluded:true},
 {id:'400-569-8-paid',w:400,h:569,count:8,paid:true,excluded:true},
 {id:'400-6-paid',w:400,h:568,count:6,paid:true,excluded:true},
 {id:'401-8-free-auction',w:401,h:568,count:8,paid:false,excluded:true,negativeTap:true,target:'Auction deed'},
 {id:'400-569-8-paid-auction',w:400,h:569,count:8,paid:true,excluded:true,negativeTap:true,target:'Auction deed'},
 {id:'400-6-paid-auction',w:400,h:568,count:6,paid:true,excluded:true,negativeTap:true,target:'Auction deed'},
 {id:'360-8-active-auction',w:360,h:568,count:8,paid:false,excluded:true,scenario:'auction'},
 {id:'400-8-grouped',w:400,h:568,count:8,paid:true,excluded:true,scenario:'debt',groupControl:true}
];
async function main(){
 const browser=await chromium.launch({headless:false,args:['--no-sandbox','--disable-background-networking']});
 try{
 const b=await browser.newBrowserCDPSession();report.browser=await b.send('Browser.getVersion');await b.detach();
 for(const c of selected)for(const variant of ['baseline','candidate']){
 const row={...c,variant,errors:[],screens:[]};report.rows.push(row);
 const ctx=await browser.newContext({viewport:{width:c.w,height:c.h},reducedMotion:'reduce',hasTouch:true,deviceScaleFactor:1});
 try{
 await ctx.route('**/*',rt=>new URL(rt.request().url()).origin===origin?rt.continue():rt.abort());
 const page=await ctx.newPage();page.on('pageerror',e=>row.errors.push(String(e)));await page.mouse.move(1,1);
 const params=new URLSearchParams({mode:'monopoly',count:String(c.count),phase:'early',header:'148',realShell:'1',dice:'1',scenario:c.scenario||'buy'}); if(c.paid)params.set('paid','1');
 await page.goto(origin+'/rig237-'+variant+'.html?'+params,{waitUntil:'load'});
 await page.waitForFunction(()=>window.runtimeSnap&&runtimeSnap().actualSpaces>0);
 await page.waitForFunction(()=>[...document.querySelectorAll('.estate-token')].every(e=>e.classList.contains('fg-cutout')));
 const settle=async()=>{await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});await page.waitForTimeout(160)};
 const capture=async name=>{await settle();const s=await page.evaluate(snap);const file=c.id+'-'+variant+'-'+name+'.png';await page.screenshot({path:path.join(out,file)});row.screens.push({name,file,s});return s};
 const tap=async(label,selector)=>{const e=page.locator(selector).filter({hasText:label});if(await e.count()!==1)throw Error('tap label ambiguous/missing: '+label);const v=await e.evaluate(el=>{const b=el.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2,t=document.elementFromPoint(x,y);return{x,y,ok:t===el||el.contains(t),disabled:el.disabled}});if(!v.ok||v.disabled)throw Error('physical tap blocked '+label+' '+JSON.stringify(v));await page.touchscreen.tap(v.x,v.y);await settle()};
 row.initial=await capture('initial');
 row.selector=await page.evaluate(()=>{
  const old='#screen-game#screen-game[data-piece-type="monopoly"]:has(#card-hand-dock>.stable-card-panel>.estate-actions:not(.fg-cash-sheet-trigger-row):has(>button:first-child:nth-last-child(2)):has(>button:last-child:nth-child(2))) .fg-board-table:is([data-seat-count="7"],[data-seat-count="8"])>.fg-seats-right:empty';
  const fix='#screen-game#screen-game[data-piece-type="monopoly"]:has(#card-hand-dock>.stable-card-panel>.estate-actions:not(.fg-cash-sheet-trigger-row)>button:first-child:nth-last-child(2)+button:last-child:nth-child(2)) .fg-board-table:is([data-seat-count="7"],[data-seat-count="8"])>.fg-seats-right:empty';
  const sheet=[...document.styleSheets].find(s=>s.href?.includes('rig237-baseline.css')||s.href?.includes('cash-status-compact.css'));
  const all=rules=>[...rules].flatMap(r=>[r,...(r.cssRules?all(r.cssRules):[])]);
  const rule=sheet&&all(sheet.cssRules).find(r=>r.selectorText===fix.replaceAll('>',' > ').replaceAll('+',' + '));
  const matches=sheet&&all(sheet.cssRules).filter(r=>r.selectorText?.replace(/\s/g,'')===fix.replace(/\s/g,''));
  return {oldSupported:CSS.supports('selector('+old+')'),fixedSupported:CSS.supports('selector('+fix+')'),candidateRule:matches?.length||0,parsedPadding:matches?.[0]?.style?.getPropertyValue('padding-bottom'),nativeMatches:document.querySelectorAll(fix).length,emptyRail:document.querySelector('.fg-seats-right')?.childNodes.length};
 });

 const open='#card-hand-dock .fg-cash-action-open',nav='.fg-cash-action-sheet[open] .fg-cash-action-sheet-nav>button',act='.fg-cash-action-sheet[open] .fg-cash-action-sheet-list>button';
 row.grouped=await page.locator(open).count();
 if(c.excluded){
   if(c.groupControl){
      if(!row.grouped)throw Error('expected grouped negative control');
      await tap('Choose action (7)',open);row.page1=await capture('page1');
      await tap('Next',nav);row.page2=await capture('page2');
   }else if(row.grouped)throw Error('unexpected grouping');
   if(c.negativeTap){await tap(c.target,'#card-hand-dock>.stable-card-panel>.estate-actions>button');row.after=await capture('after');}
   continue;
 }
 if(row.grouped)throw Error('unexpected ordinary grouping');
 await tap(c.target,'#card-hand-dock>.stable-card-panel>.estate-actions>button');row.after=await capture('after');
 }catch(e){row.errors.push(String(e.stack||e))}finally{await ctx.close();fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2))}
 }
 }finally{await browser.close()}
}
function certify(){
 const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b), checks=[],check=(id,test,ok)=>checks.push({id,test,ok:!!ok});
 for(const c of selected){
  const b=report.rows.find(r=>r.id===c.id&&r.variant==='baseline'),j=report.rows.find(r=>r.id===c.id&&r.variant==='candidate');
  check(c.id,'no errors',b&&j&&!b.errors.length&&!j.errors.length);
  if(!b||!j||!b.initial||!j.initial)continue;
  const p=j.initial,r=j.selector;
  check(c.id,'selector parses and CSSOM padding rule exact; old invalid',r&&b.selector&&!r.oldSupported&&r.fixedSupported&&r.candidateRule===1&&r.parsedPadding==='3px'&&b.selector.candidateRule===1&&b.selector.parsedPadding==='3px');
  for(const a of j.screens){
   const bSnap=b.screens.find(x=>x.name===a.name)?.s;
   check(c.id+' '+a.name,'paired snapshot',!!bSnap);if(!bSnap)continue;
   const u=a.s,keys=['board','center','actualPieces','dice','diceLane','deed','deedPreview','occupants','floating','seats'];
   check(c.id+' '+a.name,'art/status/font invariants',keys.every(k=>eq(u.runtime[k],bSnap.runtime[k]))&&eq(u.fonts,bSnap.fonts));
   const affected=!c.excluded&&c.target==='Auction deed'&&a.name==='after';
   if(!affected)check(c.id+' '+a.name,'exact unaffected V36 structured snapshot',eq(u,bSnap));
   else {
    const d=u.railDiag,t=u.runtime,n=u.noteDiag,bn=bSnap.noteDiag;
    const contained=(a,b)=>a&&b&&a[0]>=b[0]-.005&&a[1]>=b[1]-.005&&a[0]+a[2]<=b[0]+b[2]+.005&&a[1]+a[3]<=b[1]+b[3]+.005;
    check(c.id,'post-Auction exact outer/dock/rail containment',t.screenScroll[0]===c.w&&t.screenScroll[1]===c.h&&t.bodyScroll[0]===c.w&&t.bodyScroll[1]===c.h&&u.scroll[2]===c.w&&u.scroll[3]===c.h&&t.dockExtent[0]===t.dockExtent[1]&&t.dockExtent[2]===t.dockExtent[3]&&contained(d.rail,d.table)&&d.extent[0]===d.extent[1]&&d.extent[2]===d.extent[3]);
    check(c.id,'exact original summary owner/label/text/font retained',n&&bn&&eq(n.children,bn.children)&&n.owner===bn.owner&&n.label===bn.label&&n.original===bn.original&&eq(n.noteStyle,bn.noteStyle)&&n.scope===1&&n.label.startsWith('Auction · ')&&d.rowChildren===0&&d.buttons===0);
    check(c.id,'summary note full ink and target unobstructed; no note or side scroll',n&&n.ink.length>0&&n.ink.every(i=>contained(i.rect,n.note)&&contained(i.rect,n.side)&&contained(i.rect,d.rail)&&i.hits.every(Boolean))&&contained(n.note,n.side)&&n.noteExtent[0]===n.noteExtent[1]&&n.noteExtent[2]===n.noteExtent[3]&&n.sideExtent[0]===n.sideExtent[1]&&n.sideExtent[2]===n.sideExtent[3]&&n.note[1]+n.note[3]<=n.dock[1]+.01);
    // The heading remains fully reachable inside the dock with unchanged text and font geometry.
    check(c.id,'dock heading retained, safely separated and visible',n&&bn&&eq(d.heading,bSnap.railDiag.heading)&&n.headingInk.length>0&&n.headingInk.every(i=>contained(i.rect,n.heading)&&contained(i.rect,n.dock)&&i.hits.every(Boolean))&&n.heading[2]===bn.heading[2]&&n.heading[3]===bn.heading[3]);
   }
  }
  if(c.excluded){check(c.id,'boundary/negative unchanged',eq(p,b.initial));if(c.negativeTap)check(c.id,'excluded callback exact',j.after&&b.after&&eq(j.after.runtime.history,b.after.runtime.history)&&j.after.runtime.history[0]?.label===c.target);continue;}
  const d=p.railDiag, u=p.runtime,h=c.h,w=c.w;
  check(c.id,'native two buttons match empty rail',r.nativeMatches===1&&r.emptyRail===0&&d.buttons===2&&d.rowChildren===2&&d.padding[1]==='3px');
  check(c.id,'exact outer containment',u.screenScroll[0]===w&&u.screenScroll[1]===h&&u.bodyScroll[0]===w&&u.bodyScroll[1]===h&&d.rail[1]+d.rail[3]<=d.table[1]+d.table[3]+.01&&u.dockExtent[0]===u.dockExtent[1]&&u.dockExtent[2]===u.dockExtent[3]&&p.scroll[2]===w&&p.scroll[3]===h);
  const a=p.dock;check(c.id,'equal 44px actions and native 18 hits',a.length===2&&a.every(x=>x.inside&&!x.disabled&&x.rect[2]>=44&&x.rect[3]>=44&&x.hits.every(Boolean))&&a[0].rect[2]===a[1].rect[2]&&a[0].rect[3]===a[1].rect[3]);
  check(c.id,'unchanged exactly once original callback',j.after&&b.after&&j.after.runtime.history.length===1&&j.after.runtime.history[0].label===c.target&&eq(j.after.runtime.history,b.after.runtime.history));
 }
 report.checks=checks;report.passed=checks.filter(c=>c.ok).length;report.failed=checks.filter(c=>!c.ok);if(report.failed.length)throw Error('Strict native certificate failed: '+JSON.stringify(report.failed));
}
main().then(certify).catch(e=>{report.errors.push(String(e.stack||e));process.exitCode=1}).finally(()=>fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)));
