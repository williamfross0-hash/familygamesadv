// Exact V36 standalone diagnostic. Native live geometry before testing causal CSS overrides; no candidate admission.
const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const out=path.resolve(process.argv[2]);fs.mkdirSync(out,{recursive:true});
const base='http://127.0.0.1:8765';
const scopes=[{w:360,h:568,count:8,paid:false},{w:400,h:568,count:8,paid:true},{w:380,h:560,count:7,paid:false},{w:400,h:560,count:7,paid:true}];
const selector='#screen-game#screen-game[data-piece-type="monopoly"]:has(#card-hand-dock>.stable-card-panel>.estate-actions:empty):has(.fg-board-table:is([data-seat-count="7"],[data-seat-count="8"])>.fg-seats-right>.fg-rail-tools.estate-side:only-child>p[data-cash-compact-summary]:not([data-cash-compact-summary^="Due "]):only-child)';
const railSel='.fg-board-table:is([data-seat-count="7"],[data-seat-count="8"])>.fg-seats-right';
const snap=()=>{
 const q=s=>document.querySelector(s),r=e=>{if(!e)return null;let b=e.getBoundingClientRect();return[b.x,b.y,b.width,b.height]},style=(e,k)=>getComputedStyle(e).getPropertyValue(k),extent=e=>e&&[e.clientWidth,e.scrollWidth,e.clientHeight,e.scrollHeight];
 const s=q('#screen-game'),rail=q('.fg-board-table>.fg-seats-right'),side=rail.querySelector('.fg-rail-tools'),note=rail.querySelector('p[data-cash-compact-summary]'),dock=q('#card-hand-dock'),head=dock.querySelector('h3'),actions=dock.querySelector('.estate-actions');
 const one=e=>e&&{rect:r(e),text:e.textContent,extent:extent(e),children:[...e.children].map(c=>[c.tagName,c.className,c.dataset.cashCompactSummary||null]),css:Object.fromEntries(['display','visibility','overflow','overflow-y','height','min-height','max-height','flex','justify-content','align-self','position','box-sizing','padding-top','padding-bottom','margin-block-start','margin-block-end','font-size','font-family','font-weight','line-height','color','background-color','opacity'].map(k=>[k,style(e,k)]))};
 const ir=e=>{if(!e)return[];let z=document.createRange();z.selectNodeContents(e);return [...z.getClientRects()].map(b=>{const hits=[.2,.5,.8].flatMap(x=>[.2,.5,.8].map(y=>{const p=document.elementFromPoint(b.x+b.width*x,b.y+b.height*y);return p===e||e.contains(p)}));return{rect:[b.x,b.y,b.width,b.height],hits}})};
 return{rail:one(rail),side:one(side),note:one(note),ink:ir(note),table:r(q('.fg-board-table')),dock:one(dock),head:one(head),headInk:ir(head),actions:one(actions),root:extent(s),viewport:[innerWidth,innerHeight],vars:Object.fromEntries(['--fg-rail-height','--fg-board-dock-height','--fg-board-action-size','--fg-dock-bottom','--fg-display-scale'].map(k=>[k,style(s,k)])),owner:note?.parentElement?.className,selector:note?.dataset.cashCompactSummary};
};
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
async function main(){
 const b=await chromium.launch({headless:false,args:['--no-sandbox','--disable-background-networking']});const data=[];
 try{for(const c of scopes){
 const row={...c};data.push(row);
 const ctx=await b.newContext({viewport:{width:c.w,height:c.h},reducedMotion:'reduce',hasTouch:true,deviceScaleFactor:1});
 try{
 await ctx.route('**/*',rt=>new URL(rt.request().url()).origin===base?rt.continue():rt.abort());const p=await ctx.newPage();row.errors=[];p.on('pageerror',e=>row.errors.push(String(e)));
 const params=new URLSearchParams({mode:'monopoly',count:String(c.count),phase:'early',header:'148',realShell:'1',dice:'1',scenario:'buy'});if(c.paid)params.set('paid','1');
 await p.goto(base+'/rig237-baseline.html?'+params,{waitUntil:'load'});await p.waitForFunction(()=>window.runtimeSnap&&runtimeSnap().actualSpaces>0);await p.waitForFunction(()=>[...document.querySelectorAll('.estate-token')].every(e=>e.classList.contains('fg-cutout')));
 const settle=async()=>{await p.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});await p.waitForTimeout(250)};
 const capture=async n=>{await settle();const m=await p.evaluate(snap);await p.screenshot({path:path.join(out,c.w+'-'+c.h+'-'+c.count+'-'+(c.paid?'paid':'free')+'-'+n+'.png')});return m};
 row.initial=await capture('initial');
 const btn=p.getByRole('button',{name:'Auction deed',exact:true}),v=await btn.evaluate(e=>{const b=e.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2;return{x,y,ok:e===document.elementFromPoint(x,y)}});if(!v.ok)throw Error('button miss');await p.touchscreen.tap(v.x,v.y);
 row.before=await capture('before');row.matches=await p.evaluate(s=>document.querySelectorAll(s).length,selector);row.history=(await p.evaluate(()=>runtimeSnap())).history;
 // Compare two causal probes, only after exact baseline measurement; no changed repository runtime.
 const a=await p.addStyleTag({content:selector+' '+railSel+'{padding-bottom:3px!important}'});row.paddingOnly=await capture('padding-only');await a.evaluate(e=>e.remove());await settle();
 const css=selector+'{--fg-board-action-size:min(var(--fg-board-dock-height),max(0px,calc(var(--fg-rail-height,45dvh) - 56px)))!important}'+selector+' '+railSel+'{padding-bottom:calc(var(--fg-board-action-size) + 7px)!important}';
 const z=await p.addStyleTag({content:css});row.reserve=await capture('reserve');await z.evaluate(e=>e.remove());row.restored=await capture('restored');
 row.reversible=eq(row.before,row.restored);console.log('RESULT '+JSON.stringify({w:c.w,h:c.h,paid:c.paid,count:c.count,matches:row.matches,history:row.history,errors:row.errors,reversible:row.reversible,states:Object.fromEntries(['before','paddingOnly','reserve','restored'].map(k=>[k,{rail:row[k].rail?.rect,railPadding:row[k].rail?.css['padding-bottom'],note:row[k].note,ink:row[k].ink,dock:row[k].dock?.rect,dockExtent:row[k].dock?.extent,table:row[k].table,root:row[k].root,vars:row[k].vars,head:row[k].head?.rect,side:row[k].side?.rect}]))}));
 }catch(e){row.errors.push(String(e.stack||e));process.exitCode=1;console.log('ERROR '+e.stack)}finally{await ctx.close();fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(data,null,2))}
 }}finally{await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
