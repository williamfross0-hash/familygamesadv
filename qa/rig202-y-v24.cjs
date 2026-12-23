const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const out='rig202-y-v24-evidence';fs.mkdirSync(out,{recursive:true});const report={scope:'Exact public Yahtzee renderer + measured compact live shell, real game-drag source and local mascot slice; original score rule-bound callbacks exercised in synthetic state, not ordinary gameplay. V22 baseline vs V24 candidate at expanded modeled portrait/landscape breakpoints and intermediate counts (non-measured headers estimated conservatively), no deployed change.',pairs:[],errors:[]};
(async()=>{const browser=await chromium.launch({headless:false,args:['--no-sandbox','--disable-background-networking']});try{
const ctx=await browser.newContext({reducedMotion:'reduce',hasTouch:true});await ctx.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:8765/')?r.continue():r.abort());const page=await ctx.newPage();page.on('pageerror',e=>report.errors.push(String(e)));
async function describe(selector,index=0){
 return await page.evaluate(({selector,index})=>{const b=document.querySelectorAll(selector)[index];if(!b||b.disabled)return null;const r=b.getBoundingClientRect(), hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {selector,index,text:b.innerText||b.getAttribute('aria-label'),rect:[r.x,r.y,r.width,r.height],hit:!!hit&&(hit===b||b.contains(hit)),contained:r.x>=-.01&&r.y>=-.01&&r.right<=innerWidth+.5&&r.bottom<=innerHeight+.5,strict44:r.width>=43.99&&r.height>=43.99}}, {selector,index});
}
async function tap(selector,index,expected){
 const d=await describe(selector,index);if(!d)return null;
 const before=await page.evaluate(()=>actions.length),[x,y,w,h]=d.rect;
 if(d.contained&&d.hit)await page.touchscreen.tap(x+w/2,y+h/2);
 const after=await page.evaluate(n=>actions.slice(n),before);
 return {...d,after,applied:expected===undefined?null:JSON.stringify(after)===JSON.stringify(expected)};
}
const cases=[];
for(const [w,h] of [[320,568],[568,320],[390,844],[651,700]])for(const count of [2,8])for(const phase of ['initial','score'])for(const pet of ['free','paid'])cases.push([w,h,count,phase,pet]);
for(const [w,h] of [[359,640],[360,640],[375,667],[412,732],[600,360],[700,350],[740,700]])for(const phase of ['initial','score'])for(const pet of ['free','paid'])cases.push([w,h,8,phase,pet]);
for(const [w,h] of [[320,568],[568,320]])for(const count of [3,4,5,6,7])for(const pet of ['free','paid'])cases.push([w,h,count,'score',pet]);
for(const [width,height,count,phase,pet] of cases){
const id=[width,height,count,phase,pet].join('-'),pair={id};
await page.setViewportSize({width,height});
for(const arm of ['baseline','candidate']){
 await page.goto('http://127.0.0.1:8765/rig202-y-v24-'+arm+'.html?mode=yahtzee&count='+count+'&phase='+phase+'&pet='+pet+'&arm='+arm+'&shell=live-model');
 await page.waitForTimeout(80);
 pair[arm]=await page.evaluate(()=>{syncLocalMascots();return snap()});
 await page.screenshot({path:path.join(out,id+'-'+arm+'.png')});
 if(arm==='baseline')continue;
 const c=pair.candidate;c.pages=[];c.scoreTaps=[];c.actionTaps=[];c.dieTaps=[];
 const choices=await page.evaluate(()=>view.choices.map(v=>v.target));
 const move=key=>[{type:'familyMove',round:1,turn:1,choice:choices.indexOf(key)}];
 if(phase==='score'){
   // Exact real FGDrag.selection: pick each die then toggle same die off.
   for(let i=0;i<5;i++){
     const d=await tap('.y-cup',i,[]), selected=await page.locator('.y-cup').nth(i).getAttribute('aria-pressed');
     await tap('.y-cup',i,[]);
     c.dieTaps.push({...d,selected:selected==='true'});
   }
   await tap('.y-cup',1,[]);
   c.actionTaps.push(await tap('.y-tray>.castle-action',0,[{type:'yahtzeeHold',round:1,turn:1,dice:[1],hold:true}]));
   await tap('.y-cup',1,[]);await tap('.y-cup',0,[]);
   c.actionTaps.push(await tap('.y-tray>.castle-action',1,[{type:'yahtzeeHold',round:1,turn:1,dice:[0],hold:false}]));
   await tap('.y-cup',0,[]);
 }
 const rollIndex=phase==='score'?2:0;c.actionTaps.push(await tap('.y-tray>.castle-action',rollIndex,move('roll')));
 // Every score category remains in original DOM; navigate all pages by trusted taps.
 for(let j=0;j<16;j++){
   const s=await page.evaluate(()=>{syncLocalMascots();return snap()});
   const visible=s.scoreRows.filter(r=>!r.hidden).map(r=>r.index);
   const pageNav=await page.evaluate(()=>document.querySelector('.y-pager span')?.textContent||'');
   const details={page:pageNav,visible,area:s.area,dock:s.dock,screen:s.screen,scrolls:s.scrolls,controlRects:s.controls,seatRects:s.seats.map(x=>x.rect),scoreRect:s.table,layout:s.layout,pieces:s.pieces,seats:s.seats};
   c.pages.push(details);
   for(const i of visible){
     if(i>=13||phase!=='score')continue;
     const key='box'+i;
     const btn=await tap('.y-paper tbody tr:nth-child('+(i+1)+') td button',0,move(key));
     if(btn)c.scoreTaps.push({...btn,row:i});
   }
   if(pet==='paid'&&count===8&&phase==='score'&&(j===0||j===1||j===Math.ceil(16/(width<=359||height<=350?2:width<600?5:6))-1)){
     await page.screenshot({path:path.join(out,id+'-candidate-page-'+j+'.png')});
   }
   const next=await tap('.y-pager button',1,[]);details.next=next;
   if(!next)break;
   if(!next.hit||!next.contained)break;
 }
 // Compare all seven opponents by original selector input, then verify columns.
 if(count>2){
   c.compares=[];for(let i=1;i<count;i++){
     await page.locator('.y-compare select').selectOption('bot'+i);
     const visible=await page.evaluate(()=>[...document.querySelectorAll('.y-paper thead th')].filter(e=>getComputedStyle(e).display!=='none').map(e=>e.textContent));
     c.compares.push({i,visible});
   }
 }
 // Reverse navigation through all pages using the existing controls.
 c.reverse=[];for(let j=0;j<16;j++){const prev=await tap('.y-pager button',0,[]);if(!prev)break;c.reverse.push(prev);if(!prev.hit||!prev.contained)break;}
}
report.pairs.push(pair);
const c=pair.candidate;console.log(id,JSON.stringify({dock:c.dock,area:c.area,paid:c.placeholder,pages:c.pages.length,covered:new Set(c.pages.flatMap(p=>p.visible)).size,taps:c.scoreTaps.filter(t=>t.applied&&t.strict44).length,actions:c.actionTaps.filter(t=>t?.applied&&t?.strict44).length,dice:c.dieTaps.filter(t=>t.selected&&t.strict44).length}));
}
await ctx.close();
// Native CI fails on any strict regression; screenshots and report retained.
 const eq=(v)=>v&&v[0]===v[1]&&v[2]===v[3];
 const art=(a,b)=>Math.abs(a[2]-b[2])<=.016&&Math.abs(a[3]-b[3])<=.016;
 const failures=[];
 for(const {id,baseline,candidate:c} of report.pairs){
   const [w,h,count,phase]=id.split('-');
   const assert=(pass,label)=>{if(!pass)failures.push(id+': '+label)};
   assert(eq(c.area)&&eq(c.dock)&&eq(c.screen),'outer geometry');
   assert(c.pages.every(p=>eq(p.area)&&eq(p.dock)&&eq(p.screen)&&p.scrolls.length===0&&p.layout.every(x=>!['y-paper','y-game'].includes(x.cls)||eq(x.scroll))),'every page strict inner and outer geometry');
   assert(c.pieces.length===baseline.pieces.length&&c.pieces.every((v,i)=>art(v,baseline.pieces[i])),'physical dice art dimensions');
   assert(new Set(c.pages.flatMap(p=>p.visible)).size===16,'all 16 categories visible');
   assert(c.actionTaps.every(t=>t?.applied&&t?.strict44&&t?.hit&&t?.contained),'strict original action targets');
   assert(c.dieTaps.every(t=>t.selected&&t.strict44&&t.hit&&t.contained),'strict indexed dice');
   assert(phase!=='score'||c.scoreTaps.length===13&&c.scoreTaps.every(t=>t.applied&&t.strict44&&t.hit&&t.contained),'all 13 strict original score targets');
   assert(!c.compares||c.compares.every(t=>t.visible.length===3),'comparison retains exactly label, local and selected opponent');
 }
 report.strictFailures=failures;report.strictPasses=report.pairs.length-new Set(failures.map(x=>x.split(':')[0])).size;
 if(report.pairs.length!==80||failures.length||report.errors.length)throw Error('Strict native gate: '+JSON.stringify(failures));
}finally{await browser.close();fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));}})().catch(e=>{report.errors.push(String(e.stack||e));fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));console.error(e);process.exitCode=1});
