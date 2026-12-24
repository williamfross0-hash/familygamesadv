const {chromium}=require('playwright'),fs=require('fs'),cp=require('child_process'),assert=require('assert/strict');
const out='rig240-queens-fit-v6b-native';fs.mkdirSync(out,{recursive:true});
const base='3ce61a89ddf3aaa33d8fccce05584eb130ca9b6c';
const old=cp.execFileSync('git',['show',base+':sleeping-queens-compact.css'],{encoding:'utf8'});
const report={scope:'Exact V5b versus V6b renderer with actual long trade prompt, h3 direct text and two default smileys; modeled encrypted outer shell, not actual encrypted runtime or physical devices',base,cases:[]};
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const overlap=(a,b)=>Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0])>.1&&Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1])>.1;
const inside=(a,b)=>a[0]>=b[0]-.15&&a[1]>=b[1]-.15&&a[0]+a[2]<=b[0]+b[2]+.15&&a[1]+a[3]<=b[1]+b[3]+.15;
function fits(b){return b.scroll[0]<=b.client[0]&&b.scroll[1]<=b.client[1]&&b.scroll.slice(2).every(x=>x===0)}
async function snap(page){return page.evaluate(()=>{
 const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],rect=e=>{const r=e.getBoundingClientRect();return[r.x,r.y,r.width,r.height]};
 const box=e=>({rect:rect(e),client:[e.clientWidth,e.clientHeight],scroll:[e.scrollWidth,e.scrollHeight,e.scrollLeft,e.scrollTop]});
 const d=q('#card-hand-dock'),a=q('#screen-game'),heading=q('#card-hand-dock .stable-card-panel>h3'),prompt=heading.querySelector('.action-prompt');
 const ink=e=>{const walk=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);let n,rows=[];while(n=walk.nextNode()){if(!n.textContent.trim())continue;const r=new Range();r.selectNodeContents(n);rows.push(...Array.from(r.getClientRects()).map(x=>[x.x,x.y,x.width,x.height]));}return rows;};
 const directInk=e=>[...e.childNodes].filter(n=>n.nodeType===3&&n.textContent.trim()).flatMap(n=>{const r=new Range();r.selectNodeContents(n);return [...r.getClientRects()].map(a=>[a.x,a.y,a.width,a.height]);});
 const row=q('.fg-queens-heading-row'),title=row?.querySelector('h3'),note=row?.querySelector('.special-note'),owned=q('.fg-queens-owned-strip');
 const hit=(e,x,y)=>{const n=document.elementFromPoint(x,y);return !!n&&e.contains(n);};
 const target=e=>{const r=rect(e),[x,y,w,h]=r;return {label:e.getAttribute('aria-label')||e.textContent,rect:r,center:hit(e,x+w/2,y+h/2),all:[[x+6,y+6],[x+w-6,y+6],[x+6,y+h-6],[x+w-6,y+h-6],[x+w/2,y+h/2]].every(p=>hit(e,...p))};};
 return {viewport:[innerWidth,innerHeight],active:a.hasAttribute('data-fg-queens-compact'),dock:box(d),app:box(a),doc:box(document.documentElement),table:box(q('#tabletop-area')),header:rect(q('#screen-game>header')),
 heading:rect(heading),primaryInk:directInk(heading),headingInk:ink(heading),row:row?rect(row):null,titleInk:title?ink(title):[],noteInk:note?ink(note):[],noteBox:note?box(note):null,ownedBox:owned?box(owned):null,titleText:title?.textContent??'',noteText:note?.textContent??'',headingOwner:heading.parentElement.parentElement.id,headingMarker:heading.hasAttribute('data-fg-queens-heading'),headingText:heading.textContent,prompt:rect(prompt),promptInk:ink(prompt),promptText:prompt.textContent,promptFont:getComputedStyle(prompt).fontSize,promptVisible:getComputedStyle(prompt).display!=='none'&&getComputedStyle(prompt).visibility==='visible'&&getComputedStyle(prompt).opacity==='1',
 seats:all('.special-seat-status').map(e=>({rect:rect(e),ink:ink(e),text:e.textContent})),
 mascots:all('.special-seat>.studio-pet[data-team="poke-smiley"]').map(e=>({rect:rect(e),portrait:rect(e.firstElementChild),owner:e.parentElement.dataset.backOwner,asset:e.querySelector('img').getAttribute('src'),loaded:e.querySelector('img').complete&&e.querySelector('img').naturalWidth>0})),
 card:all('#screen-game .special-face').map(e=>({label:e.querySelector('.special-label')?.textContent,rect:rect(e),hand:!!e.closest('#card-hand-dock')})),
 targets:all('#screen-game button').map(target),state:qa.state(),markers:[all('.fg-queens-heading-row').length,all('[data-fg-queens-heading]').length]};
 });}
async function run(browser,w,h,arm){
 const context=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,reducedMotion:'reduce'});
 const page=await context.newPage(),errors=[],blocked=[],steps={},key=arm+'-'+w+'x'+h;
 await context.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!=='http://127.0.0.1:8765')return r.abort();if(arm==='base'&&u.pathname==='/sleeping-queens-compact.css')return r.fulfill({status:200,contentType:'text/css',body:old});return r.continue()});
 page.on('pageerror',e=>errors.push(String(e)));
 try{
 const step=async(name,picture=true)=>{await page.waitForTimeout(180);await page.mouse.move(0,0);const s=steps[name]=await snap(page);if(picture)await page.screenshot({path:out+'/'+key+'-'+name+'.png'});return s;};
 const click=async label=>{const t=(await snap(page)).targets.find(x=>x.label===label);if(!t?.center){blocked.push(label);return false;}await page.mouse.click(t.rect[0]+t.rect[2]/2,t.rect[1]+t.rect[3]/2);return true;};
 await page.goto('http://127.0.0.1:8765/rig240-queens-actual-model.html?arm=candidate&fit=measured');await page.waitForFunction(()=>!!document.querySelector('.fg-hand-sorts button'));
 await step('opening');await page.evaluate(()=>qa.human());await step('shortNote');await page.evaluate(()=>qa.clearNote());await step('human');
 if(await click('Trade cards')){await step('trade');if(await click('Cancel trade'))await step('cancel');}
 await page.evaluate(()=>{window.fitNodes=[...document.querySelectorAll('#screen-game button,#card-hand-dock h3,#card-hand-dock .action-prompt,.special-seat-status,.studio-pet,.seat-portrait')];window.fitCallbacks=fitNodes.map(x=>x.onclick);});
 for(const [width,height,name] of [[651,700,'desktop'],[320,568,'portrait'],[567,320,'belowWidth'],[600,400,'aboveWidth'],[599,401,'aboveHeight']]){await page.setViewportSize({width,height});await step(name,false)}
 await page.setViewportSize({width:w,height:h});await step('return');
 const sameNodes=await page.evaluate(()=>fitNodes.every((n,i)=>n.isConnected&&n.onclick===fitCallbacks[i]));
 // Exercise one real public renderer number selection+trade callback.
 if(await click('Trade cards')){await step('tradeAgain',false);const card=(await snap(page)).targets.find(t=>/^[0-9]+ · Number$/.test(t.label));if(card&&await click(card.label)&&await click('Trade selected cards'))await step('committed');}
 await page.evaluate(()=>qa.threeTrade());await step('threeReady',false);if(await click('Trade cards')){await step('threeTrade');if(await click('Trade 4 + 6 = 10'))await step('threeCommit');}
 await page.evaluate(()=>qa.longNote());await step('longNote');await page.evaluate(()=>qa.clearNote());await step('longNoNote');await page.evaluate(()=>qa.bothNote());await step('bothNote');await page.evaluate(()=>qa.crowdedNote());await step('crowdedNote');
 return {arm,key,w,h,steps,sameNodes,errors,blocked};
 }catch(e){return {arm,key,w,h,steps,errors,blocked,exception:String(e.stack||e)}}
 finally{await context.close();}
}
(async()=>{const browser=await chromium.launch({headless:false});try{
 for(const [w,h] of [[568,320],[599,400]]){
  const b=await run(browser,w,h,'base'),c=await run(browser,w,h,'candidate'),checks={};
  const compact=['opening','shortNote','human','trade','cancel','return','tradeAgain','committed','threeReady','threeTrade','threeCommit','longNote','longNoNote','bothNote'],outs=['desktop','portrait','belowWidth','aboveWidth','aboveHeight'];
  const states=o=>compact.map(n=>o.steps[n]).filter(Boolean);
  checks.complete=states(b).length===compact.length&&states(c).length===compact.length&&outs.every(n=>b.steps[n]&&c.steps[n])&&b.steps.crowdedNote&&c.steps.crowdedNote&&!b.exception&&!c.exception&&!b.errors.length&&!c.errors.length&&!b.blocked.length&&!c.blocked.length;
  if(states(b).length===compact.length&&states(c).length===compact.length&&outs.every(n=>b.steps[n]&&c.steps[n])){
   const dual=s=>s.targets.filter(t=>['Trade selected cards','Cancel trade'].includes(t.label));
   // The exact V5b baseline already passes standard no-note; preserve its
   // known long-note failure as a positive causal reproduction (old V4
   // baseline threshold failure stays historical in Rig239 raw evidence).
   checks.baseLongNoteCollisionReproduced=(()=>{const s=b.steps.longNote;return s.noteInk.length>0&&s.primaryInk.length>1&&s.primaryInk.some(r=>s.seats.some(t=>overlap(r,t.rect))||s.mascots.some(m=>overlap(r,m.rect)));})();
   checks.baseTradeControlsFit=['trade','tradeAgain','threeTrade'].every(n=>{const s=b.steps[n],t=s.targets.filter(a=>a.label.startsWith('Trade selected')||a.label.startsWith('Cancel trade')||a.label.startsWith('Trade 4 + 6 ='));return t.length>=2&&t.every(x=>x.rect[2]===64&&x.rect[3]===44&&inside(x.rect,s.dock.rect)&&x.all);});
   checks.candidatePhysicalFit=states(c).every(s=>s.active&&[s.doc,s.app,s.table,s.dock].every(fits)&&s.app.rect[3]===h&&s.dock.rect[3]===48&&s.dock.client[1]===48&&s.dock.scroll[1]===48);
   checks.tradePairFullExtentAndHits=['trade','tradeAgain'].every(n=>{const s=c.steps[n],t=dual(s);return t.length===2&&t.every(x=>x.rect[2]===64&&x.rect[3]===44&&inside(x.rect,s.dock.rect)&&inside(x.rect,[0,0,w,h])&&x.all)&&Math.abs(t[0].rect[1]-t[1].rect[1])<.15&&!overlap(t[0].rect,t[1].rect);});
   const allHeadingInkFits=s=>{const [x,y,w,h]=s.row,first=[x,y,w,14],second=[x,y+14,w,14],allText=[...s.titleInk,...s.noteInk,...s.primaryInk,...s.promptInk],noteLane=[s.ownedBox.rect[0]+64,s.ownedBox.rect[1],s.ownedBox.rect[2]-128,48];return s.promptVisible&&s.headingMarker&&s.headingOwner==='card-hand-dock'&&s.primaryInk.every(r=>inside(r,second))&&s.promptInk.every(r=>inside(r,first))&&s.titleInk.every(r=>inside(r,first))&&(!s.noteInk.length||(s.noteBox&&eq(s.noteBox.rect,noteLane)&&fits(s.noteBox)&&s.noteInk.every(r=>inside(r,noteLane))))&&allText.every((r,i)=>allText.every((q,j)=>i===j||!overlap(r,q))&&s.seats.every(t=>!overlap(r,t.rect))&&s.mascots.every(m=>!overlap(r,m.rect))&&s.card.every(a=>!overlap(r,a.rect)));};
   checks.promptAndPrimaryInkInside=states(c).every(allHeadingInkFits);
   checks.titleSingleLine=states(c).every(s=>s.titleInk.length===1&&inside(s.titleInk[0],[s.row[0],s.row[1],s.row[2],14]));
   checks.standardHeadingInkFit=compact.filter(n=>!n.startsWith('long')&&!n.endsWith('Note')).every(n=>allHeadingInkFits(c.steps[n]));
   checks.longNoNoteHeadingFit=allHeadingInkFits(c.steps.longNoNote);
   checks.longWithNoteHeadingFit=allHeadingInkFits(c.steps.longNote);
   checks.shortAndBothOwnedNoteFit=allHeadingInkFits(c.steps.shortNote)&&allHeadingInkFits(c.steps.bothNote);
   checks.crowdedExcludedExactly=eq(b.steps.crowdedNote,c.steps.crowdedNote);
   checks.noNoteExact=compact.filter(n=>!n.endsWith('Note')&&n!=='longNoNote').concat('longNoNote').every(n=>eq(b.steps[n],c.steps[n]));
   checks.statusInkAndMascotSeparation=states(c).every(s=>s.seats.length===2&&s.seats.every(t=>eq(t.rect.slice(2),[110,36])&&t.ink.every(x=>inside(x,t.rect)))&&s.mascots.length===2&&s.mascots.every(m=>m.loaded&&inside(m.rect,[0,0,w,h])&&s.seats.every(t=>!overlap(m.rect,t.rect))&&s.card.every(x=>!overlap(x.rect,m.rect))&&[...s.headingInk,...s.titleInk,...s.noteInk].every(x=>!overlap(x,m.rect))));
   checks.artAndMascotSizesFrozen=compact.every(n=>{const x=c.steps[n],y=b.steps[n];return x.card.length===y.card.length&&x.card.every((a,i)=>eq(a.rect.slice(2),[46,48])&&a.label===y.card[i].label&&a.hand===y.card[i].hand&&inside(a.rect,[0,0,w,h]))&&x.mascots.every((m,i)=>eq([m.rect.slice(2),m.portrait.slice(2),m.asset,m.owner],[y.mascots[i].rect.slice(2),y.mascots[i].portrait.slice(2),y.mascots[i].asset,y.mascots[i].owner]));});
   checks.headerTableStatusTextUnchanged=compact.every(n=>eq([c.steps[n].table.rect,c.steps[n].header,c.steps[n].headingText,c.steps[n].promptText,c.steps[n].titleText,c.steps[n].noteText,c.steps[n].seats.map(t=>t.text)],[b.steps[n].table.rect,b.steps[n].header,b.steps[n].headingText,b.steps[n].promptText,b.steps[n].titleText,b.steps[n].noteText,b.steps[n].seats.map(t=>t.text)]));
   checks.allTargetsCenterAndDimensions=states(c).every(s=>s.targets.every(t=>t.center&&t.rect[2]>=44&&t.rect[3]>=44&&inside(t.rect,[0,0,w,h])));
   checks.tradeCancelAndCommitState=c.steps.trade.state.trade&&!c.steps.cancel.state.trade&&eq(c.steps.human.state.rack,c.steps.cancel.state.rack)&&!c.steps.committed.state.trade&&c.steps.committed.state.turn!==0&&!eq(c.steps.committed.state.rack,c.steps.cancel.state.rack)&&eq(c.steps.committed.state,b.steps.committed.state);
   checks.actualThreeActionVariant=!!c.steps.threeTrade&&!!c.steps.threeCommit&&(()=>{const s=c.steps.threeTrade,t=s.targets.filter(t=>['Trade selected cards','Trade 4 + 6 = 10','Cancel trade'].includes(t.label));return t.length===3&&t.every(x=>x.rect[2]===64&&x.rect[3]===44&&inside(x.rect,s.dock.rect)&&inside(x.rect,[0,0,w,h])&&x.all&&Math.abs(x.rect[1]-t[0].rect[1])<.15)&&t.every((x,i)=>t.every((y,j)=>i===j||!overlap(x.rect,y.rect)))&&[s.doc,s.app,s.table,s.dock].every(fits)&&!c.steps.threeCommit.state.trade&&c.steps.threeCommit.state.turn!==0&&c.steps.threeCommit.state.rack.length===5&&[s,c.steps.threeCommit].every(a=>a.card.every(x=>eq(x.rect.slice(2),[46,48])));})();
   checks.negativeExact=outs.every(n=>!b.steps[n].active&&!c.steps[n].active&&eq(b.steps[n],c.steps[n])&&eq(c.steps[n].markers,[0,0]));
   checks.resizeIdentity=b.sameNodes&&c.sameNodes&&eq(c.steps.cancel.state,c.steps.return.state)&&eq(c.steps.cancel.card,c.steps.return.card)&&eq(c.steps.cancel.mascots,c.steps.return.mascots);
  }
  report.cases.push({checks,base:b,candidate:c});fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2));
 }
 }finally{await browser.close();}
 assert(report.cases.every(x=>Object.values(x.checks).every(Boolean)),JSON.stringify(report.cases.map(x=>x.checks)));
})().catch(e=>{console.error(e);process.exitCode=1});
