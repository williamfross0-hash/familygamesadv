'use strict';
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const out='rig180-chicken-runtime-evidence',origin='http://127.0.0.1:8877';fs.mkdirSync(out,{recursive:true});
const report={scope:'Actual headed Chromium public Chicken Foot renderer and strict isolated prior fitter, synthetic shell and controlled scheduler; synchronously drawn exact original raster canvas under original SVG artwork. No normal-menu or release acceptance.',cases:[]};
(async()=>{const b=await chromium.launch({headless:false,args:['--no-sandbox','--disable-background-networking','--disable-sync']});
try{for(const style of ['ivory','gold','obsidian'])for(const [W,H] of [[320,568],[568,320]])for(const variant of ['svg-preloaded','canvas-painted','canvas-cold']){
 const name=[style,W,H,variant].join('-'),context=await b.newContext({viewport:{width:W,height:H}}),page=await context.newPage();const requests=[],errors=[];let cdp,record=false,frames=[];
 await context.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());page.on('pageerror',e=>errors.push(String(e)));page.on('response',r=>{if(r.url().includes('/tile-art/'))requests.push([r.url(),r.status()])});
 try{
 const opts=new URLSearchParams({style});if(variant!=='svg-preloaded')opts.set('painted','1');if(variant!=='canvas-cold')opts.set('preload','1');
 await page.goto(origin+'/rig180-chicken-runtime.html?'+opts,{waitUntil:'load'});await page.locator('#seats-choice').selectOption('8');
 cdp=await context.newCDPSession(page);cdp.on('Page.screencastFrame',p=>{if(record){const file=name+'-frame-'+String(frames.length).padStart(3,'0')+'.png';fs.writeFileSync(path.join(out,file),Buffer.from(p.data,'base64'));frames.push({file,timestamp:p.metadata.timestamp})}cdp.send('Page.screencastFrameAck',{sessionId:p.sessionId}).catch(()=>{})});record=true;await cdp.send('Page.startScreencast',{format:'png',everyNthFrame:1});if(variant!=='canvas-cold')await page.waitForTimeout(120);
 await page.locator('#start').click();await page.locator('#screen-game:not([hidden])').waitFor();
 const immediate=await page.evaluate(()=>({...readEvidence(),computedBG:getComputedStyle(document.querySelector('.chicken-center .fg-chicken-svg')||document.querySelector('.chicken-center')).backgroundImage,canvasCount:document.querySelectorAll('.fg-chicken-poster').length}));
 await page.waitForTimeout(430);const settled=await page.evaluate(()=>({...readEvidence(),computedBG:getComputedStyle(document.querySelector('.chicken-center .fg-chicken-svg')||document.querySelector('.chicken-center')).backgroundImage,canvasCount:document.querySelectorAll('.fg-chicken-poster').length}));await page.screenshot({path:path.join(out,name+'-settled.png')});
 record=false;await cdp.send('Page.stopScreencast');
 const firstPixels=await page.evaluate(()=>[...document.querySelectorAll('.fg-chicken-poster')].map(c=>c.getContext('2d').getImageData(c.width/2,c.height/2,1,1).data[3]));
 if(variant!=='svg-preloaded')assert.ok(firstPixels.length>=16&&firstPixels.every(x=>x>0));
 assert.equal(errors.length,0,errors.join('; '));assert.equal(settled.current.players,8);assert.equal(settled.current.rack,6);assert.ok(settled.computedBG.includes(style+'.svg'));assert.ok(!settled.computedBG.includes(style+'.webp'));assert.ok(requests.some(([url,status])=>url.endsWith(style+'.svg')&&status===200));if(variant!=='svg-preloaded')assert.ok(requests.some(([url,status])=>url.endsWith(style+'.webp')&&status===200));
 if(variant==='canvas-painted'){assert.ok(immediate.canvasCount>=16,'warm actual runtime first paint canvas');}else if(variant==='canvas-cold'){assert.ok(settled.canvasCount>=16,'cold actual runtime eventually paints');}else assert.equal(immediate.canvasCount,0);
 await page.locator('#reset').click();await page.locator('#start').click();await page.waitForTimeout(150);
 const reset=await page.evaluate(()=>({canvases:document.querySelectorAll('.fg-chicken-poster').length,duplicate:[...document.querySelectorAll('.fg-chicken-painted')].some(x=>x.querySelectorAll(':scope > .fg-chicken-poster').length!==1)}));
 if(variant!=='svg-preloaded'){assert.ok(reset.canvases>=16);assert.equal(reset.duplicate,false)}
 await page.screenshot({path:path.join(out,name+'-reset.png')});
 fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify({name,immediate,settled,reset,firstPixels,frames,requests,errors},null,2));report.cases.push({name,ok:true,frames:frames.length,requests,computedBG:settled.computedBG,immediateCanvasCount:immediate.canvasCount,settledCanvasCount:settled.canvasCount,reset});
 console.log('PASS renderer source layers '+name);
 }catch(e){console.error('FAIL '+name,e);report.cases.push({name,ok:false,error:String(e.stack||e),requests,errors});process.exitCode=1}
 finally{record=false;if(cdp)await cdp.send('Page.stopScreencast').catch(()=>{});await context.close()}
}}finally{await b.close();fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2))}
})().catch(e=>{console.error(e);process.exitCode=1});
