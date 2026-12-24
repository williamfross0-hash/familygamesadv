/* Rig228 QA only: independent contexts and genuine renderer inspect clicks, not split-attribute mutation. */
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const origin='http://127.0.0.1:8765',out=path.resolve(process.argv[2]||'rig228-cash-isolate-evidence');fs.mkdirSync(out,{recursive:true});
const report={scope:'QA-only targeted cold raster, matched genuine GO focus and inert noncompact CSSOM arms; no runtime admission',rows:[],errors:[]};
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
const probe=()=>{
 const q=s=>document.querySelector(s),all=[...document.querySelectorAll('*')],r=e=>{let z=e.getBoundingClientRect();return [z.x,z.y,z.width,z.height]},who=e=>e?{tag:e.tagName,cls:String(e.className),id:e.id,label:e.getAttribute('aria-label'),text:e.textContent.trim().slice(0,80),rect:r(e)}:null;
 const u=e=>{let s=getComputedStyle(e);return {who:who(e),rect:r(e),zoom:e.currentCSSZoom,opacity:s.opacity,position:s.position,z:s.zIndex,willChange:s.willChange,transform:s.transform,shadow:s.boxShadow,background:s.backgroundImage,color:s.color,filter:s.filter,border:s.border,borderRadius:s.borderRadius,contain:s.contain,focus:e.matches(':focus'),focusVisible:e.matches(':focus-visible')}};
 const points=[[97,403],[132,403],[177,403],[112,406],[7,160],[23,162],[357,379],[358,380]].filter(([x,y])=>x<innerWidth&&y<innerHeight);
 return {paid:q('#screen-game').hasAttribute('data-fg-paid-cash-anchor'),split:!!q('.estate-deed[data-fg-cash-deed-split]'),media:matchMedia('(max-width:359px) and (orientation:portrait)').matches,focus:who(document.activeElement),focusVisible:document.activeElement.matches(':focus-visible'),dock:u(q('#card-hand-dock')),dice:[...document.querySelectorAll('.estate-die,.estate-die *')].map(u),samples:points.map(([x,y])=>({x,y,stack:document.elementsFromPoint(x+.5,y+.5).slice(0,6).map(u)})),paint:performance.getEntriesByType('paint').map(x=>({name:x.name,start:x.startTime})),runtime:runtimeSnap()};
};
async function main(){
 const modes=['standard','software-raster'];report.browsers=[];
 for(const mode of modes){
 const args=['--no-sandbox','--disable-background-networking',...(mode==='software-raster'?['--disable-gpu-rasterization']:[])];
 const browser=await chromium.launch({headless:false,args});const browserSession=await browser.newBrowserCDPSession();
 const bmeta={mode,args,version:await browserSession.send('Browser.getVersion'),system:await browserSession.send('SystemInfo.getInfo')};report.browsers.push(bmeta);await browserSession.detach();
 const cases=[...Array.from({length:3},(_,n)=>({id:'dice',n,w:320,arm:'baseline',focus:mode==='standard'&&n===0})),...(mode==='standard'?[{id:'focus',n:0,w:320,arm:'native',focus:true},{id:'focus',n:0,w:320,arm:'guard',focus:true},...Array.from({length:2},(_,n)=>[{id:'noncompact',n,w:400,arm:'native',cssom:n===0},{id:'noncompact',n,w:400,arm:'guard'}]).flat()]:[])];
 try{for(const p of cases){const row={mode,...p,phases:[],errors:[]};report.rows.push(row);
 const ctx=await browser.newContext({viewport:{width:p.w,height:568},reducedMotion:'reduce',hasTouch:true,deviceScaleFactor:1});try{
 const params={mode:'monopoly',count:'8',phase:'early',header:'148',realShell:'1',dice:'1',paid:'1',scenario:'debt'};
 let cssHits=0;await ctx.route('**/*',async route=>{const u=new URL(route.request().url());if(u.origin!==origin)return route.abort();if(p.arm==='guard'&&u.pathname==='/cash-status-compact.css'){const z=await route.fetch();if(!z.ok())throw Error('Original CSS unavailable');cssHits++;return route.fulfill({status:z.status(),contentType:'text/css; charset=utf-8',body:(await z.text())+'\n'+css+'\n'})}return route.continue()});
 const page=await ctx.newPage();page.on('pageerror',e=>row.errors.push(String(e)));await page.mouse.move(1,1);await page.goto(origin+'/rig201v20-cash-paid-shell-'+(p.arm==='baseline'?'baseline':'candidate')+'.html?'+new URLSearchParams(params),{waitUntil:'load'});await page.waitForFunction(()=>window.runtimeSnap&&runtimeSnap().actualSpaces>0);await page.waitForFunction(()=>[...document.querySelectorAll('.estate-token')].every(e=>e.classList.contains('fg-cutout')));await page.mouse.move(1,1);
 // CDP layer reasons are diagnostics; capture screenshots before CDP inspection to avoid perturbing the cold image.
 const settle=async()=>{await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});await page.waitForTimeout(160)};
 let cdp=null,layers=[];const layerTree=async()=>{if(!cdp){cdp=await ctx.newCDPSession(page);cdp.on('LayerTree.layerTreeDidChange',x=>layers=x.layers||[]);await cdp.send('LayerTree.enable');await page.waitForTimeout(50)}return Promise.all(layers.map(async l=>({width:l.width,height:l.height,offsetX:l.offsetX,offsetY:l.offsetY,transform:l.transform,drawsContent:l.drawsContent,backendNodeId:l.backendNodeId,reasons:await cdp.send('LayerTree.compositingReasons',{layerId:l.layerId}).then(x=>x.compositingReasonIds).catch(()=>null)})))};
 const capture=async(name,expected)=>{await settle();const state=await page.evaluate(snap,{sel}),extras=await page.evaluate(probe);const guardExpected=p.arm==='guard'&&p.w===320&&expected?'opacity':'auto';
 const files=[];for(let i=0;i<2;i++){const file=[mode,p.id,p.n,p.arm,name,i].join('-')+'.png';files.push(file);await page.screenshot({path:path.join(out,file)});await page.waitForTimeout(80)};
 const valid=extras.split===expected&&extras.dock.willChange===guardExpected&&extras.runtime.history.length===0;
 row.phases.push({name,state,extras,expected,guardExpected,valid,files,layers:await layerTree()});};
 row.cssHits=cssHits;await capture('cold',p.w===320);
 if(p.focus){
 const board=page.locator('.estate-board button.estate-space');row.inspect=[];
 // First and last captures both follow genuine GO clicks, identical focused application state. No direct focus, data or renderer mutation.
 for(const [index,name,expected] of [[0,'go-initial',true],[1,'mill-empty',false],[0,'go-restored',true]]){const btn=board.nth(index);const before=await btn.evaluate(e=>{const b=e.getBoundingClientRect(),hit=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);return {label:e.getAttribute('aria-label'),centerHit:hit===e||e.contains(hit)}});await btn.click({timeout:4000});await page.mouse.move(1,1);row.inspect.push({index,before,focus:await page.evaluate(focusState)});await capture(name,expected)};
 }
 if(p.cssom){
 // Narrow QA-only same-document diagnostic: verify media inactive before insertion and after deletion. Original runtime never changed.
 const index=await page.evaluate(rule=>{const s=[...document.styleSheets].find(x=>x.href?.includes('cash-status-compact.css'));if(!s||matchMedia('(max-width:359px) and (orientation:portrait)').matches)throw Error('Not inactive scope');return s.insertRule(rule,s.cssRules.length)},css);
 await capture('cssom-inactive-added',false);
 await page.evaluate(index=>[...document.styleSheets].find(x=>x.href?.includes('cash-status-compact.css')).deleteRule(index),index);
 await capture('cssom-inactive-removed',false);
 }
 if(cdp)await cdp.detach();
 }catch(e){row.errors.push(String(e.stack||e))}finally{await ctx.close();fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2))}}
 }finally{await browser.close()}
 }
}
main().catch(e=>{report.errors.push(String(e.stack||e));process.exitCode=1}).finally(()=>fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)));
