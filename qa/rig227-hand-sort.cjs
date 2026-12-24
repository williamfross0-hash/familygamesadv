const {chromium}=require('playwright'), fs=require('node:fs');
const configs=[{mode:'sleepingqueens',width:651,height:700},{mode:'uno',width:1024,height:768}],out='rig227-hand-sort-native';fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch({headless:false,args:['--no-sandbox']});const result={scope:'native runtime source from isolated candidate branch and exact baseline copy; modeled two viewport shell/card markup/callbacks, not actual encrypted game',browser:browser.version(),cases:[]};
try{
for(const config of configs){const {mode,width,height}=config,cases=[];for(const arm of ['baseline','candidate']){
const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1}),errors=[],failures=[],steps=[];
page.on('pageerror',e=>errors.push(String(e)));
const check=(ok,label)=>{if(!ok)failures.push(label)};
const settle=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r)))));
const call=which=>page.evaluate(x=>qa.render(x),which);
const shot=async(name,action,expectedBars,expectedErrors)=>{const n=errors.length;await action();await settle();let s=await page.evaluate(()=>qa.snap());const err=errors.slice(n);steps.push({name,s,err});check(s.barCount===expectedBars,name+' bars');check(err.length===expectedErrors&&err.every(e=>e.includes('querySelector is not a function')),name+' errors');check(s.other.every(x=>!x.order&&!x.break),name+' no opponent/stale sorting');check(s.scroll[0]===s.scroll[2]&&s.scroll[1]===s.scroll[3]&&s.dock[0]===s.dock[1]&&s.table[0]===s.table[1],name+' no model scroll');await page.screenshot({path:out+'/'+mode+'-'+arm+'-'+name+'.png'});return s;};
const e=arm==='baseline'?1:0;
try{
await shot('empty',()=>page.goto('http://127.0.0.1:8765/rig227-hand-sort.html?mode='+mode+'&arm='+arm),0,e);
await shot('opponent-only',()=>call('opponent-only'),0,e);
await shot('dock-back-only',()=>call('dock-back-only'),0,e);
const conf=await page.evaluate(()=>qa.config);const sort=()=>page.locator('.fg-hand-sorts button[data-key="'+conf.key+'"]').click();
const allHits=async(label)=>{const result=await page.evaluate(()=>[...document.querySelectorAll('.test-card[data-owner=human]')].map(e=>{const r=e.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===e || document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('.test-card')===e}));check(result.length===5&&result.every(Boolean),label)};
let a=await shot('dock-direct',()=>call('dock-direct-precedence'),1,0);await allHits('all direct card hits');
let b=await shot('dock-direct-sort',sort,1,0);
check(JSON.stringify(b.visual)===JSON.stringify(conf.groups),'direct group order');check(b.originalNodes&&JSON.stringify(b.dom)===JSON.stringify(a.dom)&&JSON.stringify(b.card.map(x=>x.r.slice(2)))===JSON.stringify(a.card.map(x=>x.r.slice(2))),'direct identity/size');
let idx=conf.groups[0],box=await page.locator('.test-card[data-owner=human][data-index="'+idx+'"]').boundingBox();
let clicked=await shot('direct-click',()=>page.mouse.click(box.x+box.width/2,box.y+box.height/2),1,0);
check(clicked.actions.length===1&&clicked.actions[0].id==='human-card-'+idx&&clicked.actions[0].index===idx,'original callback');
let table=await shot('table-fallback',()=>call('table-fallback'),1,0);
check(JSON.stringify(table.visual)===JSON.stringify(conf.groups)&&table.actions.length===1,'table fallback sorted and callback inert');await allHits('all table card hits');
let dock=await shot('dock-panel-precedence',()=>call('dock-panel-precedence'),1,0);
check(JSON.stringify(dock.visual)===JSON.stringify(conf.groups)&&dock.other.length===10&&dock.actions.length===1,'dock wins over stale table');await allHits('all dock panel card hits');
let reset=await shot('sort-reset',sort,1,0);check(reset.visual.join(',')==='0,1,2,3,4'&&reset.actions.length===1,'reset order');
let leave=await shot('leave',()=>page.locator('#leave').click(),0,0);check(leave.hidden&&leave.state===null&&leave.actions.length===1,'leave preserves callback count');
let re=await shot('reentry-opponent-only',()=>page.locator('#enter').click(),0,e);check(!re.hidden&&re.state==='playing'&&re.entries===1&&re.actions.length===1,'safe reentry');
let final=await shot('reentry-dock',()=>call('dock-direct-precedence'),1,0);check(final.visual.join(',')==='0,1,2,3,4'&&final.actions.length===1,'reentry unsorted and inert');
check(errors.length===e*4,'strict total expected errors');
}catch(exc){failures.push(String(exc.stack||exc))}
const item={mode,arm,width,height,errors,failures,steps};result.cases.push(item);cases.push(item);await page.close();
}result[mode+'PairStateExact']=cases[0].steps.length===cases[1].steps.length&&cases[0].steps.every((s,i)=>s.name===cases[1].steps[i].name&&JSON.stringify(s.s)===JSON.stringify(cases[1].steps[i].s));
}
}finally{await browser.close();fs.writeFileSync(out+'/report.json',JSON.stringify(result,null,2))}
console.log(JSON.stringify({cases:result.cases.map(c=>({mode:c.mode,arm:c.arm,errors:c.errors.length,failures:c.failures,steps:c.steps.length})),pairs:configs.map(c=>[c.mode,result[c.mode+'PairStateExact']])}));
if(result.cases.some(c=>c.failures.length)||configs.some(c=>!result[c.mode+'PairStateExact']))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
