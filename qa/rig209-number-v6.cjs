const pw=require('playwright'),fs=require('fs');
const engine=process.env.ENGINE||'chromium';
(async()=>{
 const b=await pw[engine].launch({headless:false,...(engine==='chromium'?{args:['--no-sandbox']}: {})});
 fs.mkdirSync('number-anchor-native',{recursive:true});let results=[],errors=[];
 const cases=[];
 for(const [w,h] of [[1024,768],[740,700],[568,320],[320,568]])for(const count of [2,8])for(const mode of ['ninetynine','thirtyone'])for(const pet of ['penguin','poke-smiley'])cases.push({w,h,count,mode,pet,shell:'original'});
 for(const mode of ['thirtyone','ninetynine'])for(const pet of ['penguin','poke-smiley'])cases.push({w:740,h:700,count:4,mode,pet,shell:'original'});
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
 const statusResults=[];
 for(const [w,h,count,mode,force=false] of [[740,700,4,'thirtyone'],[740,700,4,'ninetynine'],[1024,768,8,'thirtyone'],[320,568,8,'thirtyone'],[568,320,8,'ninetynine'],[320,568,8,'thirtyone',true],[568,320,8,'ninetynine',true]]){
  const modes=engine==='chromium'&&w<600?['mouse','touch']:['mouse'];
  for(const input of modes)for(const pet of ['penguin','poke-smiley'])for(const arm of ['baseline','candidate']){
   const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:input==='touch',reducedMotion:'reduce'}),p=await ctx.newPage();p.on('pageerror',e=>errors.push(String(e)));
   await p.addInitScript(()=>{
     window.numberInputTrace=[];
     const describe=e=>e?{cls:String(e.className?.baseVal??e.className??''),status:!!e.closest('[data-fg-status-handle],[data-fg-status-ghost]'),mascot:!!e.closest('.fg-local-mascot'),owner:e.closest('.extra-seat')?.dataset.backOwner||null}:null;
     for(const type of ['pointerdown','pointerup','pointercancel','touchstart','touchend'])document.addEventListener(type,e=>{
       const t=e.changedTouches?.[0],x=t?.clientX??e.clientX,y=t?.clientY??e.clientY;
       window.numberInputTrace.push({type,x,y,pointer:e.pointerType||null,id:e.pointerId||null,target:describe(e.target),exact:describe(document.elementFromPoint(x,y))});
     },true);
   });
   await p.goto('http://127.0.0.1:8765/anchor-'+arm+'.html?mode='+mode+'&count='+count+'&pet='+pet+'&shell=original');
   await p.waitForFunction(()=>document.querySelector('.fg-local-mascot img')?.naturalWidth>0);
   await p.waitForTimeout(80);
   const capture=async (tag)=>p.screenshot({path:'number-anchor-native/'+['status',w,h,count,mode,input,pet,force?'collision':'regular',arm,tag].join('-')+'.png'});
   const snap=()=>p.evaluate(()=>{
     const rr=e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]},
       seats=[...screen.querySelectorAll('.extra-seat')].map(e=>({id:e.dataset.backOwner,source:rr(e.querySelector('.nn-name')),handle:e.querySelector('.nn-name').hasAttribute('data-fg-status-handle'),visible:!e.querySelector('.nn-name').hasAttribute('data-fg-status-source')}));
     const ghosts=[...document.querySelectorAll('[data-fg-status-overlay]')].map(e=>({id:e.getAttribute('data-fg-status-overlay'),parts:[...e.children].map(rr)}));
     const ghostHits=[];
     function visible(e){if(!e||e.closest('[hidden],.hidden,.fg-local-placeholder,[data-fg-status-source],script,style'))return false;const st=getComputedStyle(e);return st.display!=='none'&&st.visibility!=='hidden'&&st.opacity!=='0';}
     function clip(q,e,include){let l=Math.max(0,q.left),t=Math.max(0,q.top),r=Math.min(innerWidth,q.right),b=Math.min(innerHeight,q.bottom);for(let n=include?e:e.parentElement;n;n=n.parentElement){const st=getComputedStyle(n),a=n.getBoundingClientRect(),sx=n.offsetWidth?a.width/n.offsetWidth:0,sy=n.offsetHeight?a.height/n.offsetHeight:0;if(sx&&['hidden','clip','auto','scroll','overlay'].includes(st.overflowX)){l=Math.max(l,a.left+n.clientLeft*sx);r=Math.min(r,a.left+(n.clientLeft+n.clientWidth)*sx);}if(sy&&['hidden','clip','auto','scroll','overlay'].includes(st.overflowY)){t=Math.max(t,a.top+n.clientTop*sy);b=Math.min(b,a.top+(n.clientTop+n.clientHeight)*sy);}}return [l,t,r-l,b-t];}
     function reserve(q,e,label,include){const a=clip(q,e,include);if(a[2]<=0||a[3]<=0)return;for(const g of ghosts)for(const r of g.parts){if(Math.min(a[0]+a[2],r[0]+r[2])-Math.max(a[0],r[0])>.5&&Math.min(a[1]+a[3],r[1]+r[3])-Math.max(a[1],r[1])>.5)ghostHits.push({owner:g.id,label,art:a,ghost:r});}}
     if(ghosts.length){
      for(const e of screen.querySelectorAll('header,button,input,select,textarea,a,summary,[role=button],.counted-deck,.castle-card,.studio-pet:not([data-local-pet]),img,canvas,svg'))if(visible(e)&&!e.closest('.studio-pet[data-local-pet]'))reserve(e.getBoundingClientRect(),e,'element:'+e.className,false);
      const walker=document.createTreeWalker(screen,NodeFilter.SHOW_TEXT),range=document.createRange();let t;while((t=walker.nextNode())){if(!t.textContent.trim()||!visible(t.parentElement))continue;range.selectNodeContents(t);for(const a of range.getClientRects())reserve(a,t.parentElement,'ink:'+t.textContent.trim(),true);}
     }
     return {seats,ghosts,ghostHits,art:[...screen.querySelectorAll('.counted-deck,.castle-card,.extra-seat')].map(rr),pet:rr(document.querySelector('.fg-local-mascot')),actions:actions.slice()};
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
    const dest=force&&i===0?[before.pet[0]+before.pet[2]/2,before.pet[1]+before.pet[3]/2]:[Math.min(w-20,w*(i?.24:.72)),Math.min(h-25,h*(i?.68:.57))];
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
   const every=[...moves.map(m=>m.after),afterBoth,...resets.map(r=>r.after).filter(Boolean),final],eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
   const overlap=(a,b)=>Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0])>.5&&Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1])>.5;
   const safeGhost=every.every(v=>v.ghosts.every(g=>g.parts.every(r=>!overlap(r,v.pet))));
   let mascotDirect=null;
   if(arm==='candidate'&&input==='touch'&&final.ghosts.length===0){
     const r=final.pet,from=[r[0]+r[2]/2,r[1]+r[3]/2],dest=[w*.68,h*.48];
     if(Math.hypot(dest[0]-from[0],dest[1]-from[1])<40)dest[0]=w*.23;
     await pointer(from,dest);await p.waitForTimeout(80);
     const after=await snap();mascotDirect={from,dest,after,valid:Math.abs(after.pet[0]+after.pet[2]/2-dest[0])<2&&Math.abs(after.pet[1]+after.pet[3]/2-dest[1])<2&&eq(after.pet.slice(2),r.slice(2))&&eq(after.art,final.art)&&eq(after.actions,final.actions)&&!after.ghosts.length};await capture('true-mascot-touch');
   }
   const trace=await p.evaluate(()=>window.numberInputTrace);
   statusResults.push({w,h,count,mode,input,pet,force,arm,before,moves,afterBoth,resets,final,artInvariant:every.every(v=>eq(before.art,v.art)),mascotInvariant:every.every(v=>eq(before.pet,v.pet)),actionInvariant:every.every(v=>eq(before.actions,v.actions)),safeGhost,safeArtInk:every.every(v=>v.ghostHits.length===0),mascotDirect,trace});
   await ctx.close();
  }
 }
 fs.writeFileSync('number-anchor-native/status-results.json',JSON.stringify(statusResults));
fs.writeFileSync('number-anchor-native/results.json',JSON.stringify(results));
fs.writeFileSync('number-anchor-native/errors.json',JSON.stringify(errors));
 await b.close();if(errors.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exit(1)})
