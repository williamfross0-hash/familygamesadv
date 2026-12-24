const pw=require('playwright'),fs=require('fs');
const engine=process.env.ENGINE||'chromium';
(async()=>{
 const browser=await pw[engine].launch({headless:false,...(engine==='chromium'?{args:['--no-sandbox']}: {})});
 fs.mkdirSync('number-off-native',{recursive:true});const results=[],errors=[];
 const cases=[];
 for(const [w,h] of [[320,568],[568,320]])for(const count of [2,4,8])for(const mode of ['thirtyone','ninetynine'])cases.push({w,h,count,mode,shell:'original',off:'yes',phase:'draw'});
 for(const count of [2,4,8])cases.push({w:568,h:320,count,mode:'thirtyone',shell:'original',off:'yes',phase:'discard'});
 for(const [w,h,mode] of [[320,568,'thirtyone'],[568,320,'ninetynine']])cases.push({w,h,count:8,mode,shell:'observed',off:'yes',phase:w===320?'discard':'draw'});
 for(const [w,h,count] of [[320,568,8],[568,320,8],[740,700,4],[1024,768,8]])for(const mode of ['thirtyone','ninetynine'])cases.push({w,h,count,mode,shell:'original',off:'no'});
 for(const item of cases){
  const {w,h,count,mode,shell,off,phase='draw'}=item,p=await browser.newPage({viewport:{width:w,height:h}});
  p.on('pageerror',e=>errors.push(String(e)));const row={...item},snap=()=>p.evaluate(()=>numberOffStats());
  for(const arm of ['baseline','candidate']){
   await p.goto('http://127.0.0.1:8765/compact-off-'+arm+'.html?arm='+arm+'&mode='+mode+'&count='+count+'&pet=penguin&shell='+shell+'&off='+off+'&phase='+phase);
   await p.waitForFunction(()=>typeof numberOffStats==='function');await p.waitForTimeout(100);
   const before=await snap();await p.screenshot({path:'number-off-native/'+[w,h,count,mode,shell,off,phase,arm,'opening'].join('-')+'.png'});
   const wheel=[];for(const sel of ['#tabletop-area','#card-hand-dock']){
    const q=await p.locator(sel).boundingBox();await p.mouse.move(q.x+q.width-20,q.y+q.height/2);await p.mouse.wheel(0,150);await p.waitForTimeout(150);wheel.push(await snap());
    await p.screenshot({path:'number-off-native/'+[w,h,count,mode,shell,off,phase,arm,sel.slice(1)].join('-')+'.png'});await p.mouse.wheel(0,-150);await p.waitForTimeout(150);
   }
   const buttons=await p.locator('#card-hand-dock button.castle-action,#card-hand-dock button.castle-card').all();let hit=0,actions=0;for(const button of buttons){
    await button.scrollIntoViewIfNeeded();const q=await button.boundingBox(),target=await button.evaluate(e=>{const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return hit===e||e.contains(hit);});
    if(target){hit++;const pre=(await snap()).actions.length;await p.mouse.click(q.x+q.width/2,q.y+q.height/2);if((await snap()).actions.length===pre+1)actions++;}
   }
   row[arm]={opening:before,wheel,buttons:{count:buttons.length,hit,actions}};
  }
  const a=row.baseline.opening,b=row.candidate.opening,eq=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
  row.exactArt=a.art.length===b.art.length&&a.art.every((v,i)=>v.cls===b.art[i].cls&&v.shown===b.art[i].shown&&v.rect.slice(2).every((n,j)=>Math.abs(n-b.art[i].rect[j+2])<=.25));
  row.fontsExact=eq(a.fonts,b.fonts);row.shellExact=eq([a.header,a.table,a.dock],[b.header,b.table,b.dock]);row.headerExact=eq(a.header,b.header);row.active=b.active;row.inactiveExact=off==='no'||w<h?eq(a,b):null;
  row.seatEquality=b.rows.every(v=>v.rect.slice(2).every((n,j)=>Math.abs(n-b.rows[0].rect[j+2])<=.5));
  results.push(row);await p.close();console.log(w,h,count,mode,shell,off,'art',row.exactArt,'font',row.fontsExact,'table clips',a.tableClippedArt.length,b.tableClippedArt.length,a.tableClippedInk.length,b.tableClippedInk.length);
 }
 fs.writeFileSync('number-off-native/results.json',JSON.stringify(results));fs.writeFileSync('number-off-native/errors.json',JSON.stringify(errors));await browser.close();if(errors.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exit(1)});
