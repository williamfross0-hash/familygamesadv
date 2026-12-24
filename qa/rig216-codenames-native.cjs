const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const output=path.resolve('rig216-codenames-evidence');fs.mkdirSync(output,{recursive:true});
(async()=>{
 const b=await chromium.launch({headless:false,args:['--no-sandbox','--disable-background-networking']});
 const jobs=await Promise.all([[568,320],[320,568]].map(async ([width,height])=>{
 const ctx=await b.newContext({viewport:{width,height},reducedMotion:'reduce',hasTouch:true});await ctx.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:8768/')?r.continue():r.abort());
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));
 const id=width+'x'+height;await p.goto('http://127.0.0.1:8768/rig216-codenames-diagnostic.html?count=5&paid');await p.waitForFunction(()=>typeof window.state==='function',null,{timeout:5000});
 const frames=[];for(let j=0;j<3;j++){
 await p.waitForFunction(n=>state().sequence===n,j,{timeout:16000});await p.waitForTimeout(50);
 frames.push(await p.evaluate(()=>({state:state(),snap:snap(),railText:document.querySelector('.at-side').innerText})));
 await p.screenshot({path:path.join(output,id+'-step'+j+'.png')});
 }
 await ctx.close();return {id,errors,frames};}));await b.close();
 fs.writeFileSync(path.join(output,'native-report.json'),JSON.stringify(jobs,null,2));console.log(jobs.map(j=>({id:j.id,errors:j.errors,states:j.frames.map(x=>x.state)})));
})().catch(e=>{console.error(e);process.exit(1)});
