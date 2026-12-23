'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const out='rig185-uno-native-evidence',origin='http://127.0.0.1:8765';fs.mkdirSync(out,{recursive:true});
const report={scope:'Headed native Chromium synthetic roster DOM matching known UNO direct children; exact repo CSS in loader order, exact syncLocalMascots source slice and actual free image and status-drag.js. No normal game or protected core; basic base CSS/physical card backs/dock mocked; paid/wide only guard comparison; mascot pointer helper stub. Separate cold document baseline/candidate without style toggle.',pairs:[],statusDrag:[],errors:[]};
const eq=(a,b,t=.9)=>a&&b&&a.every((v,i)=>Math.abs(v-b[i])<=t);
function inside(r,o,t=.9){return r&&o&&r[0]>=o[0]-t&&r[1]>=o[1]-t&&r[0]+r[2]<=o[0]+o[2]+t&&r[1]+r[3]<=o[1]+o[3]+t}
function overlaps(a,b){return Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0])>1&&Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1])>1}
function side(s){return s.seats.find(e=>e.owner==='local')}
function diagnostics(s){
 const e=side(s),f=s.floats[0]?.r,problems=[];
 if(!f)return ['missing floating mascot'];
 if(!eq(e.placeholder,f))problems.push('placeholder vs physical floating mismatch');
 if(!inside(f,e.outer))problems.push('floating outside local seat');
 if([e.header,e.score].some(r=>overlaps(r,f)))problems.push('mascot intersects header/score');
 if([e.header,e.score].some(r=>!inside(r,e.outer)))problems.push('status outside seat');
 if(e.scroll[0]>e.scroll[1]+1||e.scroll[2]>e.scroll[3]+1)problems.push('local overflow');
 if(s.seats.some(e=>e.background!=='rgba(0, 0, 0, 0)'||e.shadow!=='none'))problems.push('opaque status background/shadow');
 const group=[e.header,e.score,f],l=Math.min(...group.map(r=>r[0])),r=Math.max(...group.map(r=>r[0]+r[2])),x=(l+r)/2,center=e.outer[0]+e.outer[2]/2;
 if(Math.abs(x-center)>2)problems.push('local group horizontal center delta '+(x-center).toFixed(2));
 if(!s.floats[0].decoded)problems.push('free image not decoded');
 return problems;
}
(async()=>{const browser=await chromium.launch({headless:false,args:['--no-sandbox','--disable-background-networking','--disable-sync']});
 try{
 const context=await browser.newContext({viewport:{width:320,height:568},reducedMotion:'reduce'});await context.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());const page=await context.newPage();page.on('pageerror',e=>report.errors.push(String(e)));
 const cases=[];
 for(const wh of [[320,568],[651,700],[568,320],[844,390],[1024,768],[1920,975]])for(const count of [2,8])cases.push({wh,count,long:false,variant:'default'});
 for(const wh of [[390,844],[651,844]])for(const variant of ['paid','wide'])cases.push({wh,count:2,long:false,variant});
 for(const z of cases){
  const [w,h]=z.wh,id=[w+'x'+h,z.count,z.long?'long':'short',z.variant].join('-');await page.setViewportSize({width:w,height:h});let pair={id,case:z};
  for(const mode of ['baseline','candidate']){
    await page.goto(origin+'/rig185-uno-'+mode+'.html?count='+z.count+'&long='+Number(z.long)+'&variant='+z.variant,{waitUntil:'load'});
    await page.waitForTimeout(100);const first=await page.evaluate(()=>({dom:window.firstSnap,raf:window.firstRaf})),before=await page.evaluate(()=>snap());
    await page.evaluate(()=>syncLocalMascots());await page.waitForTimeout(80);const actual=await page.evaluate(()=>snap()),problems=diagnostics(actual);
    pair[mode]={first,before,actual,problems};console.log(id,mode,problems.join(';')||'clean fixture');
    if(true)await page.screenshot({path:path.join(out,id+'-'+mode+'.png')});
  }
  const a=pair.baseline.actual,b=pair.candidate.actual,la=side(a),lb=side(b);pair.delta={local:lb.outer.map((x,i)=>x-la.outer[i]),seatSizes:b.seats.map((x,i)=>x.outer.slice(2).map((v,j)=>v-a.seats[i].outer[j+2])),roster:b.roster.map((x,i)=>x-a.roster[i]),physicalArtUnchanged:b.seats.every((s,i)=>eq(s.deck.slice(2),a.seats[i].deck.slice(2)))&&eq(b.rack.slice(2),a.rack.slice(2))&&eq(b.public.slice(2),a.public.slice(2)),transparent:b.seats.every(s=>s.background==='rgba(0, 0, 0, 0)'&&s.shadow==='none'),untargetedSame:JSON.stringify(a)===JSON.stringify(b),firstMascotMatchesSettled:eq(pair.candidate.before.floats[0]?.r,pair.candidate.actual.floats[0]?.r)};
  pair.delta.equalSeats=b.seats.every(s=>eq(s.outer.slice(2),b.seats[0].outer.slice(2)));pair.delta.noTableScroll=b.tableScroll[0]>=b.tableScroll[1]-1&&b.tableScroll[2]>=b.tableScroll[3]-1;pair.delta.strictNoTableScroll=b.tableScroll[0]>=b.tableScroll[1]&&b.tableScroll[2]>=b.tableScroll[3];
  pair.delta.actualCollision=b.floats.some(f=>[lb.name,lb.deckWrap,lb.score].some(r=>overlaps(r,f.r)));
  pair.delta.allFloatsContained=b.floats.every(f=>inside(f.r,lb.outer));const union=[lb.header,lb.score,...b.floats.map(f=>f.r)];pair.delta.unionCenterDelta=(Math.min(...union.map(a=>a[0]))+Math.max(...union.map(a=>a[0]+a[2])))/2-(lb.outer[0]+lb.outer[2]/2);report.pairs.push(pair);fs.writeFileSync(path.join(out,id+'.json'),JSON.stringify(pair,null,2));
 }
 // Exact native status text portal is desktop-only; candidate portrait scope
 // must leave actual original desktop drag/reset behavior unchanged.
 for(const mode of ['baseline','candidate']){
  await page.setViewportSize({width:1366,height:800});
  await page.goto(origin+'/rig185-uno-'+mode+'.html?count=2',{waitUntil:'load'});await page.waitForTimeout(120);
  try{
    const i=await page.evaluate(()=>snap()),handle=page.locator('[data-fg-seat-local] .table-seat-name[data-fg-status-handle]'),r=await handle.boundingBox();
    assert(r);await page.mouse.move(r.x+r.width/2,r.y+r.height/2);await page.mouse.down();await page.mouse.move(300,380,{steps:9});await page.mouse.up();await page.waitForTimeout(80);const m=await page.evaluate(()=>snap());
    assert(m.ghosts.length>=1);assert(eq(side(i).deck,side(m).deck));assert(eq(i.floats[0].r,m.floats[0].r));
    await page.evaluate(()=>fixture(2,false,'default','isolated'));await page.waitForTimeout(120);assert((await page.evaluate(()=>snap())).ghosts.length>=1);
    await page.evaluate(()=>fixture(2,false,'default','other'));await page.waitForTimeout(120);assert.equal((await page.evaluate(()=>snap())).ghosts.length,0);
    const p=page.locator('.fg-local-mascot'),before=(await page.evaluate(()=>snap())).floats[0].r;await p.focus();await page.keyboard.press('ArrowDown');const after=(await page.evaluate(()=>snap())).floats[0].r;assert(Math.abs(after[1]-before[1]-8)<=.9);await p.dblclick();assert(eq((await page.evaluate(()=>snap())).floats[0].r,before));
    report.statusDrag.push({mode,ok:true,initial:i,moved:m,mascotKeyboard:{before,after}});console.log(mode,'native desktop status drag/redraw/room reset, mascot keyboard/dblclick PASS')
  }catch(e){report.statusDrag.push({mode,ok:false,error:String(e.stack||e)});console.log(mode,'DRAG HOLD',String(e))}
 }
 await context.close();
 } finally{await browser.close();fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2))}
})().catch(e=>{report.errors.push(String(e.stack||e));fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));console.error(e);process.exitCode=1});
