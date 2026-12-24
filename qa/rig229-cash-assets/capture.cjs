/* Rig229 QA only: controlled original artwork isolation with genuine board inspect clicks. */
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const origin='http://127.0.0.1:8765',out=path.resolve(process.argv[2]||'rig229-cash-assets-evidence');fs.mkdirSync(out,{recursive:true});
const report={scope:'QA-only original token/board asset isolation and genuine GO re-render, exact RGB; no runtime admission',rows:[],errors:[]};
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
const crypto=require('crypto');
const tokenCSS='#screen-game .fg-seats-left .fg-table-seat:first-child .estate-token::before{background-image:none!important}';
const ovalCSS='#screen-game .fg-seats-left .fg-table-seat:first-child .estate-token{background-color:transparent!important;border-color:transparent!important;box-shadow:none!important}';
const boardCSS='#screen-game .estate-board .estate-space{background-image:none!important}';
const dieCSS='#screen-game .estate-die{background-image:none!important}';
const hex=d=>crypto.createHash('sha256').update(d).digest('hex');
async function main(){
 const args=['--no-sandbox','--disable-background-networking'];
 const browser=await chromium.launch({headless:false,args});
 const b=await browser.newBrowserCDPSession();report.browser={args,version:await b.send('Browser.getVersion'),system:await b.send('SystemInfo.getInfo')};await b.detach();
 const cases=[{id:'original',w:320,arm:'guard'},{id:'token-art-off',w:320,arm:'guard'},{id:'token-predecode',w:320,arm:'guard'},{id:'token-oval-off',w:320,arm:'guard'}, {id:'board-a',w:400,arm:'native'},{id:'board-b',w:400,arm:'native'}];
 try{for(const p of cases){const row={...p,phases:[],errors:[],decoded:[],assets:{}};report.rows.push(row);const ctx=await browser.newContext({viewport:{width:p.w,height:568},reducedMotion:'reduce',hasTouch:true,deviceScaleFactor:1});try{
 const params={mode:'monopoly',count:'8',phase:'early',header:'148',realShell:'1',dice:'1',paid:'1',scenario:'debt'};
 let cssHits=0;await ctx.route('**/*',async route=>{const u=new URL(route.request().url());if(u.origin!==origin)return route.abort();if(p.arm==='guard'&&u.pathname==='/cash-status-compact.css'){const z=await route.fetch();if(!z.ok())throw Error('Original CSS unavailable');cssHits++;return route.fulfill({status:z.status(),contentType:'text/css; charset=utf-8',body:(await z.text())+'\n'+css+'\n'})}return route.continue()});
 const page=await ctx.newPage();page.on('pageerror',e=>row.errors.push(String(e)));await page.mouse.move(1,1);await page.goto(origin+'/rig201v20-cash-paid-shell-candidate.html?'+new URLSearchParams(params),{waitUntil:'load'});await page.waitForFunction(()=>window.runtimeSnap&&runtimeSnap().actualSpaces>0);await page.waitForFunction(()=>[...document.querySelectorAll('.estate-token')].every(e=>e.classList.contains('fg-cutout')));await page.mouse.move(1,1);
 const settle=async()=>{await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});await page.waitForTimeout(160)};
 const routeSelector='#screen-game .fg-seats-left .fg-table-seat:first-child .estate-token';
 row.target=await page.evaluate(s=>{const e=document.querySelector(s),at=document.elementFromPoint(7.5,160.5);if(!e)throw Error('missing original token');const q=e.getBoundingClientRect();return {at:at===e,rect:[q.x,q.y,q.width,q.height],cls:e.className,background:getComputedStyle(e).backgroundSize}},routeSelector);
 if(p.w===320&&!row.target.at)throw Error('target is not original pixel probe token');
 await page.evaluate(()=>{window.qaAssetNodes=new WeakMap();window.qaAssetIndex=0;window.qaWarm=[];});
 const collect=async()=>await page.evaluate(s=>{const q=e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]},id=e=>{if(!window.qaAssetNodes.has(e))window.qaAssetNodes.set(e,++window.qaAssetIndex);return window.qaAssetNodes.get(e)},props=e=>{const st=getComputedStyle(e);return {id:id(e),tag:e.tagName,cls:String(e.className),rect:q(e),url:st.backgroundImage,before:getComputedStyle(e,'::before').backgroundImage,cut:st.getPropertyValue('--fg-token-cutout').trim(),size:st.backgroundSize,pos:st.backgroundPosition,repeat:st.backgroundRepeat,color:st.backgroundColor,shadow:st.boxShadow,border:st.border,borderRadius:st.borderRadius,visibility:st.visibility,opacity:st.opacity}};return {target:props(document.querySelector(s)),tokens:[...document.querySelectorAll('.estate-token')].map(props),dice:[...document.querySelectorAll('.estate-die')].map(props),spaces:[...document.querySelectorAll('.estate-board .estate-space')].map(props),center:props(document.querySelector('.estate-center'))};},routeSelector);
 const srcs=new Set();
 const assetSummary=raw=>{const canon=v=>String(v).replace(/url\((?:"([^"]*)"|'([^']*)'|([^)]*))\)/g,(_a,b,c,d)=>{const u=b??c??d;if(u.startsWith('data:')){srcs.add(u);const hash=hex(Buffer.from(u.slice(u.indexOf(',')+1),'base64'));row.assets[hash]={kind:'original-cutout-png',bytes:Buffer.from(u.slice(u.indexOf(',')+1),'base64').length};return 'url(sha256:'+hash+')'}if(u){const key=new URL(u,origin).href;srcs.add(key)}return 'url('+u+')'});const f=x=>({...x,url:canon(x.url),before:canon(x.before),cut:canon(x.cut)});return {target:f(raw.target),tokens:raw.tokens.map(f),dice:raw.dice.map(f),spaces:raw.spaces.map(f),center:f(raw.center)}};
 const decode=async(list,keep)=>await page.evaluate(async({list,keep})=>{const hex=a=>[...new Uint8Array(a)].map(x=>x.toString(16).padStart(2,'0')).join('');let out=[];for(const u of list){try{const e=new Image();e.src=u;await e.decode();const c=document.createElement('canvas');c.width=e.naturalWidth;c.height=e.naturalHeight;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(e,0,0);const d=g.getImageData(0,0,c.width,c.height).data;const px=hex(await crypto.subtle.digest('SHA-256',d));const key=u.startsWith('data:')?hex(await crypto.subtle.digest('SHA-256',Uint8Array.from(atob(u.slice(u.indexOf(',')+1)),x=>x.charCodeAt(0)))):u;if(keep)window.qaWarm.push(e);out.push({key,width:c.width,height:c.height,rgba: px,complete:e.complete})}catch(e){out.push({source:u.startsWith('data:')?'data-url':u,error:String(e)})}}return out;},{list,keep});
 // Record source identity without painting; selective warm arm explicitly pre-decodes original tokens before its first matched capture.
 let a=assetSummary(await collect());row.original=a;
 if(p.id==='token-predecode')row.predecode=await decode([...srcs].filter(u=>u.startsWith('data:')),true);
 let styling=null;
 const add=async(rule)=>{if(styling)throw Error('diagnostic style already set');styling=await page.addStyleTag({content:rule})};
 const drop=async()=>{if(!styling)throw Error('diagnostic style absent');await styling.evaluate(e=>e.remove());styling=null};
 const capture=async(name,expected,diagnostic='none')=>{await settle();const raw=await collect(),art=assetSummary(raw);const state=await page.evaluate(snap,{sel}),extras=await page.evaluate(probe);const guardExpected=p.arm==='guard'&&expected?'opacity':'auto';
 const files=[];for(let i=0;i<2;i++){const file=[p.id,name,i].join('-')+'.png';files.push(file);await page.screenshot({path:path.join(out,file)});await page.waitForTimeout(80)};
 const valid=extras.split===expected&&extras.dock.willChange===guardExpected&&extras.runtime.history.length===0;
 if(diagnostic==='token'&&raw.target.before!=='none')throw Error('token background was not isolated');
 if(diagnostic==='oval'&&(raw.target.color!=='rgba(0, 0, 0, 0)'||raw.target.shadow!=='none'||!raw.target.border.includes('rgba(0, 0, 0, 0)')))throw Error('oval base was not isolated');
 if(diagnostic==='board'&&raw.spaces.some(x=>x.url!=='none'))throw Error('board square background was not isolated');
 if(diagnostic==='die'&&raw.dice.some(x=>x.url!=='none'))throw Error('dice background was not isolated');
 row.phases.push({name,state,extras,art,diagnostic,expected,guardExpected,valid,files});};
 row.cssHits=cssHits;
 if(p.w===320){if(p.id==='token-art-off')await add(tokenCSS);else if(p.id==='token-oval-off')await add(ovalCSS);
 const board=page.locator('.estate-board button.estate-space');row.inspect=[];
 for(const [index,name,expected] of [[0,'go-initial',true],[1,'mill-empty',false],[0,'go-restored',true]]){const btn=board.nth(index);const before=await btn.evaluate(e=>{const b=e.getBoundingClientRect(),hit=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);return {label:e.getAttribute('aria-label'),centerHit:hit===e||e.contains(hit)}});await btn.click({timeout:4000});await page.mouse.move(1,1);row.inspect.push({index,before,focus:await page.evaluate(focusState)});await capture(name,expected,p.id==='token-art-off'?'token':p.id==='token-oval-off'?'oval':'none')}
 if(p.id==='token-art-off'||p.id==='token-oval-off'){await drop();await capture('token-art-restored',true)}
 if(p.id==='original'){await add(dieCSS);await capture('dice-art-off',true,'die');await drop();await capture('dice-art-restored',true)}
 }else{await capture('cold',false);await add(boardCSS);await capture('board-art-off',false,'board');await drop();await capture('board-art-restored',false)}
 // After every screenshot: independent native decode hashes of the exact original art, repeated without admission or visual tolerance.
 row.decoded.push(await decode([...srcs],false));row.decoded.push(await decode([...srcs],false));
 }catch(e){row.errors.push(String(e.stack||e))}finally{await ctx.close();fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2))}}
 }finally{await browser.close()}
}
main().catch(e=>{report.errors.push(String(e.stack||e));process.exitCode=1}).finally(()=>fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)));
