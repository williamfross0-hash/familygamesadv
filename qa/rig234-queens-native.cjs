const {chromium}=require('playwright'),fs=require('fs');
const out='rig235-queens-adapter-native';fs.mkdirSync(out,{recursive:true});
const cfgs=[{w:568,h:320,seats:5,header:112,dock:48,art:[46,48],main:160}];
const report={scope:'Exact public rollback renderer + isolated runtime-shaped reversible adapter, original card node and hand heading retained, exact status-turn hotfix. Preserved measured 112px common header reserve, 48px single-row dock (model), enlarged art46x48, 36px owner boxes, direct choice sheet and ink; actual encrypted header, fitted dimensions, status drag, paid mascot and WAN unavailable. Only impacted landscape, prior baseline reused.',cases:[]};
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const overlap=(a,b)=>Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0])>.1&&Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1])>.1;
const fits=b=>b.scroll[0]<=b.client[0]&&b.scroll[1]<=b.client[1]&&b.scroll[2]===0&&b.scroll[3]===0;
async function snap(page){
 return page.evaluate(()=>{
 const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],rect=e=>{const a=e.getBoundingClientRect();return[a.x,a.y,a.width,a.height]},arm=q('#screen-game').dataset.qaArm;
 const artSelector='.special-face',hitSelector='.special-face';
 const inside=(a,b,t=.1)=>a[0]>=b[0]-t&&a[1]>=b[1]-t&&a[0]+a[2]<=b[0]+b[2]+t&&a[1]+a[3]<=b[1]+b[3]+t;
 const box=e=>({rect:rect(e),client:[e.clientWidth,e.clientHeight],scroll:[e.scrollWidth,e.scrollHeight,e.scrollLeft,e.scrollTop]});
 function target(e){const r=rect(e),bad=[];if(!inside(r,[0,0,innerWidth,innerHeight]))bad.push('viewport');
 for(let p=e.parentElement;p;p=p.parentElement){const s=getComputedStyle(p),b=rect(p),z=p.currentCSSZoom||1,bx=[b[0]+p.clientLeft*z,b[1]+p.clientTop*z,p.clientWidth*z,p.clientHeight*z];
 if((s.overflowX!=='visible'&&(r[0]<bx[0]-.6||r[0]+r[2]>bx[0]+bx[2]+.6))||(s.overflowY!=='visible'&&(r[1]<bx[1]-.6||r[1]+r[3]>bx[1]+bx[3]+.6)))bad.push(p.id||p.className||p.tagName);}
 const probes=[[.12,.12],[.5,.5],[.88,.88]].map(([x,y])=>{const hit=document.elementFromPoint(r[0]+r[2]*x,r[1]+r[3]*y);return{ok:e.contains(hit),hit:hit?.className||hit?.tagName||null}});
 const s=getComputedStyle(e);return{rect:r,label:e.getAttribute('aria-label')||e.textContent,probeOK:probes.every(p=>p.ok),probes,visible:!bad.length,blockers:bad,font:[s.fontSize,s.lineHeight,e.currentCSSZoom]};
 }
 function ink(e,owner=e){const r=new Range;r.selectNodeContents(e);const regions=[...r.getClientRects()].map(a=>[a.x,a.y,a.width,a.height]);const s=getComputedStyle(e),b=rect(owner);return{label:e.textContent,rect:rect(e),owner:b,ink:regions,contained:regions.every(a=>inside(a,b)),font:[s.fontSize,s.lineHeight,e.currentCSSZoom]};}
 const cards=all('#screen-game '+artSelector).map(e=>({rect:rect(e),label:e.querySelector('.special-label')?.textContent,ink:[...e.querySelectorAll('.special-label,.special-hint')].map(t=>ink(t,e)),bg:getComputedStyle(e.querySelector('.special-picture')).backgroundImage,bgPos:getComputedStyle(e.querySelector('.special-picture')).backgroundPosition,visible:target(e).visible&&getComputedStyle(e).visibility==='visible',suspended:!!e.closest('[data-fg-queens-suspended]')}));
 const seats=all('.special-seat').map(e=>{const st=e.querySelector('.special-seat-status'),group=all('.fg-queens-owned-group').find(x=>x.dataset.queenOwner===e.dataset.backOwner),c=group?.querySelector('.special-collection')||e.querySelector('.special-collection');return{owner:e.dataset.backOwner,rect:rect(e),status:rect(st),statusInk:[...st.querySelectorAll('strong,small')].map(t=>ink(t,st)),statusTextCentered:[...st.querySelectorAll('strong,small')].every(t=>getComputedStyle(t).textAlign==='center'),statusBorder:getComputedStyle(st).borderTopWidth,statusBg:getComputedStyle(st).backgroundColor,collection:rect(c),groupOwner:group?.getAttribute('aria-label'),groupLabel:group?.querySelector('.fg-queens-owner-label')?.getAttribute('aria-label'),art:[...c.querySelectorAll(artSelector)].map(t=>({rect:rect(t),label:t.querySelector('.special-label')?.textContent})),hit:[...c.querySelectorAll(hitSelector)].map(t=>rect(t))}});
 return {headingText:q('[data-fg-queens-heading]')?.textContent,headingOwner:q('[data-fg-queens-heading]')?.parentElement?.parentElement?.id,activeName:all('[data-fg-hotfix-active-name]').map(e=>e.textContent),adapter:q('#screen-game').hasAttribute('data-fg-queens-compact'),duplicates:all('.special-face .special-face').length,doc:box(document.documentElement),app:box(q('#screen-game')),table:box(q('#tabletop-area')),dock:box(q('#card-hand-dock')),header:box(q('#screen-game>header')),grid:rect(q('.sleeping-grid')),beds:all('.sleeping-grid>*').map(rect),
 cards,seats,sheet:!!q('.fg-queens-trade-sheet'),sheetLabels:all('.fg-queens-trade-sheet button').map(e=>e.textContent),suspended:all('[data-fg-queens-suspended]').map(e=>({inert:e.inert,hidden:e.getAttribute('aria-hidden'),buttons:e.querySelectorAll('button').length,visibility:getComputedStyle(e).visibility})),hand:all('#card-hand-dock .special-rack>'+hitSelector).map(e=>({rect:rect(e),order:e.style.order,label:e.querySelector('.special-label')?.textContent})),targets:all('#screen-game button').map(target),
 text:all('#castle-table h3,#castle-table .special-note,#card-hand-dock h3').filter(t=>t.getClientRects().length&&getComputedStyle(t).display!=='none').map(t=>ink(t)),ownerLabels:all('.fg-queens-owner-label').map(t=>ink(t)),controls:all('#screen-game .castle-action').map(t=>({...target(t),ink:ink(t)})),
 state:window.qa.state(),sort:q('.fg-hand-sorts button')?.getAttribute('aria-pressed')};
 });
}
(async()=>{let browser=await chromium.launch({headless:false});try{
 for(const cfg of cfgs)for(const arm of ['candidate']){
 const context=await browser.newContext({viewport:{width:cfg.w,height:cfg.h},deviceScaleFactor:1,reducedMotion:'reduce'});
 await context.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:8765/')?route.continue():route.abort());
 const page=await context.newPage(),key=arm+'-'+cfg.w+'x'+cfg.h,errors=[],row={key,arm,cfg,errors,steps:{},assertions:{},blocked:[]};
 page.on('pageerror',e=>errors.push(String(e)));
 try{
 await page.goto('http://127.0.0.1:8765/rig234-queens-adapter.html?arm='+arm);await page.waitForFunction(()=>!!document.querySelector('.fg-hand-sorts button'),null,{timeout:5000});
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
 await page.evaluate(()=>qa.maxCrowded());const max=await step('max-crowded');let maxPotion=false,maxTarget=false,maxBed=false;
 if(await click('Potion · Sleep',true)){const ps=await step('max-potion');maxPotion=ps.state.phase==='Choose an opponent’s queen'&&ps.state.rack.length===4;
 if(await click('Heart · 20 pts',true)){const pt=await step('max-potion-target');maxTarget=pt.state.phase==='Choose an empty bed'&&pt.state.won[1].includes(0);
 if(await click('Place queen in bed 1',true)){const result=await step('max-potion-bed');maxBed=result.state.asleep[0]&&!result.state.won[1].includes(0)&&result.state.rack.length===5&&result.state.turn===1;}}}
 const states=Object.values(row.steps);
 const targetOk=t=>t.visible&&t.probeOK&&t.rect[2]>=44&&t.rect[3]>=44;
 const allNoOverlap=states.every(s=>s.targets.every((a,i)=>s.targets.every((b,j)=>i===j||!overlap(a.rect,b.rect))));
 row.assertions={
 rootExact:eq(opening.app.rect,[0,0,cfg.w,cfg.h]),shellExact:opening.header.rect[3]===cfg.header&&opening.dock.rect[3]===cfg.dock&&opening.table.rect[3]===cfg.main,
 openingArtExact:opening.cards.length===17&&opening.cards.every(a=>eq(a.rect.slice(2),cfg.art)),
 allFrozenArt:states.every(s=>s.cards.every(a=>eq(a.rect.slice(2),cfg.art))),
 allScrollFree:states.every(s=>[s.doc,s.app,s.table,s.dock].every(fits)),
 allArtVisible:states.every(s=>s.cards.every(a=>a.visible&&!a.suspended)),
 noArtOverlap:states.every(s=>s.cards.every((a,i)=>s.cards.every((b,j)=>i===j||!overlap(a.rect,b.rect)))),
 noTargetOverlap:allNoOverlap,allTargets44:states.every(s=>s.targets.every(targetOk)),
 allControls44:states.every(s=>s.controls.every(targetOk)),allStatusInk:states.every(s=>s.seats.every(a=>a.statusInk.every(b=>b.contained))),
 allNameTextCentered:states.every(s=>s.seats.every(a=>a.statusTextCentered)),statusNonoverlap:states.every(s=>s.seats.every((a,i)=>s.seats.every((b,j)=>i===j||!overlap(a.status,b.status)))),
 statusArtNonoverlap:states.every(s=>s.seats.every(a=>s.cards.every(b=>!overlap(a.status,b.rect)))),seatEqual:states.every(s=>s.seats.every(a=>eq(a.rect.slice(2),s.seats[0].rect.slice(2)))),
 localLeftOrBottom:states.every(s=>{const local=s.seats.find(a=>a.owner==='human'),other=s.seats.filter(a=>a.owner!=='human');return other.every(a=>local.rect[0]<=a.rect[0]+.1||local.rect[1]>a.rect[1]+.1)}),
 allTextInk:states.every(s=>s.text.every(t=>t.contained)&&s.ownerLabels.every(t=>t.contained)),allControlInk:states.every(s=>s.controls.every(t=>t.ink.contained)),allCardInk:states.every(s=>s.cards.every(a=>a.ink.every(b=>b.contained))),
 gridStable:states.every(s=>eq(s.grid,opening.grid)),maxPotion,maxTarget,maxBed,maxOwned:max.state.won.flat().length===11,sortOK,resetOK,tradeOK,cancelOK,commitOK,potionOK,targetOK,bedOK,
 crowdedOwned:cfg.seats===5?eq(crowded.state.won,[[],[0,9,11],[1,6,10],[2,8],[3]]):eq(crowded.state.won,[[5,7,9,10],[0,6,8,11]])
 };
 if(arm==='candidate'){
 const priorSignatures={"opening": [["1", "none", "50% 50%"], ["2", "none", "50% 50%"], ["5", "none", "50% 50%"], ["8", "none", "50% 50%"], ["8", "none", "50% 50%"], ["Bed 1", "none", "50% 50%"], ["Bed 10", "none", "50% 50%"], ["Bed 11", "none", "50% 50%"], ["Bed 12", "none", "50% 50%"], ["Bed 2", "none", "50% 50%"], ["Bed 3", "none", "50% 50%"], ["Bed 4", "none", "50% 50%"], ["Bed 5", "none", "50% 50%"], ["Bed 6", "none", "50% 50%"], ["Bed 7", "none", "50% 50%"], ["Bed 8", "none", "50% 50%"], ["Bed 9", "none", "50% 50%"]], "human": [["1", "none", "50% 50%"], ["2", "none", "50% 50%"], ["5", "none", "50% 50%"], ["8", "none", "50% 50%"], ["8", "none", "50% 50%"], ["Bed 10", "none", "50% 50%"], ["Bed 11", "none", "50% 50%"], ["Bed 12", "none", "50% 50%"], ["Bed 2", "none", "50% 50%"], ["Bed 3", "none", "50% 50%"], ["Bed 4", "none", "50% 50%"], ["Bed 5", "none", "50% 50%"], ["Bed 6", "none", "50% 50%"], ["Bed 7", "none", "50% 50%"], ["Bed 8", "none", "50% 50%"], ["Bed 9", "none", "50% 50%"], ["Heart", "url(\"http://127.0.0.1:8765/specialty-art.webp\")", "0% 50%"]], "crowded": [["2", "none", "50% 50%"], ["8", "none", "50% 50%"], ["8", "none", "50% 50%"], ["Bed 5", "none", "50% 50%"], ["Bed 6", "none", "50% 50%"], ["Bed 8", "none", "50% 50%"], ["Cake", "url(\"http://127.0.0.1:8765/specialty-art.webp\")", "100% 75%"], ["Cat", "url(\"http://127.0.0.1:8765/specialty-art.webp\")", "60% 50%"], ["Heart", "url(\"http://127.0.0.1:8765/specialty-art.webp\")", "0% 50%"], ["King", "url(\"http://127.0.0.1:8765/specialty-art.webp\")", "0% 100%"], ["Ladybug", "url(\"http://127.0.0.1:8765/specialty-art.webp\")", "40% 75%"], ["Moon", "url(\"http://127.0.0.1:8765/specialty-art.webp\")", "0% 75%"], ["Pancake", "url(\"http://127.0.0.1:8765/specialty-art.webp\")", "20% 50%"], ["Potion", "url(\"http://127.0.0.1:8765/specialty-art.webp\")", "60% 100%"], ["Rainbow", "url(\"http://127.0.0.1:8765/specialty-art.webp\")", "40% 50%"], ["Rose", "url(\"http://127.0.0.1:8765/specialty-art.webp\")", "60% 75%"], ["Starfish", "url(\"http://127.0.0.1:8765/specialty-art.webp\")", "80% 75%"]]};
 const sig=s=>s.cards.map(a=>[a.label,a.bg,a.bgPos]).sort((a,b)=>{const x=JSON.stringify(a),y=JSON.stringify(b);return x<y?-1:x>y?1:0});
 // Exact previous card face mapping, irrespective of relocation. No old case replay.
 row.assertions.priorCardSourceMapping=Object.entries(priorSignatures).every(([k,v])=>eq(sig(row.steps[k]),v.sort((a,b)=>{const x=JSON.stringify(a),y=JSON.stringify(b);return x<y?-1:x>y?1:0})));
 row.assertions.physicalArtEnlarged=states.every(s=>s.cards.every(c=>c.rect[2]>18.953125&&c.rect[3]>26.1875));
 row.assertions.inkFontIncreased=states.every(s=>s.cards.every(c=>c.ink.every(t=>parseFloat(t.font[0])>=8))&&s.seats.every(c=>c.statusInk.every(t=>parseFloat(t.font[0])>=10)));
 const queenNames=['Heart','Pancake','Rainbow','Cat','Dog','Peacock','Moon','Sunflower','Ladybug','Rose','Starfish','Cake'];
 row.assertions.ownerAssociation=states.every(s=>s.seats.every((seat,i)=>eq(seat.art.map(t=>t.label),s.state.won[i].map(q=>queenNames[q]))&&seat.groupOwner&&(!seat.art.length||seat.groupLabel==='Seat '+(i+1))&&seat.statusInk[1].label.startsWith((i+1)+' · ')));
 // Independent dense-trade capacity (five legal numeric trade groups + cancel + group sort + selected). Do not hide/clamp failed targets.
 await page.evaluate(()=>qa.denseTrade());await step('dense-ready');let denseEntered=false;
 if(await click('Trade cards')){const dense=await step('dense-trade');denseEntered=dense.state.trade;row.dense={controls:dense.controls.length,targets:dense.targets.length,minRequiredWidth:dense.targets.length*44,available:dense.dock.client[0],bad:dense.targets.filter(t=>!targetOk(t)).map(t=>({label:t.label,rect:t.rect,visible:t.visible,probeOK:t.probeOK})),scroll:dense.dock.scroll,client:dense.dock.client};
 row.assertions.denseTradeNoScrollAll44=denseEntered&&[dense.doc,dense.app,dense.table,dense.dock].every(fits)&&dense.targets.every(targetOk)&&dense.controls.every(t=>t.ink.contained)&&dense.targets.every((a,i)=>dense.targets.every((b,j)=>i===j||!overlap(a.rect,b.rect)));
 const expected=['Trade 1 = 1','Trade 1 + 1 = 2','Trade 2 = 2','Trade 1 + 1 + 2 = 4','Trade 2 + 2 = 4','Cancel trade'];
 row.assertions.denseAllChoicesAndHand=dense.sheet&&eq(dense.sheetLabels,expected)&&dense.hand.length===5&&dense.targets.some(t=>t.label==='Trade selected cards')&&dense.targets.some(t=>t.label==='Group sort');
 row.assertions.denseSuspendsOnlyInactive=dense.suspended.length===2&&dense.suspended.every(z=>z.inert&&z.hidden==='true'&&z.buttons===0&&z.visibility==='hidden')&&dense.cards.filter(c=>c.suspended).every(c=>!c.visible&&eq(c.rect.slice(2),cfg.art))&&dense.cards.filter(c=>!c.suspended).every(c=>c.visible);
 row.assertions.denseInk=dense.controls.every(t=>t.ink.contained)&&dense.seats.every(t=>t.statusInk.every(k=>k.contained))&&dense.text.every(t=>t.contained);
 let denseCancel=false;const outcomes={};
 if(await click('Cancel trade')){const s=await step('dense-cancel');denseCancel=!s.sheet&&!s.state.trade&&s.cards.every(c=>c.visible)&&eq(s.state.rack,[1,1,2,2,4]);}
 const expectedDiscard=[[1,1],[1,1,2],[2,2],[1,1,2,4],[2,2,4]];
 for(const [i,label] of expected.slice(0,5).entries()){
 await page.evaluate(()=>qa.denseTrade());const before=(await snap(page)).state.discard;
 if(await click('Trade cards')&&await click(label)){const s=await step('dense-commit-'+i);outcomes[label]=!s.sheet&&!s.state.trade&&s.cards.every(c=>c.visible)&&s.state.rack.length===5&&s.state.turn===1&&eq(s.state.discard.slice(before.length).sort((a,b)=>a-b),expectedDiscard[i]);}else outcomes[label]=false;
 }
 row.dense.outcomes=outcomes;
 await page.evaluate(()=>qa.denseTrade());let denseSelected=false;
 const beforeSelected=(await snap(page)).state.discard;
 if(await click('Trade cards')){
 const same=(await snap(page)).targets.filter(t=>t.label==='1 · Number');
 if(same.length===2&&same.every(targetOk)){
 for(const t of same)await page.mouse.click(t.rect[0]+t.rect[2]/2,t.rect[1]+t.rect[3]/2);
 if(await click('Trade selected cards')){const s=await step('dense-selected-commit');denseSelected=!s.sheet&&!s.state.trade&&s.cards.every(c=>c.visible)&&s.state.rack.length===5&&s.state.turn===1&&eq(s.state.discard.slice(beforeSelected.length),[1,1]);}
 }
 }
 row.assertions.denseSelectedActualCommit=denseSelected;row.assertions.denseCancelRestore=denseCancel;row.assertions.denseEveryChoiceActualCommit=Object.values(outcomes).length===5&&Object.values(outcomes).every(Boolean);
 const allStates=Object.values(row.steps),normalStates=allStates.filter(s=>!s.sheet);
 row.assertions.allNormalArtVisible=normalStates.every(s=>s.cards.every(c=>c.visible&&!c.suspended));
 row.assertions.headingFontRestored=allStates.every(s=>s.text.find(t=>t.label==='Sleeping Queens')?.font[0]==='11px'&&s.text.find(t=>t.label.includes('Your hand'))?.font[0]==='11px');
 row.assertions.allLabelsSingleLine=allStates.every(s=>s.cards.every(c=>c.ink.every(t=>t.ink.length===1)));
 row.assertions.liveHeadingTargetPreserved=allStates.every(s=>s.headingOwner==='card-hand-dock'&&s.headingText&&s.adapter&&s.duplicates===0);
 row.assertions.hotfixNameAndCue=human.headingText?.startsWith('Your turn')&&eq(human.activeName,['Rig196 Number'])&&opening.activeName.includes('Grandma Cake');
 row.assertions.allStateGuards=allStates.every(s=>[s.doc,s.app,s.table,s.dock].every(fits)&&s.cards.every(c=>eq(c.rect.slice(2),cfg.art)&&c.ink.every(t=>t.contained))&&s.seats.every(c=>c.statusInk.every(t=>t.contained))&&s.targets.every(targetOk)&&s.targets.every((a,i)=>s.targets.every((b,j)=>i===j||!overlap(a.rect,b.rect))));
 // Resize away/back on dense board without rerender. All actual
 // card/action nodes and callback identity must survive reparenting.
 await page.evaluate(()=>qa.denseTrade());await click('Trade cards');
 const beforeResize=await snap(page);
 await page.evaluate(()=>{window.qnodes=[...document.querySelectorAll('#screen-game button.special-face,#screen-game button.castle-action,.special-seat-status,#screen-game h3:not(.fg-queens-sheet-title)')];window.qcallbacks=qnodes.map(x=>x.onclick);});
 await page.setViewportSize({width:651,height:700});await page.waitForTimeout(180);
 row.resize={expanded:await page.evaluate(()=>({adapter:document.querySelector('#screen-game').hasAttribute('data-fg-queens-compact'),allNodes:qnodes.every((n,i)=>n.isConnected&&n.onclick===qcallbacks[i]),boardRestored:!document.querySelector('[data-fg-queens-suspended]'),allCollections:[...document.querySelectorAll('.special-seat')].every(n=>n.querySelector(':scope>.special-collection')),heading:document.querySelector('#card-hand-dock .stable-card-panel>h3')?.textContent,allDirect:[...document.querySelectorAll('#card-hand-dock .dock-controls button')].map(b=>b.textContent)}))};
 await page.setViewportSize({width:568,height:320});await page.waitForTimeout(180);
 row.resize.compact=await snap(page);
 row.resize.sameNodes=await page.evaluate(()=>qnodes.every((n,i)=>n.isConnected&&n.onclick===qcallbacks[i]));
 row.assertions.resizeKeepsIdentity=!row.resize.expanded.adapter&&row.resize.expanded.allNodes&&row.resize.expanded.boardRestored&&row.resize.expanded.allCollections&&row.resize.sameNodes;
 row.assertions.resizePreservesSheet=beforeResize.sheet&&row.resize.compact.sheet&&eq(beforeResize.sheetLabels,row.resize.expanded.allDirect)&&eq(beforeResize.sheetLabels,row.resize.compact.sheetLabels)&&eq(beforeResize.state,row.resize.compact.state);
 if(await click('Cancel trade'))row.assertions.resizeCancelCommit=!(await snap(page)).state.trade;
 // Actual keyboard and touch routes modeled public DOM. Check focus on real node.
 await page.evaluate(()=>qa.denseTrade());
 const sort=page.getByRole('button',{name:'Group sort',exact:true});
 await sort.focus();await page.keyboard.press('Enter');await page.waitForTimeout(80);
 row.assertions.keyboardSort=await sort.getAttribute('aria-pressed')==='true';await page.keyboard.press('Enter');await page.waitForTimeout(80);row.assertions.keyboardReset=await sort.getAttribute('aria-pressed')==='false';
 await page.evaluate(()=>qa.long());const long=await step('long-names');
 row.assertions.longFullNameAndPoints=long.seats[1].statusInk[0].label==='Cousin Alexandria Montgomery · 10 pts'&&long.seats[2].statusInk[0].label==='Grandmother Penelope Willowbrook · 30 pts';
 row.assertions.longStatusInk=long.seats.every(s=>s.statusInk.every(i=>i.contained));
 row.assertions.longStatusNoArtOverlap=long.seats.every(a=>long.cards.every(b=>!overlap(a.status,b.rect)));
 const everyState=Object.values(row.steps);
 row.assertions.headingStatusNoOverlap=everyState.every(s=>s.text.every((t,i)=>s.text.every((u,j)=>i===j||!overlap(t.rect,u.rect))&&s.seats.every(a=>!overlap(t.rect,a.status))));
 row.assertions.ownerBadgeNoArtOverlap=everyState.filter(s=>!s.sheet).every(s=>s.ownerLabels.every((u,i)=>s.ownerLabels.every((v,j)=>i===j||!overlap(u.rect,v.rect))&&s.cards.every(c=>!overlap(u.rect,c.rect))));
 row.assertions.longStatusAllCentered=long.seats.every(a=>a.statusTextCentered);
 row.assertions.longStatusTargets=long.targets.every(targetOk);
 } else row.assertions.denseTradeNoScrollAll44=false;
 }
 }catch(e){row.exception=String(e.stack||e);try{await page.screenshot({path:out+'/'+key+'-exception.png'})}catch{}}
 finally{report.cases.push(row);fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2));await context.close()}
 }
 }finally{await browser.close()}
 const c=report.cases.filter(x=>x.arm==='candidate');if(c.length!==1||c.some(x=>x.exception||x.errors.length||x.blocked.length||Object.values(x.assertions).some(v=>!v)))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
