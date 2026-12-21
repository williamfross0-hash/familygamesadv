const fs=require('fs'), vm=require('vm'), {createCanvas,loadImage}=require('@napi-rs/canvas');
const path=require('path'), root=__dirname, source=fs.readFileSync(path.join(root,'living-set-motion.js'),'utf8');
const prefix=source.slice(source.indexOf('const flyingBackConfig='),source.indexOf('const flyingCache='));
const sandbox={};vm.createContext(sandbox);vm.runInContext(prefix+';Object.assign(this,{flyingBackConfig,toastGroundRoute,paintToastGroundShadow})',sandbox);
(async()=>{for (const n of [3,7,12]) for(const mode of ['game','thumb']) {
 const name='toast-back-'+n, [w,h,cell]=mode==='game'?[250,350,256]:[100,140,112], conf=sandbox.flyingBackConfig[name],travel=conf.travel*(mode==='thumb'?1.65:1),cycle=conf[mode][1];
 const bg=await loadImage(path.join(root,'living-actions/ground',name+'-background-'+mode+'.webp')),atlas=await loadImage(path.join(root,'living-actions/ground',name+'-actor-atlas-'+mode+'.webp'));
 const c=createCanvas(w,h),ctx=c.getContext('2d'), sheet=createCanvas(w*4,h*4),out=sheet.getContext('2d');
 let positions=[],poses=[], endpoints=[],prevX=-Infinity,monotonic=true,allFrames=new Set();
 function render(t){const p=Math.max(0,Math.min(1,t/travel)),r=sandbox.toastGroundRoute(name,w,h,p),f=Math.floor(t%cycle/cycle*16);ctx.drawImage(bg,0,0,w,h);sandbox.paintToastGroundShadow(ctx,r,w,h);ctx.drawImage(atlas,f%4*cell,Math.floor(f/4)*cell,cell,cell,r.x,r.y,r.size,r.size);return {p,r,f}}
 for(let i=0;i<=120;i++){const {r,f}=render(i*travel/120);monotonic&&=r.x>=prevX;prevX=r.x;allFrames.add(f);if(i===0||i===120)endpoints.push(Buffer.from(ctx.getImageData(0,0,w,h).data));}
 for(let i=0;i<16;i++){const {r,f}=render((i+.5)*travel/16);positions.push(Math.round(r.x));poses.push(f);out.drawImage(c,i%4*w,Math.floor(i/4)*h,w,h)}
 fs.writeFileSync(path.join(root,`route-${n}-${mode}.jpg`),sheet.toBuffer('image/jpeg'));console.log(JSON.stringify({n,mode,travel,cycle,monotonic,wrapInvisible:endpoints[0].equals(endpoints[1]),positions,poses,uniquePoseCount:allFrames.size}));
}})();
