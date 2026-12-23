'use strict';
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const out='rig187-chicken-touch-evidence',origin='http://127.0.0.1:8877';fs.mkdirSync(out,{recursive:true});
const report={scope:'Actual public Chicken Foot rules and exact shared game-drag.js, headed native Chromium mobile touch emulation with trusted CDP touch + touch scrolling; synthetic outer shell and legal deterministic starting deck; current wide-fit/physical QA candidate, not ordinary menu.',cases:[]};
(async()=>{const b=await chromium.launch({headless:false,args:['--no-sandbox','--disable-background-networking','--disable-sync']});
try{
 for(const [W,H] of [[320,568],[568,320],[390,844],[651,844]])for(const mode of ['direct','long']){
  const name=[W,H,mode].join('-'),ctx=await b.newContext({viewport:{width:W,height:H},hasTouch:true,deviceScaleFactor:1}),p=await ctx.newPage(),d={name,mode,errors:[],wheel:[]},cdp=await ctx.newCDPSession(p);
  p.on('pageerror',e=>d.errors.push(String(e)));await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
  try{
    await p.goto(origin+'/rig187-chicken-touch.html?painted=1&'+(mode==='long'?'limit':mode==='direct'?'direct&limit':'direct'));await p.evaluate(()=>{window.touchEvidence=[];window.rig190Trace=[];const trace=(kind)=>{const chain=document.querySelector('.chicken-branches');if(!chain||innerWidth!==568)return;const ancestors=[];for(let e=chain;e;e=e.parentElement){const s=getComputedStyle(e),r=e.getBoundingClientRect();ancestors.push({id:e.id,cls:e.className,rect:[r.x,r.y,r.width,r.height],offset:[e.offsetLeft,e.offsetTop],scroll:[e.scrollLeft,e.scrollTop,e.scrollWidth,e.scrollHeight,e.clientWidth,e.clientHeight],css:[s.left,s.top,s.right,s.bottom,s.position,s.translate,s.rotate,s.scale,s.transform,s.overflow,s.containerType,s.contain,s.gridArea,s.gridTemplateRows],inline:e.getAttribute('style')})};if(window.rig190Trace.length<200)window.rig190Trace.push({kind,t:performance.now(),ancestors,v:[visualViewport.offsetLeft,visualViewport.offsetTop,visualViewport.scale,scrollX,scrollY]})};document.addEventListener('scroll',e=>trace('scroll:'+e.target.className),true);document.addEventListener('pointermove',e=>trace('move'),true);window.rig190TakeTrace=trace;document.addEventListener('pointerdown',e=>window.touchEvidence.push({kind:'down',pointerType:e.pointerType,trusted:e.isTrusted}),true);document.addEventListener('pointerup',e=>window.touchEvidence.push({kind:'up',pointerType:e.pointerType,trusted:e.isTrusted}),true)});const touch=async(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1}]});await p.locator('#seats-choice').selectOption('8');await p.locator('#start').click();await p.waitForTimeout(430);
    if(mode==='long'){d.advanced=await p.evaluate(()=>advanceToLocalLong());await p.waitForTimeout(450);assert.ok(d.advanced.count>=20&&!d.advanced.finished&&d.advanced.turn===0,JSON.stringify(d.advanced).slice(0,120));}
    d.before=await p.evaluate(()=>{rig190TakeTrace('before');return dragOptions()});assert.equal(d.before.turn,0);assert.ok(d.before.options.length,'no legal active drags');await p.screenshot({path:path.join(out,name+'-before.png')});
    // Choose a clipped legitimate endpoint whenever present on long layout.
    const chosen=mode==='long'?(d.before.options.find(o=>!o.target.hit)||d.before.options[0]):d.before.options.find(o=>o.target.hit);
    assert.ok(chosen,'no direct legal target visible');let current=chosen;
    for(let j=0;j<22&&!current.target.hit;j++){
     const metrics=await p.evaluate(key=>{const c=document.querySelector('.chicken-branches'),e=c.querySelector('[data-drop-target="'+key+'"]'),a=c.getBoundingClientRect(),r=e.getBoundingClientRect();const x=a.x+c.clientWidth/2,y=a.y+c.clientHeight/2,dx=r.x+r.width/2-x,dy=r.y+r.height/2-y;
      // Choose a starting point on a board tile/background, not a legal button.
      const moves=[{x:x+Math.sign(dx)*c.clientWidth*.2,y:y+Math.sign(dy)*c.clientHeight*.2},{x,y},{x:x+c.clientWidth*.2,y},{x:x-c.clientWidth*.2,y},{x,y:y-c.clientHeight*.2}];
      const start=moves.find(q=>{let t=document.elementFromPoint(q.x,q.y);return t&&c.contains(t)&&!t.closest('button,[role="button"]')});
      return{x,y,w:c.clientWidth,h:c.clientHeight,dx,dy,left:c.scrollLeft,top:c.scrollTop,start};},chosen.key);
     const dx=Math.sign(metrics.dx)*Math.min(Math.abs(metrics.dx),Math.max(8,metrics.w/2-6)),dy=Math.sign(metrics.dy)*Math.min(Math.abs(metrics.dy),Math.max(8,metrics.h/2-6));assert.ok(metrics.start,'no non-action board pan surface');await touch('touchStart',metrics.start.x,metrics.start.y);for(let k=1;k<=12;k++){await touch('touchMove',metrics.start.x-dx*k/12,metrics.start.y-dy*k/12);await p.waitForTimeout(12)}await touch('touchEnd');await p.waitForTimeout(180);d.wheel.push(metrics);
     current=(await p.evaluate(()=>dragOptions())).options.find(o=>o.key===chosen.key&&o.aria===chosen.aria);
    }
    d.ready=await p.evaluate(()=>{rig190TakeTrace('ready');return dragOptions()});d.pan=await p.evaluate(()=>window.rig184Pan);d.preDrag=current;assert.ok(current.target.hit&&current.source.hit,'actual trusted touch pan did not expose both endpoints '+JSON.stringify(current));await p.screenshot({path:path.join(out,name+'-ready.png')});
    await touch('touchStart',current.source.x,current.source.y);for(let k=1;k<=20;k++){await touch('touchMove',current.source.x+(current.target.x-current.source.x)*k/20,current.source.y+(current.target.y-current.source.y)*k/20);await p.waitForTimeout(12)}await p.waitForTimeout(100);
    d.ghost=await p.evaluate(()=>({count:document.querySelectorAll('.fg-drag-ghost').length,ready:[...document.querySelectorAll('.fg-drop-ready')].map(e=>e.dataset.dropTarget)}));await p.screenshot({path:path.join(out,name+'-dragging.png')});
    assert.equal(d.ghost.count,1,'actual drag ghost');assert.ok(d.ghost.ready.includes(chosen.key),'actual precise endpoint highlight');
    await touch('touchEnd');await p.waitForTimeout(430);d.touch=await p.evaluate(()=>window.touchEvidence);assert.ok(d.touch.some(x=>x.kind==='down'&&x.pointerType==='touch'&&x.trusted));assert.ok(d.touch.some(x=>x.kind==='up'&&x.pointerType==='touch'&&x.trusted));
    d.after=await p.evaluate(()=>{rig190TakeTrace('after');return dragOptions()});await p.screenshot({path:path.join(out,name+'-placed.png')});
    if(W===568&&mode==='long'){for(const state of [d.ready,d.after]){assert.ok(Math.abs(state.footer.chain.x-d.before.footer.chain.x)<.6&&Math.abs(state.footer.chain.y-d.before.footer.chain.y)<.6,'chain viewport fixed while internal pan changes');}} 
    const fits=(i,o)=>i.x>=o.x-.6&&i.y>=o.y-.6&&i.r<=o.r+.6&&i.b<=o.b+.6;
    const separate=(a,b)=>Math.min(a.r,b.r)-Math.max(a.x,b.x)<=.5||Math.min(a.b,b.b)-Math.max(a.y,b.y)<=.5;
    for(const state of [d.before,d.ready,d.after]){
      assert.equal(state.geometry.area.sh,state.geometry.area.ch,'strict area H');assert.equal(state.geometry.area.sw,state.geometry.area.cw,'strict area W');
      assert.equal(state.geometry.dock.sh,state.geometry.dock.ch,'strict dock H');assert.equal(state.geometry.dock.sw,state.geometry.dock.cw,'strict dock W');
      const common=state.art.find(a=>a.type==='rack');assert.ok(common&&state.art.every(a=>Math.abs(a.w-common.w)<.15&&Math.abs(a.h-common.h)<.15),'strict physical common artwork');
      if(W===568&&mode==='long'){
        const f=state.footer;
        assert.ok([f.chain,f.yard,f.score].every(a=>fits(a,f.area)),'footer must stay within allocated tabletop '+JSON.stringify(f));
        assert.ok(separate(f.chain,f.score)&&separate(f.chain,f.yard)&&separate(f.yard,f.score),'footer not overlapping chain/other footer');
        assert.ok(f.scoreInk.every(i=>i.hit&&fits(i,f.area))&&f.yardInk.every(i=>i.hit&&fits(i,f.area)),'all full score/boneyard visible and hit '+JSON.stringify(f));
      }
    }
await p.screenshot({path:path.join(out,name+'-placed.png')});
    assert.equal(d.after.tiles,d.before.tiles+1,'legal placement');assert.equal(d.after.rack,d.before.rack-1,'rack removed exactly one');assert.equal(d.after.turn,1,'next seat');assert.ok(d.after.events.some(e=>e.label==='Place at branch '+chosen.key),'exact legal target callback');assert.equal(d.errors.length,0,d.errors.join('; '));d.ok=true;
  }catch(e){d.ok=false;d.error=String(e.stack||e);process.exitCode=1;await p.screenshot({path:path.join(out,name+'-error.png')}).catch(()=>{});console.error(name,d.error)}
  finally{d.trace=await p.evaluate(()=>window.rig190Trace).catch(()=>[]);fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify(d,null,2));report.cases.push({name,ok:d.ok,error:d.error,wheels:d.wheel.length,before:d.before&&{tiles:d.before.tiles,rack:d.before.rack,turn:d.before.turn,geometry:d.before.geometry,art:d.before.art},after:d.after&&{tiles:d.after.tiles,rack:d.after.rack,turn:d.after.turn,geometry:d.after.geometry,art:d.after.art},touch:d.touch,pan:d.pan,preDrag:d.preDrag,ghost:d.ghost});await ctx.close();}
 }
}finally{await b.close();fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2))}
})().catch(e=>{console.error(e);process.exitCode=1});
