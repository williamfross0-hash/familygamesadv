const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert/strict'),{createCanvas,loadImage}=require('@napi-rs/canvas');
const root=__dirname,name='post-8',config=JSON.parse(fs.readFileSync(path.join(root,'post8-config.json')))[name];
// Test exactly the shared face travel functions from sibling prototype, not an imitation.
let src=fs.readFileSync(path.join(root,'../rig51-toast/living-set-motion.js'),'utf8');
const route=src.slice(src.indexOf('function faceGroundRoute('),src.indexOf('const toastGroundName='));
const shadow=src.slice(src.indexOf('function paintToastGroundShadow('),src.indexOf('function flyingBackRoute('));
const sandbox={faceGroundConfig:{[name]:config}};
vm.createContext(sandbox);vm.runInContext(route+shadow+';Object.assign(this,{faceGroundRoute,faceGroundDuration,paintToastGroundShadow})',sandbox);
(async()=>{
  const reports=[];
  for(const mode of ['game','thumb']){
    const cell=mode==='game'?256:112,w=cell,h=cell;
    const atlas=await loadImage(path.join(root,'living-actions/ground',name+'-actor-atlas-'+mode+'.webp'));
    assert.equal(atlas.width,cell*4);assert.equal(atlas.height,cell*4);
    const c=createCanvas(w,h),ctx=c.getContext('2d'),sheet=createCanvas(w*4,h*4),out=sheet.getContext('2d');
    const duration=sandbox.faceGroundDuration(name,w,h,mode),cycle=config[mode][1];
    function render(p) {
      const r=sandbox.faceGroundRoute(name,w,h,p),f=Math.floor(p*duration%cycle/cycle*16);
      ctx.clearRect(0,0,w,h);sandbox.paintToastGroundShadow(ctx,r,w,h);
      ctx.drawImage(atlas,f%4*cell,Math.floor(f/4)*cell,cell,cell,r.x,r.y,r.size,r.size);
      return {r,f};
    }
    let prior=Infinity, poses=new Set(),end=[];
    for(let i=0;i<=1000;i++){
      const {r,f}=render(i/1000);poses.add(f);
      assert(r.x<=prior);prior=r.x;
      assert(r.y+r.size*config.bounds[1]>=-1e-6);assert(r.y+r.size*config.bounds[3]<=h+1e-6);
      if(i===0||i===1000)end.push(Buffer.from(ctx.getImageData(0,0,w,h).data));
    }
    assert.equal(poses.size,16);assert(end[0].equals(end[1]));assert(end[0].every(v=>v===0));
    const start=sandbox.faceGroundRoute(name,w,h,0),finish=sandbox.faceGroundRoute(name,w,h,1);
    const unitDistance=(start.x-finish.x)/(duration/cycle);
    assert(Math.abs(unitDistance/start.size-config.stride)<1e-10);
    for(let i=0;i<16;i++){const p=(i+.5)/16;render(p);out.fillStyle='#fff7e6';out.fillRect(i%4*w,Math.floor(i/4)*h,w,h);out.drawImage(c,i%4*w,Math.floor(i/4)*h);}
    fs.writeFileSync(path.join(root,'route-'+mode+'.jpg'),sheet.toBuffer('image/jpeg'));
    reports.push({mode,w,h,positions:1001,forwardOnly:true,uniquePoseCount:poses.size,transparentWrap:true,duration,cycle,nominalDistancePerCycle:unitDistance,normalizedStride:unitDistance/start.size,rootY:start.rootY,initialX:start.x,finalX:finish.x});
  }
  assert(reports[1].duration/reports[0].duration>1.64);
  console.log(JSON.stringify(reports,null,2));fs.writeFileSync(path.join(root,'route-metrics.json'),JSON.stringify(reports,null,2)+'\n');
})().catch(e=>{console.error(e);process.exit(1)});
