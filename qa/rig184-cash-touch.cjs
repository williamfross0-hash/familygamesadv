'use strict';
const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const out='rig184-cash-touch-native-evidence',origin='http://127.0.0.1:8765';fs.mkdirSync(out,{recursive:true});
const report={scope:'Actual headed Chromium running exact public Life and Monopoly registered render callbacks, actual rule closures and same local mascot source slice; isolated synthetic state and public assets, not full menu/ordinary game. Independent cold documents.',pairs:[],errors:[]};
(async()=>{const browser=await chromium.launch({headless:false,args:['--no-sandbox','--disable-background-networking','--disable-sync']});
try{const ctx=await browser.newContext({viewport:{width:320,height:568},reducedMotion:'reduce',hasTouch:true});await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());const page=await ctx.newPage();page.on('pageerror',e=>report.errors.push(String(e)));
for(const [w,h,header,counts] of [[320,568,89,[7,8]],[568,320,37,[7,8]]])for(const mode of ['life','monopoly'])for(const count of counts)for(const scenario of (mode==='life'?['career','home','wedding','family']:['buy','auction','manage','debt'])){
const phase='early';
const id=[w+'x'+h,mode,count,scenario].join('-'),pair={id};await page.setViewportSize({width:w,height:h});
for(const arm of ['baseline','candidate']){await page.goto(origin+'/rig184-cash-runtime-'+arm+'.html?'+new URLSearchParams({mode,count,phase,header,scenario}),{waitUntil:'load'});await page.waitForFunction(()=>window.runtimeSnap&&runtimeSnap().actualSpaces>0,{},{timeout:15000});await page.waitForFunction(()=>[...document.querySelectorAll('.estate-token')].every(x=>x.classList.contains('fg-cutout')),{},{timeout:15000});await page.waitForTimeout(120);const snap=await page.evaluate(()=>runtimeSnap());if(snap.seats.length!==count||!snap.imageDecoded||!snap.board?.[2]||!snap.actualSpaces)throw Error('invalid positive layout '+id);
const before={snap,first:await page.evaluate(()=>({dom:window.firstDom,raf:window.firstRaf}))};
await page.screenshot({path:path.join(out,id+'-'+arm+'.png')});
let actions=snap.actions;
if(arm==='candidate'&&await page.locator('.fg-cash-action-open').count()){
 const trigger=snap.actions.find(x=>x.label.startsWith('Choose action'));
 if(trigger?.centerHit){
  await page.touchscreen.tap(trigger.rect[0]+trigger.rect[2]/2,trigger.rect[1]+trigger.rect[3]/2);
  await page.waitForTimeout(60);
  before.sheet={pages:[],expected:Number(trigger.label.match(/\d+/)[0])};
  for(let i=0;i<30;i++){
   let z=await page.evaluate(()=>{const d=document.querySelector('.fg-cash-action-sheet'),r=e=>{let b=e.getBoundingClientRect();return[b.x,b.y,b.width,b.height]},a=[...d.querySelectorAll('.fg-cash-action-sheet-list>button')].map(e=>{let q=r(e),h=document.elementFromPoint(q[0]+q[2]/2,q[1]+q[3]/2);return {label:e.textContent,rect:q,centerHit:h===e||e.contains(h)}});return {actions:a,rect:r(d),controls:[...d.querySelectorAll('.fg-cash-action-sheet-nav>button')].map(e=>{const q=r(e),h=document.elementFromPoint(q[0]+q[2]/2,q[1]+q[3]/2);return {label:e.textContent,disabled:e.disabled,rect:q,hit:h===e||e.contains(h)}}),extent:[d.clientWidth,d.scrollWidth,d.clientHeight,d.scrollHeight]}});
   before.sheet.pages.push(z);
   await page.screenshot({path:path.join(out,id+'-candidate-sheet-'+i+'.png')});
   const next=page.getByRole('button',{name:'Next',exact:true});
   if(await next.isDisabled())break;
   await next.tap();
  }
  const previous=page.getByRole('button',{name:'Previous',exact:true});
  while(!await previous.isDisabled())await previous.tap();
  before.cancelled=false;const cancel=page.getByRole('button',{name:'Cancel',exact:true});await cancel.tap();before.cancelled=await page.evaluate(()=>!document.querySelector('.fg-cash-action-sheet').open&&document.activeElement.classList.contains('fg-cash-action-open')&&runtimeSnap().history.length===0);
  await page.touchscreen.tap(trigger.rect[0]+trigger.rect[2]/2,trigger.rect[1]+trigger.rect[3]/2);await page.waitForTimeout(30);
  const nextPage=page.getByRole('button',{name:'Next',exact:true});while(!await nextPage.isDisabled())await nextPage.tap();actions=before.sheet.pages.at(-1).actions.slice().reverse();
 }
}
const btn=actions.find(x=>x.centerHit);
if(btn){await page.touchscreen.tap(btn.rect[0]+btn.rect[2]/2,btn.rect[1]+btn.rect[3]/2);await page.waitForTimeout(125);before.after=await page.evaluate(()=>runtimeSnap());await page.screenshot({path:path.join(out,id+'-'+arm+'-clicked.png')})}
pair[arm]=before;
}
report.pairs.push(pair);fs.writeFileSync(path.join(out,id+'.json'),JSON.stringify(pair,null,2));console.log(id,'baseline',pair.baseline.snap.actions.map(x=>x.centerHit),'candidate',pair.candidate.snap.actions.map(x=>x.centerHit),'trusted actions',pair.candidate.after?.history?.length??0)
}await ctx.close()}finally{await browser.close();fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2))}
})().catch(e=>{report.errors.push(String(e.stack||e));fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));console.error(e);process.exitCode=1})
