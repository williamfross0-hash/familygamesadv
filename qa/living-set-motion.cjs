const fs=require('fs'),vm=require('vm'),assert=require('assert');
let window={};
const env={window,matchMedia:()=>({matches:false}),document:{createElement:()=>({getContext:()=>null})},console,Map,Math};
vm.createContext(env);vm.runInContext(fs.readFileSync(require('path').resolve(__dirname,'../living-set-motion.js'),'utf8'),env);
const {rigs,joint}=window.FGLivingSets;
let ranks=0,smallest=1,largest=0,lim=0;
for(const [name,rows] of Object.entries(rigs)){
 assert.equal(rows.length,13);for(const r of rows){ranks++;for(let t=0;t<7;t+=.4){
  const step=.05,move=(x,y)=>{let a=joint(x,y,r[0],t,0);return joint(...a,r[4],t,.65)};
  for(let y=0;y<1;y+=step)for(let x=0;x<1;x+=step){
   const a=move(x,y),b=move(x+step,y),c=move(x,y+step);
   for(const q of [a,b,c])lim=Math.max(lim,Math.abs(q[0]-.5),Math.abs(q[1]-.5));
   const cross=((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/(step*step);
   smallest=Math.min(smallest,cross);largest=Math.max(largest,cross);
  }
 }
 }}
console.log({ranks,smallest,largest,lim});
assert(smallest>.3,'joint folds or compresses too strongly');
assert(lim<.5/0.89,'mesh clips past padded bounds');
