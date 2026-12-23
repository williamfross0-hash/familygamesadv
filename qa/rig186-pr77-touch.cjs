'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const out='rig186-pr77-touch-evidence',origin='http://127.0.0.1:8877';fs.mkdirSync(out,{recursive:true});
const report={scope:'Actual independent exact PR77 public renderer and rules, real native browser CSS + shared board and drag; synthetic outer shell and base rank/back face helper (not equipped card art). No normal-menu acceptance.',cases:[]};
(async()=>{const b=await chromium.launch({headless:false,args:['--no-sandbox','--disable-background-networking','--disable-sync']});
try{
const cases=[];

for(const [W,H,n] of [[320,568,4],[568,320,4],[390,844,4],[651,844,4],[768,1024,4],[1920,1080,4],[1920,1080,2]])cases.push({W,H,n,mode:'scrabble',variant:'candidate'});
for(const {W,H,n,mode,variant} of cases){
 const name=[mode,W,H,n,variant].join('-'),context=await b.newContext({viewport:{width:W,height:H},hasTouch:true,deviceScaleFactor:1}),page=await context.newPage();let data={name,errors:[]};await context.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());page.on('pageerror',e=>data.errors.push(String(e)));
 const snap=async key=>{await page.waitForTimeout(100);data[key]=await page.evaluate(()=>visualState());await page.screenshot({path:path.join(out,name+'-'+key+'.png')});};
 try{
 const opts=new URLSearchParams({mode,n:String(n)});if(variant==='baseline')opts.set('baseline','1');
 await page.goto(origin+'/rig183-pr77-public.html?'+opts,{waitUntil:'load'});await page.locator('#start').click();await page.locator('#screen-game:not([hidden])').waitFor();
 if(mode==='scrabble'){
  await page.waitForFunction(()=>![...document.querySelectorAll('#card-hand-dock button')].some(b=>b.textContent.includes('Loading word list')),{},{timeout:10000});
  await page.waitForTimeout(220);await snap('initial');assert.equal(data.initial.cells.length,225);assert.equal(data.initial.coords.length,30);assert.equal(data.initial.rack.length,7);
  // Use actual drag at desktop where board/rack are visibly available;
  // actual typed host-dictionary submission on all other extents.
  const cdp=await context.newCDPSession(page),touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1}]});await page.evaluate(()=>{window.touchEvidence=[];for(const kind of ['pointerdown','pointerup'])document.addEventListener(kind,e=>window.touchEvidence.push({kind,type:e.pointerType,trusted:e.isTrusted}),true)});const letters=data.initial.state.letters;assert.ok(letters.includes('A')&&letters.includes('T'));
  {
   for(const [letter,at] of [['A',112],['T',113]]){
    const source=page.locator('.word-rack>button').filter({hasText:new RegExp('^'+letter)}).first(),target=page.locator('[data-word-at="'+at+'"]');
    await source.scrollIntoViewIfNeeded();let s=await source.boundingBox(),t=await target.boundingBox();assert.ok(s&&t);await touch('touchStart',s.x+s.width/2,s.y+s.height/2);for(let k=1;k<=16;k++){await touch('touchMove',(s.x+s.width/2)+(t.x+t.width/2-s.x-s.width/2)*k/16,(s.y+s.height/2)+(t.y+t.height/2-s.y-s.height/2)*k/16);await page.waitForTimeout(12);}await touch('touchEnd');await page.waitForTimeout(180);
   }
   await snap('staged');data.dragStaged=data.staged.letters.length===2;
  }
  data.touch=await page.evaluate(()=>window.touchEvidence);assert.ok(data.dragStaged,'two tiles must stage via trusted touch, no typed fallback');assert.ok(data.touch.some(e=>e.type==='touch'&&e.trusted&&e.kind==='pointerup'),'trusted touch up');
  await page.getByRole('button',{name:'Play',exact:true}).click({timeout:3000});
  await snap('played');data.wordLegal=data.played.state.table.board[112]==='A'&&data.played.state.table.board[113]==='T'&&data.played.state.table.totals[0]===4;
  assert.ok(data.wordLegal,'actual dictionary play AT centered for four');
 }else{
  await snap('initial');await page.evaluate(()=>runUntil('local'));await snap('local');
  if(data.local.state.status==='playing'){
   const button=page.locator('#card-hand-dock button.castle-card,#card-hand-dock button.castle-action').first();
   const token=data.local.state.token;await button.click({timeout:3000});await snap('clicked');assert.equal(data.clicked.state.token,token+1);
  }
  if(mode==='sevens'){
   await page.evaluate(()=>runUntil('sevens-full'));await snap('max');data.fullSuit=data.max.state.table.rows.some(r=>r&&r[1]-r[0]===12);assert.ok(data.fullSuit,'max 8 seat legal full suit row');
  }else{
   await page.evaluate(()=>runUntil('whist-partial'));await snap('max');data.partial=data.max.state.table.trick.length;
   if(data.max.state.status==='playing'){await page.evaluate(()=>legalStep());await snap('captured');data.captured=data.captured.state.table.wins.reduce((a,b)=>a+b,0);}
   await page.evaluate(()=>runUntil('whist-next-deal'));await snap('next-deal');
  }
  await page.evaluate(()=>runUntil('finish'));await snap('finished');assert.equal(data.finished.state.status,'finished');assert.ok(data.finished.state.events.some(x=>x.finish));if(mode==='knockoutwhist')assert.equal(data.finished.state.table.alive.filter(Boolean).length,1);
 }
 assert.equal(data.errors.length,0,data.errors.join('; '));data.ok=true;
 }catch(e){data.ok=false;data.error=String(e.stack||e);console.error('FAIL',name,data.error);process.exitCode=1;await page.screenshot({path:path.join(out,name+'-ERROR.png')}).catch(()=>{})}
 finally{fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify(data,null,2));report.cases.push({name,ok:data.ok,error:data.error,errors:data.errors,fullSuit:data.fullSuit,partial:data.partial,wordLegal:data.wordLegal,dragStaged:data.dragStaged,initial:data.initial&&{screen:data.initial.screen,area:data.initial.area,dock:data.initial.dock},max:data.max&&{screen:data.max.screen,area:data.max.area,dock:data.max.dock}});await context.close();}
 console.log(data.ok?'PASS public isolated renderer':'HOLD',name);
}
}finally{await b.close();fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2))}
})().catch(e=>{console.error(e);process.exitCode=1});
