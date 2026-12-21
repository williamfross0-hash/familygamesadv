const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync(require('path').join(__dirname,'../rig51-toast/living-set-motion.js'),'utf8');
const block=src.slice(src.indexOf('const faceGroundConfig='),src.indexOf('const toastGroundName='));
const q=vm.runInNewContext(block+'\n({faceGroundConfig,faceGroundRoute,faceGroundDuration})');
let results=[],checks=0,samples={};
for(const n of ['lost-5','lost-6','lost-7']){
 const c=q.faceGroundConfig[n], b=c.bounds;
 for(const [w,h] of [[24,24],[45,45],[80,80],[112,112],[302,302],[302,200],[80,140],[200,302]]){
  const d=q.faceGroundDuration(n,w,h,'game'),td=q.faceGroundDuration(n,w,h,'thumb');
  assert(d>0); assert(Math.abs(td/d-c.thumb[1]/c.game[1])<1e-9);
  for(let j=0;j<=1000;j++){
   const p=j/1000,r=q.faceGroundRoute(n,w,h,p);checks++;
   const direction=c.direction==='right'?1:-1;
   const lo=r.x+r.size*b[0],hi=r.x+r.size*b[2],top=r.y+r.size*b[1],bottom=r.y+r.size*b[3];
   assert(top>=-1e-8&&bottom<=h+1e-8);
   if(j===0)assert(direction===1?hi<=0:lo>=w);
   if(j===1000)assert(direction===1?lo>=w:hi<=0);
   if(j>0){
    const prev=q.faceGroundRoute(n,w,h,(j-1)/1000);
    assert((r.x-prev.x)*direction>0);
    assert(Math.abs((r.x-prev.x)*direction-r.span/1000)<1e-8);
    assert(Math.abs((r.span/d)*c.game[1]-r.size*c.stride)<1e-8);
   }
  }
  const r=q.faceGroundRoute(n,w,h,.5), e=q.faceGroundRoute(n,w,h,0);
  let invisible=0;for(let j=0;j<1000;j++){let u=q.faceGroundRoute(n,w,h,j/1000); if(u.x+u.size*b[2]<=0 || u.x+u.size*b[0]>=w) invisible++;}
  results.push({name:n,w,h,gameMs:d,thumbMs:td,displayWidth:r.size*(b[2]-b[0]),invisibleFraction:invisible/1000,approxBlankGameMs:d*invisible/1000});
 }
 samples[n]={};
 for(const mode of ['game','thumb']){
  let w=mode==='game'?256:112,h=w,cyc=c[mode][1],d=q.faceGroundDuration(n,w,h,mode),count=c[mode][0];
  samples[n][mode]=Array.from({length:17},(_,i)=>{let p=i/16;return {...q.faceGroundRoute(n,w,h,p),p,pose:Math.floor(d*p/ cyc*count)%count,ms:d*p};});
 }
}
fs.writeFileSync(require('path').join(__dirname,'route-metrics.json'),JSON.stringify({checks,results,samples},null,2));
console.log('route geometry checks',checks,'PASS');
console.log(results.filter(v=>v.w===302&&v.h===302));
