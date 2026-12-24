const {chromium}=require('playwright'),fs=require('fs');
const out='rig225-queens-trade-reflow-native';fs.mkdirSync(out,{recursive:true});
const r={scope:'Distinct maximum group count stress only; exact public renderer and candidate CSS plus QA-only two-lane reservation; frozen modeled actual-scale shell; no real fitter or genuine app pass',cases:[],errors:[]};
async function snap(page){
 return page.evaluate(()=>{
 const q=s=>document.querySelector(s),rect=e=>{const a=e.getBoundingClientRect();return [a.x,a.y,a.width,a.height]},all=s=>[...document.querySelectorAll(s)];
 const root=q('#screen-game'),table=q('#tabletop-area'),dock=q('#card-hand-dock'),panel=q('.stable-card-panel'),win=[innerWidth,innerHeight];
 const fullyWithin=(a,b)=>a[0]>=b[0]-.1&&a[1]>=b[1]-.1&&a[0]+a[2]<=b[0]+b[2]+.1&&a[1]+a[3]<=b[1]+b[3]+.1;
 const box=e=>{const s=getComputedStyle(e);return {rect:rect(e),zoom:s.zoom,totalZoom:e.currentCSSZoom,client:[e.clientWidth,e.clientHeight],scroll:[e.scrollWidth,e.scrollHeight,e.scrollLeft,e.scrollTop],offset:[e.offsetWidth,e.offsetHeight],overflow:[s.overflowX,s.overflowY],gutter:s.scrollbarGutter,padding:[s.paddingTop,s.paddingRight,s.paddingBottom,s.paddingLeft],margin:[s.marginTop,s.marginRight,s.marginBottom,s.marginLeft],gap:[s.rowGap,s.columnGap],min:[s.minWidth,s.minHeight],font:[s.fontSize,s.lineHeight],display:s.display,rows:s.gridTemplateRows}};
 function target(e){const a=rect(e),pts=[[.15,.15],[.5,.5],[.85,.85]],blockers=[];if(!fullyWithin(a,[0,0,...win]))blockers.push('viewport');
  for(let p=e.parentElement;p;p=p.parentElement){const s=getComputedStyle(p);const b=rect(p);const z=p.currentCSSZoom||1;const cb=[b[0]+p.clientLeft*z,b[1]+p.clientTop*z,p.clientWidth*z,p.clientHeight*z];const withinX=a[0]>=cb[0]-.6&&a[0]+a[2]<=cb[0]+cb[2]+.6;const withinY=a[1]>=cb[1]-.6&&a[1]+a[3]<=cb[1]+cb[3]+.6;if((s.overflowX!=='visible'&&!withinX)||(s.overflowY!=='visible'&&!withinY))blockers.push(p.id||p.className||p.tagName);}
  return {label:e.textContent,rect:a,within:!blockers.length,blockers,hit:a[2]>0&&a[3]>0&&pts.every(([x,y])=>e.contains(document.elementFromPoint(a[0]+a[2]*x,a[1]+a[3]*y)))};
 }
 return {win,doc:{root:box(document.documentElement),body:box(document.body),app:box(root)},table:box(table),tablePanel:box(q('#castle-table>.castle-panel')),dock:box(dock),panel:box(panel),children:[...panel.children].map(e=>({tag:e.tagName,cls:e.className,label:e.textContent.slice(0,120),...box(e)})),art:all('#screen-game .special-face').map(rect),artTargets:all('#screen-game .special-face').map(target),hand:all('#card-hand-dock .special-face').map(target),labels:all('.special-seat-status').map(rect),handles:all('.special-seat-status strong[data-fg-status-handle]').map(target),free:all('[data-fg-status-free]').length,buttons:all('#card-hand-dock .castle-action').map(target),phase:qa.state()};
 });
}

const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b), sizeArt=(a,b)=>eq(a.art.map(x=>x.slice(2)),b.art.map(x=>x.slice(2)));
const fits=b=>b.scroll[0]<=b.client[0]+1&&b.scroll[1]<=b.client[1]+1&&b.scroll[2]===0&&b.scroll[3]===0;
const overlap=(a,b)=>Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0])>.1&&Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1])>.1;
(async()=>{const browser=await chromium.launch({headless:false});
try{for(const hand of [[1,1,2,4,6],[2,2,4,6,10]]){
 const context=await browser.newContext({viewport:{width:1280,height:750},deviceScaleFactor:1,reducedMotion:'reduce'});
 await context.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:8765/')?route.continue():route.abort());
 const page=await context.newPage(),key='candidate-'+hand.join('-'),errors=[];
 page.on('pageerror',e=>errors.push(String(e)));const row={key,hand,errors,steps:{},assertions:{},blocked:[]};
 try{
 await page.goto('http://127.0.0.1:8765/rig225-queens-trade-reflow.html?arm=candidate&seats=5&hand='+hand.join(','));
 await page.waitForFunction(()=>document.querySelector('.fg-hand-sorts')&&document.querySelector('.special-seat-status strong[data-fg-status-handle]'));
 const step=async name=>{await page.waitForTimeout(160);await page.mouse.move(1,1);const s=await snap(page);row.steps[name]=s;await page.screenshot({path:out+'/'+key+'-'+name+'.png'});return s};
 const click=async (which,idx)=>{let s=await snap(page),t=which==='card'?s.hand[idx]:s.buttons.find(x=>x.label===which);if(!t?.within||!t?.hit){row.blocked.push({which,idx,t});return false}let p=t.rect;await page.mouse.click(p[0]+p[2]/2,p[1]+p[3]/2);return true};
 const initial=await step('initial');
 const opened=await click('Trade cards'),trade=await step('trade');
 row.assertions={opened,groupCount:trade.buttons.filter(x=>/^Trade [0-9]/.test(x.label)).length===5,tradeTargets:trade.buttons.every(t=>t.within&&t.hit),artSize:sizeArt(initial,trade),artPosition:eq(initial.art,trade.art),artVisible:trade.artTargets.every(t=>t.within),noOverlap:trade.buttons.every((b,i)=>trade.buttons.every((other,j)=>i===j||!overlap(b.rect,other.rect))&&trade.art.every(a=>!overlap(b.rect,a)))};
 const canceled=await click('Cancel trade'),cancel=await step('cancel');
 row.assertions.cancel=canceled&&cancel.phase.phase==='Play a card or trade'&&cancel.phase.discard.length===0&&eq(initial.art,cancel.art);
 if(await click('Trade cards')){
   const equalLabel='Trade '+hand[0]+' = '+hand[0];
   if(await click(equalLabel)){const done=await step('traded');row.assertions.groupAction=done.phase.turn===1&&eq(done.phase.discard,hand.slice(0,2))&&done.phase.rack.length===5&&sizeArt(initial,done)}else row.assertions.groupAction=false;
 }else row.assertions.groupAction=false;
 const states=Object.values(row.steps);
 row.assertions.noScroll=states.every(s=>[s.dock,s.table,s.doc.root,s.doc.body,s.doc.app].every(fits));
 row.assertions.stableGutter=states.every(s=>s.dock.client[0]===initial.dock.client[0]&&s.table.client[0]===initial.table.client[0]);
 }catch(e){row.exception=String(e.stack||e);r.errors.push(row.exception)}finally{r.cases.push(row);fs.writeFileSync(out+'/report.json',JSON.stringify(r,null,2));await context.close()}
}}finally{await browser.close()}
if(r.cases.length!==2||r.cases.some(c=>c.exception||c.errors.length||Object.values(c.assertions).some(x=>!x)||!c.assertions.groupAction))process.exitCode=1;
})().catch(e=>{console.error(e);r.errors.push(String(e.stack||e));fs.writeFileSync(out+'/report.json',JSON.stringify(r,null,2));process.exitCode=1});
