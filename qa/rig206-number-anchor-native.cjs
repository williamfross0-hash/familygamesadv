const pw=require('playwright'),fs=require('fs');
const engine=process.env.ENGINE||'chromium';
(async()=>{
 const b=await pw[engine].launch({headless:false,...(engine==='chromium'?{args:['--no-sandbox']}: {})});
 fs.mkdirSync('number-anchor-native',{recursive:true});let results=[],errors=[];
 const cases=[];
 for(const [w,h] of [[1024,768],[740,700],[568,320],[320,568]])for(const count of [2,8])for(const mode of ['ninetynine','thirtyone'])for(const pet of ['penguin','poke-smiley'])cases.push({w,h,count,mode,pet,shell:'original'});
 for(const [w,h,mode] of [[320,568,'thirtyone'],[568,320,'ninetynine']])for(const pet of ['penguin','poke-smiley'])cases.push({w,h,count:8,mode,pet,shell:'observed'});
 for(const {w,h,count,mode,pet,shell} of cases){
  const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>{errors.push(String(e));console.error(e)});let row={w,h,count,mode,pet,shell};
  const snap=()=>p.evaluate(()=>anchorStats()),shot=async arm=>p.screenshot({path:'number-anchor-native/'+[w,h,count,mode,pet,shell,arm].join('-')+'.png'});
  for(const arm of ['baseline','candidate']){
   await p.goto('http://127.0.0.1:8765/anchor-'+arm+'.html?mode='+mode+'&count='+count+'&pet='+pet+'&shell='+shell+(shell==='observed'&&w===320?'&phase=discard':''));
   await p.waitForFunction(()=>document.querySelector('.fg-local-mascot img')?.naturalWidth>0,null,{timeout:10000});
   row[arm]=await snap();await shot(arm);
  }
  row.sameSize=row.baseline.rect.slice(2).join()===row.candidate.rect.slice(2).join();row.sameArt=JSON.stringify(row.baseline.seat)===JSON.stringify(row.candidate.seat);
  row.samePhysicalSize=row.baseline.seat.every((a,i)=>a[0]===row.candidate.seat[i]?.[0]&&a[1].slice(2).every((x,j)=>Math.abs(x-row.candidate.seat[i][1][j+2])<=.25));
  row.laneActive=row.candidate.lane;
  const r=row.candidate.rect;await p.mouse.move(r[0]+r[2]/2,r[1]+r[3]/2);await p.mouse.down();await p.mouse.move(w/2,h/2,{steps:4});await p.mouse.up();
  const moved=(await snap()).rect;await p.evaluate(()=>syncLocalMascots());const kept=(await snap()).rect;await p.mouse.dblclick(w/2,h/2);const reset=(await snap()).rect;
  row.drag={moved,kept,reset,success:Math.abs(moved[0]+r[2]/2-w/2)<1&&Math.abs(moved[1]+r[3]/2-h/2)<1&&JSON.stringify(moved)===JSON.stringify(kept)&&JSON.stringify(reset)===JSON.stringify(r)};
  // Native wheel on each scrollable panel; only count a scroll if its offset
  // really changed. Reserve actual visible geometry again after the event.
  row.wheel=[];
  for(const selector of ['#tabletop-area','#card-hand-dock']){
   const q=await p.locator(selector).boundingBox();const before=await snap();
   await p.mouse.move(Math.min(w-1,q.x+q.width-20),Math.min(h-1,q.y+q.height/2));await p.mouse.wheel(0,120);await p.waitForTimeout(160);
   const after=await snap(),changed=JSON.stringify(before.scroll)!==JSON.stringify(after.scroll);
   row.wheel.push({selector,before,after,changed});if(changed)await shot('wheel-'+selector.slice(1));
   await p.mouse.wheel(0,-120);await p.waitForTimeout(160);
  }
  // Real viewport resize then restored geometry. Physical size is tracked;
  // resize can change the compact size breakpoint but must never shrink below it.
  if(shell==='original'){const beforeResize=await snap();await p.setViewportSize({width:w+40,height:h+25});await p.waitForTimeout(120);const resized=await snap();await p.setViewportSize({width:w,height:h});await p.waitForTimeout(120);const restored=await snap();
  const expected=(w<=600||(h<=500&&w<=1023)?40:42)*(pet==='penguin'?2:1),expectedNew=(w+40<=600||(h+25<=500&&w+40<=1023)?40:42)*(pet==='penguin'?2:1);
  row.resize={beforeResize,resized,restored,validSize:resized.rect.slice(2).every(x=>x===expectedNew)&&restored.rect.slice(2).every(x=>x===expected)};}
  results.push(row);await p.close();console.log(w,h,count,mode,pet,shell,row.baseline.hit.length,'=>',row.candidate.hit.length,row.candidate.rect,'gap',row.candidate.gap);
 }
 fs.writeFileSync('number-anchor-native/results.json',JSON.stringify(results));fs.writeFileSync('number-anchor-native/errors.json',JSON.stringify(errors));
 await b.close();if(errors.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exit(1)})
