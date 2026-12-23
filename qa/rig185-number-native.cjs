'use strict';
const fs=require('node:fs'),{chromium,firefox}=require('playwright'),engine=process.env.ENGINE||'chromium',origin='http://127.0.0.1:8765',out='rig185-number-'+engine;
fs.mkdirSync(out,{recursive:true});
const report={scope:'Public unencrypted actual table-game callbacks with measured 1024 dock model and synthetic state. Not normal-menu or physical touch.',engine,pairs:[],errors:[]};
const snap=()=>{const rr=e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]};const dock=document.querySelector('#card-hand-dock'),panel=dock.firstElementChild;
 const b=[...dock.querySelectorAll('button')].map(e=>{let [x,y,w,h]=rr(e),t=document.elementFromPoint(x+w/2,y+h/2);return {label:e.title||e.innerText,cls:e.className,rect:[x,y,w,h],hit:!!t&&(t===e||e.contains(t)),full:y>=0&&x>=0&&x+w<=innerWidth+.5&&y+h<=innerHeight+.5}});
 return {dock:rr(dock),panel:rr(panel),scroll:[dock.scrollWidth-dock.clientWidth,dock.scrollHeight-dock.clientHeight],buttons:b,art:[...screen.querySelectorAll('.castle-card,.counted-deck')].map(e=>rr(e).slice(2)),seats:[...screen.querySelectorAll('.extra-seat')].map(rr),actions:actions.slice(),tableRects:[...document.querySelectorAll('.fg-expanded-card-table,.fg-stable-extra-seats,.extra-seat,.extra-board,.extra-board>*')].map(e=>({cls:e.className,r:rr(e),scroll:[e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight]})),table:[document.querySelector('#tabletop-area').scrollHeight,document.querySelector('#tabletop-area').clientHeight]}};
(async()=>{let b=await (engine==='firefox'?firefox:chromium).launch({headless:false,args:engine==='chromium'?['--no-sandbox']:[]});try{
for(const [w,h,s,z] of [[1024,768,.750733,.613343],[1363,936,1,.8],[1920,975,1,1],[651,700,1,.66],[320,568,1,.66],[390,844,1,.72],[568,320,1,.58],[844,390,1,.65]])for(const n of [2,8])for(const [mode,phase] of [['thirtyone','draw'],['thirtyone','discard'],['ninetynine','play'],['ninetynine','lose']]){
const touch=w<600,id=[w+'x'+h,n,mode,phase].join('-'),pair={id};const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:touch,reducedMotion:'reduce'});await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());const p=await ctx.newPage();p.on('pageerror',e=>report.errors.push(id+': '+String(e)));
for(const arm of ['baseline','candidate']){
 await p.goto(origin+'/rig185-'+arm+'.html?mode='+mode+'&count='+n+'&phase='+phase+'&scale='+s+'&panel='+z);await p.waitForTimeout(80);
 const before=await p.evaluate(snap),target=phase==='draw'?before.buttons.find(b=>b.label==='Knock'):before.buttons.find(b=>b.cls.includes('castle-action')||b.cls.includes('castle-card'));
 if(!target)throw Error(id+' missing legal action');
 await p.screenshot({path:out+'/'+id+'-'+arm+'.png'});let after=null;
 if(target.full&&target.hit){let [x,y,w,h]=target.rect;if(touch&&engine==='chromium')await p.touchscreen.tap(x+w/2,y+h/2);else await p.mouse.click(x+w/2,y+h/2);after=await p.evaluate(snap)}
 pair[arm]={before,target,actionDispatched:!!after&&after.actions.length===before.actions.length+1};
}
pair.artInvariant=JSON.stringify(pair.baseline.before.art)===JSON.stringify(pair.candidate.before.art);
pair.allCandidateHit=pair.candidate.before.buttons.every(x=>x.hit&&x.full);
report.pairs.push(pair);fs.writeFileSync(out+'/report.json',JSON.stringify(report));await ctx.close();
}
}finally{await b.close();fs.writeFileSync(out+'/report.json',JSON.stringify(report))}})().catch(e=>{report.errors.push(String(e.stack||e));fs.writeFileSync(out+'/report.json',JSON.stringify(report));process.exitCode=1;});
