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
  row.sameCardSize=row.baseline.seat.filter(a=>['counted-deck','castle-card'].some(k=>a[0].includes(k))).every((a,i)=>a[1].slice(2).every((x,j)=>Math.abs(x-row.candidate.seat.filter(b=>['counted-deck','castle-card'].some(k=>b[0].includes(k)))[i][1][j+2])<=.25));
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
 // Separate real native pointer status-text drag/reset test. Actual callbacks,
 // not normal-menu loader; real pointer hit-test and independent art invariance.
 const statusResults=[];
 for(const [w,h,count,mode] of [[740,700,4,'thirtyone'],[740,700,4,'ninetynine'],[1024,768,8,'thirtyone'],[320,568,8,'thirtyone'],[568,320,8,'ninetynine']]){
  const modes=engine==='chromium'&&w<600?['mouse','touch']:['mouse'];
  for(const input of modes)for(const arm of ['baseline','candidate']){
   const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:input==='touch',reducedMotion:'reduce'}),p=await ctx.newPage();p.on('pageerror',e=>errors.push(String(e)));
   await p.goto('http://127.0.0.1:8765/anchor-'+arm+'.html?mode='+mode+'&count='+count+'&pet=penguin&shell=original');
   await p.waitForFunction(()=>document.querySelector('.fg-local-mascot img')?.naturalWidth>0);
   await p.waitForTimeout(80);
   const capture=async (tag)=>p.screenshot({path:'number-anchor-native/'+['status',w,h,count,mode,input,arm,tag].join('-')+'.png'});
   const snap=()=>p.evaluate(()=>{
     const rr=e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]},
       seats=[...screen.querySelectorAll('.extra-seat')].map(e=>({id:e.dataset.backOwner,source:rr(e.querySelector('.nn-name')),handle:e.querySelector('.nn-name').hasAttribute('data-fg-status-handle'),visible:!e.querySelector('.nn-name').hasAttribute('data-fg-status-source')}));
     const ghosts=[...document.querySelectorAll('[data-fg-status-overlay]')].map(e=>({id:e.getAttribute('data-fg-status-overlay'),parts:[...e.children].map(rr)}));
     return {seats,ghosts,art:[...screen.querySelectorAll('.counted-deck,.castle-card,.extra-seat')].map(rr),pet:rr(document.querySelector('.fg-local-mascot')),actions:actions.slice()};
   });
   const before=await snap();await capture('before');
   const moves=[];
   const cdp=input==='touch'?await ctx.newCDPSession(p):null;
   const pointer=async (a,z)=>{
     if(cdp){await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:a[0],y:a[1]}]});for(let i=1;i<=5;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:a[0]+(z[0]-a[0])*i/5,y:a[1]+(z[1]-a[1])*i/5}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
     else{await p.mouse.move(...a);await p.mouse.down();await p.mouse.move(...z,{steps:5});await p.mouse.up();}
   };
   for(const [i,id] of ['bot1','local'].entries()){
    const q=(await snap()).seats.find(e=>e.id===id),r=q.source;
    const hits=await p.evaluate(({id,r})=>{const target=document.querySelector('.extra-seat[data-back-owner="'+id+'"] .nn-name');for(const fx of [.5,.25,.75,.1,.9]){const x=r[0]+r[2]*fx,y=r[1]+r[3]*.5,e=document.elementFromPoint(x,y);if(e===target||target.contains(e))return {x,y,hit:true};}return {x:r[0]+r[2]/2,y:r[1]+r[3]/2,hit:false};},{id,r});
    const dest=[Math.min(w-20,w*(i?.24:.72)),Math.min(h-25,h*(i?.68:.57))];
    await pointer([hits.x,hits.y],dest);await p.waitForTimeout(60);const after=await snap();moves.push({id,hits,dest,after});await capture('moved-'+id);
   }
   const afterBoth=await snap(),resets=[];
   for(const id of ['bot1','local']){
    const g=(await snap()).ghosts.find(e=>e.id.endsWith('/'+id));if(!g){resets.push({id,absent:true});continue;}
    const r=g.parts[0],x=r[0]+r[2]/2,y=r[1]+r[3]/2;
    if(cdp){for(let i=0;i<2;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(90)}}
    else await p.mouse.dblclick(x,y);
    await p.waitForTimeout(80);const after=await snap();resets.push({id,after});await capture('reset-'+id);
   }
   const final=await snap();
   statusResults.push({w,h,count,mode,input,arm,before,moves,afterBoth,resets,final,artInvariant:JSON.stringify(before.art)===JSON.stringify(final.art),mascotInvariant:JSON.stringify(before.pet)===JSON.stringify(final.pet),actionInvariant:JSON.stringify(before.actions)===JSON.stringify(final.actions)});
   await ctx.close();
  }
 }
 fs.writeFileSync('number-anchor-native/status-results.json',JSON.stringify(statusResults));
 fs.writeFileSync('number-anchor-native/results.json',JSON.stringify(results));fs.writeFileSync('number-anchor-native/errors.json',JSON.stringify(errors));
 await b.close();if(errors.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exit(1)})
