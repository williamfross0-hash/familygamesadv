/* Rig227 QA only: independent contexts and genuine renderer inspect clicks, not split-attribute mutation. */
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const origin='http://127.0.0.1:8765',out=path.resolve(process.argv[2]||'rig227-cash-guard-evidence');fs.mkdirSync(out,{recursive:true});
const report={scope:'QA-only independent exact fixture debt contexts, app-driven inspect and out-of-scope controls; no runtime admission',rows:[],errors:[]};
const sel={split:'.estate-deed[data-fg-cash-deed-split]>span:first-of-type',dock:'#card-hand-dock',mascot:'.fg-local-mascots'};
const css='@media(max-width:359px) and (orientation:portrait){#screen-game[data-fg-paid-cash-anchor][data-piece-type="monopoly"]:has(.estate-center>.estate-deed[data-fg-cash-deed-split]) #card-hand-dock{will-change:opacity!important;}}';
const snap=({sel})=>{
 const q=s=>document.querySelector(s),rect=e=>{let r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]},visible=e=>e.getClientRects().length&&getComputedStyle(e).visibility==='visible'&&getComputedStyle(e).display!=='none';
 const all=[...document.querySelectorAll('*')],id=e=>e?all.indexOf(e):-1;
 const f=r=>[r.x,r.y,r.width,r.height];
 const target=Object.fromEntries(Object.entries(sel).map(([k,v])=>{let e=q(v);if(!e)return [k,null];let s=getComputedStyle(e);return [k,{id:id(e),rect:rect(e),position:s.position,z:s.zIndex,willChange:s.willChange,transform:s.transform,opacity:s.opacity,pointer:s.pointerEvents,contain:s.contain,filter:s.filter,offsetParent:id(e.offsetParent)}]}));
 const geometry=all.filter(visible).map(e=>({id:id(e),tag:e.tagName,rect:rect(e),scroll:[e.clientWidth,e.scrollWidth,e.clientHeight,e.scrollHeight,e.scrollLeft,e.scrollTop],zoom:e.currentCSSZoom,offsetParent:id(e.offsetParent)}));
 const regions=['.estate-deed','#card-hand-dock','.fg-table-seat','#meld-status-banner','.fg-local-mascots'];
 const text=[],hits=[];
 for(const [region,s] of regions.entries())for(const e of document.querySelectorAll(s)){
  const walk=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);for(let n=walk.nextNode();n;n=walk.nextNode()){
   const el=n.parentElement,s=n.textContent.trim(),style=getComputedStyle(el);if(!s||!visible(el))continue;
   const range=document.createRange();range.selectNodeContents(n);const rr=[...range.getClientRects()].filter(b=>b.width&&b.height);if(!rr.length)continue;
   text.push({region,id:id(el),s,rects:rr.map(f),font:[style.fontSize,style.fontFamily,style.fontWeight,style.lineHeight,el.currentCSSZoom]});
   if(region===0)for(const b of rr)for(const x of [.2,.5,.8]){
    const p=[b.x+b.width*x,b.y+b.height/2],t=document.elementFromPoint(...p);hits.push({kind:el===q(sel.split)?'purpose':'deed',s,p,top:id(t),ok:t===el||el.contains(t)});
   }
  }
 }
 for(const e of all.filter(e=>visible(e)&&e.matches('button,a,input,select,[role="button"]'))){const r=e.getBoundingClientRect();if(!r.width||!r.height)continue;for(const x of [.2,.5,.8])for(const y of [.2,.5,.8]){const p=[r.x+r.width*x,r.y+r.height*y],t=document.elementFromPoint(...p);hits.push({kind:'interactive',s:e.textContent.trim(),id:id(e),p,top:id(t),ok:t===e||e.contains(t)})}}
 const fixed=all.filter(e=>visible(e)&&getComputedStyle(e).position==='fixed').map(e=>({id:id(e),rect:rect(e),ancestors:(()=>{let a=e.parentElement,found=[];while(a){let s=getComputedStyle(a);if(s.transform!=='none'||s.perspective!=='none'||s.filter!=='none'||s.backdropFilter!=='none'||/(paint|layout|strict|content)/.test(s.contain)||/(transform|perspective|filter|backdrop-filter|contain)/.test(s.willChange)||s.contentVisibility==='auto')found.push(id(a));a=a.parentElement;}return found})()}));
 return {viewport:[innerWidth,innerHeight,devicePixelRatio],target,geometry,text,hits,fixed,runtime:runtimeSnap(),interactiveHovered:[...document.querySelectorAll('button:hover,a:hover,input:hover,select:hover,[role="button"]:hover')].length,active:id(document.activeElement)};
};
const focusState=()=>{let e=document.activeElement,r=e.getBoundingClientRect(),d=document.querySelector('.fg-cash-action-sheet');return {tag:e.tagName,cls:String(e.className),id:e.id,adapter:e.closest('#card-hand-dock')?'dock':e.closest('.fg-cash-action-sheet')?'sheet':'other',text:e.textContent.trim().slice(0,120),rect:[r.x,r.y,r.width,r.height],sheetOpen:!!d?.open,disabled:!!e.disabled,scroll:[scrollX,scrollY,document.querySelector('#card-hand-dock').scrollTop,d?.scrollTop||0],history:runtimeSnap().history}};
async function main(){
 const browser=await chromium.launch({headless:false,args:['--no-sandbox','--disable-background-networking']});
 const cases=[{id:'eligible',w:320,h:568,mode:'monopoly',paid:true,dynamic:true,arms:['baseline','native','guard'],repeats:3}, {id:'unpaid',w:320,h:568,mode:'monopoly',paid:false,arms:['native','guard'],repeats:1},{id:'noncompact',w:400,h:568,mode:'monopoly',paid:true,arms:['native','guard'],repeats:1},{id:'life',w:320,h:568,mode:'life',paid:true,arms:['native','guard'],repeats:1}];
 try{for(const p of cases)for(let n=0;n<p.repeats;n++)for(const arm of p.arms){const row={id:p.id,n,arm,phases:[],errors:[]};report.rows.push(row);const ctx=await browser.newContext({viewport:{width:p.w,height:p.h},reducedMotion:'reduce',hasTouch:true,deviceScaleFactor:1});try{
  const params={mode:p.mode,count:'8',phase:'early',header:'148',realShell:'1',dice:'1'};if(p.paid)params.paid='1';if(p.mode==='monopoly')params.scenario='debt';
  let cssHits=0;await ctx.route('**/*',async r=>{let u=new URL(r.request().url());if(u.origin!==origin)return r.abort();if(arm==='guard'&&u.pathname==='/cash-status-compact.css'){const z=await r.fetch();if(!z.ok())throw Error('Original CSS unavailable');cssHits++;return r.fulfill({status:z.status(),contentType:'text/css; charset=utf-8',body:(await z.text())+'\n'+css+'\n'})}return r.continue()});
  const page=await ctx.newPage();page.on('pageerror',e=>row.errors.push(String(e)));await page.mouse.move(1,1);await page.goto(origin+'/rig201v20-cash-paid-shell-'+(arm==='baseline'?'baseline':'candidate')+'.html?'+new URLSearchParams(params),{waitUntil:'load'});await page.waitForFunction(()=>window.runtimeSnap&&runtimeSnap().actualSpaces>0);await page.waitForFunction(()=>[...document.querySelectorAll('.estate-token')].every(e=>e.classList.contains('fg-cutout')));await page.mouse.move(1,1);
  const settle=async()=>{await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});await page.waitForTimeout(160)};
  const capture=async(name,expected)=>{await settle();const state=await page.evaluate(snap,{sel});const extras=await page.evaluate(()=>({paid:document.querySelector('#screen-game').hasAttribute('data-fg-paid-cash-anchor'),piece:document.querySelector('#screen-game').dataset.pieceType,split:!!document.querySelector('.estate-deed[data-fg-cash-deed-split]'),occupants:document.querySelectorAll('.estate-occupants>span').length,space:document.querySelector('.estate-deed>small')?.textContent||null,dice:[...document.querySelectorAll('.estate-die,.estate-die *')].map(e=>{let b=e.getBoundingClientRect();let c=getComputedStyle(e);return {rect:[b.x,b.y,b.width,b.height],bg:c.backgroundColor,shadow:c.boxShadow,transform:c.transform,opacity:c.opacity}})}));let prop=state.target.dock.willChange;const guardExpected=arm==='guard'&&p.id==='eligible'&&expected?'opacity':'auto';const valid=extras.split===expected&&prop===guardExpected&&state.runtime.history.length===0;for(let i=0;i<2;i++){await page.screenshot({path:path.join(out,`${p.id}-${n}-${arm}-${name}-${i}.png`)});await page.waitForTimeout(80)}row.phases.push({name,state,extras,expected,guardExpected,valid});};
  await capture('cold',p.id==='eligible');
  row.cssHits=cssHits;
  if(!p.dynamic)continue;
  // Genuine app inspect buttons: no direct attribute, renderer, or game-state mutation.
  const board=page.locator('.estate-board button.estate-space');row.inspect=[];
  for(const [index,name,expected] of [[1,'inspect-empty',false],[0,'inspect-crowded',true]]){let btn=board.nth(index);const before=await btn.evaluate(e=>{let b=e.getBoundingClientRect(),hit=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);return {label:e.getAttribute('aria-label'),rect:[b.x,b.y,b.width,b.height],centerHit:hit===e||e.contains(hit)}});await btn.click({timeout:4000});await page.mouse.move(1,1);row.inspect.push({index,before,focus:await page.evaluate(focusState)});await capture(name,expected)}
  // Affected lifecycle: actual focus traversal from inspected board to action sheet and exactly one callback.
  const target=await page.evaluate(()=>{let e=[...document.querySelectorAll('#card-hand-dock button')].find(e=>!e.disabled&&e.getClientRects().length&&getComputedStyle(e).visibility==='visible');return e?{label:e.textContent.trim(),sheet:e.classList.contains('fg-cash-action-open')}:null});row.target=target;row.focus=[];
  let reached=false;for(let i=0;i<160;i++){await page.keyboard.press('Tab');const f=await page.evaluate(focusState);row.focus.push(f);if(f.adapter==='dock'&&f.text===target?.label){reached=true;break}}if(!reached)throw Error('Dock focus unreachable');await page.keyboard.press('Enter');await page.waitForTimeout(100);
  row.open=await page.evaluate(focusState);if(target.sheet){if(!row.open.sheetOpen)throw Error('Sheet did not open');let f=await page.evaluate(()=>[...document.querySelectorAll('.fg-cash-action-sheet-list>button')].find(e=>!e.disabled)?.textContent.trim());if(!f)throw Error('No legal action');row.sheetFocus=[];let reached=row.open.adapter==='sheet'&&row.open.text===f;for(let i=0;!reached&&i<80;i++){await page.keyboard.press('Tab');const x=await page.evaluate(focusState);row.sheetFocus.push(x);if(x.adapter==='sheet'&&x.text===f)reached=true}if(!reached)throw Error('Legal callback not focusable');await page.keyboard.press('Enter');await page.waitForTimeout(120)}
  row.after=await page.evaluate(()=>({runtime:runtimeSnap(),focus:document.activeElement?.textContent.trim().slice(0,120),sheetOpen:!!document.querySelector('.fg-cash-action-sheet')?.open}));row.exactCallback=row.after.runtime.history.length===1;
 }catch(e){row.errors.push(String(e.stack||e))}finally{await ctx.close();fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2))}}
 }finally{await browser.close()}
}
main().catch(e=>{report.errors.push(String(e.stack||e));process.exitCode=1}).finally(()=>fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)));
