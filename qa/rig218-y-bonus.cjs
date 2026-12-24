const {chromium,firefox}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict');
const engine=process.env.ENGINE||'chromium',out='rig218-y-bonus-'+engine;
fs.mkdirSync(out,{recursive:true});const report={engine,scope:'Exact PR112 rule callbacks/render/hold, explicitly seeded QA state and synthetic transport/finish bridge; not actual menu or real multiplayer.',cases:[],errors:[]};
const empty=()=>Array(13).fill(null),sheet=(pairs=[],bonus=0)=>{let boxes=empty();for(const [i,v] of pairs)boxes[i]=v;return {boxes,bonus}};
const scenarios=[
 {name:'first-yahtzee',dice:[6,6,6,6,6],s:sheet(),pick:11,points:50,deltaBonus:0,offers:[[0,0],[1,0],[2,0],[3,0],[4,0],[5,30],[6,30],[7,30],[8,0],[9,0],[10,0],[11,50],[12,30]]},
 ...[1,2,3,4,5,6].map(n=>({name:'repeat-forced-upper-'+n,dice:Array(5).fill(n),s:sheet([[11,50]],100),pick:n-1,points:n*5,deltaBonus:100,offers:[[n-1,n*5]]})),
 {name:'repeat-joker-full-house',dice:[4,4,4,4,4],s:sheet([[3,12],[11,50]],100),pick:8,points:25,deltaBonus:100,offers:[[6,20],[7,20],[8,25],[9,30],[10,40],[12,20]]},
 {name:'repeat-joker-small-straight',dice:[4,4,4,4,4],s:sheet([[3,12],[11,50]]),pick:9,points:30,deltaBonus:100,offers:[[6,20],[7,20],[8,25],[9,30],[10,40],[12,20]]},
 {name:'repeat-joker-large-straight',dice:[4,4,4,4,4],s:sheet([[3,12],[11,50]]),pick:10,points:40,deltaBonus:100,offers:[[6,20],[7,20],[8,25],[9,30],[10,40],[12,20]]},
 {name:'joker-after-zero',dice:[4,4,4,4,4],s:sheet([[3,12],[11,0]]),pick:8,points:25,deltaBonus:0,offers:[[6,20],[7,20],[8,25],[9,30],[10,40],[12,20]]},
 {name:'joker-upper-fallback',dice:[4,4,4,4,4],s:sheet([[3,12],[6,10],[7,12],[8,25],[9,30],[10,40],[11,50],[12,18]]),pick:0,points:0,deltaBonus:100,offers:[[0,0],[1,0],[2,0],[4,0],[5,0]]},
 {name:'upper-bonus-threshold',dice:[1,2,3,4,5],s:sheet([[1,10],[2,12],[3,20],[4,20],[5,0]]),pick:0,points:1,deltaBonus:0,offers:[[0,1],[6,0],[7,0],[8,0],[9,30],[10,40],[11,0],[12,15]],upper:35},
 {name:'upper-bonus-below',dice:[2,2,3,4,5],s:sheet([[1,10],[2,12],[3,20],[4,20],[5,0]]),pick:0,points:0,deltaBonus:0,offers:[[0,0],[6,0],[7,0],[8,0],[9,30],[10,0],[11,0],[12,16]],upper:0},
 {name:'final-tie-callback',dice:[1,2,3,4,5],s:sheet(Array.from({length:12},(_,i)=>[i,0])),pick:12,points:15,deltaBonus:0,offers:[[12,15]],final:true}
];
function total(s){const u=s.boxes.slice(0,6).reduce((a,b)=>a+(b??0),0);return s.boxes.reduce((a,b)=>a+(b??0),0)+(u>=63?35:0)+s.bonus;}
(async()=>{
 const browser=await(engine==='firefox'?firefox:chromium).launch({headless:false,args:engine==='chromium'?['--no-sandbox']:[]});
 try{
  for(const [w,h] of [[568,320],[740,700]])for(const s of scenarios){
   const c={id:w+'-'+h+'-'+s.name,actions:[],errors:[]};report.cases.push(c);
   const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:true,reducedMotion:'reduce'});await ctx.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:8765/')?r.continue():r.abort());
   const page=await ctx.newPage();page.on('pageerror',e=>c.errors.push(String(e)));
   await page.goto('http://127.0.0.1:8765/rig217-y-play.html?mode=yahtzee&count=2&phase=initial&pet=4&shell=live-model');
   const other=s.final?sheet([...Array.from({length:12},(_,i)=>[i,0]),[12,15]]):sheet();
   await page.evaluate(a=>rigPlay.configure(a),{dice:s.dice,held:Array(5).fill(false),rolls:3,sheets:[s.s,other]});await page.waitForTimeout(60);
   const state=()=>page.evaluate(()=>rigPlay.state()),before=await state();
   c.before=before;c.offers=before.choices.filter(x=>x.target.startsWith('box')).map(x=>[+x.target.slice(3),+x.label.split(' · ').pop()]);
   assert.deepEqual(c.offers,s.offers);assert(before.choices.every(x=>x.target.startsWith('box')));
   async function tap(loc,label,enforce44){await page.evaluate(()=>syncLocalMascots());const m=await loc.evaluate(e=>{const r=e.getBoundingClientRect(),p=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {r:[r.x,r.y,r.width,r.height],hit:e===p||e.contains(p),disabled:e.disabled,inside:r.x>=0&&r.y>=0&&r.right<=innerWidth+.5&&r.bottom<=innerHeight+.5}});m.pass=m.hit&&m.inside&&!m.disabled&&(!enforce44||m.r[2]>=43.99&&m.r[3]>=43.99);c.actions.push({label,...m});assert(m.pass,JSON.stringify(m));await page.touchscreen.tap(m.r[0]+m.r[2]/2,m.r[1]+m.r[3]/2);await page.waitForTimeout(35);}
   const row=page.locator('.y-paper tbody tr').nth(s.pick);
   for(let i=0;i<16&&!await row.isVisible();i++)await tap(page.locator('.y-pager button').nth(1),'pager-next',false);
   assert(await row.isVisible());const button=row.locator('button').first();assert.equal(await button.innerText(),String(s.points));
   c.geometry=await page.evaluate(()=>{const box=e=>{const r=e.getBoundingClientRect();return [r.width,r.height]};return {dice:[...document.querySelectorAll('.y-die')].map(box),art:[...document.querySelectorAll('.fg-local-mascot')].map(box)}});
   assert(c.geometry.dice.length===5&&c.geometry.dice.every(x=>x[0]===(w===568?20:28)&&x[1]===x[0]));assert(c.geometry.art.length===4&&c.geometry.art.every(x=>x[0]===(w===568?80:84)&&x[1]===x[0]));
   await page.screenshot({path:out+'/'+c.id+'-before.png'});
   await tap(button,'score',true);const after=await state(),expect=structuredClone(s.s);expect.boxes[s.pick]=s.points;expect.bonus+=s.deltaBonus;assert.deepEqual(after.sheets,[expect,other]);c.after=after;c.total=total(expect);
   if(s.final){assert.equal(after.status,'finished');assert.deepEqual(after.finish,[{totals:[15,15],highest:true,note:'Final scorecards'}]);}
   else{assert.equal(after.actor,1);assert.equal(after.rolls,0);}
   // Read the actual scorecard's numeric total rows (hidden by pager until selected).
   const values=await page.evaluate(()=>{let rows=document.querySelectorAll('.y-paper tbody tr');return [13,14,15].map(i=>rows[i].cells[1].textContent.trim())});
   c.scorecardTotals=values;assert.deepEqual(values,[String(s.upper??(expect.boxes.slice(0,6).reduce((a,b)=>a+(b??0),0)>=63?35:0)),String(expect.bonus),String(total(expect))]);assert.equal(c.errors.length,0);assert.deepEqual(await page.evaluate(()=>rigPlay.errors()),[]);
   c.pass=true;console.log(c.id,'PASS',c.scorecardTotals);await ctx.close();
  }
 }finally{await browser.close();}
})().catch(e=>{report.errors.push(String(e.stack||e));console.error(e);process.exitCode=1}).finally(()=>fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2)));
