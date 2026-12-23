'use strict';
const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const out='rig184-cash-parity-native-evidence',origin='http://127.0.0.1:8765';fs.mkdirSync(out,{recursive:true});
const report={scope:'Actual headed Chrome; public exact FGBoardTable.surround and CSS, actual syncLocalMascots source slice/Smiley IMG. Synthetic game data/board, actual public token atlas callback, no normal gameplay. Distinct cold docs no style toggle; CSS display-fit scale synthetic. No pointer helper. Exact current runtime CSS vs separate scoped compact-only port; compare all 124 original cases; report diagnostics not asserted as release pass.',pairs:[],errors:[]};
const close=(a,b,t=.8)=>Math.abs(a-b)<=t;
function same(a,b,t=.8){return a&&b&&a.every((x,i)=>close(x,b[i],t))}
function inside(r,o,t=.8){return r&&o&&r[0]>=o[0]-t&&r[1]>=o[1]-t&&r[0]+r[2]<=o[0]+o[2]+t&&r[1]+r[3]<=o[1]+o[3]+t}
function overlaps(a,b){return Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0])>1&&Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1])>1}
function local(s){return s.seats.find(e=>e.local)}
function diag(s){
 const l=local(s),problems=[];
 if(!inside(s.floating,l.rect))problems.push('floating outside local seat');
 if(!same(l.p,s.floating))problems.push('physical placeholder != floating');
 if([...l.text,...l.bills].some(x=>overlaps(x.rect,s.floating)))problems.push('floating intersects status or bill');
 if(s.seats.some(e=>!e.tokenReady))problems.push('real token cutout not decoded');
 if(s.seats.some(e=>e.bills.some(b=>e.text.filter(t=>t.name!=='fg-bill-tray').some(t=>t.ink.some(r=>overlaps(b.paint,r))))))problems.push('conservative bill shadow paint intersects text ink bounds');
 if(s.seats.some(e=>e.text.some(t=>t.name!=='fg-bill-tray'&&(t.scroll[0]>t.scroll[1]+1||t.scroll[2]>t.scroll[3]+1))))problems.push('text overflow');
 if(s.seats.some(e=>e.nameText && (overlaps(e.token,e.nameText)||e.text.filter(t=>t.name!=='fg-seat-name').some(t=>overlaps(e.token,t.rect)))))problems.push('physical token intersects other status');
 if(s.seats.some(e=>e.scroll[0]>e.scroll[1]||e.scroll[2]>e.scroll[3]))problems.push('strict seat overflow');
 if(s.seats.some(e=>e.nativeScrollbar.some(n=>n>2)))problems.push('native visible scrollbar');
 if(s.seats.some(e=>[...e.text,...e.bills].some(c=>!inside(c.rect,e.rect))))problems.push('status or bills outside seat');
 if(s.seats.some(e=>!same(e.rect.slice(2),l.rect.slice(2))))problems.push('seat outer equality');
 if(s.seats.some(e=>e.bg!=='rgba(0, 0, 0, 0)'||e.shadow!=='none'))problems.push('transparent seat');
 if(!s.imageDecoded)problems.push('mascot image not decoded');
 if(s.seats.some(e=>{const tray=e.text.find(t=>t.name==='fg-bill-tray');return tray&&e.bills.some(b=>!inside(b.rect,tray.rect))}))problems.push('bill art outside tray');
 const delta=(l.union[0]+l.union[2])/2-(l.rect[0]+l.rect[2]/2);
 if(Math.abs(delta)>2)problems.push('horizontal center delta '+delta.toFixed(2));
 return problems;
}
(async()=>{const browser=await chromium.launch({headless:false,args:['--no-sandbox','--disable-background-networking','--disable-sync']});
 try{
 const ctx=await browser.newContext({viewport:{width:320,height:568},reducedMotion:'reduce'});await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
 const page=await ctx.newPage();page.on('pageerror',e=>report.errors.push(String(e)));
 const cases=[];
 const profiles=[{w:650,h:844,header:89,scale:1},{w:651,h:844,header:89,scale:1},{w:768,h:1024,header:125,scale:1},{w:844,h:390,header:37,scale:1},{w:1024,h:768,header:50,scale:.750733},{w:1920,h:975,header:76,scale:1}];
 for(const p of profiles)for(const count of [2,3,4,5,6,7,8])for(const late of (count>=6||p.w===651||p.w===768?[0,1]:[1]))cases.push({...p,mode:'monopoly',count,late});
 for(const p of [profiles[1],profiles[2],profiles[4]])for(const count of [7,8])for(const late of [0,1])cases.push({...p,mode:'life',count,late});
 for(const p of [{w:652,h:844,header:89,scale:1},{w:700,h:900,header:89,scale:1},{w:767,h:1024,header:125,scale:1},{w:651,h:700,header:89,scale:1},{w:700,h:740,header:89,scale:1}])for(const mode of ['life','monopoly'])for(const late of [0,1])cases.push({...p,mode,count:8,late});
 for(const p of [{w:320,h:568,header:89,scale:1},{w:568,h:320,header:37,scale:1}])for(const mode of ['life','monopoly'])for(const count of (p.w===320?[5,6,7,8]:[7,8]))for(const late of [0,1])cases.push({...p,mode,count,late});
 for(const z of cases){
  const id=[z.w+'x'+z.h,z.scale,z.mode,z.count,z.late?'late':'early'].join('-'),pair={id,case:z};
  await page.setViewportSize({width:z.w,height:z.h});
  for(const type of ['baseline','candidate']){
   const q=new URLSearchParams({mode:z.mode,count:z.count,late:z.late,scale:z.scale,header:z.header});
   await page.goto(origin+'/rig184-compact-cash-'+type+'.html?'+q,{waitUntil:'load'});await page.waitForFunction(()=>[...document.querySelectorAll('.fg-table-seat .estate-token')].every(x=>x.classList.contains('fg-cutout')),{},{timeout:15000});await page.waitForTimeout(60);
   const first=await page.evaluate(()=>({dom:window.firstDom,raf:window.firstRaf})),before=await page.evaluate(()=>cashSnap());
   await page.evaluate(()=>syncLocalMascots());await page.waitForTimeout(60);const actual=await page.evaluate(()=>cashSnap()),problems=diag(actual);console.log(id,type,problems.join(';')||'clean');
   pair[type]={first,before,actual,problems};
   if(z.late)await page.screenshot({path:path.join(out,id+'-'+type+'.png')});
  }
  const a=pair.baseline.actual,b=pair.candidate.actual,la=local(a),lb=local(b);
  pair.delta={boardSize:same(b.board.slice(2),a.board.slice(2),.25),candidateMascotPhysical:same(b.floating?.slice(2),[z.w<600||z.h<500?40:42,z.w<600||z.h<500?40:42],.25),boardAndSeatNoIntersection:!b.seats.some(e=>overlaps(e.rect,b.board)),rects:b.seats.every((e,i)=>same(e.rect,a.seats[i].rect,.25)),board:same(b.board,a.board,.25),tokenSizes:b.seats.every((e,i)=>same(e.token.slice(2),a.seats[i].token.slice(2),.25)),artNeverSmaller:b.seats.every((e,i)=>e.bills.length===a.seats[i].bills.length&&e.bills.every((f,j)=>f.rect[2]>=a.seats[i].bills[j].rect[2]-.25&&f.rect[3]>=a.seats[i].bills[j].rect[3]-.25)),artSizes:b.seats.map((e,i)=>e.bills.map((f,j)=>({old:a.seats[i].bills[j]?.rect.slice(2),next:f.rect.slice(2)}))),firstAnchorMatchesSettled:same(pair.candidate.before.floating,pair.candidate.actual.floating,.25)};
  report.pairs.push(pair);fs.writeFileSync(path.join(out,id+'.json'),JSON.stringify(pair,null,2));
 }
 await ctx.close();
 }finally{await browser.close();fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2))}
})().catch(e=>{report.errors.push(String(e.stack||e));fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));console.error(e);process.exitCode=1});
