const {chromium}=require('playwright'),fs=require('fs');
const out='rig228-queens-compact-native';fs.mkdirSync(out,{recursive:true});
const r={scope:'Two independent compact actual-scale public renderer models. Encrypted fitter, header and app wrapper not available. No broader runtime release pass.',cases:[],errors:[]};
async function snap(page){
 return page.evaluate(()=>{
 const q=s=>document.querySelector(s),rect=e=>{const a=e.getBoundingClientRect();return [a.x,a.y,a.width,a.height]},all=s=>[...document.querySelectorAll(s)];
 const root=q('#screen-game'),table=q('#tabletop-area'),dock=q('#card-hand-dock'),panel=q('.stable-card-panel'),win=[innerWidth,innerHeight];
 const fullyWithin=(a,b)=>a[0]>=b[0]-.1&&a[1]>=b[1]-.1&&a[0]+a[2]<=b[0]+b[2]+.1&&a[1]+a[3]<=b[1]+b[3]+.1;
 const box=e=>{const s=getComputedStyle(e);return {rect:rect(e),zoom:s.zoom,totalZoom:e.currentCSSZoom,client:[e.clientWidth,e.clientHeight],scroll:[e.scrollWidth,e.scrollHeight,e.scrollLeft,e.scrollTop],offset:[e.offsetWidth,e.offsetHeight],overflow:[s.overflowX,s.overflowY],gutter:s.scrollbarGutter,padding:[s.paddingTop,s.paddingRight,s.paddingBottom,s.paddingLeft],margin:[s.marginTop,s.marginRight,s.marginBottom,s.marginLeft],gap:[s.rowGap,s.columnGap],min:[s.minWidth,s.minHeight],font:[s.fontSize,s.lineHeight],display:s.display,rows:s.gridTemplateRows}};
 function target(e){const a=rect(e),pts=[[.15,.15],[.5,.5],[.85,.85]],blockers=[];if(!fullyWithin(a,[0,0,...win]))blockers.push('viewport');
  for(let p=e.parentElement;p;p=p.parentElement){const s=getComputedStyle(p);const b=rect(p);const z=p.currentCSSZoom||1;const cb=[b[0]+p.clientLeft*z,b[1]+p.clientTop*z,p.clientWidth*z,p.clientHeight*z];const withinX=a[0]>=cb[0]-.6&&a[0]+a[2]<=cb[0]+cb[2]+.6;const withinY=a[1]>=cb[1]-.6&&a[1]+a[3]<=cb[1]+cb[3]+.6;if((s.overflowX!=='visible'&&!withinX)||(s.overflowY!=='visible'&&!withinY))blockers.push(p.id||p.className||p.tagName);}
  const st=getComputedStyle(e); return {label:e.textContent,rect:a,font:[st.fontSize,st.lineHeight,e.currentCSSZoom],within:!blockers.length,blockers,hit:a[2]>0&&a[3]>0&&pts.every(([x,y])=>e.contains(document.elementFromPoint(a[0]+a[2]*x,a[1]+a[3]*y)))};
 }
 const hints=all('#card-hand-dock .special-hint').filter(e=>e.textContent==='Number').map(e=>{const r=new Range();r.selectNodeContents(e);const ink=[...r.getClientRects()].map(z=>[z.x,z.y,z.width,z.height]),card=rect(e.parentElement),s=getComputedStyle(e);return {label:e.textContent,ink,card,font:[s.fontSize,s.lineHeight,e.currentCSSZoom],singleContained:ink.length===1&&fullyWithin(ink[0],card)};});
 return {hints,win,header:box(q('#screen-game>header')),layout:getComputedStyle(root).getPropertyValue('--layout-zoom'),card:getComputedStyle(root).getPropertyValue('--table-card-scale'),doc:{root:box(document.documentElement),body:box(document.body),app:box(root)},table:box(table),tablePanel:box(q('#castle-table>.castle-panel')),dock:box(dock),panel:box(panel),labelsArt:all('#screen-game .special-label').map(target),children:[...panel.children].map(e=>({tag:e.tagName,cls:e.className,label:e.textContent.slice(0,120),...box(e)})),art:all('#screen-game .special-face').map(rect),artTargets:all('#screen-game .special-face').map(target),hand:all('#card-hand-dock .special-face').map(target),labels:all('.special-seat-status').map(rect),handles:all('.special-seat-status strong[data-fg-status-handle]').map(target),free:all('[data-fg-status-free]').length,buttons:all('#card-hand-dock .castle-action').map(target),phase:qa.state()};
 });
}

const fits=b=>b.scroll[0]<=b.client[0]+1&&b.scroll[1]<=b.client[1]+1&&b.scroll[2]===0&&b.scroll[3]===0;
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const overlap=(a,b)=>Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0])>.1&&Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1])>.1;
const allFit=s=>fits(s.doc.root)&&fits(s.doc.body)&&fits(s.doc.app)&&fits(s.table)&&fits(s.dock);
const artSize=s=>s.art.map(a=>a.slice(2));
const buttons=s=>s.buttons.map(b=>[b.label,b.rect.slice(2),b.font]);
(async()=>{const browser=await chromium.launch({headless:false});
try{for(const cfg of [{width:1024,height:768,seats:5,app:.750733,layout:.8659867922379645,human:.8659867922379645,card:1.685,header:43,dock:[0,606.5625,1024,161.4375],art:[48.1875,66.59375],humanArt:[48.1875,66.59375],arms:['baseline','candidate']},{width:651,height:700,seats:2,app:1,layout:.9015625,human:.6859375,card:1.722,header:116.234375,dock:[0,483,651,217],art:[68.296875,94.390625],humanArt:[51.96875,71.8125],arms:['baseline','frozen','candidate']}])for(const arm of cfg.arms){
 const context=await browser.newContext({viewport:{width:cfg.width,height:cfg.height},deviceScaleFactor:1,reducedMotion:'reduce'});
 await context.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:8765/')?route.continue():route.abort());
 const page=await context.newPage(),key=arm+'-'+cfg.width+'x'+cfg.height+'-'+cfg.seats,errors=[];
 page.on('pageerror',e=>errors.push(String(e)));const row={key,arm,cfg,errors,steps:{},assertions:{},blocked:[]};
 try{
 await page.goto('http://127.0.0.1:8765/rig228-queens-compact.html?arm='+arm+'&seats='+cfg.seats);
 await page.waitForFunction(()=>document.querySelector('.fg-hand-sorts')&&document.querySelector('.special-seat-status strong')&&(innerWidth<1024||!matchMedia('(pointer:fine)').matches||document.querySelector('.special-seat-status strong[data-fg-status-handle]')), undefined,{timeout:5000});
 const step=async name=>{await page.waitForTimeout(240);await page.mouse.move(1,1);const s=await snap(page);row.steps[name]=s;await page.screenshot({path:out+'/'+key+'-'+name+'.png'});return s};
 const opening=await step('opening');await page.evaluate(()=>qa.human());const human=await step('human');
 row.assertions={
 rootExact:eq(opening.doc.app.rect,[0,0,cfg.width,cfg.height]),
 headerExact:opening.header.rect[3]===cfg.header,
 dockExact:eq(opening.dock.rect,cfg.dock),
 openingArtExact:opening.art.length===17&&opening.art.every(a=>eq(a.slice(2),cfg.art)),
 humanArtExact:human.art.length===17&&human.art.every(a=>eq(a.slice(2),arm==='baseline'?cfg.humanArt:cfg.art)),
 noTurnShrink:eq(artSize(opening),artSize(human)),
 openingNoScroll:allFit(opening),humanNoScroll:allFit(human),
 openingArtVisible:opening.artTargets.every(t=>t.within),humanArtVisible:human.artTargets.every(t=>t.within),
 openingControls:opening.buttons.every(t=>t.within&&t.hit),humanControls:human.buttons.every(t=>t.within&&t.hit),
 human44:human.buttons.every(t=>t.rect[2]>=44&&t.rect[3]>=44)
 };
 const click=async label=>{const t=(await snap(page)).buttons.find(b=>b.label===label);if(!t?.within||!t.hit){row.blocked.push({label,target:t||null});return false}await page.mouse.click(t.rect[0]+t.rect[2]/2,t.rect[1]+t.rect[3]/2);return true};
 if(await click('Trade cards')){const trade=await step('trade');row.assertions.tradeLegalState=trade.phase.trade===true&&trade.phase.phase==='Choose a card or a number trade';
 if(await click('Cancel trade')){const cancel=await step('cancel');row.assertions.cancelLegalState=!cancel.phase.trade&&cancel.phase.discard.length===0;
 if(await click('Trade cards')&&await click('Trade 8 = 8')){const traded=await step('traded');row.assertions.tradeCommit=traded.phase.turn===1&&traded.phase.rack.length===5&&eq(traded.phase.discard,[8,8]);}else row.assertions.tradeCommit=false;
 }else row.assertions.cancelLegalState=false;}
 const states=Object.values(row.steps);
 row.assertions.allStatesScroll=states.every(allFit);row.assertions.allStatesArtVisible=states.every(s=>s.artTargets.every(t=>t.within));row.assertions.allStatesControlTargets=states.every(s=>s.buttons.every(b=>b.within&&b.hit&&b.rect[2]>=44&&b.rect[3]>=44));row.assertions.allNoOverlap=states.every(s=>s.buttons.every((b,i)=>s.buttons.every((o,j)=>i===j||!overlap(b.rect,o.rect))&&s.art.every(a=>!overlap(b.rect,a))));
 row.assertions.artFrozen=states.every(s=>eq(artSize(human),artSize(s)));
 row.assertions.handStable=states.slice(1).every(s=>eq(s.art.slice(-5),human.art.slice(-5)));
 const baseline=r.cases.find(c=>c.arm==='baseline'&&c.cfg.width===cfg.width);
 const frozen=r.cases.find(c=>c.arm==='frozen'&&c.cfg.width===cfg.width);
 if(arm==='candidate'){
 const ref=frozen||baseline;row.assertions.openingFontExact=eq(opening.labelsArt.map(x=>x.font),ref.steps.opening.labelsArt.map(x=>x.font));
 row.assertions.humanFontExact=eq(human.labelsArt.map(x=>x.font),ref.steps.human.labelsArt.map(x=>x.font));
 row.assertions.buttonsNoShrink=Object.keys(row.steps).filter(k=>ref.steps[k]).every(k=>ref.steps[k].buttons.every(b=>{let a=row.steps[k].buttons.find(z=>z.label===b.label);return a&&a.rect[2]>=b.rect[2]&&a.rect[3]>=b.rect[3]&&eq(a.font,b.font)}));
 row.assertions.sameBoardArt=eq(human.art.slice(0,-5),ref.steps.human.art.slice(0,-5));
 row.assertions.sameOuterDock=eq(human.dock.rect,ref.steps.human.dock.rect);
 row.assertions.numberHintExactFont=eq(human.hints.map(x=>x.font),ref.steps.human.hints.map(x=>x.font));
 row.assertions.numberHintSingleContained=states.every(s=>s.hints.length===5&&s.hints.every(x=>x.singleContained));
 }
 }catch(e){row.exception=String(e.stack||e);r.errors.push(row.exception);try{await page.screenshot({path:out+'/'+key+'-exception.png'})}catch{}}finally{r.cases.push(row);fs.writeFileSync(out+'/report.json',JSON.stringify(r,null,2));await context.close()}
}}finally{await browser.close()}
const c=r.cases.filter(c=>c.arm==='candidate');if(c.length!==2||c.some(x=>x.exception||x.errors.length||x.blocked.length||Object.values(x.assertions).some(v=>!v)||!x.assertions.tradeCommit))process.exitCode=1;
})().catch(e=>{console.error(e);r.errors.push(String(e.stack||e));fs.writeFileSync(out+'/report.json',JSON.stringify(r,null,2));process.exitCode=1});
