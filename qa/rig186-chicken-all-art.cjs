'use strict';
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const out='rig186-chicken-all-art-evidence',origin='http://127.0.0.1:8877';fs.mkdirSync(out,{recursive:true});
const ids=['ivory','obsidian','bamboo','gold','mint-check','dawn-gradient','porcelain-dots','lemon-pinstripe','lavender-rings','coral-gingham','ice-facets','peach-scallop','silver-diagonal','rose-graph'];
const report={scope:'R6+Rig185 targeted dock allocator and desktop entry settlement. R6 per-style asynchronously fetched exact decoded source+native fallback. Lobby remains responsive, Chicken-only readiness gate; isolated public renderer, no normal menu or multiplayer acceptance.',source:[],cases:[]};
for(const id of ids){
 const svg=fs.readFileSync('tile-art/'+id+'.svg','utf8'),poster=fs.readFileSync('tile-art/'+id+'.webp'),primary=Buffer.from(svg.match(/data:image\/webp;base64,([A-Za-z0-9+/=]+)/)[1],'base64');
 assert.ok(primary.equals(poster),'exact primary '+id);report.source.push({id,bytes:poster.length,sha256:crypto.createHash('sha256').update(poster).digest('hex'),match:true});
}
(async()=>{const b=await chromium.launch({headless:false,args:['--no-sandbox','--disable-background-networking','--disable-sync']});
try{
 const cases=ids.flatMap(style=>[[320,568,5],[568,320,8]].map(([W,H,n])=>({W,H,n,style,mode:'catalog'})));for(const [W,H,n] of [[320,568,8],[359,740,5]])for(const mode of ['mixed','reduced','bundle-slow'])cases.push({W,H,n,style:'ivory',mode});
 for(const {style,W,H,n,mode} of cases){
 const name=[style,W,H,n,mode].join('-'),context=await b.newContext({viewport:{width:W,height:H},reducedMotion:mode==='reduced'?'reduce':'no-preference'}),page=await context.newPage();
 let cdp,record=false,frames=[],requests=[],errors=[],data={name,mode};
 page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.url().includes('/tile-art/'))requests.push([r.url(),r.status()])});
 await context.route('**/*',async r=>{if(!r.request().url().startsWith(origin+'/'))return r.abort();if(mode==='bundle-missing'&&r.request().url().includes('/rig184-exact-posters/'))return r.abort();if(['bundle-slow','both-slow'].includes(mode)&&r.request().url().includes('/rig184-exact-posters/'))await new Promise(resolve=>setTimeout(resolve,2500));if(['slow','bundle-missing','both-slow'].includes(mode)&&r.request().url().match(/tile-art\/ivory\.(webp|svg)$/))await new Promise(resolve=>setTimeout(resolve,2500));return r.continue();});
 try{
  const opts=new URLSearchParams({style,painted:'1'});if(mode==='mixed')opts.set('mixed','1');
  const navStart=Date.now();await page.goto(origin+'/rig185-chicken-combined-v2.html?'+opts,{waitUntil:'domcontentloaded'});data.navigationMs=Date.now()-navStart;
  await page.locator('#seats-choice').selectOption(String(n));// Click as early as native page/actionability allows; no prewait.
  cdp=await context.newCDPSession(page);cdp.on('Page.screencastFrame',p=>{const i=frames.length;if(record&&i<12){const file=name+'-frame-'+String(i).padStart(3,'0')+'.png';fs.writeFileSync(path.join(out,file),Buffer.from(p.data,'base64'));frames.push({file,timestamp:p.metadata.timestamp})}cdp.send('Page.screencastFrameAck',{sessionId:p.sessionId}).catch(()=>{})});record=true;await cdp.send('Page.startScreencast',{format:'png',everyNthFrame:1});
  await page.locator('#start').click();data.lobbyAfterClick=await page.locator('#screen-lobby').isVisible();await page.locator('#screen-game:not([hidden])').waitFor({timeout:10000});
  const inspect=()=>({time:performance.now(),evidence:readEvidence(),nodes:[...document.querySelectorAll('.domino-piece,.domino-count')].map(e=>({aria:e.getAttribute('aria-label'),class:e.className,source:e.querySelector(':scope > .fg-chicken-svg')?.style.background||e.style.background,computed:getComputedStyle(e.querySelector(':scope > .fg-chicken-svg')||e).backgroundImage,canvas:e.querySelectorAll(':scope > .fg-chicken-poster').length,nativeMatch:(()=>{const c=e.querySelector(':scope>.fg-chicken-poster'),id=(e.querySelector(':scope>.fg-chicken-svg')?.style.background||'').match(/tile-art\/([a-z0-9-]+)\.svg/)?.[1],v=globalThis.FGChickenExactDecodedPosters?.[id];if(!c||!v)return null;const a=c.getContext('2d').getImageData(0,0,c.width,c.height).data;const b=atob(v.payload);if(v.format==='RGB')return a.length*3===b.length*4&&a.every((x,i)=>i%4===3?x===255:x===b.charCodeAt(Math.floor(i/4)*3+i%4));return a.length===b.length&&a.every((x,i)=>x===b.charCodeAt(i))})(),alpha:(()=>{const c=e.querySelector(':scope>.fg-chicken-poster');return c?.getContext('2d').getImageData(c.width/2,c.height/2,1,1).data[3]??null})(),rect:[e.getBoundingClientRect().width,e.getBoundingClientRect().height]}))});
  data.immediate=await page.evaluate(inspect);await page.screenshot({path:path.join(out,name+'-early.png')});
  await page.waitForTimeout(['slow','bundle-missing'].includes(mode)?3000:450);data.settled=await page.evaluate(inspect);await page.screenshot({path:path.join(out,name+'-settled.png')});
  record=false;await cdp.send('Page.stopScreencast');
  const count=x=>x.nodes.filter(e=>e.canvas===1).length;
  data.immediateCount=count(data.immediate);data.settledCount=count(data.settled);
  assert.equal(data.settled.evidence.current.players,n);
  assert.ok(data.settledCount>=n+data.settled.evidence.current.rack+2);assert.ok(data.settled.nodes.filter(e=>e.canvas).every(e=>e.alpha>0&&e.source.includes('.svg')));
  assert.ok(data.immediateCount>=n+data.immediate.evidence.current.rack+2,'Exact first actual gameplay render');assert.ok(data.immediate.nodes.filter(e=>e.canvas).every(e=>e.nativeMatch),'every immediate pixel exact native source');if(['bundle-missing','bundle-slow','both-slow'].includes(mode)){assert.ok(data.lobbyAfterClick,'lobby stays visible during delayed chunk');assert.ok(data.navigationMs<1600,'delayed chunk must not block lobby navigation');}data.readiness=data.immediate.evidence.readiness;
  if(mode==='mixed')assert.ok(new Set(data.settled.nodes.filter(e=>e.canvas).map(e=>e.source)).size>=8);
  if(mode==='reduced')assert.ok(data.settled.nodes.filter(e=>e.canvas).every(e=>e.computed.includes('.webp')));
  if(mode==='catalog')assert.ok(data.settled.nodes.filter(e=>e.canvas).every(e=>e.computed.includes(style+'.svg')&&e.source.includes(style+'.svg')));
  assert.equal(errors.length,0,errors.join('; '));
  // Actual draw/pass native callbacks where directly reachable.
  data.legal=[];for(const re of [/^Draw one domino$/, /^Pass$/]){const bt=page.getByRole('button',{name:re});if(await bt.count()){const bb=await bt.boundingBox(),label=await bt.textContent();const hit=bb&&await page.evaluate(({x,y,width,height,label})=>document.elementFromPoint(x+width/2,y+height/2)?.closest('button')?.textContent===label,{...bb,label});if(hit){await page.mouse.click(bb.x+bb.width/2,bb.y+bb.height/2);const immediate=await page.evaluate(inspect);await page.screenshot({path:path.join(out,name+label.replace(/ /g,"-")+"-action.png")});await page.waitForTimeout(450);data.legal.push({label,immediate,after:await page.evaluate(inspect)});}else data.legal.push({label,hit:false});}}
  await page.locator('#reset').click();await page.locator('#start').click();await page.waitForTimeout(100);
  data.reset=await page.evaluate(inspect);data.resetCount=count(data.reset);assert.ok(data.resetCount>=n+data.reset.evidence.current.rack+2&&!data.reset.nodes.some(e=>e.canvas>1));
  const geometry=x=>{const g=x.evidence.current,sorted=e=>[e.w,e.h].sort((a,b)=>a-b),r=sorted(g.rackTile),parts=[sorted(g.count),sorted(g.center)];const eq=parts.every(v=>v.every((n,i)=>Math.abs(n-r[i])<.05));return {eq,dock:g.dock.sh<=g.dock.ch&&g.dock.sw<=g.dock.cw,area:g.area.sh<=g.area.ch&&g.area.sw<=g.area.cw,rack:r,parts}};data.geometry=[data.immediate,data.settled,data.reset].map(geometry);
  await page.screenshot({path:path.join(out,name+'-reset.png')});
  assert.ok(data.geometry.every(g=>g.eq&&g.area&&g.dock),'strict geometry first/settled/reset');assert.equal(data.legal.length,2,'draw and pass required'); assert.ok(data.legal.every(x=>x.immediate?.nodes.every(y=>y.nativeMatch)&&x.after?.nodes.every(y=>y.nativeMatch)),'native art after both legal actions');data.ok=true;
 }catch(e){data.ok=false;data.error=String(e.stack||e);process.exitCode=1;await page.screenshot({path:path.join(out,name+'-ERROR.png')}).catch(()=>{});console.error('FAIL '+name,e)}
 finally{record=false;if(cdp)await cdp.send('Page.stopScreencast').catch(()=>{});data.frames=frames;data.requests=requests;data.errors=errors;fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify(data,null,2));report.cases.push({name,mode,ok:data.ok,error:data.error,immediateCount:data.immediateCount,settledCount:data.settledCount,resetCount:data.resetCount,frames:frames.length,navigationMs:data.navigationMs,lobbyAfterClick:data.lobbyAfterClick,readiness:data.readiness,geometry:data.geometry,legal:data.legal?.map(x=>({label:x.label,hit:x.hit,turn:x.after?.evidence?.current?.turn,rack:x.after?.evidence?.current?.rack,immediate:x.immediate?.evidence?.current,geometry:x.after?.evidence?.current}))});await context.close();}
 console.log(data.ok?'PASS':'HOLD',name,data.immediateCount,data.settledCount,data.resetCount);
 }
}finally{await b.close();fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2))}
})().catch(e=>{console.error(e);process.exitCode=1});
