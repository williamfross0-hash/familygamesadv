'use strict';
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const out='rig177-landscape-evidence',origin='http://127.0.0.1:8878';fs.mkdirSync(out,{recursive:true});
const report={scope:'Synthetic isolated DOM and actual headed Chromium; no normal gameplay, exact model-only fixture, no release acceptance, no drag/real device/paid or force-wide mascot.',tests:[],errors:[]};
const near=(a,b,t=.25)=>Math.abs(a-b)<=t, contains=(a,b,t=.35)=>b.x>=a.x-t&&b.y>=a.y-t&&b.right<=a.right+t&&b.bottom<=a.bottom+t;
const noOverlap=(a,b,t=.35)=>Math.min(a.right,b.right)-Math.max(a.x,b.x)<=t||Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y)<=t;
(async()=>{const b=await chromium.launch({headless:false,args:['--no-sandbox','--disable-background-networking','--disable-sync']});const context=await b.newContext({viewport:{width:320,height:568}});await context.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());const page=await context.newPage();page.on('pageerror',e=>report.errors.push(String(e)));
try{
 await page.goto(origin+'/rig177-landscape-fixture.html');
 for(const [W,H,header] of [[320,568,83],[390,844,95],[568,320,55],[844,390,58],[768,1024,65],[1024,768,67],[1920,1080,68]])for(const seats of [2,8])for(const rack of [7,17])for(const [extentW,extentH] of [[5,2],[30,20]])for(const mascots of [true,false]){
   const name=[W,H,seats,rack,extentW,extentH,mascots?'pet':'plain'].join('-'),input={W,H,header,seats,rack,extentW,extentH,mascots,wideMascots:false};
   const zooms={roster:.4056,branch:.52,dock:.56,boneyard:.8};
   try{
    await page.setViewportSize({width:W,height:H});const g=await page.evaluate(({input,zooms})=>renderFixture(input,zooms),{input,zooms});
    if(g.p.sideShort){assert.ok(noOverlap(g.infoRow.note,g.infoRow.boneyard));assert.equal(g.infoRow.textOverflow,false);}
    const expectedCount=seats+rack+3;assert.equal(g.boxes.length,expectedCount);assert.equal(g.seats.length,seats);assert.ok(g.p.unit>=20);
    assert.ok(near(g.rosterZoom,zooms.roster,.002)&&near(g.branchZoom,zooms.branch,.002)&&near(g.dockZoom,zooms.dock,.002));
    for(const item of g.boxes){let {r,vertical}=item;assert.ok(near(r.w,g.p.unit*(vertical?1:2))&&near(r.h,g.p.unit*(vertical?2:1)),JSON.stringify({item,goal:g.p.unit}));}
    for(const seat of g.seats){
      assert.ok(near(seat.seat.h,g.p.seatHeight));
      assert.ok(contains(seat.seat,seat.name)&&contains(seat.seat,seat.tile)&&noOverlap(seat.name,seat.tile),JSON.stringify(seat));
      if(mascots){assert.ok(near(seat.mascot.w,g.p.mascotSize)&&near(seat.mascot.h,g.p.mascotSize));assert.ok(contains(seat.seat,seat.mascot)&&noOverlap(seat.mascot,seat.name)&&noOverlap(seat.mascot,seat.tile),JSON.stringify(seat));}
    }
    if(!g.p.limited){
      for(const s of g.scrollers)assert.ok(s.sw<=s.cw+1&&s.sh<=s.ch+1,'accepted native scroll '+JSON.stringify(s));
      const board=g.scrollers.find(s=>s.id==='board');assert.ok(contains(board.rect,g.endpoint));
    }
    if(seats===8&&mascots&&((rack===7&&extentW===5)||(rack===17&&extentW===30)))await page.screenshot({path:path.join(out,name+'-initial.png')});
    const scrolled=await page.evaluate(()=>scrollEndpoint());
    const endpointReach=contains(scrolled.board,scrolled.endpoint,1.5);
    if(g.p.limited&&(W===568&&seats===8&&mascots||scrolled.cw>=g.p.unit+2&&scrolled.ch>=2*g.p.unit+2))assert.ok(endpointReach,'failed fallback endpoint reachable '+JSON.stringify(scrolled));
    if(seats===8&&mascots&&rack===17&&extentW===30)await page.screenshot({path:path.join(out,name+'-endpoint.png')});
    fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify({input,zooms,g,scrolled,endpointReach},null,2));
    report.tests.push({name,ok:true,limited:g.p.limited,unit:g.p.unit,endpointReach,noScroll:g.scrollers.every(s=>s.sw<=s.cw+1&&s.sh<=s.ch+1),rail:g.p.rail,rosterRail:g.p.rosterRail});console.log('PASS',name,g.p.limited?'HOLD limited':'native fixture fit');
   }catch(e){report.tests.push({name,ok:false,error:String(e.stack||e)});console.error('FAIL',name,e);process.exitCode=1;await page.screenshot({path:path.join(out,name+'-ERROR.png')}).catch(()=>{});}
 }
 assert.equal(report.errors.length,0);
}finally{await b.close();fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2))}
})().catch(e=>{report.errors.push(String(e.stack||e));fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));console.error(e);process.exitCode=1});
