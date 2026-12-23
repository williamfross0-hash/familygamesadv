'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(process.argv[2]||path.resolve(__dirname,'../table-motion.js'),'utf8');
const from=src.indexOf('function chickenFlightFace('),to=src.indexOf('// A fixed copy clears',from);
assert(from>=0&&to>from,'isolated physical Chicken Foot flight composer required');
assert.match(src,/chickenFlightFace\(el,face,rect\);\s*flight.append\(face\)/,'clone must repair after original computed styles and before body insertion');
const ctx={};vm.createContext(ctx);vm.runInContext(src.slice(from,to)+'\nthis.compose=chickenFlightFace',ctx);
const style=()=>{const map=new Map();return {map,setProperty:(k,v,priority)=>map.set(k,{v,priority}),getPropertyValue:k=>map.get(k)?.v||''}};
function setup(angle,correctScope=true){
 const el={style:style(),matches:()=>correctScope,closest:()=>correctScope?{}:null};el.style.setProperty('--foot-angle',String(angle)+'deg');
 const node=()=>({style:style()});
 const halves=[0,1].map(()=>{const n=node(),dots=Array.from({length:9},node);n.dots=dots;n.querySelectorAll=()=>dots;return n;});
 const face=node();face.querySelectorAll=()=>halves;halves.forEach(h=>{h.face=face});
 return {el,face,halves};
}
const read=(n,k)=>n.style.getPropertyValue(k);
const px=(n,k)=>parseFloat(read(n,k));
let count=0,dotChecks=0;
for(const unit of [20,23.5,25.6,28.1,33.6,56])for(const angle of [-180,-135,-90,-45,0,45,90,135,180,225,270,315]){
 const {el,face,halves}=setup(angle),a=angle*Math.PI/180,c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a));
 const rect={width:unit*(2*c+s),height:unit*(2*s+c)};
 // Historical actual horizontal source at ancestor .56 had 33.93+33.93
 // local computed grid tracks, which exceed the 40 physical clone width.
 face.style.setProperty('grid-template-columns','33.9286px 33.9286px');face.style.setProperty('grid-template-rows','32.1429px');
 assert(ctx.compose(el,face,rect));
 assert(Math.abs(px(face,'width')-2*unit)<1e-8&&Math.abs(px(face,'height')-unit)<1e-8);
 assert.equal(read(face,'transform'),'translate(-50%,-50%) rotate('+angle+'deg)');assert.equal(read(face,'zoom'),'1');
 assert.equal(read(face,'grid-template-columns'),'repeat(2,minmax(0,1fr))');assert.equal(read(face,'grid-template-rows'),'minmax(0,1fr)');
 for(const [j,h] of halves.entries()){
  assert.equal(read(h,'grid-template-columns'),'repeat(3,minmax(0,1fr))');
  assert.equal(read(h,'grid-template-rows'),'repeat(3,minmax(0,1fr))');
  // Source two equal halves include physical border and divider. Model
  // every local pip center and conservative halo radius. No masking.
  const outer=px(face,'border-width'),pad=px(h,'padding'),halfW=unit-outer,halfH=unit-2*outer;
  const divider=j?1:0;const trackW=(halfW-divider-2*pad)/3,trackH=(halfH-2*pad)/3;
  for(const [i,d] of h.dots.entries()){
    assert(Math.abs(px(d,'width')-.16*unit)<1e-8&&Math.abs(px(d,'height')-.16*unit)<1e-8);
    const x=outer+j*halfW+divider+pad+(i%3+.5)*trackW-unit;
    const y=outer+pad+(Math.floor(i/3)+.5)*trackH-unit/2;
    const r=unit*(.16/2+.038+.032); // dot radius + conservative shadow extent
    assert(x-r>=-unit-1e-8&&x+r<=unit+1e-8&&y-r>=-unit/2-1e-8&&y+r<=unit/2+1e-8,'pip and shadow remain inside unrotated physical face; rigid rotation preserves containment');
    assert.equal(d.style.map.get('width').priority,'important');
    dotChecks++;
  }
 }
 count++;
}
const other=setup(0,false);assert.equal(ctx.compose(other.el,other.face,{width:40,height:20}),false);assert.equal(other.face.style.map.size,0);
const invalid=setup(0);assert.equal(ctx.compose(invalid.el,invalid.face,{width:0,height:20}),false);
console.log('PASS Chicken Foot isolated physical animation clone', {orientations:count,pipChecks:dotChecks,physicalShortEdge:20});console.log('Source/geometry model only. Actual native animation frame and no-pip-spill retest HOLD.');
