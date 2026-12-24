const {chromium}=require('playwright'),fs=require('fs');
const assert=require('node:assert/strict');
const out='rig223-queens-native';fs.mkdirSync(out,{recursive:true});
const r={scope:'native exact public renderer, CSS and drag; modeled encrypted shell/bridge, scale frozen; no genuine app pass',cases:[],errors:[]};
async function snap(page){
 return page.evaluate(()=>{
   const q=s=>document.querySelector(s),rect=e=>{const a=e.getBoundingClientRect();return [a.x,a.y,a.width,a.height]},all=s=>[...document.querySelectorAll(s)];
   const dock=q('#card-hand-dock'),panel=q('.stable-card-panel'),d=dock.getBoundingClientRect();
   const buttons=all('#card-hand-dock .castle-action').map(e=>{let [x,y,w,h]=rect(e);const pts=[[.15,.15],[.5,.5],[.85,.85]];return {label:e.textContent,rect:[x,y,w,h],within:x>=d.left&&x+w<=d.right+.1&&y>=d.top&&y+h<=d.bottom+.1,hit:pts.every(([a,b])=>e.contains(document.elementFromPoint(x+w*a,y+h*b)))}})
   return {dock:rect(dock),panel:rect(panel),client:[dock.clientWidth,dock.clientHeight],scroll:[dock.scrollWidth,dock.scrollHeight,dock.scrollTop,dock.scrollLeft],overflow:getComputedStyle(dock).overflow,gutter:getComputedStyle(dock).scrollbarGutter,display:getComputedStyle(panel).display,art:all('#screen-game .special-face').map(rect),labels:all('.special-seat-status').map(rect),free:all('[data-fg-status-free]').length,buttons,phase:qa.state()};
 });
}
const equalArt=(a,b)=>JSON.stringify(a.art)===JSON.stringify(b.art),sizeArt=(a,b)=>JSON.stringify(a.art.map(x=>x.slice(2)))===JSON.stringify(b.art.map(x=>x.slice(2)));
(async()=>{
 const browser=await chromium.launch({headless:false});
 try{
 for(const cfg of [{width:1920,height:975,seats:2},{width:1280,height:750,seats:5}]){
 for(const arm of ['baseline','candidate']){
  const context=await browser.newContext({viewport:{width:cfg.width,height:cfg.height},deviceScaleFactor:1,reducedMotion:'reduce'});
  await context.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:8765/')?route.continue():route.abort());
  const page=await context.newPage(),key=arm+'-'+cfg.width+'x'+cfg.height+'-'+cfg.seats,errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  const row={key,arm,cfg,errors,steps:{},assertions:{}};
  try{
   await page.goto('http://127.0.0.1:8765/rig223-queens.html?arm='+arm+'&seats='+cfg.seats);
   await page.waitForFunction(()=>document.querySelector('.fg-hand-sorts')&&document.querySelector('.special-seat-status strong[data-fg-status-handle]'));
   const step=async name=>{await page.waitForTimeout(160);await page.mouse.move(1,1);const s=await snap(page);row.steps[name]=s;await page.screenshot({path:out+'/'+key+'-'+name+'.png'});return s};
   const initial=await step('initial');
   const handles=page.locator('.special-seat-status strong[data-fg-status-handle]');
   const drag=async(i,x,y)=>{const b=await handles.nth(i).boundingBox();await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down();await page.mouse.move(x,y,{steps:12});await page.mouse.up()};
   await drag(1,cfg.width*.72,cfg.height*.64);const moved=await step('opponent-dragged');
   await drag(0,cfg.width*.23,cfg.height*.58);const both=await step('both-dragged');
   await handles.nth(1).dblclick();const opponentReset=await step('opponent-reset');
   await handles.nth(0).dblclick();const reset=await step('both-reset');
   row.assertions={artCount:initial.art.length===17,dragArt:equalArt(initial,moved)&&equalArt(initial,both),gutter:initial.client[0]===moved.client[0]&&moved.client[0]===both.client[0],independent:JSON.stringify(initial.labels[0])===JSON.stringify(moved.labels[0])&&JSON.stringify(initial.labels[1])!==JSON.stringify(moved.labels[1])&&JSON.stringify(both.labels[0])===JSON.stringify(opponentReset.labels[0])&&JSON.stringify(initial.labels[1])===JSON.stringify(opponentReset.labels[1]),resetArt:equalArt(initial,reset),resetLabels:JSON.stringify(initial.labels)===JSON.stringify(reset.labels)};
   // Only click controls known fully visible; no locator auto-scroll as a workaround.
   const click=async label=>{const now=await snap(page),b=now.buttons.find(x=>x.label===label);if(!b?.within||!b?.hit)return false;await page.mouse.click(b.rect[0]+b.rect[2]/2,b.rect[1]+b.rect[3]/2);return true};
   if(await click('Trade cards')){
      const trade=await step('trade');
      row.assertions.tradeSize=sizeArt(initial,trade);
      row.assertions.tradeAllControls=trade.buttons.every(x=>x.within&&x.hit);
      if(await click('Cancel trade')){
       const cancel=await step('cancel');row.assertions.cancel=cancel.phase.phase==='Play a card or trade'&&sizeArt(initial,cancel)&&cancel.phase.discard.length===0;
       if(await click('Trade cards')){
        // real FGDrag selection & public specialGroup rule path; no direct state changes.
        await page.locator('#card-hand-dock .special-face').nth(3).click();await page.locator('#card-hand-dock .special-face').nth(4).click();await step('selected-pair');
        if(await click('Trade selected cards')){const done=await step('traded');row.assertions.group=done.phase.turn===1&&done.phase.discard.join(',')==='8,8'&&done.phase.rack.length===5&&sizeArt(initial,done)}else row.assertions.group=false;
       }
      }else row.assertions.cancel=false;
   }else row.assertions.tradeSize=false;
   row.assertions.initialControls=initial.buttons.every(x=>x.within&&x.hit);
   row.assertions.noDockScroll=Object.values(row.steps).every(s=>s.scroll[0]<=s.client[0]+1&&s.scroll[1]<=s.client[1]+1&&s.scroll[2]===0&&s.scroll[3]===0);
  }catch(e){row.exception=String(e.stack||e);r.errors.push(row.exception)}
  finally{r.cases.push(row);fs.writeFileSync(out+'/report.json',JSON.stringify(r,null,2));await context.close()}
 }
 }
 }finally{await browser.close()}
 const candidates=r.cases.filter(c=>c.arm==='candidate');if(candidates.length!==2||candidates.some(c=>c.exception||c.errors.length||Object.values(c.assertions).some(x=>!x)||!c.assertions.group))process.exitCode=1;
})().catch(e=>{console.error(e);r.errors.push(String(e.stack||e));fs.writeFileSync(out+'/report.json',JSON.stringify(r,null,2));process.exitCode=1});
