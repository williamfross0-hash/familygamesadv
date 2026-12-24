const {chromium}=require('playwright'); const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const out=path.resolve(process.cwd(),'.rig232-native/results'), root=path.resolve(process.cwd(),'.rig232-native/fixture.html');
 const tests=[
 ['baseline','poke','penguin',84,'poke-smiley',42,42,1280,800,false],
 ['paid-poke','poke','penguin',84,'poke-smiley',42,84,1280,800,false],
 ['paid-peek','peek','penguin',84,'poke-smiley',42,84,1280,800,false],
 ['compact-paid','poke','penguin',80,'poke-smiley',42,80,1280,800,false],
 ['reverse-paid','poke','poke-smiley',42,'penguin',84,84,1280,800,false],
 ['portrait-peek','peek','penguin',84,'poke-smiley',40,84,320,568,false],
 ['reduced','poke','penguin',84,'poke-smiley',42,84,1280,800,true]
 ];
 const results=await Promise.all(tests.map(async ([id,kind,pet,sender,target,receiver,expected,w,h,still])=>{
  const page=await browser.newPage({viewport:{width:w,height:h},deviceScaleFactor:1});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('file://'+root+(id==='baseline'?'?baseline=1':''));
  await page.evaluate(([a,b])=>setup(a,b),[target,receiver]);await page.locator('#receiver img').evaluate(e=>e.decode());
  await page.evaluate(args=>go(...args),[kind,pet,sender,target,receiver,still]);
  const start=Date.now(),samples=[];
  for(const [time,label] of [[1000,'travel'],[5250,'action'],[7400,'hold'],[9400,'cleanup']]){
    await page.waitForTimeout(Math.max(0,time-(Date.now()-start)));
    const m=await page.evaluate(()=>measure());samples.push({label,elapsed:Date.now()-start,...m});
    if(label!=='cleanup'){assert.equal(parseFloat(m.v.width),expected,id+' '+label);assert.equal(parseFloat(m.r.width),receiver); if(m.t)assert.equal(parseFloat(m.t.width),receiver);if(label==='hold'){assert.equal(m.hold,true);assert.equal(m.v.pet,pet);assert.equal(m.hidden,kind==='poke');assert.equal(m.v.natural>0,true);await page.screenshot({path:path.join(out,id+'-hold.png')});}if(id==='paid-peek'&&label==='hold'){assert(m.v.rect.left>=m.r.rect.right||m.v.rect.right<=m.r.rect.left||m.v.rect.top>=m.r.rect.bottom||m.v.rect.bottom<=m.r.rect.top);}}
    else {assert.equal(m.v,null);assert.equal(m.hidden,false);}
    if(label==='travel'&&['paid-peek','paid-poke','compact-paid'].includes(id))await page.screenshot({path:path.join(out,id+'-travel.png')});
  }
  assert.deepEqual(errors,[]);await page.close();return {id,kind,expected,receiver,w,h,errors,samples};
 }));
 console.log(JSON.stringify(results.map(r=>({id:r.id,expected:r.expected,hold:r.samples[2].v.width,cleanup:r.samples[3].v===null}))));
 fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(results,null,2));await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
