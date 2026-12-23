const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const file=process.argv[2]||path.join(__dirname,'../table-games.css'),css=fs.readFileSync(file,'utf8');
const marker='/* Rig172: Sevens / Knock-Out Whist public tables.';
const loader=fs.readFileSync(path.join(__dirname,'../unlock.js'),'utf8');
const index=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
assert.equal((loader.match(/table-games\.css\?v=spades-compact2-legacy-piles2-sequence-publiccards1-responsive2"/g)||[]).length,1);
assert.match(index,/unlock\.js\?v=[^"]*-public-responsive2-scrabble-coordinates-tiles1(?:-uno-cascade2)?(?:-skipbo-caption-tablet2-cribbage-phone-roster2-board-rail-residual2)?(?:-skipbo-tight-landscape1)?(?:-estate-action-rail1)?(?:-chutes-compact-pick1)?(?:-fleet-coordinates-rail1)?(?:-local-count-only1)?"/);

const i=css.indexOf(marker);assert.ok(i>=0,'missing mode-specific public table sizing/layout');
const repair=css.slice(i);
// Guard every selector in the append-only region, including nested media
// blocks; the fixture deliberately fails the old unscoped geometry.
// This is not a browser CSS parser or layout engine.
let depth=0;
const matches=[...repair.replace(/\/\*[\s\S]*?\*\//g,'').matchAll(/([^{}]*)([{}])/g)];
for(const [,pre,brace] of matches){
 if(brace==='}'){depth--;assert.ok(depth>=0);continue;}
 depth++;
 if(pre.trim().startsWith('@'))continue;
 for(const selector of pre.trim().split(/,\s*(?=#screen-game)/)){
  assert.ok(selector.includes('#screen-game')&&(/\[data-piece-type="sevens"\]|\[data-piece-type="knockoutwhist"\]/).test(selector),selector);
 }
}
assert.equal(depth,0);
assert.match(repair,/--fg-public-card-w:max\(1px,min\(72px,calc\(\(100vw - 88px\)\/13\),calc\(\(100dvh - 314px\)\/9\.7\)\)\)/);
assert.match(repair,/--fg-public-card-w:max\(1px,min\(72px,calc\(\(100vw - 132px\)\/14\),calc\(\(100dvh - 318px\)\/4\.15\)\)\)/);
assert.match(repair,/--fg-public-card-h:calc\(var\(--fg-public-card-w\) \* 3\.8 \/ 2\.75\)/);
assert.match(repair,/--table-card-scale:1!important/);
assert.match(repair,/grid-template-areas:"name name" "stats stats" "hand taken" "action action"/);
assert.match(repair,/grid-area:taken!important/);
assert.match(repair,/\.fg-whist-taken>span:first-child\{display:block!important\}/);
assert.match(repair,/\.fg-whist-taken>\.counted-deck\.empty\{display:none!important\}/);
assert.match(repair,/\.fg-whist-taken:has\(>\.counted-deck\.empty\)>\.fg-pile-count-compact\{display:block!important\}/);
assert.match(repair,/grid-template-columns:repeat\(13,var\(--fg-public-card-w\)\)/);
assert.match(repair,/zoom:1!important;width:var\(--fg-public-card-w\)!important;height:var\(--fg-public-card-h\)!important;aspect-ratio:auto!important/);
assert.match(repair,/grid-template-columns:minmax\(0,1fr\) minmax\(148px,36%\)/);
assert.match(repair,/grid-template-columns:repeat\(var\(--fg-public-hand-columns\),var\(--fg-public-card-w\)\)!important/);
assert.doesNotMatch(repair,/overflow\s*:\s*hidden/);
const clamp=(lo,n,hi)=>Math.min(hi,Math.max(lo,n));
const dims=[[1920,1080],[1363,936],[1024,768],[768,1024],[390,844],[320,568],[844,390],[568,320]];
const ratio=3.8/2.75;
let cases=0;
for(const [w,h] of dims)for(const mode of ['sevens','knockoutwhist']){
 const sevens=mode==='sevens',land=w>h&&h<=550,compact=w<=700&&w<h,physical=!land&&(!compact||w>=360);
 let card=sevens?Math.max(1,Math.min(72,(w-88)/13,(h-314)/9.7)):Math.max(1,Math.min(72,(w-132)/14,(h-318)/4.15));
 let handCols=sevens?13:7;
 if(compact&&!sevens)card=Math.max(1,Math.min(54,(w-42)/7));
 if(land){card=sevens?Math.max(1,Math.min(54,(.64*w-56)/13,(.36*w-24)/7,(h-174)/5.53)):Math.max(1,Math.min(54,(.64*w-35)/7,(.36*w-24)/4,(h-145)/2.77));handCols=sevens?7:4;}
 const ch=card*ratio,tableW=land?w-Math.max(148,.36*w):w,dockW=w-tableW||w;
 const tableUsable=tableW-(land?10:22),dockUsable=dockW-14;
 for(let n=2;n<=(sevens?8:7);n++){
  const hand=sevens?Math.ceil(52/n):7;
  const handRows=Math.ceil(hand/handCols);
  const handWidth=Math.min(hand,handCols)*card+(Math.min(hand,handCols)-1)*2;
  const fullBoardWidth=(sevens?13:7)*card+(sevens?12:6)*2+(sevens?20:0);
  assert.ok(fullBoardWidth<=tableUsable+0.001,JSON.stringify({w,h,mode,n,fullBoardWidth,tableUsable}));
  assert.ok(handWidth<=dockUsable+0.001,JSON.stringify({w,h,mode,n,handWidth,dockUsable}));
  const cols=compact?Math.min(n,4):n,seatW=(tableUsable-(cols-1)*(land||compact?2:4))/cols-10;
  if(physical)assert.ok((compact||sevens?card:2*card+2)<=seatW+.01,JSON.stringify({w,h,mode,n,card,seatW}));
  const dockHeight=land?h-60:sevens?Math.max(112,2*ch+82):Math.max(112,ch+70);
  const handHeight=handRows*ch+(handRows-1)*2;
  assert.ok(handHeight+(land?95:62)<=dockHeight+0.001,JSON.stringify({w,h,mode,n,handHeight,dockHeight}));
  // Short landscape reserves a physically constrained public board; name
  // wrapping/actual header dimensions remain real-device verification gates.
  if(land&&sevens)assert.ok(4*ch+6<=h-60-105+0.001);
  cases++;
 }
 console.log('MODELED',mode,w+'x'+h,'card',card.toFixed(2)+'x'+ch.toFixed(2),'hand columns',handCols,'physical concealed',physical,'dock',Math.round(land?h-60:sevens?Math.max(112,2*ch+82):Math.max(112,ch+70)));
}
console.log('PASS '+cases+' mode/viewport/player-count synthetic width and dock bounds; actual wrapping, CSS cascade and rendering remain unverified.');
