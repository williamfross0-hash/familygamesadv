const {chromium}=require('playwright'),fs=require('fs');
const out='rig226-queens-affected-native';fs.mkdirSync(out,{recursive:true});
const r={scope:'Only ordinary/large affected by QA-only two-lane reflow; frozen actual prior scales, exact public renderer, modeled shell/bridge; no actual fitter or release PASS',cases:[],errors:[]};
const prior={"ordinary":{"buttons":{"initial":[["Group sort",[81.78125,25.890625]],["Trade cards",[116.34375,34.859375]]],"opponent-dragged":[["Group sort",[81.78125,25.890625]],["Trade cards",[116.34375,34.859375]]],"both-dragged":[["Group sort",[81.78125,25.890625]],["Trade cards",[116.34375,34.859375]]],"opponent-reset":[["Group sort",[81.78125,25.890625]],["Trade cards",[116.34375,34.859375]]],"both-reset":[["Group sort",[81.78125,25.890625]],["Trade cards",[116.34375,34.859375]]],"trade":[["Group sort",[81.78125,25.890625]],["Trade selected cards",[192.640625,34.859375]],["Trade 1 + 2 + 5 = 8",[180.78125,34.859375]],["Trade 8 = 8",[114.171875,34.859375]],["Cancel trade",[124.84375,34.859375]]],"cancel":[["Group sort",[81.78125,25.890625]],["Trade cards",[116.34375,34.859375]]],"selected-pair":[["Group sort",[81.78125,25.890625]],["Trade selected cards",[192.640625,34.859375]],["Trade 1 + 2 + 5 = 8",[180.78125,34.859375]],["Trade 8 = 8",[114.171875,34.859375]],["Cancel trade",[124.84375,34.859375]]],"traded":[["Group sort",[81.78125,25.890625]]]},"artSizes":[54.265625,74.984375],"board":[[470.203125,278.484375,54.265625,74.984375],[527.265625,278.484375,54.265625,74.984375],[584.328125,278.484375,54.265625,74.984375],[641.390625,278.484375,54.265625,74.984375],[698.453125,278.484375,54.265625,74.984375],[755.515625,278.484375,54.265625,74.984375],[470.203125,356.265625,54.265625,74.984375],[527.265625,356.265625,54.265625,74.984375],[584.328125,356.265625,54.265625,74.984375],[641.390625,356.265625,54.265625,74.984375],[698.453125,356.265625,54.265625,74.984375],[755.515625,356.265625,54.265625,74.984375]],"dock":[0,540,1280,210]},"large":{"buttons":{"initial":[["Group sort",[73.828125,23.515625]],["Trade cards",[104.96875,31.609375]]],"opponent-dragged":[["Group sort",[73.828125,23.515625]],["Trade cards",[104.96875,31.609375]]],"both-dragged":[["Group sort",[73.828125,23.515625]],["Trade cards",[104.96875,31.609375]]],"opponent-reset":[["Group sort",[73.828125,23.515625]],["Trade cards",[104.96875,31.609375]]],"both-reset":[["Group sort",[73.828125,23.515625]],["Trade cards",[104.96875,31.609375]]],"trade":[["Group sort",[73.828125,23.515625]],["Trade selected cards",[173.671875,31.609375]],["Trade 1 + 2 + 5 = 8",[163,31.609375]],["Trade 8 = 8",[103,31.609375]],["Cancel trade",[112.609375,31.609375]]],"cancel":[["Group sort",[73.828125,23.515625]],["Trade cards",[104.96875,31.609375]]],"selected-pair":[["Group sort",[73.828125,23.515625]],["Trade selected cards",[173.671875,31.609375]],["Trade 1 + 2 + 5 = 8",[163,31.609375]],["Trade 8 = 8",[103,31.609375]],["Cancel trade",[112.609375,31.609375]]],"traded":[["Group sort",[73.828125,23.515625]]]},"artSizes":[99.765625,137.859375],"board":[[654.40625,252.5625,99.765625,137.859375],[756.6875,252.5625,99.765625,137.859375],[858.96875,252.5625,99.765625,137.859375],[961.25,252.5625,99.765625,137.859375],[1063.53125,252.5625,99.765625,137.859375],[1165.8125,252.5625,99.765625,137.859375],[654.40625,392.9375,99.765625,137.859375],[756.6875,392.9375,99.765625,137.859375],[858.96875,392.9375,99.765625,137.859375],[961.25,392.9375,99.765625,137.859375],[1063.53125,392.9375,99.765625,137.859375],[1165.8125,392.9375,99.765625,137.859375]],"dock":[0,714.8125,1920,260.1875]}};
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
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b), equalArt=(a,b)=>eq(a.art,b.art),sizeArt=(a,b)=>eq(a.art.map(x=>x.slice(2)),b.art.map(x=>x.slice(2)));
const fits=b=>b.scroll[0]<=b.client[0]+1&&b.scroll[1]<=b.client[1]+1&&b.scroll[2]===0&&b.scroll[3]===0;
(async()=>{const browser=await chromium.launch({headless:false});
try{for(const cfg of [{width:1280,height:750,seats:5,name:'ordinary',zoom:1},{width:1920,height:975,seats:2,name:'large',zoom:.953079}]){ const arm='candidate';
 const context=await browser.newContext({viewport:{width:cfg.width,height:cfg.height},deviceScaleFactor:1,reducedMotion:'reduce'});
 await context.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:8765/')?route.continue():route.abort());
 const page=await context.newPage(),key=arm+'-'+cfg.width+'x'+cfg.height+'-'+cfg.seats,errors=[];
 page.on('pageerror',e=>errors.push(String(e)));const row={key,arm,cfg,errors,steps:{},assertions:{},blocked:[]};
 try{
 await page.goto('http://127.0.0.1:8765/rig226-queens-'+cfg.name+'.html?arm='+arm+'&seats='+cfg.seats);
 await page.waitForFunction(()=>document.querySelector('.fg-hand-sorts')&&document.querySelector('.special-seat-status strong[data-fg-status-handle]'));
 const step=async name=>{await page.waitForTimeout(160);await page.mouse.move(1,1);const s=await snap(page);row.steps[name]=s;await page.screenshot({path:out+'/'+key+'-'+name+'.png'});return s};
 const initial=await step('initial');
 const center=t=>({x:t.rect[0]+t.rect[2]/2,y:t.rect[1]+t.rect[3]/2});
 const safe=(t,label)=>{if(t?.within&&t?.hit)return true;row.blocked.push({label,target:t||null});return false};
 const drag=async(i,x,y)=>{let t=(await snap(page)).handles[i];if(!safe(t,'drag '+i))return false;const p=center(t);await page.mouse.move(p.x,p.y);await page.mouse.down();await page.mouse.move(x,y,{steps:12});await page.mouse.up();return true};
 const resetOne=async i=>{let t=(await snap(page)).handles[i];if(!safe(t,'reset '+i))return false;let p=center(t);await page.mouse.dblclick(p.x,p.y);return true};
 const movedOK=await drag(1,cfg.width*.72,cfg.height*.64),moved=await step('opponent-dragged');
 const bothOK=await drag(0,cfg.width*.23,cfg.height*.58),both=await step('both-dragged');
 const orOK=await resetOne(1),opponentReset=await step('opponent-reset');
 const brOK=await resetOne(0),reset=await step('both-reset');
 row.assertions={rootExact:[initial.doc.app.rect[0],initial.doc.app.rect[1],initial.doc.app.rect[2],initial.doc.app.rect[3]].every((v,i)=>Math.abs(v-[0,0,cfg.width,cfg.height][i])<.15)&&Math.abs(initial.doc.app.totalZoom-cfg.zoom)<.0001,priorDock:eq(initial.dock.rect,prior[cfg.name].dock),priorBoard:eq(initial.art.slice(0,12),prior[cfg.name].board),artCount:initial.art.length===17,artActualSize:initial.art.every(a=>eq(a.slice(2),prior[cfg.name].artSizes)),dragArt:movedOK&&bothOK&&equalArt(initial,moved)&&equalArt(initial,both),gutter:initial.dock.client[0]===moved.dock.client[0]&&moved.dock.client[0]===both.dock.client[0]&&initial.table.client[0]===moved.table.client[0]&&moved.table.client[0]===both.table.client[0],independent:movedOK&&bothOK&&orOK&&eq(initial.labels.filter((_,i)=>i!==1),moved.labels.filter((_,i)=>i!==1))&&!eq(initial.labels[1],moved.labels[1])&&eq(both.labels.filter((_,i)=>i!==1),opponentReset.labels.filter((_,i)=>i!==1))&&eq(initial.labels[1],opponentReset.labels[1]),resetArt:brOK&&equalArt(initial,reset),resetLabels:brOK&&eq(initial.labels,reset.labels)};
 const click=async (which,idx)=>{let s=await snap(page),t=which==='card'?s.hand[idx]:s.buttons.find(x=>x.label===which);if(!safe(t,which+' '+(idx??'')))return false;let p=center(t);await page.mouse.click(p.x,p.y);return true};
 if(await click('Trade cards')){
  const trade=await step('trade');row.assertions.tradeSize=sizeArt(initial,trade);row.assertions.tradePosition=equalArt(initial,trade);row.assertions.tradeAllControls=trade.buttons.every(x=>x.within&&x.hit);
  if(await click('Cancel trade')){
   const cancel=await step('cancel');row.assertions.cancel=cancel.phase.phase==='Play a card or trade'&&equalArt(initial,cancel)&&cancel.phase.discard.length===0;
   if(await click('Trade cards')&&await click('card',3)&&await click('card',4)){const selected=await step('selected-pair');row.assertions.selectedPosition=equalArt(initial,selected);
    if(await click('Trade selected cards')){const done=await step('traded');row.assertions.group=done.phase.turn===1&&done.phase.discard.join(',')==='8,8'&&done.phase.rack.length===5&&sizeArt(initial,done)}else row.assertions.group=false;
   }else row.assertions.group=false;
  }else row.assertions.cancel=false;
 }else row.assertions.tradeSize=false;
 row.assertions.initialControls=initial.buttons.every(x=>x.within&&x.hit);
 const states=Object.values(row.steps);
 row.assertions.noDockScroll=states.every(s=>fits(s.dock));
 row.assertions.noTableScroll=states.every(s=>fits(s.table));
 row.assertions.noOuterScroll=states.every(s=>fits(s.doc.root)&&fits(s.doc.body)&&fits(s.doc.app));
 row.assertions.allArtVisible=states.every(s=>s.artTargets.every(t=>t.within));
 row.assertions.priorButtonSizes=Object.entries(row.steps).every(([name,s])=>eq(s.buttons.map(b=>[b.label,b.rect.slice(2)]),prior[cfg.name].buttons[name]));
 const overlap=(a,b)=>Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0])>.1&&Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1])>.1;
 row.assertions.noControlOverlap=states.every(s=>s.buttons.every((b,i)=>b.within&&b.hit&&s.buttons.every((o,j)=>i===j||!overlap(b.rect,o.rect))&&s.art.every(a=>!overlap(b.rect,a))));
 row.assertions.allStatesGutter=states.every(s=>s.dock.client[0]===initial.dock.client[0]&&s.table.client[0]===initial.table.client[0]);
 }catch(e){row.exception=String(e.stack||e);r.errors.push(row.exception)}finally{r.cases.push(row);fs.writeFileSync(out+'/report.json',JSON.stringify(r,null,2));await context.close()}
}}finally{await browser.close()}
const candidates=r.cases.filter(c=>c.arm==='candidate');if(candidates.length!==2||candidates.some(c=>c.exception||c.errors.length||Object.values(c.assertions).some(x=>!x)||!c.assertions.group))process.exitCode=1;
})().catch(e=>{console.error(e);r.errors.push(String(e.stack||e));fs.writeFileSync(out+'/report.json',JSON.stringify(r,null,2));process.exitCode=1});
