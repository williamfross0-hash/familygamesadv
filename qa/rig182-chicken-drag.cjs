'use strict';
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const out='rig182-chicken-drag-evidence',origin='http://127.0.0.1:8877';fs.mkdirSync(out,{recursive:true});
const report={scope:'Actual public Chicken Foot rules and exact shared game-drag.js, headed native Chromium pointer plus actual wheel; synthetic outer shell and legal deterministic starting deck; current wide-fit/physical QA candidate, not ordinary menu.',cases:[]};
(async()=>{const b=await chromium.launch({headless:false,args:['--no-sandbox','--disable-background-networking','--disable-sync']});
try{
 for(const [W,H] of [[320,568],[568,320],[390,844],[651,844],[768,1024],[1920,1080]])for(const mode of ['direct','long']){
  const name=[W,H,mode].join('-'),ctx=await b.newContext({viewport:{width:W,height:H}}),p=await ctx.newPage(),d={name,mode,errors:[],wheel:[]};
  p.on('pageerror',e=>d.errors.push(String(e)));await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
  try{
    await p.goto(origin+'/rig182-chicken-drag.html'+(mode==='direct'?'?direct':''));await p.locator('#seats-choice').selectOption('8');await p.locator('#start').click();await p.waitForTimeout(430);
    if(mode==='long'){d.advanced=await p.evaluate(()=>advanceToLocalLong());await p.waitForTimeout(450);assert.ok(d.advanced.count>=20&&!d.advanced.finished&&d.advanced.turn===0,JSON.stringify(d.advanced).slice(0,120));}
    d.before=await p.evaluate(()=>dragOptions());assert.equal(d.before.turn,0);assert.ok(d.before.options.length,'no legal active drags');await p.screenshot({path:path.join(out,name+'-before.png')});
    // Choose a clipped legitimate endpoint whenever present on long layout.
    const chosen=mode==='long'?(d.before.options.find(o=>!o.target.hit)||d.before.options[0]):d.before.options.find(o=>o.target.hit);
    assert.ok(chosen,'no direct legal target visible');let current=chosen;
    for(let j=0;j<8&&!current.target.hit;j++){
     const metrics=await p.evaluate(key=>{const c=document.querySelector('.chicken-branches'),e=c.querySelector('[data-drop-target="'+key+'"]'),a=c.getBoundingClientRect(),r=e.getBoundingClientRect();return{x:a.x+c.clientWidth/2,y:a.y+c.clientHeight/2,dx:r.x+r.width/2-(a.x+c.clientWidth/2),dy:r.y+r.height/2-(a.y+c.clientHeight/2),left:c.scrollLeft,top:c.scrollTop};},chosen.key);
     await p.mouse.move(metrics.x,metrics.y);await p.mouse.wheel(metrics.dx,metrics.dy);await p.waitForTimeout(180);d.wheel.push(metrics);
     current=(await p.evaluate(()=>dragOptions())).options.find(o=>o.key===chosen.key&&o.aria===chosen.aria);
    }
    d.preDrag=current;assert.ok(current.target.hit&&current.source.hit,'actual wheel did not expose both endpoints '+JSON.stringify(current));await p.screenshot({path:path.join(out,name+'-ready.png')});
    await p.mouse.move(current.source.x,current.source.y);await p.mouse.down();await p.mouse.move(current.target.x,current.target.y,{steps:20});await p.waitForTimeout(100);
    d.ghost=await p.evaluate(()=>({count:document.querySelectorAll('.fg-drag-ghost').length,ready:[...document.querySelectorAll('.fg-drop-ready')].map(e=>e.dataset.dropTarget)}));await p.screenshot({path:path.join(out,name+'-dragging.png')});
    assert.equal(d.ghost.count,1,'actual drag ghost');assert.ok(d.ghost.ready.includes(chosen.key),'actual precise endpoint highlight');
    await p.mouse.up();await p.waitForTimeout(430);
    d.after=await p.evaluate(()=>dragOptions());await p.screenshot({path:path.join(out,name+'-placed.png')});
    assert.equal(d.after.tiles,d.before.tiles+1,'legal placement');assert.equal(d.after.rack,d.before.rack-1,'rack removed exactly one');assert.equal(d.after.turn,1,'next seat');assert.ok(d.after.events.some(e=>e.label==='Place at branch '+chosen.key),'exact legal target callback');assert.equal(d.errors.length,0,d.errors.join('; '));d.ok=true;
  }catch(e){d.ok=false;d.error=String(e.stack||e);process.exitCode=1;await p.screenshot({path:path.join(out,name+'-error.png')}).catch(()=>{});console.error(name,d.error)}
  finally{fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify(d,null,2));report.cases.push({name,ok:d.ok,error:d.error,wheels:d.wheel.length,before:d.before&&{tiles:d.before.tiles,rack:d.before.rack,turn:d.before.turn},after:d.after&&{tiles:d.after.tiles,rack:d.after.rack,turn:d.after.turn},preDrag:d.preDrag,ghost:d.ghost});await ctx.close();}
 }
}finally{await b.close();fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2))}
})().catch(e=>{console.error(e);process.exitCode=1});
