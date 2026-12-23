'use strict';const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const out='rig175-flight-evidence',origin='http://127.0.0.1:8765';fs.mkdirSync(out,{recursive:true});const report={scope:'Actual Chromium synthetic DOM using exact table-motion.js/table-games.css/tile-styles.css. Not normal game, source-generated representative double-nine only; no full gameplay, physical device, first-paint, actual live action or release acceptance.',tests:[],errors:[]};
const inspect=page=>page.evaluate(()=>{
 const rect=e=>{let r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}};
 const box=e=>({rect:rect(e),width:getComputedStyle(e).width,height:getComputedStyle(e).height,zoom:getComputedStyle(e).zoom,transform:getComputedStyle(e).transform,columns:getComputedStyle(e).gridTemplateColumns,rows:getComputedStyle(e).gridTemplateRows});
 const target=document.querySelector('.chicken-branches > .chicken-table-tile'),flight=document.querySelector('.deal-flight'),face=flight?.firstElementChild;
 const halves=face?[...face.querySelectorAll('.pip-half')].map(h=>({box:box(h),dots:[...h.querySelectorAll('.domino-pip')].map(d=>({box:box(d),shadow:getComputedStyle(d).boxShadow}))})):[];
 return {target:target?box(target):null,hidden:target?.hasAttribute('data-incoming'),flight:flight?box(flight):null,face:face?box(face):null,halves}
});
(async()=>{const b=await chromium.launch({headless:false,args:['--no-sandbox','--disable-background-networking','--disable-sync']});const context=await b.newContext({viewport:{width:568,height:320}});await context.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());const page=await context.newPage();page.on('pageerror',e=>report.errors.push(String(e)));
try{await page.goto(origin+'/rig175-chicken-flight-fixture.html');
 for(const z of [0.56,0.8,1])for(const angle of [0,45,90,135]){
  let name='z'+z+'-angle'+angle;try{
   await page.locator('#zoom').selectOption(String(z));await page.locator('#angle').selectOption(String(angle));await page.locator('#produce').click();
   await page.locator('.deal-flight').waitFor();let during=await inspect(page);
   await page.screenshot({path:path.join(out,name+'-flight.png')});await page.locator('.deal-flight').waitFor({state:'detached'});
   let settled=await inspect(page);await page.screenshot({path:path.join(out,name+'-settled.png')});
   fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify({during,settled},null,2));
   assert.equal(during.hidden,true);assert.equal(settled.hidden,false);assert.equal(settled.flight,null);assert.equal(during.halves.length,2);
   const unit=20,face=during.face;assert.ok(Math.abs(parseFloat(face.width)-2*unit)<.1);assert.ok(Math.abs(parseFloat(face.height)-unit)<.1);assert.equal(face.zoom,'1');
   for(const h of during.halves){assert.equal(h.dots.length,9);for(const d of h.dots){assert.ok(Math.abs(parseFloat(d.box.width)-unit*.16)<.1);assert.ok(Math.abs(parseFloat(d.box.height)-unit*.16)<.1);assert.ok(d.box.rect.x>=h.box.rect.x-.2&&d.box.rect.y>=h.box.rect.y-.2&&d.box.rect.right<=h.box.rect.right+.2&&d.box.rect.bottom<=h.box.rect.bottom+.2);}}
   const r0=during.target.rect,r1=settled.target.rect;assert.ok(Math.abs(r0.w-r1.w)<.1&&Math.abs(r0.h-r1.h)<.1);
   report.tests.push({name,ok:true});console.log('PASS',name)
  }catch(e){report.tests.push({name,ok:false,error:String(e.stack||e)});console.error('FAIL',name,e);process.exitCode=1}
 }
 assert.equal(report.errors.length,0);
}finally{await b.close();fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2))}
})().catch(e=>{report.errors.push(String(e.stack||e));fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));console.error(e);process.exitCode=1});
