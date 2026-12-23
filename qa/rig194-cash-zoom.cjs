const {chromium}=require('playwright');
const fs=require('fs');
(async()=>{
const browser=await chromium.launch({headless:false,args:['--no-sandbox']});
const report=[];fs.mkdirSync('rig194-cash',{recursive:true});
for(const [w,h,head] of [[320,568,115],[568,320,72],[651,700,115]])for(const mode of ['life','monopoly'])for(const scale of [null,.4,.71]) {
  const page=await browser.newPage({viewport:{width:w,height:h},reducedMotion:'reduce'});
  const scenario=mode==='life'?'career':'auction';
  const params={mode,count:8,phase:'early',header:head,scenario};
  if(scale)params.fitter=scale;
  let errors=[];page.on('pageerror',x=>errors.push(String(x)));
  await page.goto('http://127.0.0.1:8765/rig194-cash-v8.html?'+new URLSearchParams(params));
  await page.waitForFunction(()=>typeof window.runtimeSnap==='function');
  await page.waitForTimeout(180);
  const snap=()=>page.evaluate(()=>{
    const r=e=>{const s=getComputedStyle(e),b=e.getBoundingClientRect();return {rect:[b.x,b.y,b.width,b.height],zoom:e.currentCSSZoom,font:s.fontSize,scroll:[e.clientWidth,e.scrollWidth,e.clientHeight,e.scrollHeight]}}
    const q=s=>document.querySelector(s);
    return {screen:r(q('#screen-game')),table:r(q('#tabletop-area')),castle:r(q('#castle-table')),board:r(q('.estate-board')),seat:r(q('.fg-seat-name')),dock:r(q('#card-hand-dock')),buttons:[...document.querySelectorAll('.estate-actions button,.fg-cash-action-sheet[open] button')].filter(e=>!e.disabled).map(e=>({text:e.textContent.trim(),...r(e)})),floating:q('.fg-local-mascot')?r(q('.fg-local-mascot')):null,full:runtimeSnap()}
  });
  let before=await snap();
  const stem=[w,h,mode,scale||'native'].join('-');await page.screenshot({path:'rig194-cash/'+stem+'.png'});
  const opener=page.locator('.fg-cash-action-open');
  let selected=null;if(await opener.count()) {let box=await opener.boundingBox();await page.mouse.click(box.x+box.width/2,box.y+box.height/2);await page.waitForTimeout(80);selected=await snap();await page.screenshot({path:'rig194-cash/'+stem+'-sheet.png'});}
  report.push({width:w,height:h,header:head,mode,simulatedFitter:scale,before,sheet:selected,errors});
  await page.close();
}
await browser.close();
fs.writeFileSync('rig194-cash/zoom-report.json',JSON.stringify(report,null,2));
for(const x of report)console.log(x.width,x.mode,x.simulatedFitter,'board',x.before.board.rect.map(Math.round),'seat',x.before.seat.zoom,x.before.seat.font,'dock',x.before.dock.scroll,'opener',x.before.buttons.map(y=>[y.text,y.rect.map(Math.round)]),'sheet',x.sheet?.buttons.map(y=>[y.text,y.rect.map(Math.round)]),'errors',x.errors)
})().catch(e=>{console.error(e);process.exit(1)})
