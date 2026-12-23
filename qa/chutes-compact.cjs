const fs=require('fs'),path=require('path'),assert=require('assert');
const css=fs.readFileSync(process.argv[2]||path.join(__dirname,'../chutes.css'),'utf8');
const tail=css.split('/* Rig173:')[1]||'';
assert(tail.includes('[data-piece-type="chutes"]'));
assert(/estate-picker-grid\s*\{\s*grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/.test(tail));
assert(/chutes-label\s*\{[^}]*white-space:nowrap[^}]*overflow-wrap:normal/.test(tail));
assert(/chutes-spin-station\s*\{[^}]*grid-column:1;grid-row:2;width:100%/.test(tail));
assert(!/display\s*:\s*none|visibility\s*:\s*hidden/.test(tail));
for(const width of [215,223,273,345]){
 const picker=width*.94-6, track=(picker-2)/2-4, token=Math.min(22,Math.max(15,picker*.09)), text=track-token-3;
 // estimated readable 8px owner label and 9–12px animal name, not measured browser text
 assert(text>=58, width+' text budget '+text);
 const cell=width/10-2, font=Math.min(12,Math.max(8,width*.035));
 assert(font+font*.8<=cell, width+' route line-height budget');
}
console.log('Chutes compact CSS structure and nominal width/line budgets PASS; actual browser render NOT TESTED');
