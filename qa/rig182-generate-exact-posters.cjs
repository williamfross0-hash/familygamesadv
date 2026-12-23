'use strict';
const {chromium}=require('playwright'),fs=require('node:fs'),crypto=require('node:crypto');
const ids=['ivory','obsidian','bamboo','gold','mint-check','dawn-gradient','porcelain-dots','lemon-pinstripe','lavender-rings','coral-gingham','ice-facets','peach-scallop','silver-diagonal','rose-graph'];
(async()=>{const b=await chromium.launch({headless:false,args:['--no-sandbox']});
try{const p=await b.newPage();await p.goto('http://127.0.0.1:8877/tile-art/ivory.webp');const rows=await p.evaluate(async ids=>{
 const o={};
 for(const id of ids){let i=new Image();i.src='/tile-art/'+id+'.webp';await i.decode();let c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;let ctx=c.getContext('2d');ctx.drawImage(i,0,0);let a=ctx.getImageData(0,0,c.width,c.height).data,s='';for(let j=0;j<a.length;j+=8192)s+=String.fromCharCode(...a.subarray(j,j+8192));o[id]={width:c.width,height:c.height,rgba:btoa(s)};}
 return o;
},ids);
fs.writeFileSync('qa/rig182-exact-decoded-posters.js','globalThis.FGChickenExactDecodedPosters='+JSON.stringify(rows)+';');
fs.mkdirSync('rig182-chicken-bundled-evidence',{recursive:true});fs.writeFileSync('rig182-chicken-bundled-evidence/bundled-source.json',JSON.stringify(ids.map(id=>({id,width:rows[id].width,height:rows[id].height,sourceSHA256:crypto.createHash('sha256').update(fs.readFileSync('tile-art/'+id+'.webp')).digest('hex'),rgbaSHA256:crypto.createHash('sha256').update(Buffer.from(rows[id].rgba,'base64')).digest('hex')})),null,2));
console.log('exact decoded bundle bytes',fs.statSync('qa/rig182-exact-decoded-posters.js').size);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
