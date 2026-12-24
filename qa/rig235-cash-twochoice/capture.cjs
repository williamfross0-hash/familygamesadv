// Rig235 independent two-choice V35 candidate; no route rewriting, no application or artwork interception.
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const out=path.resolve(process.argv[2]||'rig235-cash-twochoice-evidence');fs.mkdirSync(out,{recursive:true});
const origin='http://127.0.0.1:8765';
const report={scope:'Rig235 independent V35 ordinary two-choice Buy/Auction row; exact V34 action dependencies; local native rule fixture only',rows:[],errors:[]};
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
 await page.goto(origin+'/rig235-'+variant+'.html?'+params,{waitUntil:'load'});
 await page.waitForFunction(()=>window.runtimeSnap&&runtimeSnap().actualSpaces>0);
 await page.waitForFunction(()=>[...document.querySelectorAll('.estate-token')].every(e=>e.classList.contains('fg-cutout')));
 const settle=async()=>{await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});await page.waitForTimeout(160)};
 const capture=async name=>{await settle();const s=await page.evaluate(snap);const file=c.id+'-'+variant+'-'+name+'.png';await page.screenshot({path:path.join(out,file)});row.screens.push({name,file,s});return s};
 const tap=async(label,selector)=>{const e=page.locator(selector).filter({hasText:label});if(await e.count()!==1)throw Error('tap label ambiguous/missing: '+label);const v=await e.evaluate(el=>{const b=el.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2,t=document.elementFromPoint(x,y);return{x,y,ok:t===el||el.contains(t),disabled:el.disabled}});if(!v.ok||v.disabled)throw Error('physical tap blocked '+label+' '+JSON.stringify(v));await page.touchscreen.tap(v.x,v.y);await settle()};
 row.initial=await capture('initial');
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
main().catch(e=>{report.errors.push(String(e.stack||e));process.exitCode=1}).finally(()=>fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)));
