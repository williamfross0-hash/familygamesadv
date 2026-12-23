const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const css=fs.readFileSync(process.argv[2]||path.join(__dirname,'../board-left-layout.css'),'utf8');
const start=css.indexOf('/* Rig172 residual: preserve the actual Sequence');
assert.ok(start>=0,'missing scoped rail-residual correction');
const formerCheckers=css.indexOf('/* Checkers action rail:',start);
const residualCheckers=css.indexOf('/* 320px-class Checkers portrait:',formerCheckers);
assert.ok(formerCheckers>start&&residualCheckers>formerCheckers);
const estateEnd=css.indexOf('/* Rig173 Estate controls:',residualCheckers);
const repair=css.slice(start,formerCheckers)+css.slice(residualCheckers,estateEnd<0?css.length:estateEnd);
assert.match(repair,/@media\(max-height:550px\) and \(orientation:landscape\)/);
assert.match(repair,/data-piece-type="sequence"\]\[data-piece-type="sequence"\]>header/);
assert.match(repair,/\.poke-tools select:disabled\{display:none!important\}/);
assert.equal((repair.match(/display:none/g)||[]).length,1,'only disabled poke selects hidden');
assert.doesNotMatch(repair,/overflow\s*:\s*hidden|--seq-dock-chrome/);
assert.match(repair,/grid-template-columns:minmax\(0,1fr\) minmax\(0,1\.2fr\)/);
assert.match(repair,/grid-column:2;grid-row:1\/span 3/);
assert.match(repair,/display:grid!important;grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
assert.match(repair,/@media\(max-width:359px\) and \(orientation:portrait\)/);
assert.match(repair,/--fg-board-dock-height:clamp\(82px,14dvh,118px\)!important/);
assert.match(repair,/clamp\(146px,29cqh,226px\)/);
for(const [,pre] of repair.replace(/\/\*[\s\S]*?\*\//g,'').matchAll(/([^{}]+)\{/g)){
 if(pre.trim().startsWith('@'))continue;
 assert.ok(pre.includes('#screen-game')&&/data-piece-type="(?:sequence|checkers)"/.test(pre),pre);
}
// Actual measured baseline: 844 info client87/scroll99; the content is
// H3=11, P=11, inventory=76.86. Column layout is bounded by max rather
// than sum, provided real text wraps to at most 76.86px. Check two card
// slots at the actual widths, then vary possible header compaction at568.
// This is a transparent model, not actual CSS engine acceptance.
const infoW=244,infoH=87,invH=76.86,cardW=43.92;
const infoInner=infoW-4-4,invWidth=infoInner*1.2/2.2;
assert.ok((invWidth-2)/2>=cardW);
for(const textHeight of [22,44,66])assert.ok(Math.max(textHeight,invH)+4<=infoH);
for(const reclaimed of [16,28,47]){
 const rail=188.17+reclaimed,dockW=149.94-reclaimed/2;
 const action=Math.min(160,rail-72);
 const card=Math.max(1,Math.min(54,(dockW-28-9)/4,(action-68-3)*.72/2,(rail-action-26)*.72));
 assert.ok(card>14.09&&4*card+9<=dockW-28);
 assert.ok(2*(card*3.8/2.75)+3+68<=action+.2);
 console.log('MODELED 568 header reclaim',reclaimed,'card',card.toFixed(2),'rail',rail.toFixed(2),'dock width',dockW.toFixed(2));
}
// Checkers measured pre-move client64/scroll77. With nominal lower rail
//146px and the existing 6px fit inset, reserve 82px and >=54px info.
// The rendered control text and actual rail insets still need a browser.
const rail=146-6,dock=Math.min(82,Math.max(0,rail-54));
assert.ok(dock>=77&&rail-dock>=54);
console.log('PASS mode-only residual scope, candidate bounds for explicit measured 844/568 Sequence and 320 Checkers; actual header reclamation, text wraps, CSS and legibility not verified.');
