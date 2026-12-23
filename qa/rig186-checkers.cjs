'use strict';
const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const out='rig186-checkers-native-evidence',origin='http://127.0.0.1:8765';fs.mkdirSync(out,{recursive:true});
const report={scope:'Actual headed Chromium running exact public Checkers registered render callbacks, actual rule closures and same local mascot source slice; isolated synthetic state and public assets, not full menu/ordinary game. Independent cold documents.',pairs:[],errors:[]};
(async()=>{const browser=await chromium.launch({headless:false,args:['--no-sandbox','--disable-background-networking','--disable-sync']});
try{const ctx=await browser.newContext({viewport:{width:320,height:568},reducedMotion:'reduce'});await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());const page=await ctx.newPage();page.on('pageerror',e=>report.errors.push(String(e)));
for(const [w,h,header,counts] of [[320,568,89,[2]],[359,740,89,[2]],[568,320,37,[2]],[390,844,89,[2]],[651,700,89,[2]],[1024,768,89,[2]],[1920,975,89,[2]]])for(const mode of ['checkers'])for(const count of counts)for(const phase of ['early']){
const id=[w+'x'+h,mode,count,phase].join('-'),pair={id};await page.setViewportSize({width:w,height:h});
for(const arm of ['baseline','candidate']){await page.goto(origin+'/rig186-checkers-'+arm+'.html?'+new URLSearchParams({mode,count,phase,header}),{waitUntil:'load'});await page.waitForFunction(()=>window.runtimeSnap&&runtimeSnap().actualSpaces>0,{},{timeout:15000});await page.waitForFunction(()=>[...document.querySelectorAll('.estate-token')].every(x=>x.classList.contains('fg-cutout')),{},{timeout:15000});await page.waitForTimeout(120);const snap=await page.evaluate(()=>runtimeSnap());if(snap.seats.length!==count||!snap.imageDecoded||!snap.board?.[2]||!snap.actualSpaces)throw Error('invalid positive layout '+id);
const before={snap,first:await page.evaluate(()=>({dom:window.firstDom,raf:window.firstRaf}))};
await page.screenshot({path:path.join(out,id+'-'+arm+'.png')});
const btn=snap.actions.find(x=>x.centerHit&&x.cls.includes('strategy-source'));
if(btn){await page.mouse.click(btn.rect[0]+btn.rect[2]/2,btn.rect[1]+btn.rect[3]/2);await page.waitForTimeout(120);before.selected=await page.evaluate(()=>runtimeSnap());await page.screenshot({path:path.join(out,id+'-'+arm+'-selected.png')});const target=before.selected.actions.find(x=>x.centerHit&&x.cls.includes('disc-legal'));if(target){await page.mouse.click(target.rect[0]+target.rect[2]/2,target.rect[1]+target.rect[3]/2);await page.waitForTimeout(150);before.after=await page.evaluate(()=>runtimeSnap());await page.screenshot({path:path.join(out,id+'-'+arm+'-clicked.png')})}}

pair[arm]=before;
}
report.pairs.push(pair);fs.writeFileSync(path.join(out,id+'.json'),JSON.stringify(pair,null,2));console.log(id,'baseline',pair.baseline.snap.actions.map(x=>x.centerHit),'candidate',pair.candidate.snap.actions.map(x=>x.centerHit),'trusted actions',pair.candidate.after?.history?.length??0)
}await ctx.close()}finally{await browser.close();fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2))}
})().catch(e=>{report.errors.push(String(e.stack||e));fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));console.error(e);process.exitCode=1})
