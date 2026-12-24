const {chromium}=require('playwright'),fs=require('fs');
const out='rig230-queens-compact-native';fs.mkdirSync(out,{recursive:true});
const cfgs=[
 {w:390,h:844,seats:5,header:148,dock:261,art:[40.265625,55.65625],main:435},
 {w:568,h:320,seats:5,header:112,dock:109,art:[18.953125,26.1875],main:99},
 {w:320,h:568,seats:2,header:148,dock:176,art:[35,48],main:244}
];
const report={scope:'Exact public rollback renderer + modeled compact shell, frozen measured/rounded artwork sizes and independent touch footprints. Actual encrypted fitter/header/paid mascot/device/network unavailable. 320 header/dock allocation a model assumption, not measured; 390 header derived from measured main/dock. Font dimensions modeled common to both arms.',cases:[]};
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const overlap=(a,b)=>Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0])>.1&&Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1])>.1;
const fits=b=>b.scroll[0]<=b.client[0]+1&&b.scroll[1]<=b.client[1]+1&&b.scroll[2]===0&&b.scroll[3]===0;
async function snap(page){
 return page.evaluate(()=>{
 const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],rect=e=>{const a=e.getBoundingClientRect();return[a.x,a.y,a.width,a.height]},arm=q('#screen-game').dataset.qaArm;
 const artSelector=arm==='candidate'?'.qa-art':'.special-face',hitSelector=arm==='candidate'?'.qa-hit':'.special-face';
 const inside=(a,b,t=.1)=>a[0]>=b[0]-t&&a[1]>=b[1]-t&&a[0]+a[2]<=b[0]+b[2]+t&&a[1]+a[3]<=b[1]+b[3]+t;
 const box=e=>({rect:rect(e),client:[e.clientWidth,e.clientHeight],scroll:[e.scrollWidth,e.scrollHeight,e.scrollLeft,e.scrollTop]});
 function target(e){const r=rect(e),bad=[];if(!inside(r,[0,0,innerWidth,innerHeight]))bad.push('viewport');
 for(let p=e.parentElement;p;p=p.parentElement){const s=getComputedStyle(p),b=rect(p),z=p.currentCSSZoom||1,bx=[b[0]+p.clientLeft*z,b[1]+p.clientTop*z,p.clientWidth*z,p.clientHeight*z];
 if((s.overflowX!=='visible'&&(r[0]<bx[0]-.6||r[0]+r[2]>bx[0]+bx[2]+.6))||(s.overflowY!=='visible'&&(r[1]<bx[1]-.6||r[1]+r[3]>bx[1]+bx[3]+.6)))bad.push(p.id||p.className||p.tagName);}
 const probes=[[.12,.12],[.5,.5],[.88,.88]].map(([x,y])=>{const hit=document.elementFromPoint(r[0]+r[2]*x,r[1]+r[3]*y);return{ok:e.contains(hit),hit:hit?.className||hit?.tagName||null}});
 const s=getComputedStyle(e);return{rect:r,label:e.getAttribute('aria-label')||e.textContent,probeOK:probes.every(p=>p.ok),probes,visible:!bad.length,blockers:bad,font:[s.fontSize,s.lineHeight,e.currentCSSZoom]};
 }
 function ink(e,owner=e){const r=new Range;r.selectNodeContents(e);const regions=[...r.getClientRects()].map(a=>[a.x,a.y,a.width,a.height]);const s=getComputedStyle(e),b=rect(owner);return{label:e.textContent,rect:rect(e),owner:b,ink:regions,contained:regions.every(a=>inside(a,b)),font:[s.fontSize,s.lineHeight,e.currentCSSZoom]};}
 const cards=all('#screen-game '+artSelector).map(e=>({rect:rect(e),label:e.querySelector('.special-label')?.textContent,ink:[...e.querySelectorAll('.special-label,.special-hint')].map(t=>ink(t,e)),bg:getComputedStyle(e.querySelector('.special-picture')).backgroundImage,bgPos:getComputedStyle(e.querySelector('.special-picture')).backgroundPosition,visible:target(e).visible}));
 const seats=all('.special-seat').map(e=>{const st=e.querySelector('.special-seat-status'),c=e.querySelector('.special-collection');return{owner:e.dataset.backOwner,rect:rect(e),status:rect(st),statusInk:[...st.querySelectorAll('strong,small')].map(t=>ink(t)),statusTextCentered:[...st.querySelectorAll('strong,small')].every(t=>getComputedStyle(t).textAlign==='center'),statusBorder:getComputedStyle(st).borderTopWidth,statusBg:getComputedStyle(st).backgroundColor,collection:rect(c),art:[...c.querySelectorAll(artSelector)].map(t=>({rect:rect(t),label:t.querySelector('.special-label')?.textContent})),hit:[...c.querySelectorAll(hitSelector)].map(t=>rect(t))}});
 return {doc:box(document.documentElement),app:box(q('#screen-game')),table:box(q('#tabletop-area')),dock:box(q('#card-hand-dock')),header:box(q('#screen-game>header')),grid:rect(q('.sleeping-grid')),beds:all('.sleeping-grid>*').map(rect),
 cards,seats,hand:all('.special-rack>'+hitSelector).map(e=>({rect:rect(e),order:e.style.order,label:e.querySelector('.special-label')?.textContent})),targets:all('#screen-game button').map(target),
 text:all('#castle-table h3,#castle-table .special-note,#card-hand-dock h3').map(t=>ink(t)),controls:all('#screen-game .castle-action').map(target),
 state:window.qa.state(),sort:q('.fg-hand-sorts button')?.getAttribute('aria-pressed')};
 });
}
(async()=>{let browser=await chromium.launch({headless:false});try{
 for(const cfg of cfgs)for(const arm of ['baseline','candidate']){
 const context=await browser.newContext({viewport:{width:cfg.w,height:cfg.h},deviceScaleFactor:1,reducedMotion:'reduce'});
 await context.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:8765/')?route.continue():route.abort());
 const page=await context.newPage(),key=arm+'-'+cfg.w+'x'+cfg.h,errors=[],row={key,arm,cfg,errors,steps:{},assertions:{},blocked:[]};
 page.on('pageerror',e=>errors.push(String(e)));
 try{
 await page.goto('http://127.0.0.1:8765/rig230-queens-compact.html?arm='+arm);await page.waitForFunction(()=>!!document.querySelector('.fg-hand-sorts button'),null,{timeout:5000});
 const step=async name=>{await page.waitForTimeout(150);await page.mouse.move(0,0);const s=await snap(page);row.steps[name]=s;await page.screenshot({path:out+'/'+key+'-'+name+'.png'});return s};
 // Actual pointer clicks, no DOM click or forced scroll. Candidate edge probe
 // clicks 12% inside a 44px hit box (potentially outside original small art).
 const click=async(label,edge=false)=>{const t=(await snap(page)).targets.find(b=>b.label===label);if(!t||!t.visible||!t.probeOK){row.blocked.push({label,target:t||null});return false}
 await page.mouse.click(t.rect[0]+t.rect[2]*(edge?.12:.5),t.rect[1]+t.rect[3]*(edge?.12:.5));return true};
 const opening=await step('opening');await page.evaluate(()=>qa.human());const human=await step('human');
 let sortOK=false,resetOK=false,tradeOK=false,cancelOK=false,commitOK=false,potionOK=false,targetOK=false,bedOK=false;
 if(await click('Group sort')){const grouped=await step('grouped');sortOK=grouped.sort==='true'&&grouped.hand.map(x=>x.order).join(',')==='3,4,5,1,2'&&eq(grouped.state.rack,human.state.rack);
 if(await click('Group sort')){const reset=await step('reset');resetOK=reset.sort==='false'&&reset.hand.every(x=>!x.order)&&eq(reset.state.rack,human.state.rack);}}
 if(await click('Trade cards')){
 const trade=await step('trade');tradeOK=trade.state.trade&&trade.state.phase==='Choose a card or a number trade';
 if(await click('Cancel trade')){const cancelled=await step('cancel');cancelOK=!cancelled.state.trade&&cancelled.state.discard.length===0;
 if(await click('Trade cards')&&await click('Trade 8 = 8')){const traded=await step('traded');commitOK=traded.state.turn===1&&traded.state.rack.length===5&&eq(traded.state.discard,[8,8]);}}
 }
 await page.evaluate(()=>qa.crowded());const crowded=await step('crowded');
 if(await click('Potion · Sleep',arm==='candidate')){const potion=await step('potion');potionOK=potion.state.phase==='Choose an opponent’s queen'&&potion.state.rack.length===4;
 const queenLabel='Heart · 20 pts';
 if(await click(queenLabel,arm==='candidate')){const target=await step('potion-target');targetOK=target.state.phase==='Choose an empty bed'&&target.state.won[1].includes(0);
 if(await click('Place queen in bed 1',arm==='candidate')){const result=await step('potion-bed');bedOK=result.state.asleep[0]&&!result.state.won[1].includes(0)&&result.state.rack.length===5&&result.state.turn===1;}}}
 const states=Object.values(row.steps);
 const targetOk=t=>t.visible&&t.probeOK&&t.rect[2]>=44&&t.rect[3]>=44;
 const allNoOverlap=states.every(s=>s.targets.every((a,i)=>s.targets.every((b,j)=>i===j||!overlap(a.rect,b.rect))));
 row.assertions={
 rootExact:eq(opening.app.rect,[0,0,cfg.w,cfg.h]),shellExact:opening.header.rect[3]===cfg.header&&opening.dock.rect[3]===cfg.dock&&opening.table.rect[3]===cfg.main,
 openingArtExact:opening.cards.length===17&&opening.cards.every(a=>eq(a.rect.slice(2),cfg.art)),
 allFrozenArt:states.every(s=>s.cards.every(a=>eq(a.rect.slice(2),cfg.art))),
 allScrollFree:states.every(s=>[s.doc,s.app,s.table,s.dock].every(fits)),
 allArtVisible:states.every(s=>s.cards.every(a=>a.visible)),
 noArtOverlap:states.every(s=>s.cards.every((a,i)=>s.cards.every((b,j)=>i===j||!overlap(a.rect,b.rect)))),
 noTargetOverlap:allNoOverlap,allTargets44:states.every(s=>s.targets.every(targetOk)),
 allControls44:states.every(s=>s.controls.every(targetOk)),allStatusInk:states.every(s=>s.seats.every(a=>a.statusInk.every(b=>b.contained))),
 allNameTextCentered:states.every(s=>s.seats.every(a=>a.statusTextCentered)),statusNonoverlap:states.every(s=>s.seats.every((a,i)=>s.seats.every((b,j)=>i===j||!overlap(a.status,b.status)))),
 statusArtNonoverlap:states.every(s=>s.seats.every(a=>s.cards.every(b=>!overlap(a.status,b.rect)))),seatEqual:states.every(s=>s.seats.every(a=>eq(a.rect.slice(2),s.seats[0].rect.slice(2)))),
 localLeftOrBottom:states.every(s=>{const local=s.seats.find(a=>a.owner==='human'),other=s.seats.filter(a=>a.owner!=='human');return other.every(a=>local.rect[0]<=a.rect[0]+.1||local.rect[1]>a.rect[1]+.1)}),
 allTextInk:states.every(s=>s.text.every(t=>t.contained)),allCardInk:states.every(s=>s.cards.every(a=>a.ink.every(b=>b.contained))),
 gridStable:states.every(s=>eq(s.grid,opening.grid)),sortOK,resetOK,tradeOK,cancelOK,commitOK,potionOK,targetOK,bedOK,
 crowdedOwned:cfg.seats===5?eq(crowded.state.won,[[],[0,9,11],[1,6,10],[2,8],[3]]):eq(crowded.state.won,[[5,7,9,10],[0,6,8,11]])
 };
 if(arm==='candidate'){
 const baseline=report.cases.find(r=>r.key==='baseline-'+cfg.w+'x'+cfg.h);
 const contexts=['opening','human','crowded'].filter(k=>baseline?.steps[k]&&row.steps[k]);
 const sig=s=>s.cards.map(a=>[a.label,a.bg,a.bgPos,a.ink.map(i=>i.font)]);
 row.assertions.cardVisualSourceAndFontExact=contexts.length===3&&contexts.every(k=>eq(sig(baseline.steps[k]),sig(row.steps[k])));
 row.assertions.ownershipUnchanged=contexts.length===3&&contexts.every(k=>eq(baseline.steps[k].seats.map(a=>[a.owner,a.art.map(t=>t.label)]),row.steps[k].seats.map(a=>[a.owner,a.art.map(t=>t.label)])));
 row.assertions.statusFontExact=contexts.length===3&&contexts.every(k=>eq(baseline.steps[k].seats.map(a=>a.statusInk.map(t=>t.font)),row.steps[k].seats.map(a=>a.statusInk.map(t=>t.font))));
 }
 }catch(e){row.exception=String(e.stack||e);try{await page.screenshot({path:out+'/'+key+'-exception.png'})}catch{}}
 finally{report.cases.push(row);fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2));await context.close()}
 }
 }finally{await browser.close()}
 const c=report.cases.filter(x=>x.arm==='candidate');if(c.length!==3||c.some(x=>x.exception||x.errors.length||x.blocked.length||Object.values(x.assertions).some(v=>!v)))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
