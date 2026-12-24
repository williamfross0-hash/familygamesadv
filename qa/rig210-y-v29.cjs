const {chromium,firefox}=require('playwright'),fs=require('fs');
const engine=process.env.ENGINE||'chromium',out='rig210-y-v29-'+engine;
fs.mkdirSync(out,{recursive:true});
const report={engine,scope:'Native browser public renderer and exact mascot sync/drag source slices; synthetic callback state, measured-model header/dock, not normal menu or multiplayer. Compare original V24 single-mascot physical geometry; local multi-mascot cases diagnostic, no release PASS.',cases:[],errors:[]};
const eq=r=>r&&r[0]===r[1]&&r[2]===r[3],inside=(a,b)=>a[0]<b[0]+b[2]-.02&&a[0]+a[2]>b[0]+.02&&a[1]<b[1]+b[3]-.02&&a[1]+a[3]>b[1]+.02;
const rectEq=(a,b)=>a&&b&&a.every((x,i)=>Math.abs(x-b[i])<.05);
(async()=>{const browser=await (engine==='firefox'?firefox:chromium).launch({headless:false,args:engine==='chromium'?['--no-sandbox','--disable-background-networking']:[]});
try{const ctx=await browser.newContext({reducedMotion:'reduce',hasTouch:true});await ctx.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:8765/')?r.continue():r.abort());
const page=await ctx.newPage();page.on('pageerror',e=>report.errors.push(String(e)));
const dragTouchCtx=engine==='chromium'?await browser.newContext({reducedMotion:'reduce',hasTouch:true}):null;
if(dragTouchCtx)await dragTouchCtx.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:8765/')?r.continue():r.abort());
const dragTouchPage=dragTouchCtx?await dragTouchCtx.newPage():null;dragTouchPage?.on('pageerror',e=>report.errors.push(String(e)));
const mouseCtx=await browser.newContext({reducedMotion:'reduce',hasTouch:false});await mouseCtx.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:8765/')?r.continue():r.abort());const mousePage=await mouseCtx.newPage();mousePage.on('pageerror',e=>report.errors.push(String(e)));
const cases=[];
for(const [w,h] of [[320,568],[568,320]])for(let n=2;n<=8;n++)for(const team of [2,3,4])for(const phase of ['initial','score'])cases.push([w,h,n,team,phase]);
for(const [w,h] of [[390,844],[600,360],[740,700]])for(const n of [2,8])for(const team of [2,3,4])for(const phase of ['initial','score'])cases.push([w,h,n,team,phase]);
for(const [w,h] of [[320,568],[568,320],[390,844],[651,700],[359,640],[360,640],[375,667],[412,732],[600,360],[700,350],[740,700]])for(const phase of ['initial','score'])for(const team of ['free',1])for(const n of [2,8])cases.push([w,h,n,team,phase]);
for(const [w,h] of [[320,568],[568,320]])for(let n=3;n<=7;n++)for(const team of ['free',1])cases.push([w,h,n,team,'score']);
const scrollFit=v=>v.scrollAudit.every(e=>e.max.every(n=>Math.abs(n)<.1)&&e.client.every((n,i)=>n===e.scroll[i])&&e.overflow.every(x=>x!=='scroll')&&e.gutter[1]<=1&&(e.gutter[0]<=1||e.gutterPolicy?.includes('stable')&&e.overflow[1]==='auto'));
const containedFit=v=>v.escaped.length===0;
const readableHeaders=v=>v.headerWords.every(w=>w.word.length>10||w.lines===1);
const scoreInkFits=v=>v.scoreInk.every(e=>e.ink.every(r=>r[0]>=e.r[0]-1.5&&r[0]+r[2]<=e.r[0]+e.r[2]+1.5&&r[1]>=e.r[1]-1.5&&r[1]+r[3]<=e.r[1]+e.r[3]+1.5));
async function snapshot(){return page.evaluate(()=>{syncLocalMascots();return snap()})}
async function tap(selector,index,expected){const e=page.locator(selector).nth(index);if(!await e.count()||await e.isDisabled())return null;const d=await e.evaluate(el=>{const r=el.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {r:[r.x,r.y,r.width,r.height],hit:el===h||el.contains(h),contained:r.x>=0&&r.y>=0&&r.right<=innerWidth+.5&&r.bottom<=innerHeight+.5,strict44:r.width>=43.99&&r.height>=43.99}});const before=await page.evaluate(()=>actions.length);if(d.hit&&d.contained){const [x,y,w,h]=d.r;await page.touchscreen.tap(x+w/2,y+h/2)} const after=await page.evaluate(n=>actions.slice(n),before);return {...d,applied:JSON.stringify(after)===JSON.stringify(expected),after}}
for(const [w,h,count,team,phase] of cases){
const id=[w,h,count,team,phase].join('-');await page.setViewportSize({width:w,height:h});await page.goto('http://127.0.0.1:8765/rig210-y-v29.html?mode=yahtzee&count='+count+'&phase='+phase+'&pet='+team+'&shell=live-model');await page.evaluate(()=>localStorage.clear());await page.reload();await page.waitForTimeout(35);
const s=await snapshot(),size=(w<=600||h<=500&&w<=1023?40:42)*(team==='free'?1:2),countPets=team==='free'?1:team;
const collisions=s.floats.flatMap((f,i)=>[...s.seats.flatMap(a=>a.text.flatMap(t=>t.ink.filter(r=>inside(f,r)).map(r=>({i,kind:'status',text:t.text,r})))),...s.controls.filter(c=>inside(f,c.r)).map(c=>({i,kind:'control',text:c.text,r:c.r})),...s.floats.slice(i+1).filter(r=>inside(f,r)).map(r=>({i,kind:'mascot',r})),...s.pieces.filter(r=>inside(f,r)).map(r=>({i,kind:'dice',r}))]);
const exactSize=s.floats.length===countPets&&s.floats.every(f=>Math.abs(f[2]-size)<.05&&Math.abs(f[3]-size)<.05),diceSize=w<=359||w<=700&&h<=350&&w>=h?20:28;
const physicalDice=s.pieces.length===5&&s.pieces.every(r=>Math.abs(r[2]-diceSize)<.05&&Math.abs(r[3]-diceSize)<.05);
const fit=scrollFit(s)&&(!(team>=2)||containedFit(s))&&eq(s.area)&&eq(s.dock)&&eq(s.screen)&&s.scrolls.length===0&&s.layout.every(x=>!/\by-(paper|game)\b/.test(x.cls)||eq(x.scroll));
const c={id,s,exactSize,physicalDice,fit,collisions,pages:[],scores:[],actions:[],drag:null};report.cases.push(c);
await page.screenshot({path:out+'/'+id+'.png'});
const choices=await page.evaluate(()=>view.choices.map(v=>v.target)),move=key=>[{type:'familyMove',round:1,turn:1,choice:choices.indexOf(key)}];
if(phase==='score'){
 c.dieTaps=[];
 for(let i=0;i<5;i++){const d=await tap('.y-cup',i,[]);const selected=await page.locator('.y-cup').nth(i).getAttribute('aria-pressed');const release=await tap('.y-cup',i,[]);const cleared=await page.locator('.y-cup').nth(i).getAttribute('aria-pressed');c.dieTaps.push({i,d,selected,release,cleared,pass:d?.hit&&d?.strict44&&selected==='true'&&release?.hit&&release?.strict44&&cleared==='false'});}
 c.actions.push(await tap('.y-cup',1,[]));c.firstSelection=await page.locator('.y-cup').nth(1).getAttribute('aria-pressed');c.actions.push(await tap('.y-tray>.castle-action',0,[{type:'yahtzeeHold',round:1,turn:1,dice:[1],hold:true}]));await tap('.y-cup',1,[]);await tap('.y-cup',0,[]);c.actions.push(await tap('.y-tray>.castle-action',1,[{type:'yahtzeeHold',round:1,turn:1,dice:[0],hold:false}]));await tap('.y-cup',0,[]);}
c.actions.push(await tap('.y-tray>.castle-action',phase==='score'?2:0,move('roll')));
for(let j=0;j<16;j++){const v=await snapshot();const rows=v.scoreRows.filter(r=>!r.hidden).map(r=>r.index);c.pages.push({rows,fit:scrollFit(v)&&(!(team>=2)||containedFit(v))&&eq(v.area)&&eq(v.dock)&&eq(v.screen)&&v.scrolls.length===0&&v.layout.every(x=>!/\by-(paper|game)\b/.test(x.cls)||eq(x.scroll)),hit:v.controls.every(x=>x.hit),scoreInk:scoreInkFits(v),scoreCells:v.scoreInk,scrollAudit:v.scrollAudit,escaped:v.escaped,readableHeaders:readableHeaders(v),headerWords:v.headerWords});
if(phase==='score')for(const i of rows)if(i<13)c.scores.push({i,...await tap('.y-paper tbody tr:nth-child('+(i+1)+') td button',0,move('box'+i))});
const next=await tap('.y-pager button',1,[]);if(!next||!next.hit||!next.contained)break;
}
// Preserve V24's original opponent selector coverage; retain each real
// selected column and independently audit the split header's short words.
if(count>2){
 c.compares=[];
 for(let i=1;i<count;i++){
  await page.locator('.y-compare select').selectOption('bot'+i);
  const v=await snapshot(),selected=await page.evaluate(()=>{const sel=document.querySelector('.y-compare select');return {name:sel.selectedOptions[0].textContent,headers:[...document.querySelectorAll('.y-paper thead th')].filter(e=>e.getClientRects().length).map(e=>e.textContent)}});
  const x={i,selected,fit:scrollFit(v)&&(!(team>=2)||containedFit(v))&&eq(v.area)&&eq(v.dock)&&eq(v.screen)&&v.scrolls.length===0,hit:v.controls.every(x=>x.hit),scoreInk:scoreInkFits(v),readableHeaders:readableHeaders(v),headerWords:v.headerWords,scoreCells:v.scoreInk};
  x.pass=x.fit&&x.hit&&x.scoreInk&&selected.headers.length===3&&selected.headers[2]===selected.name&&(!(team>=2&&(w<=359||w<=599&&h<=400&&w>=h))||x.readableHeaders);
  c.compares.push(x);
  if(team>=2&&count===8&&phase==='score'&&(w===320||w===568))await page.screenshot({path:out+'/'+id+'-compare-'+i+'.png'});
 }
}
if(team>=2&&count===6&&phase==='initial'){
 const url=page.url();await mousePage.setViewportSize({width:w,height:h});await mousePage.goto(url);await mousePage.evaluate(()=>localStorage.clear());await mousePage.reload();
 const before=await mousePage.evaluate(()=>{syncLocalMascots();window.pointerEvents=[];for(const type of ['pointerdown','pointermove','pointerup','dblclick'])document.addEventListener(type,e=>{if(e.target.closest?.('.fg-local-mascot'))window.pointerEvents.push({type,button:e.button,pointerType:e.pointerType,isTrusted:e.isTrusted})},true);return snap().floats});
 const passes=[];
 for(let i=0;i<before.length;i++){
   const r=before[i],x=r[0]+r[2]/2,y=r[1]+r[3]/2;
   const hit=await mousePage.evaluate(({x,y})=>document.elementFromPoint(x,y)?.closest('.fg-local-mascot')?.dataset.pet,{x,y});
   await mousePage.mouse.move(x,y);await mousePage.mouse.down();await mousePage.mouse.move(w-45,h-45,{steps:8});await mousePage.mouse.up();
   const after=await mousePage.evaluate(()=>{syncLocalMascots();return snap().floats}),moved=after[i];
   await mousePage.mouse.dblclick(moved[0]+moved[2]/2,moved[1]+moved[3]/2);
   const reset=await mousePage.evaluate(()=>{syncLocalMascots();return snap().floats});
   passes.push({i,hit,after,reset,pass:!rectEq(before[i],after[i])&&before.every((x,j)=>j===i||rectEq(x,after[j]))&&before.every((x,j)=>rectEq(x,reset[j]))});
 }
 const events=await mousePage.evaluate(()=>window.pointerEvents);
 c.drag={before,passes,events,pass:passes.every(x=>x.pass)};
 if(engine==='chromium'){
   await dragTouchPage.setViewportSize({width:w,height:h});await dragTouchPage.goto(url);await dragTouchPage.evaluate(()=>localStorage.clear());await dragTouchPage.reload();
   const initial=await dragTouchPage.evaluate(()=>{syncLocalMascots();return snap().floats});
   const session=await dragTouchCtx.newCDPSession(dragTouchPage),r=initial[0],x=r[0]+r[2]/2,y=r[1]+r[3]/2;
   await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
   for(let j=1;j<=8;j++)await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+(w-45-x)*j/8,y:y+(h-45-y)*j/8}]});
   await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   const after=await dragTouchPage.evaluate(()=>{syncLocalMascots();return snap().floats}), moved=after[0];await dragTouchPage.mouse.dblclick(moved[0]+moved[2]/2,moved[1]+moved[3]/2);const reset=await dragTouchPage.evaluate(()=>{syncLocalMascots();return snap().floats});
   c.touch={initial,after,reset,pass:!rectEq(initial[0],after[0])&&initial.slice(1).every((x,i)=>rectEq(x,after[i+1]))&&initial.every((x,i)=>rectEq(x,reset[i]))};await session.detach();
 }
}
c.strict=exactSize&&physicalDice&&fit&&!collisions.length&&c.pages.every(x=>x.fit&&x.hit&&(team<2||team==='free'||x.scoreInk&&(!(w<=359||w<=599&&h<=400&&w>=h)||x.readableHeaders)))&&new Set(c.pages.flatMap(x=>x.rows)).size===16&&c.actions.every(x=>x?.hit&&x?.strict44&&x?.applied)&&(phase!=='score'||c.scores.length===13&&c.scores.every(x=>x.hit&&x.strict44&&x.applied))&&(!c.compares||c.compares.every(x=>x.pass))&&(!c.drag||c.drag.pass)&&(!c.touch||c.touch.pass)&&(!c.dieTaps||c.dieTaps.every(x=>x.pass)&&c.firstSelection==='true');
console.log(id,JSON.stringify({strict:c.strict,fit,exactSize,physicalDice,collisions:collisions.length,pages:c.pages.length,scores:c.scores.filter(x=>x.applied&&x.strict44&&x.hit).length,drag:c.drag?.pass,touch:c.touch?.pass,scoreInk:c.pages.every(x=>x.scoreInk)}));
}
}finally{await browser.close();fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2))}
})().catch(e=>{report.errors.push(String(e.stack||e));fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2));console.error(e);process.exitCode=1})
