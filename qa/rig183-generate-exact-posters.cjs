'use strict';
const {chromium}=require('playwright'),fs=require('node:fs'),crypto=require('node:crypto'),zlib=require('node:zlib');
const ids=['ivory','obsidian','bamboo','gold','mint-check','dawn-gradient','porcelain-dots','lemon-pinstripe','lavender-rings','coral-gingham','ice-facets','peach-scallop','silver-diagonal','rose-graph'];
(async()=>{const b=await chromium.launch({headless:false,args:['--no-sandbox']});
try{const p=await b.newPage();await p.goto('http://127.0.0.1:8877/tile-art/ivory.webp');const rows=await p.evaluate(async ids=>{
 const o={};
 for(const id of ids){let i=new Image();i.src='/tile-art/'+id+'.webp';await i.decode();let c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;let ctx=c.getContext('2d');ctx.drawImage(i,0,0);let a=ctx.getImageData(0,0,c.width,c.height).data,opaque=true;for(let j=3;j<a.length;j+=4)if(a[j]!==255){opaque=false;break;}let v=opaque?new Uint8Array(c.width*c.height*3):a;if(opaque)for(let i=0,j=0;i<a.length;i+=4,j+=3){v[j]=a[i];v[j+1]=a[i+1];v[j+2]=a[i+2];}let s='';for(let j=0;j<v.length;j+=8192)s+=String.fromCharCode(...v.subarray(j,j+8192));o[id]={width:c.width,height:c.height,format:opaque?'RGB':'RGBA',payload:btoa(s)};}
 return o;
},ids);
fs.writeFileSync('qa/rig183-exact-decoded-posters.js','globalThis.FGChickenExactDecodedPosters='+JSON.stringify(rows)+';');
fs.mkdirSync('qa/rig184-exact-posters',{recursive:true});for(const id of ids)fs.writeFileSync('qa/rig184-exact-posters/'+id+'.json',JSON.stringify(rows[id]));
fs.mkdirSync('rig183-chicken-bundled-evidence',{recursive:true});fs.writeFileSync('rig183-chicken-bundled-evidence/bundled-source.json',JSON.stringify(ids.map(id=>({id,width:rows[id].width,height:rows[id].height,sourceSHA256:crypto.createHash('sha256').update(fs.readFileSync('tile-art/'+id+'.webp')).digest('hex'),format:rows[id].format,packedSHA256:crypto.createHash('sha256').update(Buffer.from(rows[id].payload,'base64')).digest('hex')})),null,2));
const bundle=fs.readFileSync('qa/rig183-exact-decoded-posters.js');fs.writeFileSync('rig183-chicken-bundled-evidence/bundle-size.json',JSON.stringify({plain:bundle.length,gzip:zlib.gzipSync(bundle).length,brotli:zlib.brotliCompressSync(bundle).length,originalPosters:ids.reduce((n,id)=>n+fs.statSync('tile-art/'+id+'.webp').size,0)},null,2));console.log('exact packed decoded bundle bytes',bundle.length);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
