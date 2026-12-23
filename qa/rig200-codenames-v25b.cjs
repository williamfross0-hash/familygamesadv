const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const out='rig202-codenames-v26-evidence';fs.mkdirSync(out,{recursive:true});
const report={scope:'Actual public renderer and rules, measured normal single-child dock and measured Rig201 live header heights 147.75/112.234375 and retained exact live names; synthetic header markup and desktop scale model, free and paid synthetic session. NOT ordinary menu or physical touch.',pairs:[],errors:[]};
(async()=>{const browser=await chromium.launch({headless:false,args:['--no-sandbox','--disable-background-networking']});try{
 const ctx=await browser.newContext({reducedMotion:'reduce',hasTouch:true});await ctx.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:8765/')?r.continue():r.abort());const page=await ctx.newPage();page.on('pageerror',e=>report.errors.push(String(e)));
 const sizes=[[320,568],[568,320],[390,844],[651,700],[700,740],[650,844],[651,844],[768,1024],[1024,768],[1920,975]];
 const bit=(r,s)=>r&&s&&Math.min(r[0]+r[2],s[0]+s[2])-Math.max(r[0],s[0])>.5&&Math.min(r[1]+r[3],s[1]+s[3])-Math.max(r[1],s[1])>.5;
 for(const [width,height] of sizes)for(const count of [4,5,6,7,8])for(const paid of [false,true])for(const phase of ['clue','guess','botclue','botguess']){
  if(phase.startsWith('bot')&&!(paid&&count===8&&[320,568].includes(width)))continue;
  if(phase==='guess'&&!([7,8].includes(count)&&[320,568,1024].includes(width)))continue;
  const id=[width+'x'+height,count,paid?'paid':'free',phase].join('-'),pair={id};await page.setViewportSize({width,height});
  for(const arm of ['baseline','candidate']){const url='http://127.0.0.1:8765/rig200-'+arm+'.html?count='+count+'&phase='+phase+(paid?'&paid':'');await page.goto(url);await page.waitForTimeout(80);
   pair[arm]=await page.evaluate(()=>{syncLocalMascots();const s=snap();s.computed=[...document.querySelectorAll('#card-hand-dock,.at-codenames,.at-layout,.at-stage,.fg-board-table,.fg-board-field,.fg-seats-right,.fg-seats-left,.fg-seat-list')].map(e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return {class:e.className||e.id,rect:[r.x,r.y,r.width,r.height],css:[c.display,c.height,c.gridTemplateRows,c.overflowY]}});s.heading=[...document.querySelectorAll(".at-head,.at-head h3,.at-head small,.at-side p,.studio-pet,.seat-portrait")].map(e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return {class:e.className,tag:e.tagName,text:e.textContent,rect:[r.x,r.y,r.width,r.height],css:[c.display,c.position,c.gridArea,c.transform,c.left,c.top]}});return s});
   await page.screenshot({path:path.join(out,id+'-'+arm+'.png')});
   if(arm==='candidate'){
    const s=pair[arm];
    let action=null;
    if(phase==='clue'){
      const button=page.locator('.at-controls button').first();
      const r=await button.boundingBox();
      if(r&&s.controls.find(c=>c.text?.startsWith('Use suggested clue')&&c.hit)){await page.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);action=(await page.evaluate(()=>state())).phase==='Guess a word';}
      await page.goto(url);await page.waitForTimeout(80);const form=page.locator('.at-side form');
      const input=form.locator('input'),select=form.locator('select'),submit=form.locator('button');const ib=await input.boundingBox(),sb=await submit.boundingBox();
      if(ib&&sb&&s.controls.every(c=>c.hit)){await page.touchscreen.tap(ib.x+ib.width/2,ib.y+ib.height/2);await input.fill('umbrella');await select.selectOption('2');await page.touchscreen.tap(sb.x+sb.width/2,sb.y+sb.height/2);pair.manual=(await page.evaluate(()=>state())).clue==='umbrella';}else pair.manual=false;
    }else if(phase==='guess'){
      const b=page.locator('.at-word:enabled').first(),r=await b.boundingBox();const hit=await b.evaluate(e=>{const r=e.getBoundingClientRect(),p=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return p===e||e.contains(p)});
      if(r&&hit){await page.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);action=(await page.evaluate(()=>state())).revealed.some(v=>v!==null);}
    }
    if(phase.startsWith('bot'))action=s.controls.length===0;
    pair.action=action===true;
   }
  }
  const a=pair.baseline,b=pair.candidate;const expected=paid?(width<=600||height<=500&&width<=1023?80:84):(width<=600||height<=500&&width<=1023?40:42);
  const valid=v=>v.dockChildren.length===1&&v.dockChildren[0]==='at-table at-codenames'&&v.seats.length===count&&v.seats.every(s=>s.rect[2]>0&&s.rect[3]>0)&&v.pieces.length===25&&v.pieces.every(r=>r[2]>20&&r[3]>15);
  pair.valid=valid(b);pair.baselineValid=valid(a);pair.art={expected,exact:!!b.placeholder&&[b.float,b.placeholder].every(r=>r&&Math.abs(r[2]-expected)<.15&&Math.abs(r[3]-expected)<.15),overlap:b.seats.some(s=>s.text.some(t=>t.ink.some(i=>bit(i,b.float))))||b.pieces.some(r=>bit(r,b.float))||b.controls.some(c=>bit(c.r,b.float))};
  const rail=b.computed.find(e=>e.class.includes("fg-seats-left"))?.rect;
  const inside=(rect,container,tol=1)=>rect&&container&&rect[0]>=container[0]-tol&&rect[1]>=container[1]-tol&&rect[0]+rect[2]<=container[0]+container[2]+tol&&rect[1]+rect[3]<=container[1]+container[3]+tol;
  pair.art.inRail=inside(b.float,rail)&&inside(b.placeholder,rail);
  pair.inkInside=b.seats.every(seat=>seat.text.every(t=>t.ink.every(i=>inside(i,seat.rect,1.5))));
  pair.equalSeats=b.seats.every(seat=>seat.background==="rgba(0, 0, 0, 0)"&&Math.abs(seat.rect[2]-b.seats[0].rect[2])<.2&&Math.abs(seat.rect[3]-b.seats[0].rect[3])<.2);
  pair.controls=b.controls.filter(c=>c.hit).length;pair.strict44=b.controls.filter(c=>c.hit&&c.r[2]>=43.8&&c.r[3]>=43.8).length;
  pair.noScroll=b.scrolls.length===0&&b.top[1]<=b.top[0]&&b.top[3]<=b.top[2]&&b.screen[1]<=b.screen[0]&&b.screen[3]<=b.screen[2]&&b.seats.every(seat=>seat.scroll[1]<=seat.scroll[0]&&seat.scroll[3]<=seat.scroll[2]);
  pair.minPiece=b.pieces.length>0?b.pieces[0].slice(2):null;
  pair.centered=b.seats.every(seat=>{const rs=seat.text.flatMap(t=>t.ink);if(!rs.length)return false;const top=Math.min(...rs.map(r=>r[1])),bottom=Math.max(...rs.map(r=>r[1]+r[3]));return Math.abs((top+bottom)/2-(seat.rect[1]+seat.rect[3]/2))<=2;});
  pair.activeGrid=!(width<=650&&width<height||height<=550&&width>height)||b.computed.find(e=>e.class==='fg-seat-list')?.css[0]==='grid';
  pair.pass=pair.activeGrid&&pair.valid&&pair.art.exact&&!pair.art.overlap&&pair.art.inRail&&pair.inkInside&&pair.equalSeats&&pair.noScroll&&pair.centered&&pair.strict44===b.controls.length&&pair.action&&(phase!=='clue'||pair.manual);
  report.pairs.push(pair);console.log(id,pair.valid,pair.art.exact,!pair.art.overlap,pair.art.inRail,pair.inkInside,pair.equalSeats,pair.noScroll,pair.controls+'/'+b.controls.length,pair.action,pair.manual,pair.minPiece);
 }
 await ctx.close();if(report.pairs.some(p=>!p.pass))process.exitCode=1;
 }finally{await browser.close();fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));}
})().catch(e=>{report.errors.push(String(e.stack||e));fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));console.error(e);process.exitCode=1});
