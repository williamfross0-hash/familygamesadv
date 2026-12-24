const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const out='rig210-codenames-v34-evidence';fs.mkdirSync(out,{recursive:true});
const report={scope:'Actual public renderer and rules, measured normal single-child dock and measured Rig201 live header heights 147.75/112.234375 and retained exact live names; synthetic header markup/desktop scale, Rig203 observed 36.64px wrapper adversarial half-width model; actual Rig207 live V29 visible h3 38.75, rail y122.422 h188.391 and status spans modeled, V32 comparator, direct word/key Range containment, exact original artwork styles/font/width and no smaller height; compact and desktop label containment and real browser same-document viewport resize. NOT complete live CSS or ordinary menu/physical touch.',pairs:[],resizes:[],stress:[],errors:[]};
(async()=>{const browser=await chromium.launch({headless:false,args:['--no-sandbox','--disable-background-networking']});try{
 const ctx=await browser.newContext({reducedMotion:'reduce',hasTouch:true});await ctx.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:8765/')?r.continue():r.abort());const page=await ctx.newPage();page.on('pageerror',e=>report.errors.push(String(e)));
 const sizes=[[320,568],[568,320],[390,844],[651,700],[700,740],[650,844],[651,844],[768,1024],[1024,768],[1920,975]];
 const bit=(r,s)=>r&&s&&Math.min(r[0]+r[2],s[0]+s[2])-Math.max(r[0],s[0])>.5&&Math.min(r[1]+r[3],s[1]+s[3])-Math.max(r[1],s[1])>.5;
 const inside=(rect,container,tol=1)=>rect&&container&&rect[0]>=container[0]-tol&&rect[1]>=container[1]-tol&&rect[0]+rect[2]<=container[0]+container[2]+tol&&rect[1]+rect[3]<=container[1]+container[3]+tol;
 const fullSnap=async sync=>await page.evaluate(sync=>{if(sync)syncLocalMascots();const s=snap();s.computed=[...document.querySelectorAll('#card-hand-dock,.at-codenames,.at-layout,.at-stage,.fg-board-table,.fg-board-field,.fg-seats-right,.fg-seats-left,.fg-seat-list')].map(e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return {class:e.className||e.id,rect:[r.x,r.y,r.width,r.height],css:[c.display,c.height,c.gridTemplateRows,c.overflowY]}});s.heading=[...document.querySelectorAll(".at-head,.at-head h3,.at-head small,.at-side p,.studio-pet,.seat-portrait")].map(e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return {class:e.className,tag:e.tagName,text:e.textContent,rect:[r.x,r.y,r.width,r.height],css:[c.display,c.position,c.gridArea,c.transform,c.left,c.top]}});return s},sync);
 const widthFilled=(b,width,height)=>!(height<=550&&width>height)||Number.isFinite(b.trackWidth)&&b.seats.every(seat=>Math.abs(seat.rect[2]-b.trackWidth*(b.zoom||1))<=.5);
 const statusContained=b=>b.seats.every(seat=>inside(seat.statusRect,seat.rect,1)&&(!/auto|scroll/.test(seat.statusScroll[4])||seat.statusScroll[1]<=seat.statusScroll[0]&&seat.statusScroll[3]<=seat.statusScroll[2]));
 const labelContained=b=>{
  const label=b.railInfo.nodes.find(n=>n.tag==='LABEL');if(!label)return true;
  return label.ink.length>0&&label.ink.every(i=>inside(i,b.railInfo.r,.75)&&b.controls.every(c=>!bit(i,c.r)));
 };
 const railContained=b=>!!b.railInfo&&b.railInfo.nodes.some(n=>n.cls==='action-prompt'&&n.r[2]>0&&n.r[3]>0)&&b.railInfo.nodes.every(n=>inside(n.r,b.railInfo.r,.75)&&n.ink.every(r=>inside(r,b.railInfo.r,1.5)));
 const anchorAligned=b=>b.float&&b.placeholder&&b.float.every((v,i)=>Math.abs(v-b.placeholder[i])<=1);
 const noScroll=b=>b.scrolls.length===0&&b.top[1]<=b.top[0]&&b.top[3]<=b.top[2]&&b.screen[1]<=b.screen[0]&&b.screen[3]<=b.screen[2]&&b.seats.every(seat=>seat.scroll[1]<=seat.scroll[0]&&seat.scroll[3]<=seat.scroll[2]);
 // Direct Range boxes must fit physical card and not overlap each other.
 const cardInk=(w)=>w.wordInk.length>0&&(!w.key||w.keyInk.length>0)&&
    [...w.wordInk,...w.keyInk].every(r=>inside(r,w.r,.5))&&
    w.wordInk.every(r=>w.keyInk.every(k=>!bit(r,k)))&&
    w.scroll[1]<=w.scroll[0]&&w.scroll[3]<=w.scroll[2]&&(!w.keyScroll||w.keyScroll[1]<=w.keyScroll[0]&&w.keyScroll[3]<=w.keyScroll[2])&&w.hit;
 const boardContained=b=>b.boardWords.length===25&&b.boardWords.every(cardInk);
 const boardPreserved=(a,b)=>a.boardWords.length===25&&b.boardWords.length===25&&a.boardWords.every((w,i)=>{
  const v=b.boardWords[i];return w.word===v.word&&w.key===v.key&&JSON.stringify(w.style)===JSON.stringify(v.style)&&JSON.stringify(w.keyStyle)===JSON.stringify(v.keyStyle)&&Math.abs(w.r[2]-v.r[2])<=.15&&v.r[3]>=w.r[3]-.15;
 });
 const strictLayout=(b,width,height,count,paid)=>{
  const expected=paid?80:40,rail=b.computed.find(e=>e.class.includes('fg-seats-left'))?.rect;
  return b.seats.length===count&&b.pieces.length===25&&boardContained(b)&&b.seats.every(seat=>seat.background==='rgba(0, 0, 0, 0)'&&Math.abs(seat.rect[2]-b.seats[0].rect[2])<.2&&Math.abs(seat.rect[3]-b.seats[0].rect[3])<.2&&seat.text.every(t=>t.ink.every(i=>inside(i,seat.rect,1.5)))&&(()=>{const rr=seat.text.flatMap(t=>t.ink),top=Math.min(...rr.map(r=>r[1])),bottom=Math.max(...rr.map(r=>r[1]+r[3]));return Math.abs((top+bottom)/2-(seat.rect[1]+seat.rect[3]/2))<=2;})())&&
    b.controls.every(c=>c.hit&&c.r[2]>=43.8&&c.r[3]>=43.8)&&widthFilled(b,width,height)&&statusContained(b)&&railContained(b)&&labelContained(b)&&noScroll(b)&&anchorAligned(b)&&
    [b.float,b.placeholder].every(r=>r&&Math.abs(r[2]-expected)<.15&&Math.abs(r[3]-expected)<.15&&inside(r,rail))&&
    !b.seats.some(s=>s.text.some(t=>t.ink.some(i=>bit(i,b.float))))&&!b.pieces.some(r=>bit(r,b.float))&&!b.controls.some(c=>bit(c.r,b.float));
 };

 for(const [width,height] of sizes)for(const count of [4,5,6,7,8])for(const paid of [false,true])for(const testPhase of ['clue','guess','botclue','botguess','clue-note']){
  if(testPhase==='clue-note'&&!(paid&&[5,6,8].includes(count)&&[320,568].includes(width)))continue;
  const phase=testPhase==='clue-note'?'clue':testPhase;const note=testPhase==='clue-note';
  if(phase.startsWith('bot')&&!(paid&&count===8&&[320,568].includes(width)))continue;
  if(phase==='guess'&&!([7,8].includes(count)&&[320,568,1024].includes(width)))continue;
  const id=[width+'x'+height,count,paid?'paid':'free',testPhase].join('-'),pair={id};await page.setViewportSize({width,height});
  for(const arm of ['baseline','candidate']){const url='http://127.0.0.1:8765/rig200-'+arm+'.html?count='+count+'&phase='+phase+(paid?'&paid':'')+(note?'&note':'');await page.goto(url);await page.waitForTimeout(80);
   pair[arm]=await fullSnap(true);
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
  pair.wrapperFull=widthFilled(b,width,height);pair.statusContained=statusContained(b);pair.railContained=railContained(b);pair.labelContained=labelContained(b);pair.baselineRailContained=railContained(a);pair.boardContained=boardContained(b);pair.baselineBoardContained=boardContained(a);pair.boardPreserved=boardPreserved(a,b);pair.pass=pair.boardContained&&pair.boardPreserved&&pair.labelContained&&pair.railContained&&pair.wrapperFull&&pair.statusContained&&pair.activeGrid&&pair.valid&&pair.art.exact&&!pair.art.overlap&&pair.art.inRail&&pair.inkInside&&pair.equalSeats&&pair.noScroll&&pair.centered&&pair.strict44===b.controls.length&&pair.action&&(phase!=='clue'||pair.manual);
  report.pairs.push(pair);console.log(id,pair.valid,pair.art.exact,!pair.art.overlap,pair.art.inRail,pair.inkInside,pair.equalSeats,pair.noScroll,pair.controls+'/'+b.controls.length,pair.action,pair.manual,pair.minPiece);
 }

 // Same-document browser viewport resize through real resize events. Do not
 // call syncLocalMascots manually after resize: the original runtime listener
 // must restore the badge anchor. Preserve the initial game state/DOM node.
 for(const count of [5,6,8])for(const paid of [false,true])for(const phase of ['clue','guess','botclue','botguess']){
  const id=['resize',count,paid?'paid':'free',phase].join('-'),entry={id,arms:{}};
  for(const arm of ['baseline','candidate']){
   await page.setViewportSize({width:320,height:568});
   await page.goto('http://127.0.0.1:8765/rig200-'+arm+'.html?count='+count+'&phase='+phase+(paid?'&paid':''));
   await page.waitForTimeout(120);
   const initial=await page.evaluate(()=>{window.__rigResizeBoard=document.querySelector('.fg-board-table');return JSON.stringify(state())}),steps=[];
   for(const [width,height] of [[320,568],[568,320],[320,568]]){
    await page.setViewportSize({width,height});await page.waitForTimeout(160);
    const b=await fullSnap(false),same=await page.evaluate(initial=>window.__rigResizeBoard===document.querySelector('.fg-board-table')&&initial===JSON.stringify(state()),initial);
    const step={width,height,same,snap:b,pass:same&&strictLayout(b,width,height,count,paid)};
    steps.push(step);await page.screenshot({path:path.join(out,id+'-'+arm+'-'+steps.length+'.png')});
   }
   entry.arms[arm]=steps;
  }
  entry.pass=entry.arms.candidate.every((step,i)=>step.pass&&boardPreserved(entry.arms.baseline[i].snap,step.snap));
  report.resizes.push(entry);console.log(id,entry.pass,entry.arms.candidate.map(x=>x.pass).join('/'));
 }
 // Every exact source lexicon word in every key/revealed/hidden state in
 // native rendered compact cards; these are synthetic rule-state stresses,
 // not game completion. All card labels use the unchanged original renderer.
 const src=fs.readFileSync('atelier-codenames.js','utf8');
 const lex=src.slice(src.indexOf('const lexicon={'),src.indexOf('const lists='));
 const all=[...new Set([...lex.matchAll(/'([A-Z ]+)'/g)].flatMap(m=>m[1].split(' ')))];
 if(all.length<100||!all.includes('SATELLITE'))throw Error('lexicon extraction incomplete '+all.length);
 report.lexicon=all;
 for(const [width,height] of [[320,568],[568,320],[390,844]])for(const kind of ['key','revealed','hidden'])for(const role of kind==='hidden'?[0]:[0,1,2,3])for(let start=0;start<all.length;start+=25){
  const batch=all.slice(start,start+25);while(batch.length<25)batch.push(all[batch.length]);
  const id=['stress',width+'x'+height,kind,role,start].join('-'),pair={id,uniqueWords:Math.min(25,all.length-start)};
  await page.setViewportSize({width,height});
  for(const arm of ['baseline','candidate']){
   await page.goto('http://127.0.0.1:8765/rig200-'+arm+'.html?count=8&paid&phase='+(kind==='hidden'?'guess':'clue')+'&stress='+batch.join(',')+'&kind='+kind+'&role='+role);
   await page.waitForTimeout(50);const snap=await fullSnap(true);pair[arm]=snap.boardWords;
   pair[arm+'Failures']=snap.boardWords.filter(w=>!cardInk(w));
   if(start===0||pair[arm+'Failures'].length)await page.screenshot({path:path.join(out,id+'-'+arm+'.png')});
  }
  pair.pass=!pair.candidateFailures.length&&boardPreserved({boardWords:pair.baseline},{boardWords:pair.candidate});
  report.stress.push(pair);
 }
 const modeled=[5,6,8].map(n=>report.pairs.find(p=>p.id==='568x320-'+n+'-paid-clue-note'));
 const desktop=report.pairs.filter(p=>p.id.startsWith('1920x975-')&&p.id.endsWith('-clue'));
 const separation=b=>{const label=b.railInfo.nodes.find(n=>n.tag==='LABEL');const input=b.controls.find(c=>c.tag==='INPUT');return input&&label?input.r[1]-Math.max(...label.ink.map(i=>i[1]+i[3])):null};
 report.reproduced=desktop.length===10&&desktop.every(p=>labelContained(p.baseline)&&labelContained(p.candidate)&&Math.abs(separation(p.baseline)-separation(p.candidate))<.1&&separation(p.candidate)>.5)&&modeled.every(p=>p&&railContained(p.baseline)&&labelContained(p.baseline)&&railContained(p.candidate)&&labelContained(p.candidate))&&modeled.some(p=>p&&!p.baselineBoardContained&&p.boardContained);
 report.modeledDesktopLabel=desktop.map(p=>({id:p.id,baseline:separation(p.baseline),candidate:separation(p.candidate)}));
 await ctx.close();if(report.pairs.some(p=>!p.pass)||report.resizes.some(p=>!p.pass)||report.stress.some(p=>!p.pass)||!report.reproduced)process.exitCode=1;
 
 }finally{await browser.close();fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));}
})().catch(e=>{report.errors.push(String(e.stack||e));fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));console.error(e);process.exitCode=1});
