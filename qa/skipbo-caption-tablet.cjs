// Exercise actual installed fit routine in a VM; CSS scope and budgets modeled,
// not a real browser layout or physical-device approval.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(process.argv[2]||path.resolve(__dirname,'../skipbo-fit.js'),'utf8');
const props=new Map(),area={clientWidth:419,clientHeight:235},dock={clientWidth:135,clientHeight:108};
let compact=true,enabled=true,caption=null,frame=[],mutate,resize,onResize,rules='',observed=[];
const names=Array.from({length:6},()=>({offsetHeight:11}));
const roster={querySelectorAll:()=>names};
const instructions={offsetHeight:15};
const pile={getBoundingClientRect:()=>({width:53})};
const card={getBoundingClientRect:()=>({width:68*(Number(props.get('--fg-skipbo-fit'))||1)}),closest:()=>pile};
const screen={hidden:false,classList:{contains:()=>enabled},style:{setProperty(k,v){props.set(k,v)},removeProperty(k){props.delete(k)}},
querySelector:s=>s==='.skipbo-players'?roster:s==='#tabletop-area'?area:s==='#card-hand-dock'?dock:s==='.skipbo-instructions'?instructions:s==='.skipbo-table-head > .skipbo-last > span'?caption:null,
querySelectorAll:()=>[card],getBoundingClientRect:()=>({width:568})};
vm.runInNewContext(source,{document:{getElementById:()=>screen,createElement:()=>({}),head:{append(s){rules=s.textContent}}},window:{addEventListener(_,cb){onResize=cb}},matchMedia:()=>({matches:compact}),
requestAnimationFrame:f=>{frame.push(f);return frame.length},MutationObserver:class{constructor(f){mutate=f}observe(){}},ResizeObserver:class{constructor(f){resize=f}observe(n){observed.push(n)}disconnect(){observed=[]}}});
function flush(){let n=0;while(frame.length){assert(++n<10,'fit schedule converges');frame.shift()()}}
const key='--fg-skipbo-landscape-caption-h',width='--fg-skipbo-landscape-width';
flush();assert.equal(props.get(key),'11px','empty slot reserves caption band');
const first=props.get(width);
caption={offsetHeight:11};mutate();flush();assert.equal(props.get(key),'11px');assert.equal(props.get(width),first);assert(observed.includes(caption));
caption={offsetHeight:22};mutate();flush();assert.equal(props.get(key),'22px');assert(parseInt(props.get(width))<=parseInt(first),'second line is budgeted');
caption={offsetHeight:11};mutate();flush();assert.equal(props.get(key),'22px','short subsequent action does not jump');
caption=null;mutate();flush();assert.equal(props.get(key),'22px','empty after action still reserves');
area.clientWidth=633;area.clientHeight=327;dock.clientWidth=204;dock.clientHeight=132;onResize();flush();assert.equal(props.get(key),'11px','viewport change recalculates reserve');
compact=false;onResize();flush();assert(!props.has(key));assert(props.has('--fg-skipbo-fit'),'other viewport unchanged');
compact=true;onResize();flush();assert(props.has(key));screen.hidden=true;mutate();flush();assert(!props.has(key));
assert.match(rules,/@media\(orientation:portrait\) and \(min-width:600px\) and \(max-width:950px\) and \(min-height:700px\)/);
assert.match(rules,/\.skipbo-players:has\(> \.skipbo-seat:nth-child\(5\)\)\s*\{\s*display:grid!important;grid-template-columns:repeat\(3,minmax\(0,1fr\)\)!important/);
assert.match(rules,/\.skipbo-players:has\(> \.skipbo-seat:nth-child\(5\)\) > \.skipbo-seat\s*\{[^}]*min-height:0!important/);
assert.match(rules,/padding-block-end:calc\(var\(--fg-skipbo-landscape-caption-h,11px\) \+ 3px\)!important/);
assert.match(rules,/\.skipbo-table-head > \.skipbo-last > span\s*\{\s*position:absolute!important;inset:auto 0 0!important;width:100%;max-width:100%;/);
assert.doesNotMatch(rules,/overflow:hidden/);
assert.doesNotMatch(rules,/\.skipbo-last > span\s*\{[^}]*display:none/);
console.log('PASS actual installed caption reserve lifecycle, empty/populated and wrapped redraw, tablet 5/6-seat 3-column scope, no hidden actual text; model only, actual geometry still HOLD.');
