'use strict';
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const out='rig201-chicken-long-v12-opening-evidence',origin='http://127.0.0.1:8877';fs.mkdirSync(out,{recursive:true});
const report={scope:'Native headed Chromium CDP native touch, V12 measured PR96 shell with isolated synthetic state and actual rules/renderer; not ordinary menu, physical phone or real multiplayer',cases:[],errors:[]};
async function snapshot(p) {return p.evaluate(()=>{
 const g=readEvidence(),c=document.querySelector('.chicken-branches'),r=c.getBoundingClientRect();
 const endpoints=[...c.querySelectorAll('[data-drop-target]')].map(el=>{const b=el.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2;return {key:el.dataset.dropTarget,tag:el.tagName,x,y,w:b.width,h:b.height,hit:el.contains(document.elementFromPoint(x,y))}});
 const units=[...document.querySelectorAll('.domino-count,.chicken-table-tile,#card-hand-dock .domino-piece')].map(e=>{const z=e.currentCSSZoom||1,s=getComputedStyle(e);return {cls:e.className,w:parseFloat(s.width)*z,h:parseFloat(s.height)*z,poster:!!e.querySelector(':scope>.fg-chicken-poster')}});
 return {g,chain:{x:r.x,y:r.y,w:r.width,h:r.height,cw:c.clientWidth,ch:c.clientHeight,z:c.currentCSSZoom||1,sw:c.scrollWidth,sh:c.scrollHeight,sx:c.scrollLeft,sy:c.scrollTop},units,endpoints}
})}
const waitForMotion=async p=>{await p.waitForFunction(()=>!document.querySelector(".deal-flight,#screen-game [data-incoming]"),null,{timeout:30000});await p.waitForTimeout(100);};
const strict=d=>d&&d.sw<=d.cw&&d.sh<=d.ch;
(async()=>{const b=await chromium.launch({headless:false,args:['--no-sandbox','--disable-background-networking']});try{
for(const [width,height,n,paid] of [[320,568,5,true],[320,568,8,false],[320,568,8,true],[568,320,8,true],[568,320,8,false],[651,700,5,true],[1024,768,8,true],[1920,1080,8,false]]){
 const id=[width,height,n,paid].join('-'),ctx=await b.newContext({viewport:{width,height},hasTouch:true}),p=await ctx.newPage(),errors=[],steps={};p.on('pageerror',e=>errors.push(String(e)));
 await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
 try{
  await p.goto(origin+'/rig199-chicken-shell.html?style=ivory&mixed'+(paid?'&paid':''),{waitUntil:'domcontentloaded'});await p.locator('#seats-choice').selectOption(String(n));await p.locator('#start').tap();await p.locator('#screen-game:not([hidden])').waitFor();await waitForMotion(p);
  steps.start=await snapshot(p);await p.screenshot({path:path.join(out,id+'-start.png')});steps.play=await p.evaluate(()=>prepareLongChoice(20));await waitForMotion(p);steps.long=await snapshot(p);await p.screenshot({path:path.join(out,id+'-long.png')});
  // Addressability for each distinct open end, without resizing or moving the dock.
  steps.pan=[];
  const keys=[...new Set(steps.long.endpoints.map(e=>e.key))];
  for(const key of keys){
   const state=await p.evaluate(key=>{const c=document.querySelector('.chicken-branches'),a=c.getBoundingClientRect(),e=c.querySelector('[data-drop-target="'+key+'"]');const r=e.getBoundingClientRect();const z=c.currentCSSZoom||1;c.scrollLeft+=(r.x+r.width/2-a.x)/z-c.clientWidth/2;c.scrollTop+=(r.y+r.height/2-a.y)/z-c.clientHeight/2;const q=e.getBoundingClientRect(),x=q.x+q.width/2,y=q.y+q.height/2;return {key,hit:e.contains(document.elementFromPoint(x,y)),x,y,sx:c.scrollLeft,sy:c.scrollTop}},key);
   steps.pan.push(state);
  }
  // Native trusted touch drag within the chain. No programmatic drag is counted.
  const c=steps.long.chain;await p.evaluate(()=>{const e=document.querySelector('.chicken-branches');e.scrollLeft=0;e.scrollTop=0});const cd=await ctx.newCDPSession(p);
  const x=Math.min(c.x+c.cw*c.z-5,c.x+c.cw*c.z*.78),y=Math.min(c.y+c.ch*c.z-5,c.y+c.ch*c.z*.8);
  const dx=c.sw>c.cw?Math.min(75,c.cw*c.z*.5):0,dy=c.sh>c.ch?Math.min(65,c.ch*c.z*.5):0;
  await cd.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  for(let i=1;i<=8;i++){await cd.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x-dx*i/8,y:y-dy*i/8}]});await p.waitForTimeout(25)}
  await cd.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(200);
  steps.drag=await snapshot(p);await p.screenshot({path:path.join(out,id+'-native-touch-pan.png')});
  if(steps.play.choice){
   const rack=p.locator('#card-hand-dock button.domino-piece[title="'+steps.play.choice+'"]');await rack.tap();await waitForMotion(p);steps.choose=await snapshot(p);await p.screenshot({path:path.join(out,id+'-chosen.png')});
   const targets=p.locator('.chicken-branches button[data-drop-target]');const count=await targets.count();if(!count)throw Error('No actual legal end buttons after rack tap');
   const hit=await targets.last().evaluate(e=>{const c=e.closest('.chicken-branches'),a=c.getBoundingClientRect(),r=e.getBoundingClientRect();const z=c.currentCSSZoom||1;c.scrollLeft+=(r.x+r.width/2-a.x)/z-c.clientWidth/2;c.scrollTop+=(r.y+r.height/2-a.y)/z-c.clientHeight/2;const q=e.getBoundingClientRect(),x=q.x+q.width/2,y=q.y+q.height/2;return {key:e.dataset.dropTarget,x,y,hit:e.contains(document.elementFromPoint(x,y))}});
   steps.legalTarget=hit;await p.screenshot({path:path.join(out,id+'-legal-end.png')});
   if(hit.hit)await p.touchscreen.tap(hit.x,hit.y);await waitForMotion(p);steps.after=await snapshot(p);await p.screenshot({path:path.join(out,id+'-placed.png')});
  }
  const normal=steps.long.units.filter(u=>u.w>0&&u.h>0),min=Math.min(...normal.map(u=>Math.min(u.w,u.h))),max=Math.max(...normal.map(u=>Math.min(u.w,u.h)));
  const phaseGeometry=Object.fromEntries(['start','long','drag','choose','after'].map(k=>{
    const v=steps[k],c=v?.g?.current;
    const shown=v?.units?.filter(u=>!u.cls.includes('motion'))||[];
    const sizes=shown.map(u=>Math.min(u.w,u.h)),range=[Math.min(...sizes),Math.max(...sizes)];
    return [k,{screenStrict:!!c&&strict(c.screen),dockStrict:!!c&&strict(c.dock),areaStrict:!!c&&strict(c.area),chainHeight:v?.chain?.h||0,unitRange:range,poster:shown.length>0&&shown.every(u=>u.poster)}];
  }));
  const st=steps.start.g.current,a=st.chain,b=st.center;
  const openingCenterFullyVisible=!!a&&!!b&&a.x<=b.x+.01&&a.y<=b.y+.01&&a.x+a.w+.01>=b.x+b.w&&a.y+a.h+.01>=b.y+b.h&&strict(a);
  const metrics={openingCenterFullyVisible,phaseGeometry,screenStrict:strict(steps.long.g.current.screen),dockStrict:strict(steps.long.g.current.dock),areaStrict:strict(steps.long.g.current.area),unitRange:[min,max],allPoster:normal.every(u=>u.poster),endpointHits:steps.pan.filter(x=>x.hit).length,endpointCount:steps.pan.length,touchMoved:steps.drag.chain.sx>0||steps.drag.chain.sy>0,touchNeeded:dx>0||dy>0,gesture:{x,y,dx,dy,z:c.z},legalTarget:steps.legalTarget||null,legalAccepted:!!steps.after&&steps.after.units.filter(x=>x.cls.includes('chicken-table-tile')).length===steps.choose.units.filter(x=>x.cls.includes('chicken-table-tile')).length+1,prepared:!!steps.play.choice,errors};
  fs.writeFileSync(path.join(out,id+'.json'),JSON.stringify({steps,metrics},null,2));report.cases.push({id,...metrics});
  console.log(id,JSON.stringify(metrics));assert.ok(Object.values(phaseGeometry).every(v=>v.screenStrict&&v.areaStrict&&v.dockStrict&&v.chainHeight>0&&v.unitRange[1]-v.unitRange[0]<1&&v.poster),'strict outer geometry and common unit every phase');assert.ok(openingCenterFullyVisible,'opening center fully visible and chain no scroll');assert.ok(metrics.unitRange[1]-metrics.unitRange[0]<1&&metrics.allPoster,'exact common physical poster units');assert.ok(metrics.endpointCount>0&&metrics.endpointHits===metrics.endpointCount,'all legal endpoints addressable');assert.ok(!metrics.touchNeeded||metrics.touchMoved,'trusted CDP touch pans');assert.ok(metrics.prepared&&metrics.legalAccepted,'native clicked legal target placement');assert.equal(errors.length,0,errors.join(';'));
 }catch(e){let r=report.cases.find(c=>c.id===id);if(r)r.error=String(e.stack||e);else report.cases.push({id,error:String(e.stack||e),errors});fs.writeFileSync(path.join(out,id+'-ERROR.json'),JSON.stringify(steps,null,2));process.exitCode=1}
 finally{await ctx.close()}
}
}finally{await b.close();fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2))}})().catch(e=>{report.errors.push(String(e.stack||e));fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));process.exitCode=1});
