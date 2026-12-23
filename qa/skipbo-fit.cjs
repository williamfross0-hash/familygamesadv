// Modeled geometry from actual v5/v6 desktop samples, not browser acceptance.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.resolve(__dirname,'../skipbo-fit.js'),'utf8');
let width=99.17,track=54.36,enabled=true,frames=[],mutate,ratio=1,rules='';
const pile={getBoundingClientRect:()=>({width:track})};
const card={getBoundingClientRect:()=>({width:width*ratio}),closest:()=>pile};
const screen={classList:{contains:()=>enabled},style:{setProperty(k,v){assert.equal(k,'--fg-skipbo-fit');ratio=Number(v)},removeProperty(){ratio=1}},querySelector:()=>null,querySelectorAll:()=>[card],getBoundingClientRect:()=>({width:1363})};
const ctx={document:{getElementById:()=>screen,createElement:()=>({}),head:{append(style){rules=style.textContent} }},window:{addEventListener(){}},requestAnimationFrame:f=>{frames.push(f);return frames.length},MutationObserver:class{constructor(f){mutate=f}observe(){}},ResizeObserver:class{observe(){}disconnect(){}}};
vm.runInNewContext(source,ctx);
function flush(){while(frames.length)frames.shift()()}
flush();assert(width*ratio<=track-.5);assert(ratio<1);
track=130;mutate();flush();assert.equal(ratio,1,'restored two-seat width keeps original card scale');
width=68.17;track=47.75;mutate();flush();assert(width*ratio<=track-.5);assert(ratio>=.68);
const stable=ratio;mutate();flush();assert.equal(ratio,stable,'fit converges without shrinking repeatedly');
// Real v7 Skip-Bo6 faces 47.23x62.98, concealed/draw before this fix
// 68.17x90.89. Both are the same unscaled card, so require the identical
// scoped zoom; check modeled math, not a claim of browser rendering.
assert.match(rules,/#screen-game#screen-game\.skipbo-game :is\(\.skipbo-card,\.counted-deck\)\s*\{\s*zoom:calc\(var\(--table-card-scale,1\) \* var\(--fg-skipbo-fit,1\)\)!important/);
assert(Math.abs(width*ratio-47.23)<.1);
assert(Math.abs(90.89*ratio-62.98)<.1);
// Real v7 Skip-Bo2: last slot 66.23, face 99.17, draw right 117.28;
// centered card protrudes left 16.47 into the 9.81px gap, by 6.66px.
const lastSlot=66.23,cardWidth=99.17,gap=9.81;
assert(gap-(cardWidth-lastSlot)/2<0);
assert.match(rules,/\.skipbo-table-head > \.skipbo-last\s*\{\s*flex:0 0 auto!important;\s*min-width:calc\(var\(--piece-width,48px\) \* var\(--table-card-scale,1\) \* var\(--fg-skipbo-fit,1\)\)!important/);
assert(gap-(cardWidth-Math.max(lastSlot,cardWidth))/2>0);
// Live six-seat label 53.23px in a 47.75px track. Scope wrapping to each
// discard label rather than shrinking/pushing its separate playable card.
assert.match(rules,/\.skipbo-discards > \.skipbo-pile > span\s*\{\s*max-width:100%;white-space:normal!important;overflow-wrap:anywhere;text-align:center/);
track=23;mutate();flush();assert(width*ratio<=track-.5);
enabled=false;mutate();flush();assert.equal(ratio,1,'non-Skip-Bo scope resets');
console.log('PASS modeled Skip-Bo 2/6-seat fit, shared face/deck scaling, draw/last spacing, discard label wrap, crowded track, stable recomputation and scope reset; actual browser required.');
