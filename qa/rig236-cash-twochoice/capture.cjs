// Rig236 independent two-choice V36 candidate; no route rewriting, no application or artwork interception.
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const out=path.resolve(process.argv[2]||'rig236-cash-twochoice-evidence');fs.mkdirSync(out,{recursive:true});
const origin='http://127.0.0.1:8765';
const report={scope:'Rig236 independent V36 ordinary two-choice Buy/Auction row; exact V35 action dependencies; local native rule fixture only',rows:[],errors:[]};
const snap=()=>{const q=s=>document.querySelector(s),r=e=>{if(!e)return null;const b=e.getBoundingClientRect();return [b.x,b.y,b.width,b.height]},extent=e=>e?[e.clientWidth,e.scrollWidth,e.clientHeight,e.scrollHeight,e.scrollLeft,e.scrollTop]:null;
 const collect=s=>[...document.querySelectorAll(s)].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility==='visible').map(e=>{const b=r(e);return{label:e.textContent.trim(),disabled:e.disabled,rect:b,inside:b[0]>=0&&b[1]>=0&&b[0]+b[2]<=innerWidth&&b[1]+b[3]<=innerHeight,hits:[.2,.5,.8].flatMap(x=>[.2,.5,.8].map(y=>{const p=document.elementFromPoint(b[0]+b[2]*x,b[1]+b[3]*y);return p===e||e.contains(p)})),font:[getComputedStyle(e).fontSize,e.currentCSSZoom,getComputedStyle(e).fontFamily]};});
 const rail=q('.fg-board-table>.fg-seats-right'),outer=q('.fg-board-table'),panel=q('#card-hand-dock>.stable-card-panel'),row=q('#card-hand-dock .estate-actions'),st=rail&&getComputedStyle(rail),text=(e)=>e?.textContent.trim();
 return {railDiag:{rail:r(rail),extent:extent(rail),padding:st?[st.paddingTop,st.paddingBottom]:null,table:r(outer),grid:outer&&getComputedStyle(outer).gridTemplateRows,panel:r(panel),row:r(row),rowChildren:row?.childNodes.length,buttons:row?.querySelectorAll('button').length,heading:text(panel?.querySelector('h3')),dockText:text(panel),screen:extent(q('#screen-game'))},runtime:runtimeSnap(),dialog:r(q('.fg-cash-action-sheet[open]')),dialogExtent:extent(q('.fg-cash-action-sheet[open]')),dock:collect('#card-hand-dock button'),actions:collect('.fg-cash-action-sheet[open] .fg-cash-action-sheet-list>button'),nav:collect('.fg-cash-action-sheet[open] .fg-cash-action-sheet-nav>button'),active:document.activeElement?.textContent.trim().slice(0,80),scroll:[scrollX,scrollY,document.documentElement.scrollWidth,document.documentElement.scrollHeight],fonts:[...document.querySelectorAll('.fg-table-seat,.fg-table-seat *,.estate-deed,.estate-deed *,.estate-dice,.estate-dice *')].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility==='visible').map(e=>[e.className,getComputedStyle(e).fontSize,e.currentCSSZoom])};
};

const selected=[
 {id:'360-7-paid-buy',w:360,h:568,count:7,paid:true,target:'Buy deed · $60'},
 {id:'360-8-free-auction',w:360,h:568,count:8,paid:false,target:'Auction deed'},
 {id:'380-7-free-buy',w:380,h:560,count:7,paid:false,target:'Buy deed · $60'},
 {id:'400-8-paid-auction',w:400,h:568,count:8,paid:true,target:'Auction deed'},
 {id:'400-8-paid-buy',w:400,h:568,count:8,paid:true,target:'Buy deed · $60'},
 {id:'401-8-paid',w:401,h:568,count:8,paid:true,excluded:true},
 {id:'400-569-8-paid',w:400,h:569,count:8,paid:true,excluded:true},
 {id:'400-6-paid',w:400,h:568,count:6,paid:true,excluded:true},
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
 await page.goto(origin+'/rig236-'+variant+'.html?'+params,{waitUntil:'load'});
 await page.waitForFunction(()=>window.runtimeSnap&&runtimeSnap().actualSpaces>0);
 await page.waitForFunction(()=>[...document.querySelectorAll('.estate-token')].every(e=>e.classList.contains('fg-cutout')));
 const settle=async()=>{await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});await page.waitForTimeout(160)};
 const capture=async name=>{await settle();const s=await page.evaluate(snap);const file=c.id+'-'+variant+'-'+name+'.png';await page.screenshot({path:path.join(out,file)});row.screens.push({name,file,s});return s};
 const tap=async(label,selector)=>{const e=page.locator(selector).filter({hasText:label});if(await e.count()!==1)throw Error('tap label ambiguous/missing: '+label);const v=await e.evaluate(el=>{const b=el.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2,t=document.elementFromPoint(x,y);return{x,y,ok:t===el||el.contains(t),disabled:el.disabled}});if(!v.ok||v.disabled)throw Error('physical tap blocked '+label+' '+JSON.stringify(v));await page.touchscreen.tap(v.x,v.y);await settle()};
 row.initial=await capture('initial');
 row.selector=await page.evaluate(()=>{
  const old='#screen-game#screen-game[data-piece-type="monopoly"]:has(#card-hand-dock>.stable-card-panel>.estate-actions:not(.fg-cash-sheet-trigger-row):has(>button:first-child:nth-last-child(2)):has(>button:last-child:nth-child(2))) .fg-board-table:is([data-seat-count="7"],[data-seat-count="8"])>.fg-seats-right:empty';
  const fix='#screen-game#screen-game[data-piece-type="monopoly"]:has(#card-hand-dock>.stable-card-panel>.estate-actions:not(.fg-cash-sheet-trigger-row)>button:first-child:nth-last-child(2)+button:last-child:nth-child(2)) .fg-board-table:is([data-seat-count="7"],[data-seat-count="8"])>.fg-seats-right:empty';
  const sheet=[...document.styleSheets].find(s=>s.href?.includes('rig236-baseline.css')||s.href?.includes('cash-status-compact.css'));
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
  check(c.id,'selector parses and CSSOM padding rule exact; old invalid',r&&b.selector&&!r.oldSupported&&r.fixedSupported&&r.candidateRule===1&&r.parsedPadding==='3px'&&b.selector.candidateRule===0);
  for(const a of j.screens){
   const bSnap=b.screens.find(x=>x.name===a.name)?.s;
   check(c.id+' '+a.name,'paired snapshot',!!bSnap);if(!bSnap)continue;
   const u=a.s,keys=['board','center','actualPieces','dice','diceLane','deed','deedPreview','occupants','floating','seats'];
   check(c.id+' '+a.name,'art/status/font invariants',keys.every(k=>eq(u.runtime[k],bSnap.runtime[k]))&&eq(u.fonts,bSnap.fonts));
   if(c.excluded||a.name!=='initial')check(c.id+' '+a.name,'exact unaffected structured snapshot',eq(u,bSnap));
  }
  if(c.excluded){check(c.id,'boundary/negative unchanged',eq(p,b.initial));continue;}
  const d=p.railDiag, u=p.runtime,h=c.h,w=c.w;
  check(c.id,'native two buttons match empty rail',r.nativeMatches===1&&r.emptyRail===0&&d.buttons===2&&d.rowChildren===2&&d.padding[1]==='3px');
  check(c.id,'exact outer containment',u.screenScroll[0]===w&&u.screenScroll[1]===h&&u.bodyScroll[0]===w&&u.bodyScroll[1]===h&&d.rail[1]+d.rail[3]<=d.table[1]+d.table[3]+.01&&u.dockExtent[0]===u.dockExtent[1]&&u.dockExtent[2]===u.dockExtent[3]&&p.scroll[2]===w&&p.scroll[3]===h);
  const a=p.dock;check(c.id,'equal 44px actions and native 18 hits',a.length===2&&a.every(x=>x.inside&&!x.disabled&&x.rect[2]>=44&&x.rect[3]>=44&&x.hits.every(Boolean))&&a[0].rect[2]===a[1].rect[2]&&a[0].rect[3]===a[1].rect[3]);
  check(c.id,'unchanged exactly once original callback',j.after&&b.after&&j.after.runtime.history.length===1&&j.after.runtime.history[0].label===c.target&&eq(j.after.runtime.history,b.after.runtime.history));
 }
 report.checks=checks;report.passed=checks.filter(c=>c.ok).length;report.failed=checks.filter(c=>!c.ok);if(report.failed.length)throw Error('Strict native certificate failed: '+JSON.stringify(report.failed));
}
main().then(certify).catch(e=>{report.errors.push(String(e.stack||e));process.exitCode=1}).finally(()=>fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)));
