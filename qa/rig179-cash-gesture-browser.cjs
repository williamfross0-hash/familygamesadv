'use strict';
const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const out='rig179-cash-gesture-native-evidence',origin='http://127.0.0.1:8765';fs.mkdirSync(out,{recursive:true});
const report={scope:'Actual headed Chromium trusted mouse pointer and keyboard events with exact source-leased mascot-pokes bindMascotDrag, visitPose, shop-studio local anchor slice, and status-drag.js. Synthetic board and data, no real gameplay, paid/wide teams or actual hardware. Browser action outcomes separate from geometric acceptance.',pairs:[],errors:[]};
const same=(a,b,t=.5)=>a&&b&&a.length===b.length&&a.every((x,i)=>Math.abs(x-b[i])<=t);
const local=s=>s.seats.find(e=>e.local);
const center=r=>[r[0]+r[2]/2,r[1]+r[3]/2];
const physicalSame=(a,b)=>same(a.board,b.board)&&a.seats.every((e,i)=>same(e.rect,b.seats[i].rect)&&same(e.token,b.seats[i].token)&&e.bills.length===b.seats[i].bills.length&&e.bills.every((x,j)=>same(x.rect,b.seats[i].bills[j].rect)));
const textSame=(a,b)=>a.seats.every((e,i)=>e.text.every((x,j)=>same(x.rect,b.seats[i].text[j].rect)));
(async()=>{const browser=await chromium.launch({headless:false,args:['--no-sandbox','--disable-background-networking','--disable-sync']});
try{
 const ctx=await browser.newContext({viewport:{width:320,height:568},reducedMotion:'reduce'});await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
 const page=await ctx.newPage();page.on('pageerror',e=>report.errors.push(String(e)));
 const profiles=[{w:320,h:568,header:89,scale:1},{w:568,h:320,header:33,scale:1},{w:650,h:844,header:89,scale:1},{w:651,h:844,header:89,scale:1},{w:768,h:1024,header:125,scale:1},{w:1024,h:768,header:50,scale:.750733},{w:1920,h:975,header:76,scale:1}];
 for(const z of profiles)for(const mode of ['life','monopoly'])for(const count of [2,8]){
  const id=[z.w+'x'+z.h,z.scale,mode,count].join('-'),pair={id,case:{...z,mode,count}};
  await page.setViewportSize({width:z.w,height:z.h});
  for(const type of ['baseline','candidate']){
   const q=new URLSearchParams({mode,count,late:1,scale:z.scale,header:z.header});
   await page.goto(origin+'/status-cash-wide-'+type+'.html?'+q,{waitUntil:'load'});
   await page.evaluate(()=>{localStorage.removeItem('fg-local-mascot-positions');for(const key of Object.keys(mascotPositions))delete mascotPositions[key];syncLocalMascots()});
   await page.waitForFunction(()=>[...document.querySelectorAll('.fg-table-seat .estate-token')].every(x=>x.classList.contains('fg-cutout')),{},{timeout:15000});
   await page.waitForTimeout(80);const snap=()=>page.evaluate(()=>cashSnap());const before=await snap();
   const hit=await page.evaluate(()=>{const el=document.querySelector('.fg-local-mascot'),r=el.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !!h?.closest('.fg-local-mascot')});
   const p=center(before.floating),dest=[Math.min(z.w-30,p[0]+Math.round(z.w*.25)),Math.max(30,p[1]-Math.round(z.h*.2))];
   await page.mouse.move(...p);await page.mouse.down();await page.mouse.move(...dest,{steps:8});await page.mouse.up();await page.waitForTimeout(80);const moved=await snap();
   const pointerMoved=hit&&same(center(moved.floating),dest,1)&&same(moved.floating.slice(2),before.floating.slice(2))&&physicalSame(before,moved)&&textSame(before,moved);
   await page.evaluate(({mode,count})=>fixture(mode,count,true,false,'isolated-a'),{mode,count});await page.waitForTimeout(100);const redraw=await snap();
   const pointerPersists=same(redraw.floating,moved.floating)&&physicalSame(before,redraw);
   await page.mouse.dblclick(...center(redraw.floating),{delay:55});await page.waitForTimeout(80);const reset=await snap();
   const resetWorks=same(reset.floating,before.floating)&&physicalSame(before,reset);
   await page.locator('.fg-local-mascot').focus();await page.keyboard.press('ArrowRight');await page.waitForTimeout(40);const keyboard=await snap();
   const keyboardWorks=Math.abs(keyboard.floating[0]-reset.floating[0]-8)<=1&&same(keyboard.floating.slice(1),reset.floating.slice(1),1);
   await page.mouse.dblclick(...center(keyboard.floating),{delay:55});await page.waitForTimeout(70);const finalReset=await snap();
   const result={before,moved,redraw,reset,keyboard,finalReset,hit,pointerMoved,pointerPersists,resetWorks,keyboardWorks,keyboardReset:same(finalReset.floating,before.floating),statusDrag:'viewport ineligible'};
   if(z.w>=1024){
    const hitText=await page.evaluate(()=>{const el=document.querySelector('.fg-table-seat[data-local-seat]>.fg-seat-name strong[data-fg-status-handle]');if(!el)return null;const r=el.getBoundingClientRect();for(const a of [.2,.5,.8]){const x=r.x+r.width*a,y=r.y+r.height/2;if(document.elementFromPoint(x,y)?.closest('[data-fg-status-handle]'))return [x,y]}return null;});
    if(hitText){const target=[Math.min(z.w-40,hitText[0]+120),Math.max(40,hitText[1]-60)];await page.mouse.move(...hitText);await page.mouse.down();await page.mouse.move(...target,{steps:10});await page.mouse.up();await page.waitForTimeout(100);const textMoved=await snap();
     await page.evaluate(({mode,count})=>fixture(mode,count,true,false,'isolated-a'),{mode,count});await page.waitForTimeout(100);const textRedraw=await snap();
     await page.screenshot({path:path.join(out,id+'-'+type+'-status-moved.png')});
     await page.evaluate(({mode,count})=>fixture(mode,count,true,false,'isolated-next'),{mode,count});await page.waitForTimeout(110);const textReset=await snap();
     result.statusDrag={hitText,target,textMoved,textRedraw,textReset,threeGhosts:textMoved.ghost.length===3,physicalUnchanged:physicalSame(finalReset,textMoved)&&same(finalReset.floating,textMoved.floating),ghostPersists:textMoved.ghost.length===3&&textRedraw.ghost.length===3&&textMoved.ghost.every((g,i)=>same(g,textRedraw.ghost[i],1)),roomReset:textReset.ghost.length===0&&physicalSame(finalReset,textReset)&&same(finalReset.floating,textReset.floating)};
    }else result.statusDrag='hit missing';
   }
   if(type==='candidate'&&(z.w===651||z.w===320||z.w===1920)){await page.screenshot({path:path.join(out,id+'-'+type+'-reset.png')});}
   pair[type]=result;
  }
  report.pairs.push(pair);fs.writeFileSync(path.join(out,id+'.json'),JSON.stringify(pair,null,2));
  console.log(id,JSON.stringify(Object.fromEntries(['baseline','candidate'].map(t=>[t,{pointer:pair[t].pointerMoved,redraw:pair[t].pointerPersists,reset:pair[t].resetWorks,key:pair[t].keyboardWorks,keyReset:pair[t].keyboardReset,status:typeof pair[t].statusDrag==='object'?{ghosts:pair[t].statusDrag.threeGhosts,physical:pair[t].statusDrag.physicalUnchanged,redraw:pair[t].statusDrag.ghostPersists,reset:pair[t].statusDrag.roomReset}:pair[t].statusDrag}]))));
 }
 await ctx.close();
}finally{await browser.close();fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2))}
})().catch(e=>{report.errors.push(String(e.stack||e));fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));console.error(e);process.exitCode=1});
