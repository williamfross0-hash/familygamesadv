const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const root=path.join(__dirname,"..");
let io,hidden=false,media=false; const targets=new Set(),event={};
const window={},doc={createElement:()=>({getContext:()=>null}),querySelectorAll:(selector)=>selector==='img[data-native-url]'?[...targets]:[],get hidden(){return hidden},addEventListener:(n,f)=>event[n]=f};
const mm={get matches(){return media},addEventListener:(n,f)=>event.media=f};
class IO{constructor(cb){io=cb;}observe(el){targets.add(el)}unobserve(el){targets.delete(el)}}
function img(suit,rank,thumb){let src='deck-art/christmas/'+suit+'/'+rank+'.webp';return {id:suit+'-'+rank,dataset:{},style:{},parentNode:{},isConnected:true,closest:q=>thumb&&q==='#shop-cardfaces-grid'?{}:null,getAttribute:n=>n==='src'?src:'',set src(v){src=v},get src(){return src},addEventListener(){}}}
vm.runInNewContext(fs.readFileSync(path.join(root,'living-set-motion.js'),'utf8'),{window,document:doc,matchMedia:()=>mm,IntersectionObserver:IO,console});
const f=window.FGFrameMotion,g=window.FGLivingSets;
const intersect=(el,visible)=>({target:el,isIntersecting:visible,intersectionRatio:visible?1:0});

const cases=[
 ['clubs',3,'fixed-hook-faceted-glints',36,2520,4176,'rig65-batch2'],
 ['clubs',4,'fixed-hook-faceted-glints',36,2520,4176,'rig65-batch2'],
 ['clubs',6,'fixed-hook-faceted-glints',36,2520,4176,'rig65-batch2'],
 ['clubs',9,'fixed-hook-faceted-glints',36,2520,4176,'rig65-batch2'],
 ['hearts',1,'fixed-hook-faceted-glints',36,2520,4176,'rig65-batch2'],
 ['hearts',2,'fixed-hook-faceted-glints',36,2520,4176,'rig65-batch2'],
 ['hearts',3,'fixed-hook-faceted-glints',36,2520,4176,'rig65-batch2'],
 ['hearts',9,'fixed-hook-faceted-glints',36,2520,4176,'rig65-batch2'],
 ['hearts',13,'fixed-hook-faceted-glints',36,2520,4176,'rig65-batch2'],
 ['spades',7,'fixed-hook-faceted-glints',36,2520,4176,'rig65-batch2'],
 ['spades',11,'fixed-hook-faceted-glints',36,2520,4176,'rig65-batch2'],
 ['spades',13,'fixed-hook-independent-pendants',36,2520,4176,'rig65-batch2'],
 ['diamonds',1,'fixed-hook-faceted-glints',40,2880,4800,'rig65-batch2'],
 ['diamonds',2,'fixed-hook-bow-ribbon-ends',24,2040,3360,'rig65-batch2'],
 ['diamonds',4,'fixed-hook-faceted-glints',40,2880,4800,'rig65-batch2'],
 ['diamonds',11,'fixed-hook-faceted-glints',40,2880,4800,'rig65-batch2'],
 ['diamonds',12,'fixed-hook-independent-tassel',24,2040,3360,'rig65-batch2'],
 ['spades',1,'fixed-hook-faceted-glints',36,2520,4176,'rig65-repairs'],
 ['spades',6,'fixed-hook-faceted-glints',36,2520,4176,'rig65-repairs'],
 ['spades',8,'fixed-hook-faceted-glints',36,2520,4176,'rig65-repairs'],
 ['spades',12,'fixed-hook-faceted-glints',36,2520,4176,'rig65-repairs'],
 ['hearts',4,'fixed-hook-pomegranate-seed-glints',32,2560,4224,'rig65-repairs'],
 ['hearts',6,'fixed-hook-bow-ribbon-ends',24,2040,3360,'rig65-repairs'],
 ['hearts',11,'fixed-hook-loose-ribbon-end',24,2040,3360,'rig65-repairs'],
 ['clubs',1,'fixed-hook-faceted-glints',36,2520,4176,'rig64-repairs'],
 ['clubs',2,'fixed-hook-faceted-glints',36,2520,4176,'rig64-repairs'],
 ['clubs',7,'fixed-hook-faceted-glints',36,2520,4176,'rig64-repairs'],
 ['clubs',11,'fixed-hook-faceted-glints',36,2520,4176,'rig64-repairs'],
 ['clubs',13,'fixed-hook-faceted-glints',36,2520,4176,'rig64-repairs'],
 ['diamonds',3,'fixed-hook-faceted-glints',32,2560,4224,'rig64-repairs'],
 ['diamonds',6,'fixed-hook-enamel-wave-reflection',32,2560,4224,'rig64-repairs'],
 ['diamonds',10,'fixed-hook-faceted-glints',32,2560,4224,'rig64-repairs'],
 ['diamonds',13,'fixed-hook-comet-trail-glints',32,2560,4224,'rig64-repairs'],

 ['hearts',7,'fixed-hook-faceted-glints',32,2560,4224,'rig64-repairs'],
 ['hearts',10,'fixed-hook-inset-snowfall',32,2560,4224,'rig64-repairs'],
 ['clubs',5,'fixed-hook-faceted-glints',32,2560,4224,'rig63-repairs'],
 ['clubs',8,'fixed-hook-faceted-glints',32,2560,4224,'rig63-repairs'],
 ['clubs',10,'fixed-hook-faceted-glints',32,2560,4224,'rig63-repairs'],
 ['clubs',12,'fixed-hook-lantern-flame',24,2040,3360,'rig63-repairs'],
 ['diamonds',5,'fixed-hook-nutcracker-jaw',32,2560,4224,'rig63-repairs'],
 ['diamonds',9,'fixed-hook-window-firelight',32,2560,4224,'rig63-repairs'],

 ['hearts',12,'fixed-hook-independent-tassel',24,2040,3360,'rig63-repairs'],
 ['diamonds',8,'fixed-hook-candle-flame',16,1280,2112,'rig59-repairs'],
 ['hearts',8,'fixed-hook-lantern-flame',16,1280,2112,'rig61-repairs'],
 ['spades',2,'fixed-hook-clock-seconds-hand',60,60000,99000,'rig61-repairs'],
 ['spades',5,'fixed-hook-star-twinkle',32,2560,4224,'rig62-repairs'],
 ['spades',9,'fixed-hook-bell-clapper',16,1440,2384,'rig62-repairs'],
 ['spades',3,'fixed-hook-faceted-glints',32,2560,4224,'rig62-repairs'],
 ['spades',4,'fixed-hook-faceted-glints',32,2560,4224,'rig62-repairs'],
 ['diamonds',7,'fixed-hook-faceted-glints',32,2560,4224,'rig62-repairs']
];
for(const [mode,thumb] of [['game',false],['thumb',true]])for(const [suit,rank,action,count,game,compact,version] of cases){
 const a=img(suit,rank,thumb),original=a.src,name='ornament-'+suit+'-'+rank;g.mount(a,'ornament',rank-1);
 assert.equal(a.src,original);assert.equal(a.dataset.livingAction,action);assert.equal(a.dataset.frameAsset,name);
 io([intersect(a,true)]);const url='living-actions/native/'+name+'-'+mode+'.webp?v='+version;assert.equal(a.src,url);
 assert.equal(Number(a.dataset.frameCount),count);assert.equal(Number(a.dataset.cycleMs),thumb?compact:game);
 hidden=true;event.visibilitychange();assert.equal(a.src,original);hidden=false;event.visibilitychange();assert.equal(a.src,url);
 media=true;event.media();assert.equal(a.src,original);media=false;event.media();assert.equal(a.src,url);
 io([intersect(a,false)]);assert.equal(a.src,original);io([intersect(a,true)]);assert.equal(a.src,url);
 a.isConnected=false;f.refreshVisibility();assert.equal(a.src,original);assert(!targets.has(a));
 const bytes=fs.readFileSync(path.join(root,url.split('?')[0])),ds=[];
 for(let i=12;i+8<=bytes.length;){const l=bytes.readUInt32LE(i+4),tag=bytes.toString('ascii',i,i+4);if(tag==='ANMF')ds.push(bytes.readUIntLE(i+20,3));i+=8+l+(l&1)}
 assert.equal(ds.length,count);assert.equal(ds.reduce((a,b)=>a+b,0),thumb?compact:game);
}
for(const [mode,thumb] of [['game',false],['thumb',true]]){
 const b=img('spades',10,thumb);g.mount(b,'ornament',9);assert.equal(b.dataset.livingAction,'fixed-hook-gravity-pendulum');assert.equal(b.dataset.frameCount,'72');io([intersect(b,true)]);assert(b.src.endsWith('ornament-spades-10-'+mode+'.webp'));
}
console.log('PASS 100 repaired ornament dispatch/mode cases +2 untouched control cases; exact encoded timing, visibility/reduced motion and cleanup; no live visual PASS');
