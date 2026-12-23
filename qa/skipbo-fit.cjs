// Modeled geometry from actual v5/v6 desktop samples, not browser acceptance.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.resolve(__dirname,'../skipbo-fit.js'),'utf8');
let width=99.17,track=54.36,enabled=true,frames=[],mutate,ratio=1;
const pile={getBoundingClientRect:()=>({width:track})};
const card={getBoundingClientRect:()=>({width:width*ratio}),closest:()=>pile};
const screen={classList:{contains:()=>enabled},style:{setProperty(k,v){assert.equal(k,'--fg-skipbo-fit');ratio=Number(v)},removeProperty(){ratio=1}},querySelector:()=>null,querySelectorAll:()=>[card],getBoundingClientRect:()=>({width:1363})};
const ctx={document:{getElementById:()=>screen,createElement:()=>({}),head:{append(){} }},window:{addEventListener(){}},requestAnimationFrame:f=>{frames.push(f);return frames.length},MutationObserver:class{constructor(f){mutate=f}observe(){}},ResizeObserver:class{observe(){}disconnect(){}}};
vm.runInNewContext(source,ctx);
function flush(){while(frames.length)frames.shift()()}
flush();assert(width*ratio<=track-.5);assert(ratio<1);
track=130;mutate();flush();assert.equal(ratio,1,'restored two-seat width keeps original card scale');
width=68.17;track=47.75;mutate();flush();assert(width*ratio<=track-.5);assert(ratio>=.68);
const stable=ratio;mutate();flush();assert.equal(ratio,stable,'fit converges without shrinking repeatedly');
track=23;mutate();flush();assert(width*ratio<=track-.5);
enabled=false;mutate();flush();assert.equal(ratio,1,'non-Skip-Bo scope resets');
console.log('PASS modeled Skip-Bo 2/6-seat fit, crowded track, stable recomputation and game exit; actual browser required.');
