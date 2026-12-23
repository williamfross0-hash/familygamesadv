// Test actual installed rule/selection lifecycle; geometry modeled from actual
// 1363×936 pre-/post-Build labels and card dimensions, not browser rendering.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(process.argv[2]||path.resolve(__dirname,'../skipbo-fit.js'),'utf8');
let enabled=true,desktop=true,frames=[],mutate,onResize,measureCount=0,rules='',names=['Rig172LongNameXY Playing','Bot'],last={};
const props=new Map(),writes=new Map();
const roster={querySelectorAll:()=>names.map(textContent=>({textContent}))};
const screen={hidden:false,classList:{contains:()=>enabled},style:{setProperty(k,v){props.set(k,v);writes.set(k,(writes.get(k)||0)+1)},removeProperty(k){props.delete(k)}},
 querySelector:s=>s==='.skipbo-players'?roster:s==='.skipbo-last'?last:null,querySelectorAll:()=>[],getBoundingClientRect:()=>({width:1363})};
const context={document:{getElementById:()=>screen,createElement:tag=>tag==='canvas'?{getContext(){return {font:'',measureText(t){measureCount++;return {width:[...t].reduce((acc,c)=>acc+(c==='W'?12:c==='i'?2:7),0)}}}}}:{},head:{append(s){rules=s.textContent}}},
 window:{addEventListener(_,cb){onResize=cb}},matchMedia:q=>({matches:q.includes('min-width:951px')&&desktop}),
 getComputedStyle:()=>({fontStyle:'normal',fontWeight:'400',fontSize:'10.88px',fontFamily:'system-ui'}),
 requestAnimationFrame:f=>{frames.push(f);return frames.length},MutationObserver:class{constructor(f){mutate=f}observe(){}},ResizeObserver:class{observe(){}disconnect(){}}};
vm.runInNewContext(source,context);
function flush(){let n=0;while(frames.length){assert(++n<10);frames.shift()()}}
flush();const key='--fg-skipbo-caption-reserve';
assert.equal(props.get(key),JSON.stringify('Rig172LongNameXY · Discard 4'),'caption reserved before first action; active marker excluded');
const prior=writes.get(key),measureBefore=measureCount;
last={};mutate();flush();assert.equal(writes.get(key),prior);assert.equal(measureCount,measureBefore,'unchanged roster redraw does not remeasure');
names=['iiiiiiiiiiiiiiii Playing','WWWWWWWW'];mutate();flush();
assert.equal(props.get(key),JSON.stringify('WWWWWWWW · Discard 4'),'glyph width, not character count, selects representative');
names=['Name "x" \\ y','Bot'];mutate();flush();assert.equal(JSON.parse(props.get(key)),'Name "x" \\ y · Discard 4','quote/backslash escaped');
desktop=false;onResize();flush();assert(!props.has(key),'tablet/phone reset');
desktop=true;onResize();flush();assert(props.has(key));
enabled=false;mutate();flush();assert(!props.has(key),'other game reset');
assert.match(rules,/@media\(min-width:951px\) and \(min-height:750px\)/);
assert.match(rules,/\.skipbo-last\{\s*display:grid!important;grid-template-columns:minmax\(0,1fr\);\s*grid-template-rows:minmax\(2.3em,auto\) auto minmax\(2.3em,auto\);\s*grid-template-rows:minmax\(2lh,auto\) auto minmax\(2lh,auto\)/);
assert.match(rules,/\.skipbo-last > strong\{grid-column:1;grid-row:1\}/);
assert.match(rules,/\.skipbo-last > \.skipbo-card\{grid-column:1;grid-row:2\}/);
assert.match(rules,/\.skipbo-last > span,\s*#screen-game#screen-game\.skipbo-game \.skipbo-table-head > \.skipbo-last::after\{\s*grid-column:1;grid-row:3;max-width:100%;white-space:normal;\s*overflow-wrap:anywhere/);
assert.match(rules,/\.skipbo-last::after\{\s*content:var\(--fg-skipbo-caption-reserve,""\);visibility:hidden;pointer-events:none;user-select:none;font:inherit/);
// Actual empty→populated Last slot client187→215 and head physical
// 148.469→164.656; title 1 line; populated name 2 lines; logical gap2.4.
const zoom=.8379152987296534*.914956,face=132.219/zoom,lh=12.512,gap=2.4,other=194;
const before=face+lh+gap,after=face+lh+2*lh+2*gap;
assert(Math.abs(before-187)<1);assert(Math.abs(after-215)<1);
assert(Math.abs(Math.max(other,before)*zoom-148.469)<1);
assert(Math.abs(Math.max(other,after)*zoom-164.656)<1);
for(const titleLines of [1,2])for(const reserveLines of [2,3,4,5]){
 const block=actual=>Math.max(2,titleLines)*lh+face+Math.max(2,reserveLines,actual)*lh+2*gap;
 for(let actual=1;actual<=reserveLines;actual++)assert.equal(block(0),block(actual),'explicit rows remain stable within reserve');
 assert(block(reserveLines+1)>block(0),'longer actual caption may grow naturally; never clip');
}
console.log('PASS modeled caption stable rows, widest observed roster/action reserve, escaping, redraw and scope reset; actual browser required.');
