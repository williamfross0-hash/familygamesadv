const {chromium,firefox}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict');
const engine=process.env.ENGINE||'chromium',out=process.env.OUT||'rig217-y-gameplay-'+engine;
const url=process.env.URL||'http://127.0.0.1:8765/rig217-y-play.html';
fs.mkdirSync(out,{recursive:true});const report={engine,scope:'Exact PR112 registered Yahtzee renderer, move callbacks and hold action with explicit synthetic transport/turn/finish bridge; no normal menu, WAN, sound or animation; local hardware emulation only.',cases:[],errors:[]};
function oracle(dice,sheet){
 const n=Array(7).fill(0);for(const d of dice)n[d]++;
 const sum=dice.reduce((a,b)=>a+b,0),five=n.includes(5),max=Math.max(...n),upper=dice[0]-1,joker=five&&sheet.boxes[11]!==null;
 const small=[1,2,3].some(a=>[a,a+1,a+2,a+3].every(v=>n[v]>0)),large=[1,2].some(a=>[a,a+1,a+2,a+3,a+4].every(v=>n[v]>0));
 return Array.from({length:13},(_,i)=>({i,points:i<6?n[i+1]*(i+1):[max>=3?sum:0,max>=4?sum:0,joker||n.includes(3)&&n.includes(2)?25:0,joker||small?30:0,joker||large?40:0,five?50:0,sum][i-6],bonus:joker&&sheet.boxes[11]===50?100:0})).filter(({i})=>sheet.boxes[i]===null&&(!joker||(sheet.boxes[upper]===null?i===upper:i>=6||!sheet.boxes.slice(6).includes(null))));
}
function total(s){return s.boxes.reduce((a,b)=>a+(b??0),0)+(s.boxes.slice(0,6).reduce((a,b)=>a+(b??0),0)>=63?35:0)+s.bonus;}
(async()=>{
 const opts={headless:process.env.LOCAL==='1'};
 if(engine==='chromium'){opts.args=['--no-sandbox'];if(process.env.LOCAL==='1')opts.executablePath='/usr/bin/chromium';}
 const browser=await (engine==='firefox'?firefox:chromium).launch(opts);
 try{
  for(const [w,h,n,team] of [[320,568,2,1],[568,320,8,4],[600,360,8,4],[740,700,8,4]]){
   const c={id:[w,h,n,team].join('-'),actions:[],scores:[],rolls:[],geometry:[],errors:[]};report.cases.push(c);
   const ctx=await browser.newContext({reducedMotion:'reduce',hasTouch:true,viewport:{width:w,height:h}});
   await ctx.route('**/*',r=>r.request().url().startsWith(new URL(url).origin+'/')?r.continue():r.abort());
   const page=await ctx.newPage();page.on('pageerror',e=>c.errors.push(String(e)));
   await page.goto(url+'?mode=yahtzee&count='+n+'&phase=initial&pet='+team+'&shell=live-model');await page.waitForTimeout(100);
   const state=()=>page.evaluate(()=>rigPlay.state());
   const geometry=async label=>{
    const v=await page.evaluate(()=>{
     syncLocalMascots();
     const sq=e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]};
     const game=document.querySelector('.y-game'),root=document.querySelector('#screen-game'),area=document.querySelector('#tabletop-area'),dock=document.querySelector('#card-hand-dock');
     const dims=e=>[e.clientWidth,e.scrollWidth,e.clientHeight,e.scrollHeight];
     return {dice:[...game.querySelectorAll('.y-die')].map(sq),floats:[...document.querySelectorAll('.fg-local-mascot')].map(sq),game:sq(game),screen:dims(root),area:dims(area),dock:dims(dock),nested:[...game.querySelectorAll('*')].filter(e=>{const x=getComputedStyle(e);return e.getClientRects().length&&/auto|scroll/.test(x.overflowX+x.overflowY)&&(e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1)}).map(e=>({cls:e.className,dims:dims(e)}))};
    });
    const d=w<=359||w<=700&&h<=350&&w>=h?20:28;
    const art=(w<=600||h<=500&&w<=1023?40:42)*2;
    const same=(a,b)=>Math.abs(a-b)<.05,eq=x=>x[0]===x[1]&&x[2]===x[3];
    v.pass=v.dice.length===5&&v.dice.every(r=>same(r[2],d)&&same(r[3],d))&&v.floats.length===team&&v.floats.every(r=>same(r[2],art)&&same(r[3],art))&&eq(v.screen)&&eq(v.area)&&eq(v.dock)&&!v.nested.length;
    c.geometry.push({label,...v});assert(v.pass,JSON.stringify({label,v}));
   };
   async function tap(locator,label,strict=true){
    await locator.waitFor({state:'visible'});await page.evaluate(()=>syncLocalMascots());const v=await locator.evaluate(e=>{const r=e.getBoundingClientRect(),p=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {r:[r.x,r.y,r.width,r.height],hit:e===p||e.contains(p),disabled:e.disabled,inside:r.x>=0&&r.y>=0&&r.right<=innerWidth+.5&&r.bottom<=innerHeight+.5}});
    v.pass=v.hit&&v.inside&&!v.disabled&&(!strict||v.r[2]>=43.99&&v.r[3]>=43.99);c.actions.push({label,...v});if(!v.pass)await page.screenshot({path:out+'/'+c.id+'-fail-'+c.actions.length+'.png'});assert(v.pass,JSON.stringify({label,v}));
    await page.touchscreen.tap(v.r[0]+v.r[2]/2,v.r[1]+v.r[3]/2);await page.waitForTimeout(40);
   }
   async function scorePage(i){for(let tries=0;tries<16;tries++){const row=page.locator('.y-paper tbody tr').nth(i);if(await row.isVisible())return row;const next=page.locator('.y-pager button').nth(1);if(!await next.isVisible()||await next.isDisabled())break;await tap(next,'pager-next',false);}throw Error('score page unavailable '+i);}
   function validateOffers(s){const expected=oracle(s.dice,s.sheets[s.actor]);const actual=s.choices.filter(x=>x.target.startsWith('box')).map(x=>({i:+x.target.slice(3),points:+x.label.split(' · ').pop()}));assert.deepEqual(actual,expected.map(({i,points})=>({i,points})));return expected;}
   async function bot(target){await page.evaluate(t=>rigPlay.bot(t),target);}
   let moves=0;
   await geometry('initial');await page.screenshot({path:out+'/'+c.id+'-initial.png'});
   while((await state()).status==='playing'){
    let s=await state();const actor=s.actor,round=s.sheets[actor].boxes.filter(x=>x!==null).length;
    assert(s.rolls===0&&s.dice.every(d=>d===0)&&s.held.every(x=>!x));const prev=s.turn;
    if(actor===0){
     await tap(page.getByRole('button',{name:'Roll five dice',exact:true}),'roll1');s=await state();assert.equal(s.turn,prev+1);assert.equal(s.rolls,1);assert(s.dice.every(d=>d>=1&&d<=6));validateOffers(s);await geometry('roll1-'+round);
     const d1=[...s.dice];
     for(const j of [0,1]){const q=page.locator('.y-cup').nth(j);await tap(q,'select-'+j);assert.equal(await q.getAttribute('aria-pressed'),'true');}
     await tap(page.getByRole('button',{name:'Hold selected',exact:true}),'hold-selected');s=await state();assert.deepEqual(s.held,[true,true,false,false,false]);assert.deepEqual(s.dice,d1);
     await tap(page.getByRole('button',{name:'Roll again',exact:true}),'roll2');s=await state();assert.equal(s.rolls,2);assert.deepEqual(s.dice.slice(0,2),d1.slice(0,2));validateOffers(s);
     await tap(page.locator('.y-cup').nth(0),'select-release');await tap(page.getByRole('button',{name:'Release selected',exact:true}),'release-selected');s=await state();assert.deepEqual(s.held,[false,true,false,false,false]);
     await tap(page.getByRole('button',{name:'Roll again',exact:true}),'roll3');s=await state();assert.equal(s.rolls,3);assert.equal(s.dice[1],d1[1]);assert(s.choices.every(x=>x.target!=='roll'&&!x.target.startsWith('die')));await geometry('roll3-'+round);
     c.rolls.push({round,d1,d3:s.dice,held:s.held,pass:true});
    }else{
     await bot('roll');s=await state();assert.equal(s.rolls,1);validateOffers(s);
    }
    s=await state();const choices=validateOffers(s),pick=choices[0];assert(pick);
    const before=structuredClone(s.sheets);
    if(actor===0){const row=await scorePage(pick.i);if(round===0||round===6||round===12)await page.screenshot({path:out+'/'+c.id+'-score-'+round+'.png'});await tap(row.locator('button').first(),'score-'+pick.i);}
    else await bot('box'+pick.i);
    const after=await state();before[actor].boxes[pick.i]=pick.points;before[actor].bonus+=pick.bonus;assert.deepEqual(after.sheets,before);
    c.scores.push({actor,round,category:pick.i,points:pick.points,bonus:pick.bonus,total:total(before[actor])});
    if(after.status==='playing'){assert.equal(after.actor,(actor+1)%n);assert.equal(after.rolls,0);assert(after.dice.every(d=>d===0)&&after.held.every(x=>!x));}
    if(++moves>n*13)throw Error('game exceeded expected move count');
   }
   const end=await state();assert.equal(c.scores.length,n*13);assert(end.sheets.every(x=>x.boxes.every(y=>y!==null)));
   assert.deepEqual(end.finish,[{totals:end.sheets.map(total),highest:true,note:'Final scorecards'}]);assert.deepEqual(await page.evaluate(()=>rigPlay.errors()),[]);assert.deepEqual(c.errors,[]);
   c.finish=end.finish;c.ledger=end.ledger;c.pass=true;await page.screenshot({path:out+'/'+c.id+'-finish.png'});await ctx.close();
   console.log(c.id,'PASS',c.scores.length,'scores',c.actions.length,'native taps',c.geometry.length,'geometry samples');
  }
 }finally{await browser.close();}
})().catch(e=>{report.errors.push(String(e.stack||e));console.error(e);process.exitCode=1}).finally(()=>fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2)));
