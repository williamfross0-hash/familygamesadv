/* Source and arithmetic test; no claim of rendered dimensions. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const css=fs.readFileSync(process.argv[2]||require('node:path').join(__dirname,'../board-left-layout.css'),'utf8');
const start=css.indexOf('/* Rig173 Estate controls:');
assert(start>=0,'missing scoped estate block');
const patch=css.slice(start);
const selector='[data-piece-type="life"]';
assert(patch.includes(selector+' #card-hand-dock>.castle-panel'));
assert(patch.includes('zoom:1!important'));
assert(patch.includes('.estate-actions:has(>button:nth-of-type(2))'));
assert(patch.includes('repeat(2,minmax(0,1fr))'));
assert(patch.includes('.estate-actions>button'));
assert(/\.estate-actions>button\{[^}]*box-sizing:border-box;width:100%!important;max-width:100%!important;min-width:0!important;[^}]*white-space:normal!important;overflow-wrap:anywhere!important/s.test(patch));
assert(!patch.includes('overflow:hidden'));
assert.equal((patch.match(/display:none/g)||[]).length,1);
assert(patch.includes('.poke-tools select:disabled{display:none!important}'));
assert(patch.includes('@media(max-width:420px) and (orientation:portrait)'));
assert(patch.includes('minmax(0,83%) minmax(0,17%)'));
assert(patch.includes('font-variant-numeric:tabular-nums'));
assert(patch.includes('white-space:nowrap!important'));
assert(patch.includes('@media(max-width:359px) and (orientation:portrait)'));
const widths=[205,227,207,110]; // last is hypothetical compact dock, not browser-measured
for(let w of widths) {
 const allocated=w-8-6,cell=(allocated-3)/2;
 assert(cell>40);
 assert(2*cell+3<=allocated);
 console.log('modeled dock width',w,'two equal button columns',cell,'(wrap not measured)');
}
const seatContent=89.6-8; // hypothetical narrow 28vw rail, subtracting padding
const oldCash=.34*seatContent,newCash=.83*seatContent;
for(const label of ['$100,000','$1,000,000']){
 const estimated=label.length*5.85; // conservative assumed 9px digit width, not font measurement
 assert(estimated>oldCash);
 assert(estimated<newCash);
 console.log('cash',label,'assumed glyph width',estimated,'old/new tracks',oldCash,newCash);
}
console.log('PASS: source + modeled geometry only; actual overflow and gameplay pending');
