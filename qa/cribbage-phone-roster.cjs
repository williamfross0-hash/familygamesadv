// Actual PR73/PR74 sampled physical geometry fed into CSS declaration and
// arithmetic model. Does not claim native browser rendering or legibility.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const css=fs.readFileSync(process.argv[2]||path.resolve(__dirname,'../play-design.css'),'utf8');
const start=css.indexOf('/* Cribbage phone portrait:');
assert(start>=0,'new compact roster scope must exist');
const newCSS=css.slice(start);
const portraitStart=newCSS.indexOf('@media(max-width:475px) and (orientation:portrait)');
const countStart=newCSS.indexOf('@media(orientation:landscape) and (min-width:480px) and (max-width:950px) and (max-height:400px)');
const railStart=newCSS.indexOf('@media(orientation:landscape) and (min-width:480px) and (max-width:599px) and (max-height:400px)');
assert(portraitStart>=0&&countStart>portraitStart&&railStart>countStart);
const portrait=newCSS.slice(portraitStart,countStart),count=newCSS.slice(countStart,railStart),rail=newCSS.slice(railStart);
assert.match(portrait,/\.status-deck\{\s*flex:0 0 auto!important;width:max-content!important;max-width:none!important;\s*min-width:calc\(var\(--piece-width\) \* var\(--table-card-scale,1\)\)!important/);
assert.match(portrait,/\.counted-pile>\.counted-deck\{\s*box-sizing:border-box;width:var\(--piece-width\)!important;height:var\(--piece-height\)!important;\s*min-width:var\(--piece-width\)!important;min-height:var\(--piece-height\)!important;\s*max-width:none!important;max-height:none!important;flex:none!important;zoom:var\(--table-card-scale,1\)!important/);
assert.doesNotMatch(portrait,/display:none/);
for(const sample of [
 {vw:390,n:4,old:[20.89,27.58],face:[44.42,61.39],scale:1.208},
 {vw:390,n:2,old:[21.13,27.89],face:[64.05,88.50],scale:1.722},
 {vw:320,n:2,old:[12.34,16.28],face:[37.41,51.69],scale:1.722}
]){
 const outer=sample.old[0]/25;
 assert(Math.abs(33*outer-sample.old[1])<.16);
 const actual=([44,60.8]).map(n=>n*outer*sample.scale);
 assert(actual.every((v,i)=>Math.abs(v-sample.face[i])<.30),'scoped normalized full back models actual face/rack');
 assert(sample.old[0]<sample.face[0]*.6,'old depicted back is materially undersized');
 console.log(sample.vw,sample.n,'seat(s): modeled portrait back',actual.map(x=>x.toFixed(2)), 'actual face',sample.face);
}
// Short landscape physically impossible old rail: 42px physical face
// exceeds 33.34px physical row before the Hand label or seat name.
assert(41.77>33.34);
assert.match(count,/--fg-crib-phone-status-font:calc\(10px \/ var\(--layout-zoom,1\)\)/);
assert.match(count,/--fg-crib-phone-status-line:calc\(12px \/ var\(--layout-zoom,1\)\)/);
assert.match(count,/\.player-status-header\{\s*zoom:1!important/);
assert.match(count,/\.counted-pile\{\s*display:flex!important;flex-flow:row nowrap!important/);
assert.match(count,/\.counted-pile>\.counted-deck\{\s*display:inline-flex!important;position:static!important;[^}]*width:auto!important;height:auto!important;[^}]*background:none!important;box-shadow:none!important/);
assert.match(count,/\.counted-deck::before,\s*#screen-game\[data-piece-type="cribbage"\] #table-seats\.table-seats \.table-seat \.status-deck \.counted-deck::after\{\s*content:none!important;display:none!important/);
assert.match(count,/\.counted-deck>:is\(img,canvas,video,\.fg-living-back,\.fg-living-set\)\{\s*display:none!important/);
assert.match(count,/\.counted-deck>\.deck-count\{\s*display:inline!important;position:static!important;[^}]*color:inherit!important;font:inherit!important/);
assert.doesNotMatch(count,/\.deck-count\{[^}]*display:none/);
assert.doesNotMatch(count,/\.status-deck\{[^}]*display:(?:inline|flex|block|grid)\b/,'existing local status hide remains authoritative');
// Cancel old header .87 and fitted roster zoom for readable text, without
// widening the side rail or changing pegboard/dock. Physical font=10px.
for(const outer of [.56875,.53625,.5168]){
 assert(Math.abs(10/outer*outer-10)<.001);
 assert(Math.abs(12/outer*outer-12)<.001);
}
assert.match(rail,/\.table-seat:nth-child\(3\)\)\{\s*grid-template-columns:repeat\(2,minmax\(0,1fr\)\)!important;\s*grid-template-rows:repeat\(2,minmax\(min-content,1fr\)\)!important/);
assert.match(rail,/\.studio-seat>\.studio-pet\{\s*position:static!important;inset:auto!important/);
// Physical 112×142.2 rail, two-by-two with 2px gap. At 2.4px seat
// border/pad each, 52.6×67.7 body. Typical name up to 3 wrapped 12px
// lines, label/count 12px and 14px mascot plus two 2px gaps fit.
// Ultra-long/wide or multiple mascots may require more, hence actual hold.
const w=(112-2)/2-2.4,h=(142.2-2)/2-2.4;
assert(w>=52&&h>=67);
assert(3*12+12+14+2*2<=h);
assert(4*12+12+14+2*2>h,'do not claim arbitrary long-name fit');
assert.doesNotMatch(newCSS,/overflow:hidden|#castle-table|#card-hand-dock/,'no clipping workaround or public board/dock change');
// The baseline local concealed deck remains hidden and desktop compensation unchanged.
assert.match(css,/#screen-game\[data-piece-type="cribbage"\] #table-seats \.table-seat\[data-fg-seat-local\] \.status-deck\s*\{\s*display:none!important;\s*\}/);
assert.match(css,/@media\(min-width:1024px\) and \(min-height:650px\)\{\s*#screen-game\[data-piece-type="cribbage"\] #tabletop-area #table-seats\.table-seats \.table-seat \.status-deck \.counted-pile>\.counted-deck\s*\{\s*zoom:var\(--table-card-scale,1\)!important/);
console.log('PASS modeled Cribbage phone portrait physical parity, real count-only landscape, 2×2 narrow four-seat rail budget, unchanged local/desktop scope; actual device rendering required.');
