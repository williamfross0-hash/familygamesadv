'use strict';
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const out='pr81-status-browser-evidence',origin='http://127.0.0.1:8765',url=origin+'/status-hotfix-isolated-qa.html';fs.mkdirSync(out,{recursive:true});
const report={scope:'Actual Chromium CSS/DOM synthetic representative status fixture only. User click-driven local/bot test controls, no actual game, account, family pack, auth bypass, production, or user profile. Precise fixture dimensions, not normal responsive layout acceptance.',tests:[],errors:[],started:new Date().toISOString()};
const modes=['classic','uno','monopoly','chickenfoot','yahtzee'],viewports=[[1920,975],[390,844],[568,320]];
const snap=page=>page.evaluate(()=>{
 const visible=e=>!!(e&&!e.hidden&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).display!=='none');
 const rect=e=>{let r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]};
 const seats=[...document.querySelectorAll('.probe-seat')].map(e=>{let r=e.getBoundingClientRect(),children=[...e.children].filter(visible),boxes=children.map(rect),bound=boxes.length?[Math.min(...boxes.map(b=>b[0])),Math.min(...boxes.map(b=>b[1])),Math.max(...boxes.map(b=>b[0]+b[2])),Math.max(...boxes.map(b=>b[1]+b[3]))]:null;return{id:e.dataset.probeSeat,text:e.innerText,rect:rect(e),boxes,bound,align:getComputedStyle(e).justifyContent,contentAlign:getComputedStyle(e).alignContent,grid:getComputedStyle(e).gridTemplateColumns,overflow:[e.scrollWidth,e.clientWidth,e.scrollHeight,e.clientHeight]}});
 return{mode:document.querySelector('#screen-game').dataset.pieceType,viewport:[innerWidth,innerHeight],document:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],seats,
 marks:[...document.querySelectorAll('[data-fg-hotfix-active-name]')].map(e=>({name:e.textContent,id:e.closest('.probe-seat')?.dataset.probeSeat,visible:visible(e),animation:getComputedStyle(e).animationName,textShadow:getComputedStyle(e).textShadow,opacity:getComputedStyle(e).opacity,rect:rect(e)})),
 slots:[...document.querySelectorAll('#turn-status-text,.tile-turn-label,.action-prompt')].map(e=>({text:e.textContent,visible:visible(e),rect:rect(e)})),guidance:document.querySelector('.probe-dock').innerText};
});
async function test(name,fn){try{let evidence=await fn();report.tests.push({name,ok:true,evidence});console.log('PASS',name)}catch(e){report.tests.push({name,ok:false,error:String(e.stack||e)});console.error('FAIL',name,String(e));process.exitCode=1}}
(async()=>{const browser=await chromium.launch({headless:false,args:['--no-sandbox','--disable-background-networking','--disable-sync']});
 try{const context=await browser.newContext({viewport:{width:1920,height:975}});await context.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());const page=await context.newPage();page.on('pageerror',e=>report.errors.push(String(e)));await page.goto(url);
 for(const [width,height] of viewports){await page.setViewportSize({width,height});
  for(const mode of modes){await page.locator('#probe-mode').selectOption(mode);
   for(const local of [true,false]){
    await page.locator(local?'#probe-local':'#probe-bot').click();await page.waitForTimeout(75);let state=await snap(page);const name=[width+'x'+height,mode,local?'local':'bot'].join('-');
    await page.screenshot({path:path.join(out,name+'.png'),fullPage:true});fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify(state,null,2));
    await test(name,async()=>{
     assert.equal(state.seats.length,2);assert.equal(state.marks.length,1);assert.equal(state.marks[0].id,local?'probe-local':'probe-bot');assert.ok(state.marks[0].visible);assert.equal(state.marks[0].animation,'fg-turn-name-glow');assert.equal(state.marks[0].opacity,'1');
     const status=state.slots.filter(x=>x.visible&&/^Your turn(?:$|[! .·:—])/i.test(x.text));assert.equal(status.length,local?1:0);if(mode==='uno'&&local)assert.ok(state.guidance.includes('Play a matching card or wild, or draw one.'));
     assert.ok(Math.abs(state.seats[0].rect[2]-state.seats[1].rect[2])<1);assert.ok(Math.abs(state.seats[0].rect[3]-state.seats[1].rect[3])<1);
     // Synthetic fixture grouping and overflow diagnostics: report deviations, never imply actual game geometry.
     return {state,centerOffset:state.seats.map(s=>s.bound?[(s.bound[0]+s.bound[2])/2-(s.rect[0]+s.rect[2]/2),(s.bound[1]+s.bound[3])/2-(s.rect[1]+s.rect[3]/2)]:null)}
    });
   }
  }
 }
 // Direct CSS media emulation supplements actual pixels only, not physical OS.
 await context.close();
 }finally{await browser.close();report.finished=new Date().toISOString();fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2))}
})().catch(e=>{report.errors.push(String(e.stack||e));fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));console.error(e);process.exitCode=1});
