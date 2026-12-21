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

// Rig66 holiday native exact source-fragment identity and actual paintFace wrapper dispatch.

const suitSymbol={hearts:'♥',diamonds:'♦',clubs:'♣',spades:'♠'},ranks='A 2 3 4 5 6 7 8 9 10 J Q K'.split(' ');
const ctx={window:{},document:doc,matchMedia:()=>mm,IntersectionObserver:IO,console,SHOP_CARD_FACES:[],SHOP_CARD_BACKS:[],paintFace:(card,item)=>{card.im.src=item.rankArt[card.dataset.rank].picture;}};
vm.runInNewContext(fs.readFileSync(path.join(root,'holiday-decks.js'),'utf8'),ctx);
vm.runInNewContext(fs.readFileSync(path.join(root,'living-set-motion.js'),'utf8'),ctx);
const holidayDeck=ctx.SHOP_CARD_FACES.find(x=>x.id==='new-year-ornaments');
assert(holidayDeck);
const hf=ctx.window.FGFrameMotion;
const holidayCases=[{"name":"holiday-new-year-clubs-1","game":[36,2520],"thumb":[36,4176],"action":"individual-mask-pendants-and-gem-facets"},{"name":"holiday-new-year-clubs-2","game":[36,2520],"thumb":[36,4176],"action":"hat-sequin-traveling-reflections"},{"name":"holiday-new-year-clubs-3","game":[36,2520],"thumb":[36,4176],"action":"gold-party-hat-tinsel-and-silver-facets"},{"name":"holiday-new-year-clubs-4","game":[36,2520],"thumb":[36,4176],"action":"metal-party-horn-reflections-along-foil"},{"name":"holiday-new-year-clubs-5","game":[36,2520],"thumb":[36,4176],"action":"party-popper-isolated-confetti-flutter"},{"name":"holiday-new-year-clubs-6","game":[36,2520],"thumb":[36,4176],"action":"crystal-coupe-rising-effervescence-and-cut-glass-reflections"},{"name":"holiday-new-year-clubs-7","game":[36,2520],"thumb":[36,4176],"action":"pocket-watch-rim-and-gold-facet-glints"},{"name":"holiday-new-year-clubs-8","game":[36,2520],"thumb":[36,4176],"action":"headpiece-individual-bead-pendants-and-crystal-glints"},{"name":"holiday-new-year-clubs-9","game":[36,2520],"thumb":[36,4176],"action":"art-deco-noisemaker-gold-and-enamel-facets"},{"name":"holiday-new-year-clubs-10","game":[36,2520],"thumb":[36,4176],"action":"metallic-streamer-ribbon-reflection-travel"},{"name":"holiday-new-year-clubs-11","game":[36,2520],"thumb":[36,4176],"action":"satin-bow-and-brooch-surface-reflections"},{"name":"holiday-new-year-clubs-12","game":[36,2520],"thumb":[36,4176],"action":"disco-ball-individual-mirror-tile-reflections"},{"name":"holiday-new-year-clubs-13","game":[36,2520],"thumb":[36,4176],"action":"champagne-bucket-ice-and-gold-reflections"},{"name":"holiday-new-year-hearts-1","action":"fixed-body-clock-second-hand","game":[60,60000],"thumb":[60,99000]},{"name":"holiday-new-year-hearts-2","action":"fixed-body-pocketwatch-second-hand","game":[60,60000],"thumb":[60,99000]},{"name":"holiday-new-year-hearts-3","action":"fixed-body-falling-hourglass-grains","game":[36,2520],"thumb":[36,4176]},{"name":"holiday-new-year-hearts-4","action":"fixed-body-calendar-metallic-glints","game":[36,2520],"thumb":[36,4176]},{"name":"holiday-new-year-hearts-5","action":"fixed-body-independent-bell-clappers","game":[36,2520],"thumb":[36,4176]},{"name":"holiday-new-year-hearts-6","action":"fixed-body-disco-facet-glints","game":[36,2520],"thumb":[36,4176]},{"name":"holiday-new-year-hearts-7","action":"fixed-frame-rotating-gear-wheels","game":[36,2520],"thumb":[36,4176]},{"name":"holiday-new-year-hearts-8","action":"fixed-body-rising-champagne-bubbles","game":[36,2520],"thumb":[36,4176]},{"name":"holiday-new-year-hearts-9","action":"fixed-body-outward-firework-trail-sparks","game":[36,2520],"thumb":[36,4176]},{"name":"holiday-new-year-hearts-10","action":"fixed-body-clock-second-hand","game":[60,60000],"thumb":[60,99000]},{"name":"holiday-new-year-hearts-11","action":"fixed-body-armillary-metal-glints","game":[36,2520],"thumb":[36,4176]},{"name":"holiday-new-year-hearts-12","action":"fixed-body-independent-slot-reels","game":[36,2520],"thumb":[36,4176]},{"name":"holiday-new-year-hearts-13","action":"fixed-body-ice-crystal-glints","game":[36,2520],"thumb":[36,4176]},{"name":"holiday-new-year-spades-1","action":"Staggered specular passages across separate snowflake diamond spokes and crystal facets","game":[36,2520],"thumb":[36,4176]},{"name":"holiday-new-year-spades-2","action":"Individually rising champagne bubbles and coupe rim/stem reflections","game":[36,2520],"thumb":[36,4176]},{"name":"holiday-new-year-spades-3","action":"Articulated hanging star sways on its stationary chain eye; restrained crescent facet twinkles","game":[36,2520],"thumb":[36,4176]},{"name":"holiday-new-year-spades-4","action":"Sixty actual seconds ticks of a new fine brass needle while the original hour/minute hands remain fixed","game":[60,60000],"thumb":[60,99000]},{"name":"holiday-new-year-spades-5","action":"Traveling localized exhaust pulses and staggered existing ember highlights, rocket fixed","game":[36,2520],"thumb":[36,4176]},{"name":"holiday-new-year-spades-6","action":"Burning-center response and staggered radial spark-lane emissions, stick and bow fixed","game":[36,2520],"thumb":[36,4176]},{"name":"holiday-new-year-spades-7","action":"Internal lantern flame intensity, width and lean vary locally with warm moving glass reflections, casing fixed","game":[36,2520],"thumb":[36,4176]},{"name":"holiday-new-year-spades-8","action":"Staggered individual mirror-tile reflections traverse disco ball facets, ring and body fixed","game":[36,2520],"thumb":[36,4176]},{"name":"holiday-new-year-spades-9","action":"Sequential localized shooting-star crystalline head and comet-trail facet reflections","game":[36,2520],"thumb":[36,4176]},{"name":"holiday-new-year-spades-10","action":"Independent specular passages across open compass lid, jewel and compass dial facets","game":[36,2520],"thumb":[36,4176]},{"name":"holiday-new-year-spades-11","action":"Independent metallic top-hat trim and central jewel reflections; hat and plume fixed","game":[36,2520],"thumb":[36,4176]},{"name":"holiday-new-year-spades-12","action":"Traveling gold horn bell, decorative tubing and shiny ribbon reflections, silhouette fixed","game":[36,2520],"thumb":[36,4176]},{"name":"holiday-new-year-spades-13","action":"Three separately staged firework radial illuminations within fixed glass globe plus subtle base facets","game":[36,2520],"thumb":[36,4176]},{"name":"holiday-new-year-diamonds-1","game":[36,2880],"thumb":[36,4860],"action":"fixed-object-ice-and-metal-reflections"},{"name":"holiday-new-year-diamonds-2","game":[36,2880],"thumb":[36,4860],"action":"fixed-object-effervescent-rising-bubbles"},{"name":"holiday-new-year-diamonds-3","game":[36,2880],"thumb":[36,4860],"action":"fixed-object-grape-facet-reflections"},{"name":"holiday-new-year-diamonds-5","game":[36,2880],"thumb":[36,4860],"action":"fixed-object-gilded-star-glints"},{"name":"holiday-new-year-diamonds-6","game":[36,2880],"thumb":[36,4860],"action":"fixed-object-gold-enamel-reflections"},{"name":"holiday-new-year-diamonds-8","game":[36,2880],"thumb":[36,4860],"action":"fixed-handle-sparkler-particle-light"},{"name":"holiday-new-year-diamonds-9","game":[36,2880],"thumb":[36,4860],"action":"fixed-object-feather-iridescence"},{"name":"holiday-new-year-diamonds-10","game":[36,2880],"thumb":[36,4860],"action":"fixed-body-independent-crystal-pendants"},{"name":"holiday-new-year-diamonds-11","game":[36,2880],"thumb":[36,4860],"action":"fixed-bowl-liquid-ripple-reflections"},{"name":"holiday-new-year-diamonds-13","game":[36,2880],"thumb":[36,4860],"action":"fixed-object-sequenced-mirror-facet-glints"},{"name":"holiday-new-year-diamonds-4","game":[36,2880],"thumb":[36,4860],"action":"fixed-object-pomegranate-aril-reflections"},{"name":"holiday-new-year-diamonds-12","game":[36,2880],"thumb":[36,4860],"action":"fixed-wreath-independent-star-pendant"},{"name":"holiday-new-year-diamonds-7","game":[60,60000],"thumb":[60,99000],"action":"fixed-face-independent-seconds-hand"}];
for(const row of holidayCases)for(const [mode,thumb] of [['game',false],['thumb',true]]){
 const [,suit,rank]=row.name.match(/^holiday-new-year-(\w+)-(\d+)$/);
 const a=img(suit,rank,thumb),card={dataset:{rank:ranks[Number(rank)-1],suit:suitSymbol[suit]},im:a,querySelector:()=>a};
 ctx.paintFace(card,holidayDeck);
 const poster='deck-art/holidays/new-year/'+suit+'.svg#r'+rank;
 assert.equal(a.src,poster);assert.equal(a.dataset.frameAsset,row.name);assert.equal(a.dataset.livingAction,row.action);
 io([intersect(a,true)]);const file='living-actions/native/'+row.name+'-'+mode+'.webp',url=file+'?v=rig66-holiday';
 assert.equal(a.src,url);assert.deepEqual([+a.dataset.frameCount,+a.dataset.cycleMs],row[mode]);
 hidden=true;event.visibilitychange();assert.equal(a.src,poster);hidden=false;event.visibilitychange();assert.equal(a.src,url);
 media=true;event.media();assert.equal(a.src,poster);media=false;event.media();assert.equal(a.src,url);
 io([intersect(a,false)]);assert.equal(a.src,poster);io([intersect(a,true)]);assert.equal(a.src,url);
 a.isConnected=false;hf.refreshVisibility();assert.equal(a.src,poster);assert(!targets.has(a));
 const b=fs.readFileSync(path.join(root,file)),ds=[];
 for(let i=12;i+8<=b.length;){const l=b.readUInt32LE(i+4);if(b.toString('ascii',i,i+4)==='ANMF')ds.push(b.readUIntLE(i+20,3));i+=8+l+(l&1)}
 assert.deepEqual([ds.length,ds.reduce((a,b)=>a+b,0)],row[mode]);
}
console.log('PASS Rig66 '+holidayCases.length*2+' real holiday face wrapper cases, exact fragments, RIFF, poster/visibility and reduced motion; no live acceptance');
