// The actual shop + table wrappers and exact shared gate in a small DOM model.
// Verify existing poster/animated source selection; no browser pixel or SVG fps claim.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),baseline=process.argv.includes('--baseline');
let io,ro,modal=null;
const listeners={},mediaListeners=[];
const reduced={matches:false,addEventListener(n,fn){mediaListeners.push(fn)}};
const reduce=v=>{reduced.matches=v;mediaListeners.forEach(fn=>fn())};
class El {
 constructor(tag,id=''){this.tagName=tag.toUpperCase();this.id=id;this.parentNode=null;this.children=[];this.dataset={};this.attrs={};this.style={setProperty(n,v){this[n]=v}};this.className='';this.classList={toggle(){}};this.width=40;this.height=60;this.events={}}
 get isConnected(){return this===body||!!this.parentNode?.isConnected}
 get lastElementChild(){return this.children.at(-1)||null}
 append(...nodes){for(const n of nodes){n.remove();this.children.push(n);n.parentNode=this}}
 after(n){this.parentNode?.append(n)}
 remove(){const p=this.parentNode;if(p)p.children.splice(p.children.indexOf(this),1);this.parentNode=null}
 replaceChildren(){for(const n of this.children)n.parentNode=null;this.children=[]}
 set innerHTML(_){for(const k of ['section','footer','h2','[role=status]','[data-prev]','[data-next]','[data-flip]','[data-close]']){const n=new El('div');n.selector=k;this.append(n)}}
 setAttribute(n,v){this.attrs[n]=String(v)}
 querySelector(s){const direct=s.startsWith(':scope > '),selector=s.replace(':scope > ','');const match=n=>n.selector===selector||(selector[0]==='.'&&n.className.split(' ').includes(selector.slice(1)));for(const n of this.children){if(match(n))return n;if(!direct){const r=n.querySelector(s);if(r)return r}}return null}
 querySelectorAll(){return this.tableCards||[]}
 closest(s){for(let n=this;n;n=n.parentNode){if(s==='[hidden],[inert]'&&(n.hidden||n.inert))return n;if(s==='#shop-cardbacks-grid'&&n.id==='shop-cardbacks-grid')return n}return null}
 contains(e){for(let n=e;n;n=n.parentNode)if(n===this)return true;return false}
 addEventListener(n,v){this.events[n]=v}
 getBoundingClientRect(){return {width:this.width,height:this.height}}
 showModal(){modal=this;this.open=true}
 close(){this.open=false;modal=null;this.events.close?.()}
}
const body=new El('body'),grids={};for(const id of ['shop-themes-grid','shop-tiles-grid','shop-cardbacks-grid','shop-cardfaces-grid']){grids[id]=new El('div',id);body.append(grids[id])}
const holidays=['new-year','valentine','st-patrick','easter','memorial','independence','labor','thanksgiving'];
const hitem=id=>({id:id+'-scenes',name:id,sceneCount:13,sunrises:Array.from({length:13},(_,i)=>'deck-art/holidays/'+id+'/scenes.svg#'+(id==='halloween'?'still':'r')+(i+1))});
const cabins={id:'christmas-cabins',name:'Cabins',sceneCount:13,sunrises:Array.from({length:13},(_,i)=>'deck-art/christmas/cabins/'+(i+1)+'.svg')};
const saints={id:'catholic-saints',name:'Saints',sceneCount:13,paintScene(card,i){card.style.setProperty('--card-back','var(--fg-catholic-saints-back-'+(i+1)+')')}};
const sunrise={id:'bubble-sub',name:'Sunrise',sceneCount:52,paintScene(card,i){card.style.setProperty('--card-back','var(--glowing-sunrise-'+i+')')}};
const unsupported={id:'ordinary',name:'Other',sceneCount:1,picture:'other.webp'};
const halloween=hitem('halloween'),ownedArt={id:'owner-custom',name:'owner',ownerArt(){return 'owner-art'}};
const backs=[...holidays.map(hitem),halloween,cabins,saints,sunrise,unsupported,ownedArt];
const css=u=>'url("'+u+'")';
const cardBackArt=item=>item===saints?'var(--fg-catholic-saints-back-1)':item===sunrise?'var(--glowing-sunrise-0)':css(item.sunrises?.[0]||item.picture||'other.webp');
const swatches=new Map(),rows=new Map();function previous(){const grid=grids['shop-cardbacks-grid'];grid.replaceChildren();for(const item of backs){const row=new El('div'),swatch=new El('span'),buy=new El('button');swatch.className='card-back-swatch';swatch.style.backgroundImage=cardBackArt(item);row.append(swatch,buy);grid.append(row);swatches.set(item.id,swatch);rows.set(item.id,row)}}
class IO{constructor(cb){this.cb=cb;this.targets=new Set();io=this}observe(el){this.targets.add(el)}unobserve(el){this.targets.delete(el)}}
class RO{constructor(cb){this.cb=cb;this.targets=new Set();ro=this}observe(el){this.targets.add(el)}unobserve(el){this.targets.delete(el)}}
const window={},document={body,hidden:false,documentElement:{style:{setProperty(){}}},querySelectorAll:s=>s.startsWith('dialog')&&modal?[modal]:[],createElement:t=>new El(t),addEventListener:(k,v)=>listeners[k]=v,getElementById:id=>grids[id]};
const host={id:'host',isHost:true};const wallet={ownedCardBacks:backs.map(v=>v.id),equippedCardBack:'new-year-scenes'};
const gameState={players:[host],code:'public-room',roundNumber:2};
const context=vm.createContext({window,document,SHOP_CARD_BACKS:backs,SHOP_CARD_FACES:[],SHOP_THEMES:[],SHOP_TILES:[],wallet,gameState,myPlayerId:'host',collectionBackAliases:new Map(),equippedFace:()=>({}),cardBackArt,renderShopModal:previous,$:id=>grids[id],cardElement:(parent,tag)=>{const e=new El(tag);parent.append(e);return e},Image:class{},IntersectionObserver:IO,ResizeObserver:RO,matchMedia:()=>reduced,console,performance:{now:()=>0},requestAnimationFrame(){return 1},cancelAnimationFrame(){}});
function load(name,dir=root){vm.runInContext(fs.readFileSync(path.join(dir,name),'utf8'),context)}
load('living-set-motion.js');
if(!baseline)load('legacy-back-gate.js');
load('player-backs.js',baseline?path.join(root,'base'):root);
load('shop-preview.js',baseline?path.join(root,'base'):root);
const vis=(el,v)=>io.cb([{target:el,isIntersecting:v,intersectionRatio:v?1:0}]);
const refresh=()=>window.FGFrameMotion.refreshVisibility();
const expectedHoliday=(id,n,moving)=>moving&&id==='thanksgiving'&&(n===4||n===11)
  ?css('deck-art/holidays/thanksgiving/'+n+'-game.webp?v=rig63-holiday-flame')
  :moving&&id==='thanksgiving'&&(n===9||n===10)
    ?css('deck-art/holidays/thanksgiving/'+n+'-game.webp?v=rig64-holiday')
    :css('deck-art/holidays/'+id+'/scenes.svg#'+(moving?'r':'still')+n);
context.renderShopModal();
const sr=swatches.get('bubble-sub'), srStill=css('deck-art/sunrises/glow.svg#s1')+', '+css('deck-art/sunrises/01.svg?v=water#still'), srMotion=css('deck-art/sunrises/glow-thumb.svg#a1')+', '+css('deck-art/sunrises/01-thumb.svg');
assert.equal(sr.style.backgroundImage,srStill);vis(sr,true);assert.equal(sr.style.backgroundImage,srMotion);reduce(true);assert.equal(sr.style.backgroundImage,srStill);reduce(false);assert.equal(sr.style.backgroundImage,srMotion);vis(sr,false);assert.equal(sr.style.backgroundImage,srStill);
const a=swatches.get('new-year-scenes');
assert.equal(a.style.backgroundImage,expectedHoliday('new-year',1,false),'baseline exposed animated SVG before actual visibility');
assert(io.targets.has(a)&&ro.targets.has(a));
assert.equal(a.dataset.motionVisible,'false');
vis(a,true);assert.equal(a.style.backgroundImage,expectedHoliday('new-year',1,true));
assert.equal(swatches.get('halloween-scenes').style.backgroundImage,expectedHoliday('halloween',1,false));
assert(!io.targets.has(swatches.get('halloween-scenes')));
assert.equal(swatches.get('ordinary').style.backgroundImage,css('other.webp'));
assert(!io.targets.has(swatches.get('ordinary')));
document.hidden=true;listeners.visibilitychange();assert.equal(a.style.backgroundImage,expectedHoliday('new-year',1,false));document.hidden=false;listeners.visibilitychange();assert.equal(a.style.backgroundImage,expectedHoliday('new-year',1,true));
reduce(true);assert.equal(a.style.backgroundImage,expectedHoliday('new-year',1,false));reduce(false);assert.equal(a.style.backgroundImage,expectedHoliday('new-year',1,true));
a.width=0;ro.cb();assert.equal(a.style.backgroundImage,expectedHoliday('new-year',1,false));a.width=40;ro.cb();assert.equal(a.style.backgroundImage,expectedHoliday('new-year',1,true));
// Open through the actual shop wrapper; verify modal and next scene identifier.
const actions=rows.get('new-year-scenes').lastElementChild;
actions.lastElementChild.onclick();refresh();
const dialog=modal,felt=dialog.querySelector('section'),first=felt.children[0];
assert.equal(first.style['--card-back'],expectedHoliday('new-year',1,false));
assert.equal(a.style.backgroundImage,expectedHoliday('new-year',1,false));
vis(first,true);assert.equal(first.style['--card-back'],expectedHoliday('new-year',1,true));
dialog.querySelector('[data-next]').onclick();refresh();assert(!io.targets.has(first)&&!ro.targets.has(first));
const second=felt.children[0];vis(second,true);assert.equal(second.style['--card-back'],expectedHoliday('new-year',2,true));
dialog.close();refresh();assert.equal(a.style.backgroundImage,expectedHoliday('new-year',1,true));assert(!io.targets.has(second));assert.equal(felt.children.length,0);
// Equipped real shared wrapper: scene ID follows public room/round/seat, not hidden ranks.
const screen=new El('div');body.append(screen);
const card=new El('span');card.dataset.rank='K';card.dataset.suit='♠';screen.append(card);screen.tableCards=[card];
context.paintTableBacks(screen);const n=Number(card.dataset.backScene)+1;
assert.equal(card.style['--card-back'],expectedHoliday('new-year',n,false));vis(card,true);assert.equal(card.style['--card-back'],expectedHoliday('new-year',n,true));
context.paintTableBacks(screen);assert.equal(card.style['--card-back'],expectedHoliday('new-year',n,true),'same scene should not remount');
wallet.equippedCardBack='ordinary';context.paintTableBacks(screen);assert(!io.targets.has(card));assert(!ro.targets.has(card));assert.equal(card.style['--card-back'],'var(--catalog-back-ordinary)');
wallet.equippedCardBack='new-year-scenes';context.paintTableBacks(screen);vis(card,true);
wallet.equippedCardBack='owner-custom';context.paintTableBacks(screen);assert(!io.targets.has(card));assert.equal(card.style['--card-back'],'owner-art');
screen.remove();refresh();
// Exhaust exact pair count and per-source variant strings.
const helper=window.FGLegacyBackMotion,movingPhotos=new Set([1,2,6,10,12,14,18,21,22,26,30,31,34,38,40,42,44,46,50,51,52]);
const specs=[...holidays.map(id=>({id:id+'-scenes',n:13,still:n=>expectedHoliday(id,n,false),moving:n=>expectedHoliday(id,n,true)})),
{id:'rocky-coast-light',n:13,still:n=>css('deck-art/collections/lighthouses-still.svg#r'+n),moving:n=>css('deck-art/collections/lighthouses.svg?v=beam2#r'+n)},
{id:'midnight-fireworks',n:13,still:n=>css('deck-art/collections/fireworks-still.svg#r'+n),moving:n=>css('deck-art/collections/fireworks.svg?v=clear#r'+n)},
{id:'christmas-cabins',n:13,still:n=>css('deck-art/christmas/cabins/'+n+'.webp'),moving:n=>css('deck-art/christmas/cabins/'+n+'.svg')},
{id:'catholic-saints',n:13,still:n=>css('deck-art/featured/catholic-saints/back-stills.svg?v=halo#r'+n),moving:n=>css('deck-art/featured/catholic-saints/back-stills.svg?v=halo#lit'+n)},
{id:'bubble-sub',n:52,still:n=>css('deck-art/sunrises/glow.svg#s'+n)+', '+css('deck-art/sunrises/'+String(n).padStart(2,'0')+'.svg?v=water'+(movingPhotos.has(n)?'#still':'')),moving:n=>css('deck-art/sunrises/glow.svg#a'+n)+', '+css('deck-art/sunrises/'+String(n).padStart(2,'0')+'.svg?v=water')}];
let tested=0;
for(const spec of specs)for(let n=1;n<=spec.n;n++){
 const el=new El('span');body.append(el);
 assert(helper.mount(el,spec.id,n-1));assert.equal(el.style['--card-back'],spec.still(n));
 vis(el,true);assert.equal(el.style['--card-back'],spec.moving(n));reduce(true);assert.equal(el.style['--card-back'],spec.still(n));reduce(false);assert.equal(el.style['--card-back'],spec.moving(n));vis(el,false);assert.equal(el.style['--card-back'],spec.still(n));
 el.remove();refresh();assert(!io.targets.has(el)&&!ro.targets.has(el));tested++;
}
assert.equal(tested,208);const invalid=new El('span');body.append(invalid);
assert(!helper.mount(invalid,'halloween-scenes',0));assert(!helper.mount(invalid,'rocky-coast-light',13));assert(!helper.mount(invalid,'bubble-sub',52));assert(!helper.mount(invalid,'new-year-scenes',-1));
for(const [id,theme] of [['rocky-coast-light','lighthouses'],['midnight-fireworks','fireworks']]){
 const element=new El('div');body.append(element);
 assert(helper.mount(element,id,0,true));assert.equal(element.style.backgroundImage,css('deck-art/collections/'+theme+'-still.svg#r1'));
 vis(element,true);assert.equal(element.style.backgroundImage,css('deck-art/collections/'+theme+'-thumb.svg#r1'));
 reduce(true);assert.equal(element.style.backgroundImage,css('deck-art/collections/'+theme+'-still.svg#r1'));reduce(false);
 assert.equal(element.style.backgroundImage,css('deck-art/collections/'+theme+'-thumb.svg#r1'));
 element.remove();refresh();assert(!io.targets.has(element)&&!ro.targets.has(element));
}
for(const n of [4,11]){
 const element=new El('div');body.append(element);
 const still=expectedHoliday('thanksgiving',n,false),thumb=css('deck-art/holidays/thanksgiving/'+n+'-thumb.webp?v=rig63-holiday-flame');
 assert(helper.mount(element,'thanksgiving-scenes',n-1,true));assert.equal(element.style.backgroundImage,still);
 vis(element,true);assert.equal(element.style.backgroundImage,thumb);
 reduce(true);assert.equal(element.style.backgroundImage,still);reduce(false);assert.equal(element.style.backgroundImage,thumb);
 vis(element,false);assert.equal(element.style.backgroundImage,still);element.remove();refresh();assert(!io.targets.has(element)&&!ro.targets.has(element));
}
for(const n of [9,10]){
 const element=new El('div');body.append(element);
 const still=expectedHoliday('thanksgiving',n,false),thumb=css('deck-art/holidays/thanksgiving/'+n+'-thumb.webp?v=rig64-holiday');
 assert(helper.mount(element,'thanksgiving-scenes',n-1,true));assert.equal(element.style.backgroundImage,still);
 vis(element,true);assert.equal(element.style.backgroundImage,thumb);
 reduce(true);assert.equal(element.style.backgroundImage,still);reduce(false);assert.equal(element.style.backgroundImage,thumb);
 vis(element,false);assert.equal(element.style.backgroundImage,still);element.remove();refresh();assert(!io.targets.has(element)&&!ro.targets.has(element));
}
context.renderShopModal();refresh();assert(!io.targets.has(a),'recreated shop swatch must unregister');
assert.equal(wallet.equippedCardBack,'owner-custom');
console.log(JSON.stringify({pairs:tested,lighthouses:13,fireworks:13,holiday:104,cabins:13,saints:13,sunrise:52,sunriseMovingBase:21,sunriseStaticBase:31,actualShop:true,actualPreview:true,actualEquipped:true,visibility:true,reducedMotion:true,unmount:true,halloweenStatic:true,contentChange:'only Thanksgiving 4/9/10/11',compactCadence:'Sunrise, Lighthouse, Fireworks compact rank1 1.65x; Thanksgiving 4/11 separate 1.65x and 9/10 separate 1.58x authored WebP; other SVG unchanged/open',visual:'not claimed'}));
console.log('PASS exact shared gate, real shop/preview/equipped code in deterministic DOM; no live browser visual PASS');
