'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(path.join(__dirname,'../frog-rig175-tuned-dwell-living.js'),'utf8'),start=source.indexOf('const frogClipBytes='),end=source.indexOf('function mountNative',start);assert.ok(start>=0&&end>start);
const document={hidden:false,baseURI:'https://qa.invalid/'},reduced={matches:false},created=[],revoked=[],fetches=[],rafs=new Map(),timers=new Map();let id=0;
class FakeURL extends URL{static createObjectURL(blob){const u='blob:'+created.length;created.push({u,blob});return u}static revokeObjectURL(u){revoked.push(u)}}
const C=vm.createContext({document,reduced,URL:FakeURL,fetch:async(route,opt)=>{fetches.push(route);return{ok:true,headers:{get:()=> 'image/webp'},blob:async()=>({route})}},requestAnimationFrame:fn=>{let t=++id;rafs.set(t,fn);return t},cancelAnimationFrame:t=>rafs.delete(t),setTimeout:(fn,delay)=>{let t=++id;timers.set(t,{fn,delay});return t},clearTimeout:t=>timers.delete(t)});
vm.runInContext(source.slice(start,end)+';globalThis.run=renderNative;',C);
const make=(mode='game')=>({isConnected:true,complete:true,naturalWidth:mode==='game'?256:96,src:null,dataset:{motionVisible:'false',frameAsset:'frog-6',livingTempo:mode,nativeUrl:'frog-6-'+mode+'.webp',nativeStill:'frog-6-'+mode+'-still.webp'},get currentSrc(){return this.src?new URL(this.src,document.baseURI).href:''},decode:async()=>{},getAttribute(k){return k==='src'?this.src:null}});
const flush=()=>new Promise(r=>setImmediate(r));function raf(){let rows=[...rafs.entries()];for(const [k,f] of rows){rafs.delete(k);f()}}function timer(delay){assert.equal(timers.size,1);const [[id,t]]=[...timers];assert.equal(t.delay,delay);timers.delete(id);t.fn()}
function visible(im,yes){im.dataset.motionVisible=String(yes);C.run(im)}
async function dwell(im,ms){await flush();assert.equal(im.src,im.dataset.nativeStill);assert.equal(rafs.size,1);raf();assert.equal(rafs.size,1);raf();assert.equal(timers.size,1);assert.equal(im.src,im.dataset.nativeStill);timer(ms);await flush();assert.ok(im.src.startsWith('blob:'))}
(async()=>{
 const im=make();C.run(im);assert.equal(fetches.length,0);visible(im,true);await flush();let a=im.src;assert.ok(a.startsWith('blob:'));assert.equal(rafs.size+timers.size,0);
 visible(im,false);assert.deepEqual(revoked,[a]);visible(im,true);await flush();raf();raf();assert.equal(timers.size,1);
 // Cancel warm activation mid-dwell; never stale URL.
 visible(im,false);await flush();assert.equal(timers.size+rafs.size,0);assert.equal(created.length,1);assert.equal(im.src,im.dataset.nativeStill);
 visible(im,true);await dwell(im,115);let b=im.src;assert.notEqual(a,b);assert.equal(fetches.length,1);
 reduced.matches=true;C.run(im);assert.equal(im.src,im.dataset.nativeStill);reduced.matches=false;C.run(im);await flush();assert.equal(rafs.size,1);
 // Cancel before first paint when media becomes reduced.
 reduced.matches=true;C.run(im);await flush();assert.equal(rafs.size+timers.size,0);assert.equal(created.length,2);reduced.matches=false;C.run(im);await dwell(im,115);
 const c=im.src;im.dataset.livingTempo='thumb';im.dataset.nativeUrl='frog-6-thumb.webp';im.dataset.nativeStill='frog-6-thumb-still.webp';C.run(im);await dwell(im,100);assert.notEqual(c,im.src);assert.equal(fetches.length,2);
 let current=im.src;visible(im,false);visible(im,true);await flush();raf();im.isConnected=false;C.run(im);await flush();assert.equal(rafs.size+timers.size,0);assert.equal(im.src,im.dataset.nativeStill);assert.ok(revoked.includes(current));assert.equal(created.length,4);
 // Ordinary ranked asset route is unchanged, no dwell.
 const other=make();other.dataset.frameAsset='bird-2';other.dataset.nativeUrl='bird-2-game.webp';other.dataset.nativeStill='bird-2-game-still.webp';visible(other,true);assert.equal(other.src,other.dataset.nativeUrl);assert.equal(rafs.size+timers.size,0);
 console.log('PASS cold bypass, synchronous warm cancellation, two paint opportunities + 115/100ms, stale reduced/disconnect/mode guards, fresh identities, no non-Frog behavior change');
})().catch(e=>{console.error(e);process.exitCode=1});
