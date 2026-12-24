// Rig231 QA-only short portrait action sheet trial, not a release candidate.
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const out=path.resolve(process.argv[2]||'rig231-cash-400-evidence');fs.mkdirSync(out,{recursive:true});
const origin='http://127.0.0.1:8765';
const report={scope:'400x568 paid 8-seat actual rule fixture, native Chromium; independent diagnostic only',rows:[],errors:[]};
const anchor='    if(!media.matches&&!wideDense)return false;';
const replacement=`    // Trial: extend existing original-button sheet solely to short portrait crowded Monopoly debt/manage choice sets.
    const shortDense=matchMedia('(min-width:360px) and (max-width:400px) and (max-height:568px) and (orientation:portrait)').matches&&root.dataset.pieceType==='monopoly'&&Number(table.dataset.seatCount)>=7&&((grouped.get(row)?.buttons.length||row.children.length)>4);
    if(!media.matches&&!wideDense&&!shortDense)return false;`;
const style=`@media(min-width:360px) and (max-width:400px) and (max-height:568px) and (orientation:portrait){
 #screen-game#screen-game[data-piece-type="monopoly"]:has(.fg-board-table:is([data-seat-count="7"],[data-seat-count="8"])) #card-hand-dock:has(.fg-cash-sheet-trigger-row){
   display:flex!important;flex-flow:column nowrap!important;justify-content:center!important;align-items:stretch!important;
   scrollbar-gutter:auto!important;gap:0!important;
 }
 #screen-game#screen-game[data-piece-type="monopoly"]:has(.fg-board-table:is([data-seat-count="7"],[data-seat-count="8"])) #card-hand-dock>.stable-card-panel:has(.fg-cash-sheet-trigger-row){
   box-sizing:border-box;min-width:0!important;min-height:0!important;height:auto!important;max-height:none!important;
   padding:0!important;margin:0!important;gap:0!important;
 }
 #screen-game#screen-game[data-piece-type="monopoly"]:has(.fg-board-table:is([data-seat-count="7"],[data-seat-count="8"])) #card-hand-dock>.stable-card-panel:has(.fg-cash-sheet-trigger-row) .dock-details:empty{display:none!important}
}`;
const snap=()=>{const q=s=>document.querySelector(s),r=e=>{if(!e)return null;const b=e.getBoundingClientRect();return [b.x,b.y,b.width,b.height]},extent=e=>e?[e.clientWidth,e.scrollWidth,e.clientHeight,e.scrollHeight,e.scrollLeft,e.scrollTop]:null;
 const collect=s=>[...document.querySelectorAll(s)].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility==='visible').map(e=>{const b=r(e);return{label:e.textContent.trim(),disabled:e.disabled,rect:b,inside:b[0]>=0&&b[1]>=0&&b[0]+b[2]<=innerWidth&&b[1]+b[3]<=innerHeight,hits:[.2,.5,.8].flatMap(x=>[.2,.5,.8].map(y=>{const p=document.elementFromPoint(b[0]+b[2]*x,b[1]+b[3]*y);return p===e||e.contains(p)})),font:[getComputedStyle(e).fontSize,e.currentCSSZoom,getComputedStyle(e).fontFamily]};});
 return {runtime:runtimeSnap(),dialog:r(q('.fg-cash-action-sheet[open]')),dialogExtent:extent(q('.fg-cash-action-sheet[open]')),dock:collect('#card-hand-dock button'),actions:collect('.fg-cash-action-sheet[open] .fg-cash-action-sheet-list>button'),nav:collect('.fg-cash-action-sheet[open] .fg-cash-action-sheet-nav>button'),active:document.activeElement?.textContent.trim().slice(0,80),scroll:[scrollX,scrollY,document.documentElement.scrollWidth,document.documentElement.scrollHeight],fonts:[...document.querySelectorAll('.fg-table-seat,.fg-table-seat *,.estate-deed,.estate-deed *,.estate-dice,.estate-dice *')].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility==='visible').map(e=>[e.className,getComputedStyle(e).fontSize,e.currentCSSZoom])};
};
async function main(){
 const browser=await chromium.launch({headless:false,args:['--no-sandbox','--disable-background-networking']});
 try{
 const b=await browser.newBrowserCDPSession();report.browser=await b.send('Browser.getVersion');await b.detach();
 const cases=[{id:'original',trial:false},{id:'trial-birch',trial:true,target:'Mortgage Birch St +$50'},{id:'trial-cedar',trial:true,target:'Mortgage Cedar St +$60'},{id:'trial-bankruptcy',trial:true,target:'Declare bankruptcy'}];
 for(const c of cases){
 const row={...c,errors:[],screens:[],patches:{js:0,css:0}};report.rows.push(row);
 const ctx=await browser.newContext({viewport:{width:400,height:568},reducedMotion:'reduce',hasTouch:true,deviceScaleFactor:1});
 try{
 await ctx.route('**/*',async rt=>{const u=new URL(rt.request().url());if(u.origin!==origin)return rt.abort();
  if(c.trial&&u.pathname==='/cash-action-sheet.js'){const z=await rt.fetch();let s=await z.text();if(!z.ok()||s.split(anchor).length!==2)throw Error('exact JS anchor not unique');row.patches.js++;return rt.fulfill({status:z.status(),contentType:'text/javascript; charset=utf-8',body:s.replace(anchor,replacement)})}
  if(c.trial&&u.pathname==='/cash-status-compact.css'){const z=await rt.fetch();if(!z.ok())throw Error('exact CSS unavailable');row.patches.css++;return rt.fulfill({status:z.status(),contentType:'text/css; charset=utf-8',body:(await z.text())+'\n'+style})}
  return rt.continue()
 });
 const page=await ctx.newPage();page.on('pageerror',e=>row.errors.push(String(e)));await page.mouse.move(1,1);
 await page.goto(origin+'/rig201v20-cash-paid-shell-candidate.html?'+new URLSearchParams({mode:'monopoly',count:'8',phase:'early',header:'148',realShell:'1',dice:'1',paid:'1',scenario:'debt'}),{waitUntil:'load'});
 await page.waitForFunction(()=>window.runtimeSnap&&runtimeSnap().actualSpaces>0);
 await page.waitForFunction(()=>[...document.querySelectorAll('.estate-token')].every(e=>e.classList.contains('fg-cutout')));
 const settle=async()=>{await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});await page.waitForTimeout(160)};
 const capture=async name=>{await settle();const s=await page.evaluate(snap);const file=c.id+'-'+name+'.png';await page.screenshot({path:path.join(out,file)});row.screens.push({name,file,s});return s};
 const tap=async(label,selector)=>{const e=page.locator(selector).filter({hasText:label});if(await e.count()!==1)throw Error('tap label ambiguous/missing: '+label);const v=await e.evaluate(el=>{const b=el.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2,t=document.elementFromPoint(x,y);return{x,y,ok:t===el||el.contains(t),disabled:el.disabled}});if(!v.ok||v.disabled)throw Error('physical tap blocked '+label+' '+JSON.stringify(v));await page.touchscreen.tap(v.x,v.y);await settle()};
 row.initial=await capture('initial');
 if(c.trial){
  const open='#card-hand-dock .fg-cash-action-open',nav='.fg-cash-action-sheet[open] .fg-cash-action-sheet-nav>button',act='.fg-cash-action-sheet[open] .fg-cash-action-sheet-list>button';
  await tap('Choose action (7)',open);row.page1=await capture('page1');
  await tap('Next',nav);row.page2=await capture('page2');
  await tap('Previous',nav);row.previous=await capture('previous');
  await tap('Cancel',nav);row.cancel=await capture('cancel');
  await tap('Choose action (7)',open);await tap('Next',nav);
  await tap(c.target,act);row.after=await capture('after');
 }
 }catch(e){row.errors.push(String(e.stack||e))}finally{await ctx.close();fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2))}
 }
 }finally{await browser.close()}
}
main().catch(e=>{report.errors.push(String(e.stack||e));process.exitCode=1}).finally(()=>fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)));
