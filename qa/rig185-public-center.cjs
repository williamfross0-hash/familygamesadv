const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const out='rig185-center-evidence';fs.mkdirSync(out,{recursive:true}); const report={scope:'Actual public renderer with two synthetic shells, original and measured normal-menu geometry/zoom model; not protected ordinary gameplay',pairs:[],errors:[]};
(async()=>{const browser=await chromium.launch({headless:false,args:['--no-sandbox','--disable-background-networking']});try{
 const ctx=await browser.newContext({reducedMotion:'reduce'});await ctx.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:8765/')?r.continue():r.abort());const page=await ctx.newPage(); page.on('pageerror',e=>report.errors.push(String(e)));
 for(const shell of ['original','live-model'])for(const mode of ['yahtzee'])for(const wh of (shell==='original'?[[320,568],[568,320],[390,844],[651,700],[700,740],[650,844],[651,844],[768,1024],[1024,768],[1920,975]]:[[320,568],[568,320],[390,844],[651,700],[700,740]]))for(const count of [mode==='codenames'?4:2,8])for(const phase of mode==='yahtzee'?['initial','score']:['initial']){
  const [width,height]=wh,id=[shell,mode,width,height,count,phase].join('-'),pair={id};await page.setViewportSize({width,height});
  for(const arm of ['baseline','candidate']){await page.goto('http://127.0.0.1:8765/rig185-'+arm+'.html?mode='+mode+'&count='+count+'&phase='+phase+'&arm='+arm+'&shell='+shell+'&scale='+(width===1024?.750733:1));await page.waitForTimeout(150);pair[arm]=await page.evaluate(()=>{syncLocalMascots();return snap()});await page.screenshot({path:path.join(out,id+'-'+arm+'.png')})}
  const a=pair.baseline,b=pair.candidate;const eq=(x,y)=>x&&y&&x.every((v,i)=>Math.abs(v-y[i])<1);pair.pieceSizeMatch=a.pieces.length===b.pieces.length&&a.pieces.every((r,i)=>eq(r.slice(2),b.pieces[i].slice(2)));pair.valid=[a,b].every(v=>v.seats.length===count&&v.seats.every(s=>s.rect[2]>0&&s.rect[3]>0)&&v.pieces.length>0&&v.pieces.every(r=>r[2]>0&&r[3]>0)&&v.top[0]>0&&v.top[2]>0);report.pairs.push(pair);console.log(id,pair.pieceSizeMatch,b.top.join(','));
 }
 await ctx.close();if(report.pairs.some(p=>!p.valid))throw Error("invalid nonvisible fixture rows");
 } finally {await browser.close();fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2))}
})().catch(e=>{report.errors.push(String(e.stack||e));fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));console.error(e);process.exitCode=1});

