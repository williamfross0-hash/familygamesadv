const {chromium}=require('playwright'),fs=require('fs'),cp=require('child_process'),assert=require('assert/strict');
const out='rig237-queens-fit-native';fs.mkdirSync(out,{recursive:true});
const base='e7e8f7c6deefa6d9b7a812268a51599cb0c49265';
const old=Object.fromEntries(['sleeping-queens-compact.js','sleeping-queens-compact.css'].map(f=>[f,cp.execFileSync('git',['show',base+':'+f],{encoding:'utf8'})]));
const report={scope:'Paired exact public renderer in modeled actual 110.234375px header, transparent 1px top border, 2 players; not encrypted actual runtime or physical device',base,cases:[]};
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const overlap=(a,b)=>Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0])>.1&&Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1])>.1;
async function snap(page){return page.evaluate(()=>{
 const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],rect=e=>{const r=e.getBoundingClientRect();return[r.x,r.y,r.width,r.height]};
 const box=e=>({rect:rect(e),client:[e.clientWidth,e.clientHeight],scroll:[e.scrollWidth,e.scrollHeight,e.scrollLeft,e.scrollTop]});
 const d=q('#card-hand-dock'),a=q('#screen-game'),cs=getComputedStyle(d),heading=q('#card-hand-dock .stable-card-panel>h3'),row=q('.fg-queens-heading-row');
 const inside=(r,b)=>r[0]>=b[0]-.1&&r[1]>=b[1]-.1&&r[0]+r[2]<=b[0]+b[2]+.1&&r[1]+r[3]<=b[1]+b[3]+.1;
 const ink=e=>{const r=new Range();r.selectNodeContents(e);return [...r.getClientRects()].map(x=>[x.x,x.y,x.width,x.height])};
 const h=rect(heading),hr=row&&rect(row);
 return {viewport:[innerWidth,innerHeight],active:a.hasAttribute('data-fg-queens-compact'),dock:box(d),app:box(a),doc:box(document.documentElement),
 table:box(q('#tabletop-area')),header:rect(q('#screen-game>header')),border:[cs.borderTopWidth,cs.borderTopColor,cs.paddingTop,cs.boxSizing],heading:h,headingOwner:heading.parentElement.parentElement.id,headingMarker:heading.hasAttribute('data-fg-queens-heading'),headingText:heading.textContent,headingInk:ink(heading),headingInkInside:ink(heading).every(r=>inside(r,h)),row:hr,headingInsideRow:hr&&inside(h,hr),
 seats:all('.special-seat-status').map(rect),card:all('#screen-game .special-face').map(e=>({label:e.querySelector('.special-label')?.textContent,rect:rect(e),hand:!!e.closest('#card-hand-dock')})),
 targets:all('#screen-game button').map(e=>{const r=rect(e),hit=document.elementFromPoint(r[0]+r[2]/2,r[1]+r[3]/2);return {label:e.getAttribute('aria-label')||e.textContent,rect:r,hit:!!hit&&e.contains(hit)}}),
 state:qa.state(),markers:[all('.fg-queens-heading-row').length,all('[data-fg-queens-heading]').length]};
 });}
const fits=b=>b.scroll[0]<=b.client[0]&&b.scroll[1]<=b.client[1]&&b.scroll.slice(2).every(x=>x===0);
async function run(browser,w,h,arm){
 const context=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,reducedMotion:'reduce'});
 const page=await context.newPage(),errors=[],blocked=[],steps={},key=arm+'-'+w+'x'+h;
 await context.route('**/*',r=>{
   const url=new URL(r.request().url()),f=url.pathname.slice(1);
   if(url.origin!=='http://127.0.0.1:8765')return r.abort();
   if(arm==='base'&&Object.hasOwn(old,f))return r.fulfill({status:200,contentType:f.endsWith('.css')?'text/css':'application/javascript',body:old[f]});
   return r.continue();
 });
 page.on('pageerror',e=>errors.push(String(e)));
 try {
 const step=async(name,picture=true)=>{await page.waitForTimeout(150);await page.mouse.move(0,0);const s=await snap(page);steps[name]=s;if(picture)await page.screenshot({path:out+'/'+key+'-'+name+'.png'});return s;};
 const click=async label=>{const t=(await snap(page)).targets.find(x=>x.label===label);if(!t?.hit){blocked.push(label);return false;}await page.mouse.click(t.rect[0]+t.rect[2]/2,t.rect[1]+t.rect[3]/2);return true;};
 await page.goto('http://127.0.0.1:8765/rig234-queens-adapter.html?arm=candidate&fit=measured');await page.waitForFunction(()=>!!document.querySelector('.fg-hand-sorts button'));
 await step('opening');await page.evaluate(()=>qa.human());await step('human');
 if(await click('Trade cards')){await step('trade');if(await click('Cancel trade'))await step('cancel');}
 await page.evaluate(()=>{window.fitNodes=[...document.querySelectorAll('#screen-game button,#card-hand-dock h3,.special-seat-status')];window.fitCallbacks=fitNodes.map(x=>x.onclick);});
 for(const [width,height,name] of [[651,700,'desktop'],[320,568,'portrait'],[567,320,'belowWidth'],[600,400,'aboveWidth'],[599,401,'aboveHeight']]){
  await page.setViewportSize({width,height});await step(name,false);
 }
 await page.setViewportSize({width:w,height:h});await step('return');
 const sameNodes=await page.evaluate(()=>fitNodes.every((n,i)=>n.isConnected&&n.onclick===fitCallbacks[i]));
 return {arm,key,w,h,steps,sameNodes,errors,blocked};
 }catch(e){return {arm,key,w,h,steps,errors,blocked,exception:String(e.stack||e)}}
 finally{await context.close();}
}
(async()=>{const browser=await chromium.launch({headless:false});try{
 for(const [w,h] of [[568,320],[599,400]]){
  const b=await run(browser,w,h,'base'),c=await run(browser,w,h,'candidate'),checks={};
  const compact=['opening','human','trade','cancel','return'],outs=['desktop','portrait','belowWidth','aboveWidth','aboveHeight'];
  const states=o=>compact.map(n=>o.steps[n]).filter(Boolean);
  checks.complete=states(b).length===5&&states(c).length===5&&outs.every(n=>b.steps[n]&&c.steps[n])&&!b.exception&&!c.exception&&!b.errors.length&&!c.errors.length&&!b.blocked.length&&!c.blocked.length;
  if(checks.complete){
   checks.exactBaseRepro=states(b).every(s=>s.active&&s.border[0]==='1px'&&s.border[1]==='rgba(0, 0, 0, 0)'&&s.dock.client[1]===47&&s.dock.scroll[1]===48&&s.app.scroll[1]===h+1&&s.seats.some(t=>overlap(s.heading,t)));
   checks.transparentPixelReclaimed=states(c).every(s=>s.active&&s.border[0]==='0px'&&s.border[1]===b.steps.opening.border[1]&&s.dock.client[1]===48&&s.dock.scroll[1]===48&&s.dock.rect[3]===48);
   checks.noScroll=states(c).every(s=>[s.doc,s.app,s.table,s.dock].every(fits)&&s.app.rect[3]===h);
   checks.headingWithinRowAndClear=states(c).every(s=>s.headingInsideRow&&s.headingInkInside&&s.headingMarker&&s.headingOwner==='card-hand-dock'&&s.seats.every(t=>!overlap(s.heading,t)));
   checks.artFrozen=compact.every(n=>c.steps[n].card.length===17&&b.steps[n].card.length===17&&c.steps[n].card.every((x,i)=>{const y=b.steps[n].card[i];return x.rect[2]===46&&x.rect[3]===48&&x.rect[1]+x.rect[3]<=h&&x.label===y.label&&x.hand===y.hand&&eq(x.rect,[y.rect[0],y.rect[1]-(x.hand?1:0),46,48]);}));
   checks.tableHeaderAndSeatsUnchanged=compact.every(n=>eq([c.steps[n].table.rect,c.steps[n].header,c.steps[n].seats],[b.steps[n].table.rect,b.steps[n].header,b.steps[n].seats]));
   checks.targets44=states(c).every(s=>s.targets.every(t=>t.hit&&t.rect[2]>=44&&t.rect[3]>=44));
   checks.tradeCancel=c.steps.trade.state.trade&&!c.steps.cancel.state.trade&&eq(c.steps.human.state.rack,c.steps.cancel.state.rack);
   checks.negativeExact=outs.every(n=>!b.steps[n].active&&!c.steps[n].active&&eq(b.steps[n],c.steps[n])&&eq(c.steps[n].markers,[0,0]));
   checks.resizeIdentity=b.sameNodes&&c.sameNodes&&eq(c.steps.cancel.state,c.steps.return.state)&&eq(c.steps.cancel.card,c.steps.return.card);
  }
  report.cases.push({checks,base:b,candidate:c});fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2));
 }
 }finally{await browser.close();}
 assert(report.cases.every(x=>Object.values(x.checks).every(Boolean)),JSON.stringify(report.cases.map(x=>x.checks)));
})().catch(e=>{console.error(e);process.exitCode=1});
