const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const out='rig196-y-evidence';fs.mkdirSync(out,{recursive:true});const report={scope:'Exact public Yahtzee renderer + measured compact live shell, synthetic state, isolated mascot slice; not ordinary gameplay',pairs:[],errors:[]};
(async()=>{const browser=await chromium.launch({headless:false,args:['--no-sandbox','--disable-background-networking']});try{
const ctx=await browser.newContext({reducedMotion:'reduce',hasTouch:true});await ctx.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:8765/')?r.continue():r.abort());const page=await ctx.newPage();page.on('pageerror',e=>report.errors.push(String(e)));
for(const [width,height] of [[320,568],[568,320],[390,844],[651,700]])for(const count of [2,8])for(const phase of ['initial','score'])for(const pet of ['free','paid']){
const id=[width,height,count,phase,pet].join('-'), pair={id};await page.setViewportSize({width,height});
for(const arm of ['baseline','candidate']){
await page.goto('http://127.0.0.1:8765/rig196-y-'+arm+'.html?mode=yahtzee&count='+count+'&phase='+phase+'&pet='+pet+'&arm='+arm+'&shell=live-model');await page.waitForTimeout(120);pair[arm]=await page.evaluate(()=>{syncLocalMascots();return snap()}); await page.screenshot({path:path.join(out,id+'-'+arm+'.png')});
const taps=await page.evaluate(()=>[...document.querySelectorAll('.y-paper td button,.y-tray .castle-action')].filter(b=>!b.disabled).map((b,i)=>{const r=b.getBoundingClientRect();return {index:i,text:b.textContent,r:[r.x,r.y,r.width,r.height]}}));
pair[arm].taps=[];for(const tap of taps){const [x,y,w,h]=tap.r;const before=await page.evaluate(()=>actions.length);if(x>=0&&y>=0&&x+w<=width+.5&&y+h<=height+.5){await page.touchscreen.tap(x+w/2,y+h/2)}const applied=await page.evaluate(n=>actions.length===n+1,before);pair[arm].taps.push({...tap,applied,strict44:w>=43.99&&h>=43.99});}
}
report.pairs.push(pair);console.log(id,JSON.stringify({dock:pair.candidate.dock,area:pair.candidate.area,paid:pair.candidate.placeholder,controls:pair.candidate.controls.length,taps:pair.candidate.taps.filter(c=>c.applied).length,strict44:pair.candidate.taps.filter(c=>c.strict44&&c.applied).length}));
}
await ctx.close();
}finally{await browser.close();fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));}})().catch(e=>{report.errors.push(String(e.stack||e));fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));console.error(e);process.exitCode=1});
