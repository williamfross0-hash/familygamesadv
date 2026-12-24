// Rig239 independent two-choice V39b candidate; no route rewriting, no application or artwork interception.
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const out=path.resolve(process.argv[2]||'rig238-cash-twochoice-evidence');fs.mkdirSync(out,{recursive:true});
const origin='http://127.0.0.1:8765';
const report={scope:'Rig240 independent V40 paid-only no-slot send-only ordinary two-choice Buy/Auction row; exact V38b action dependencies; local native rule fixture only',rows:[],errors:[]};
const snap=()=>{const q=s=>document.querySelector(s),r=e=>{if(!e)return null;const b=e.getBoundingClientRect();return [b.x,b.y,b.width,b.height]},extent=e=>e?[e.clientWidth,e.scrollWidth,e.clientHeight,e.scrollHeight,e.scrollLeft,e.scrollTop]:null;
 const collect=s=>[...document.querySelectorAll(s)].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility==='visible').map(e=>{const b=r(e);return{label:e.textContent.trim(),disabled:e.disabled,rect:b,inside:b[0]>=0&&b[1]>=0&&b[0]+b[2]<=innerWidth&&b[1]+b[3]<=innerHeight,hits:[.2,.5,.8].flatMap(x=>[.2,.5,.8].map(y=>{const p=document.elementFromPoint(b[0]+b[2]*x,b[1]+b[3]*y);return p===e||e.contains(p)})),font:[getComputedStyle(e).fontSize,e.currentCSSZoom,getComputedStyle(e).fontFamily]};});
 const rail=q('.fg-board-table>.fg-seats-right'),outer=q('.fg-board-table'),panel=q('#card-hand-dock>.stable-card-panel'),row=q('#card-hand-dock .estate-actions'),st=rail&&getComputedStyle(rail),text=(e)=>e?.textContent.trim();
 const side=rail?.querySelector('.fg-rail-tools'),note=side?.querySelector('p[data-cash-compact-summary]'),dock=q('#card-hand-dock');
 const css=(el,keys)=>el&&Object.fromEntries(keys.map(k=>[k,getComputedStyle(el).getPropertyValue(k)]));
 const ink=e=>{if(!e)return[];const range=document.createRange();range.selectNodeContents(e);return [...range.getClientRects()].map(b=>({rect:[b.x,b.y,b.width,b.height],hits:[.2,.5,.8].flatMap(x=>[.2,.5,.8].map(y=>{const hit=document.elementFromPoint(b.x+b.width*x,b.y+b.height*y);return hit===e||e.contains(hit)}))}))};
 const selector='#screen-game#screen-game[data-piece-type="monopoly"]:has(#card-hand-dock>.stable-card-panel>.estate-actions:empty):has(.fg-board-table:is([data-seat-count="7"],[data-seat-count="8"])>.fg-seats-right>.fg-rail-tools.estate-side:only-child>p[data-cash-compact-summary]:not([data-cash-compact-summary^="Due "]):only-child)';
 const n=note&&{note:r(note),side:r(side),noteExtent:extent(note),sideExtent:extent(side),label:text(note),original:note.dataset.cashCompactSummary,owner:note.parentElement.className,children:[...rail.children].map(e=>[e.tagName,e.className,[...e.children].map(c=>[c.tagName,c.dataset.cashCompactSummary||null])]),ink:ink(note),noteStyle:css(note,['display','visibility','font-size','font-family','font-weight','line-height','opacity','color','margin-top','margin-bottom']),heading:r(dock.querySelector('h3')),headingInk:ink(dock.querySelector('h3')),vars:css(q('#screen-game'),['--fg-rail-height','--fg-board-action-size','--fg-dock-bottom']),dock:r(dock),scope:document.querySelectorAll(selector).length};
 const float=q('.fg-local-mascot'),blocks=[];
 const push=(label,b)=>{if(b.width&&b.height)blocks.push({label,rect:[b.x,b.y,b.width,b.height]})};
 const visible=e=>e&&e.getClientRects().length&&getComputedStyle(e).visibility==='visible'&&getComputedStyle(e).display!=='none';
 const root=q('#screen-game');
 for(const e of root.querySelectorAll('.fg-table-seat,.estate-board,.estate-die,.estate-picker,button,input,select,textarea,a,[role="button"],[tabindex],img,canvas,video,svg,dialog[open],.fg-cash-action-sheet[open]'))if(visible(e))push(e.className||e.tagName,e.getBoundingClientRect());
 for(const v of [root.querySelector('header'),q('#card-hand-dock'),...root.querySelectorAll('.fg-rail-tools')].filter(Boolean)){
  const it=document.createTreeWalker(v,NodeFilter.SHOW_TEXT);let n;
  while((n=it.nextNode()))if(n.textContent.trim()&&visible(n.parentElement)){const zr=document.createRange();zr.selectNodeContents(n);for(const z of zr.getClientRects())push(n.textContent,z);}
 }
 const collision={float:r(float),image:r(float?.querySelector('img')),blocks,sendOnly:root.hasAttribute('data-fg-cash-send-only'),visible:visible(float),imageVisible:visible(float?.querySelector('img')),inert:!!float?.parentElement?.inert};
 const seatInk=[...document.querySelectorAll('.fg-table-seat')].map(e=>{
  const t=[...e.querySelectorAll(':scope>.fg-seat-name>strong,:scope>.fg-cash-total,:scope>.fg-seat-detail')].map(n=>({label:n.textContent,rect:r(n),ink:ink(n),style:css(n,['font-size','font-family','font-weight','line-height','visibility','display','color']),extent:extent(n)}));
  const mascot=q('.fg-local-mascot'),token=e.querySelector('.fg-seat-name>.estate-token'),badge=e.querySelector('.studio-pet>.seat-portrait');
  return {rect:r(e),extent:extent(e),style:css(e,['display','overflow-x','overflow-y','padding','grid-template','align-content','justify-content']),t,token:r(token),badge:r(badge),mascot:r(mascot),mascotImage:r(mascot?.querySelector('img'))};
 });
 return {collision,seatInk,noteDiag:n,railDiag:{rail:r(rail),extent:extent(rail),padding:st?[st.paddingTop,st.paddingBottom]:null,table:r(outer),grid:outer&&getComputedStyle(outer).gridTemplateRows,panel:r(panel),row:r(row),rowChildren:row?.childNodes.length,buttons:row?.querySelectorAll('button').length,heading:text(panel?.querySelector('h3')),dockText:text(panel),screen:extent(q('#screen-game'))},runtime:runtimeSnap(),dialog:r(q('.fg-cash-action-sheet[open]')),dialogExtent:extent(q('.fg-cash-action-sheet[open]')),dock:collect('#card-hand-dock button'),actions:collect('.fg-cash-action-sheet[open] .fg-cash-action-sheet-list>button'),nav:collect('.fg-cash-action-sheet[open] .fg-cash-action-sheet-nav>button'),active:document.activeElement?.textContent.trim().slice(0,80),scroll:[scrollX,scrollY,document.documentElement.scrollWidth,document.documentElement.scrollHeight],fonts:[...document.querySelectorAll('.fg-table-seat,.fg-table-seat *,.estate-deed,.estate-deed *,.estate-dice,.estate-dice *')].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility==='visible'&&!e.closest('.studio-pet')).map(e=>[e.className,getComputedStyle(e).fontSize,e.currentCSSZoom])};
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
 await page.goto(origin+'/rig240-'+variant+'.html?'+params,{waitUntil:'load'});
 await page.waitForFunction(()=>window.runtimeSnap&&runtimeSnap().actualSpaces>0);
 await page.waitForFunction(()=>[...document.querySelectorAll('.estate-token')].every(e=>e.classList.contains('fg-cutout')));
 const settle=async()=>{await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});await page.waitForTimeout(160)};
 const capture=async name=>{await settle();const s=await page.evaluate(snap);const file=c.id+'-'+variant+'-'+name+'.png';await page.screenshot({path:path.join(out,file)});row.screens.push({name,file,s});return s};
 const tap=async(label,selector)=>{const e=page.locator(selector).filter({hasText:label});if(await e.count()!==1)throw Error('tap label ambiguous/missing: '+label);const v=await e.evaluate(el=>{const b=el.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2,t=document.elementFromPoint(x,y);return{x,y,ok:t===el||el.contains(t),disabled:el.disabled}});if(!v.ok||v.disabled)throw Error('physical tap blocked '+label+' '+JSON.stringify(v));await page.touchscreen.tap(v.x,v.y);await settle()};
 row.initial=await capture('initial');
 row.selector=await page.evaluate(()=>{
  const old='#screen-game#screen-game[data-piece-type="monopoly"]:has(#card-hand-dock>.stable-card-panel>.estate-actions:not(.fg-cash-sheet-trigger-row):has(>button:first-child:nth-last-child(2)):has(>button:last-child:nth-child(2))) .fg-board-table:is([data-seat-count="7"],[data-seat-count="8"])>.fg-seats-right:empty';
  const fix='#screen-game#screen-game[data-piece-type="monopoly"]:has(#card-hand-dock>.stable-card-panel>.estate-actions:not(.fg-cash-sheet-trigger-row)>button:first-child:nth-last-child(2)+button:last-child:nth-child(2)) .fg-board-table:is([data-seat-count="7"],[data-seat-count="8"])>.fg-seats-right:empty';
  const sheet=[...document.styleSheets].find(s=>s.href?.includes('cash-status-compact.css')||s.href?.includes('cash-status-compact.css'));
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
 if(c.id==='400-8-paid-auction'){
   await page.setViewportSize({width:401,height:c.h});await settle();row.resize=await page.evaluate(snap);await page.screenshot({path:path.join(out,c.id+'-'+variant+'-resize401.png')});
 }
 }catch(e){row.errors.push(String(e.stack||e))}finally{await ctx.close();fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2))}
 }
 }finally{await browser.close()}
}

function certify(){
 const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),checks=[],diagnostics=[],check=(id,test,ok)=>checks.push({id,test,ok:!!ok});
 const contained=(a,b)=>a&&b&&a[0]>=b[0]-.6&&a[1]>=b[1]-.6&&a[0]+a[2]<=b[0]+b[2]+.6&&a[1]+a[3]<=b[1]+b[3]+.6;
 const overlap=(a,b)=>a&&b&&a[0]<b[0]+b[2]&&a[0]+a[2]>b[0]&&a[1]<b[1]+b[3]&&a[1]+a[3]>b[1];
 for(const c of selected){
 const b=report.rows.find(r=>r.id===c.id&&r.variant==='baseline'),j=report.rows.find(r=>r.id===c.id&&r.variant==='candidate');
 check(c.id,'no errors',b&&j&&!b.errors.length&&!j.errors.length);
 if(!b||!j||!j.initial||!b.initial)continue;
 const affected=c.w>=360&&c.w<=400&&c.h>=560&&c.h<=568&&[7,8].includes(c.count)&&!c.groupControl;
 for(const f of j.screens){
 const a=f.s,bb=b.screens.find(x=>x.name===f.name)?.s,id=c.id+' '+f.name;
 check(id,'paired native snapshot',!!bb);if(!bb)continue;
 const keys=['board','center','actualPieces','dice','diceLane','deed','deedPreview','occupants','dock','dockExtent','history','actions','screenScroll','bodyScroll','statusNote','dockChildren','actualSpaces'];
 check(id,'exact V38b board/art/dice/deed/dock/note/controls/history and typography',keys.every(k=>eq(a.runtime[k],bb.runtime[k]))&&eq(a.fonts,bb.fonts)&&eq(a.noteDiag,bb.noteDiag)&&eq(a.dock,bb.dock)&&eq(a.actions,bb.actions)&&eq(a.nav,bb.nav));
 if(!affected){check(id,'outside V39b scope exact V38b snapshot',eq(a,bb));continue}
 check(id,'identical seats, all physical token and floating portrait sizes preserved',a.seatInk.length===c.count&&a.seatInk.every((x,i)=>eq(x.rect,bb.seatInk[i].rect)&&eq(x.token?.slice(2),bb.seatInk[i].token?.slice(2))&&eq(x.badge?.slice(2),bb.seatInk[i].badge?.slice(2))&&eq(x.mascot?.slice(2),bb.seatInk[i].mascot?.slice(2))&&eq(x.mascotImage?.slice(2),bb.seatInk[i].mascotImage?.slice(2))&&eq(x.t.map(z=>[z.label,z.style]),bb.seatInk[i].t.map(z=>[z.label,z.style]))));
 let stats=z=>({scroll:z.seatInk.filter(x=>x.extent[0]!==x.extent[1]||x.extent[2]!==x.extent[3]).length,ink:z.seatInk.reduce((t,x)=>t+x.t.flatMap(y=>y.ink).length,0),clipped:z.seatInk.reduce((t,x)=>t+x.t.flatMap(y=>y.ink).filter(q=>!contained(q.rect,x.rect)).length,0),obstructed:z.seatInk.reduce((t,x)=>t+x.t.flatMap(y=>y.ink).flatMap(q=>q.hits).filter(v=>!v).length,0),mascotOverlaps:z.seatInk.filter(x=>overlap(x.mascot,x.rect)).length,mascotInkOverlaps:z.seatInk.reduce((t,x)=>t+x.t.flatMap(y=>y.ink).filter(q=>overlap(x.mascot,q.rect)).length,0)});
 const before=stats(bb),after=stats(a);diagnostics.push({id,before,after});
 check(id,'no internal status scroll and all text ink contained in original status bounds',after.scroll===0&&after.clipped===0);
 // Mascot collision is recorded separately. A status-only correction cannot claim mascot send/receive behavior.
 const hits=bb.collision.blocks.filter(z=>overlap(bb.collision.float,z.rect)),remaining=a.collision.blocks.filter(z=>overlap(a.collision.float,z.rect));
 const expectedSendOnly=!!c.paid&&!c.excluded;
 diagnostics[diagnostics.length-1].floating={before:hits,after:remaining,original:bb.collision.float,observed:a.collision.float,paid:c.paid};
 check(id,'visible mascot physical bounds clear, OR explicit paid send-only suppression (network HOLD)',contained(a.collision.float,[0,0,c.w,c.h])&&(expectedSendOnly?a.collision.sendOnly&&!a.collision.visible&&!a.collision.imageVisible&&a.collision.inert&&after.obstructed===0:!a.collision.sendOnly&&a.collision.visible&&a.collision.imageVisible&&!a.collision.inert&&remaining.length===0));
 diagnostics[diagnostics.length-1].policy={expectedSendOnly,actual:a.collision.sendOnly,visible:a.collision.visible,imageVisible:a.collision.imageVisible,inert:a.collision.inert,effectiveBlockIntersections:a.collision.visible?remaining.length:0};
 check(id,'physical mascot size remains original (paid80/free40)',a.seatInk.every(x=>x.mascot&&x.mascot[2]===(c.paid?80:40)&&x.mascot[3]===(c.paid?80:40)));
 if(!c.excluded&&f.name==='initial')check(id,'V37 equal native 44px two-choice targets & no outer scroll',a.dock.length===2&&a.dock.every(x=>x.inside&&!x.disabled&&x.rect[2]>=44&&x.rect[3]>=44&&x.hits.every(Boolean))&&eq(a.dock[0].rect.slice(2),a.dock[1].rect.slice(2))&&eq(a.runtime.screenScroll,[c.w,c.h])&&eq(a.runtime.bodyScroll,[c.w,c.h]));
 if(!c.excluded&&c.target==='Auction deed'&&f.name==='after')check(id,'V37 post-Auction note preserved, original hits and no dock/side scroll',a.noteDiag&&a.noteDiag.ink.every(x=>x.hits.every(Boolean))&&a.noteDiag.headingInk.every(x=>x.hits.every(Boolean))&&a.noteDiag.sideExtent[0]===a.noteDiag.sideExtent[1]&&a.noteDiag.sideExtent[2]===a.noteDiag.sideExtent[3]&&a.runtime.dockExtent[0]===a.runtime.dockExtent[1]&&a.runtime.dockExtent[2]===a.runtime.dockExtent[3]);
 }
 if(c.id==='400-8-paid-auction')check(c.id,'resize to 401 exits send-only and restores visible physical 80px portrait',j.resize&&!j.resize.collision.sendOnly&&j.resize.collision.visible&&j.resize.collision.imageVisible&&!j.resize.collision.inert&&eq(j.resize.collision.float.slice(2),[80,80]));
 if(c.target&&j.after)check(c.id,'original callback exactly once and unchanged',j.after.runtime.history.length===1&&j.after.runtime.history[0].label===c.target&&eq(j.after.runtime.history,b.after.runtime.history));
 }
 report.checks=checks;report.diagnostics=diagnostics;report.passed=checks.filter(x=>x.ok).length;report.failed=checks.filter(x=>!x.ok);
 if(report.failed.length)throw Error('V40 native strict HOLD '+JSON.stringify(report.failed));
}
main().then(certify).catch(e=>{report.errors.push(String(e.stack||e));process.exitCode=1}).finally(()=>fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)));
