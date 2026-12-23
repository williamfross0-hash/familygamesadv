// Run the exact installed fitter with a faithful small DOM model. The
// existing browser samples exposed an un-overridden fixed generic dock height
// and letter-column discard labels; real rendering/physical touch remain QA.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync((require.main===module&&process.argv[2])||path.resolve(__dirname,'../skipbo-fit.js'),'utf8');
const props=new Map();
let enabled=true,compact=true,tight=true,frames=[],mutate,resize,onResize,rules='',writes=0;
function attrs(obj){const m=new Map();Object.assign(obj,{getAttribute:k=>m.get(k)??null,setAttribute:(k,v)=>m.set(k,String(v)),hasAttribute:k=>m.has(k),removeAttribute:k=>m.delete(k)});return obj;}
function makeGroup(texts){
 const labels=texts.map((textContent,i)=>attrs({textContent,children:[],ariaLabel:'Original '+textContent,offsetHeight:10}));
 const piles=labels.map(label=>({querySelectorAll:s=>s===':scope > span'?[label]:[]}));
 return attrs({labels,querySelectorAll:s=>s===':scope > .skipbo-pile'?piles:s==='[data-fg-skipbo-discard-index]'?labels.filter(l=>l.hasAttribute('data-fg-skipbo-discard-index')):[]});
}
const ordinary=makeGroup(['Discard 1','Discard 2','Discard 3','Discard 4']);
const malformed=makeGroup(['Discard 1','Discard 2 (0 cards)','Discard 3','Discard 4']);
let groups=[ordinary,malformed],nameHeight=22,captionHeight=11,instructionHeight=22;
const area={clientWidth:419,clientHeight:235};
let railH=235,headerHeight=50,sortHeight=22;
const child=(type,getHeight)=>({matches:q=>q==='.castle-row.fitted-hand'&&type==='rack',get offsetHeight(){return getHeight()},hidden:false});
const heading=child('heading',()=>headerHeight),sort=child('sort',()=>sortHeight),rack=child('rack',()=>1000);
let panel={children:[heading,sort,rack]};
const dock={clientWidth:135,get clientHeight(){return railH},querySelector:s=>s===':scope > .castle-panel'?panel:null};
const roster={querySelectorAll:()=>Array.from({length:6},()=>({offsetHeight:nameHeight,textContent:'Rig173LongName'}))};
const instructions={get offsetHeight(){return instructionHeight}};
const caption={get offsetHeight(){return captionHeight}};
const pile={getBoundingClientRect:()=>({width:53})};
const card={getBoundingClientRect:()=>({width:68*(Number(props.get('--fg-skipbo-fit'))||1)}),closest:()=>pile};
const screen={hidden:false,classList:{contains:()=>enabled},style:{setProperty(k,v){props.set(k,v);writes++},removeProperty(k){props.delete(k)}},contains:x=>groups.includes(x),
 querySelector:s=>s==='.skipbo-players'?roster:s==='#tabletop-area'?area:s==='#card-hand-dock'?dock:s==='.skipbo-instructions'?instructions:s==='.skipbo-table-head > .skipbo-last > span'?caption:null,
 querySelectorAll:s=>s==='.skipbo-discards'?groups:[card],getBoundingClientRect:()=>({width:568})};
function getComputedStyle(el){return {display:'block',rowGap:'3px',marginTop:'0',marginBottom:'0',paddingTop:'0',paddingBottom:'0'}}
vm.runInNewContext(source,{document:{getElementById:()=>screen,createElement:()=>({}),head:{append(s){rules=s.textContent}}},window:{addEventListener(_,cb){onResize=cb}},getComputedStyle,
matchMedia:q=>({matches:q.includes('min-width:951px')?false:q.includes('max-width:599px')?tight:compact}),
requestAnimationFrame:f=>{frames.push(f);return frames.length},MutationObserver:class{constructor(f){mutate=f}observe(){}},ResizeObserver:class{constructor(f){resize=f}observe(){}disconnect(){}}});
function flush(){let n=0;while(frames.length){assert(++n<10,'fit converges');frames.shift()()}}
function size(){return ['width','height','cols','dock-cols'].map(k=>parseInt(props.get('--fg-skipbo-landscape-'+k),10))}
const groupAttr='data-fg-skipbo-numbered-discards',indexAttr='data-fg-skipbo-discard-index';
flush();
assert(ordinary.hasAttribute(groupAttr),'all four exact original labels only');
assert.deepEqual(ordinary.labels.map(l=>l.getAttribute(indexAttr)),['1','2','3','4']);
assert.deepEqual(ordinary.labels.map(l=>l.textContent),['Discard 1','Discard 2','Discard 3','Discard 4']);
assert.deepEqual(ordinary.labels.map(l=>l.ariaLabel),['Original Discard 1','Original Discard 2','Original Discard 3','Original Discard 4']);
assert(!malformed.hasAttribute(groupAttr)&&malformed.labels.every(l=>!l.hasAttribute(indexAttr)),'unrecognized live labels fail closed');
const [cw,ch,cols,dc]=size(),rows=Math.ceil(6/cols),seatInner=(419-10-(cols-1)*3-cols*14)/cols;
assert(cw>=12 && cw<=28);
assert(2*Math.max(28,cw)+4*cw<=seatInner,'reserve real Hand/Stock words, no card track collision');
assert(dc===5,'all five physical cards fit one row at selected width');
assert(dc*cw+(dc-1)*3<=135-8 && ch<=235-(50+22+2*3+8),'actual modeled dock chrome included');
assert(rows*(ch+27+22)+(rows-1)*3+ch+34+4<=235-10-22-4,'board estimated vertical fit');
const stable=writes;mutate();flush();assert.equal(writes,stable,'same measured state stable');
const prior=size()[0];
headerHeight=120;resize();flush();assert(size()[0]<=prior,'long real dock prompt reserves height');
headerHeight=50;resize();flush();assert(size()[0]<=prior,'short prompt never grows after same-budget reserve');
const replacement=makeGroup(['Discard 1','Discard 2','Discard 3','Discard 4']);groups=[replacement,malformed];mutate();flush();
assert(replacement.hasAttribute(groupAttr)); assert(!ordinary.hasAttribute(groupAttr));assert(ordinary.labels.every(l=>!l.hasAttribute(indexAttr)));
replacement.labels[3].textContent='Discard Four';mutate();flush();assert(!replacement.hasAttribute(groupAttr));assert(replacement.labels.every(l=>!l.hasAttribute(indexAttr)),'failed live revalidation removes annotation');
groups=[ordinary];mutate();flush();assert(ordinary.hasAttribute(groupAttr));
tight=false;area.clientWidth=633;onResize();flush();assert(!ordinary.hasAttribute(groupAttr));assert(ordinary.labels.every(l=>!l.hasAttribute(indexAttr)));
tight=true;area.clientWidth=419;onResize();flush();assert(ordinary.hasAttribute(groupAttr));
compact=false;tight=false;onResize();flush();assert(!ordinary.hasAttribute(groupAttr));assert(ordinary.labels.every(l=>!l.hasAttribute(indexAttr)));
compact=true;tight=true;onResize();flush();assert(ordinary.hasAttribute(groupAttr));screen.hidden=true;mutate();flush();assert(!ordinary.hasAttribute(groupAttr));
assert.match(rules,/#screen-game#screen-game\.skipbo-game > #card-hand-dock\s*\{[^}]*width:100%!important;height:100%!important;max-height:100%!important/);
assert.match(rules,/#card-hand-dock h3\s*\{[^}]*min-block-size:0!important/);
assert.match(rules,/@media\(orientation:landscape\) and \(min-width:480px\) and \(max-width:599px\) and \(max-height:500px\)/);
assert.match(rules,/grid-template-columns:repeat\(2,minmax\(28px,1fr\)\) repeat\(4,minmax\(0,1fr\)\)!important/);
assert.match(rules,/content:"Discards";content:"Discards" \/ ""/);
assert.match(rules,/content:attr\(data-fg-skipbo-discard-index\);content:attr\(data-fg-skipbo-discard-index\) \/ ""/);
assert.doesNotMatch(rules,/display:none|overflow:hidden/,'never conceal unresolved cards or clipping');
console.log('MODELED measured 568 board 419×235, restored dock 135×235 (old actual 108px), seat card',cw,ch,'cols',cols,'dock columns',dc);
console.log('PASS full-height side rail override, measured prompt reserve, 5-card one-row model, exact accessible discard group semantics and redraw/scope cleanup; actual CSS/DOM appearance and meaningful touch legibility still HOLD.');
