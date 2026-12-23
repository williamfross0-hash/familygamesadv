'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const source=fs.readFileSync(path.join(__dirname,'../frog-rig174-authored-restart-living.js'),'utf8');
const start=source.indexOf('const frogClipBytes='),end=source.indexOf('function mountNative',start);
assert.ok(start>=0&&end>start);
const doc={hidden:false},reduced={matches:false},fetches=[],revoked=[],made=[];
let resolveFetch;
const context=vm.createContext({document:doc,reduced,fetch:(url,options)=>{fetches.push({url,options});return new Promise(resolve=>{resolveFetch=()=>resolve({ok:true,headers:{get:()=> 'image/webp'},blob:async()=>({bytes:'exact'})})})},URL:{createObjectURL:blob=>{made.push(blob);return 'blob:frog-'+made.length},revokeObjectURL:x=>revoked.push(x)}});
vm.runInContext(source.slice(start,end)+';globalThis.run=renderNative;',context);
const make=()=>({isConnected:true,dataset:{motionVisible:'false',nativeUrl:'frog-6-game.webp',nativeStill:'frog-6-game-still.webp',frameAsset:'frog-6'},src:null,getAttribute(k){return k==='src'?this.src:null}});
const wait=()=>new Promise(r=>setImmediate(r));
(async()=>{
 const im=make();
 context.run(im);assert.equal(im.src,im.dataset.nativeStill);assert.equal(fetches.length,0);
 im.dataset.motionVisible='true';context.run(im);assert.equal(fetches.length,1);assert.equal(im.src,im.dataset.nativeStill);
 // Rapid hide while raw bytes are pending must never activate a stale load.
 im.dataset.motionVisible='false';context.run(im);resolveFetch();await wait();assert.equal(made.length,0);assert.equal(im.src,im.dataset.nativeStill);
 // Reuse exact bytes, but create a fresh URL only upon visible activation.
 im.dataset.motionVisible='true';context.run(im);await wait();const first=im.src;assert.equal(first,'blob:frog-1');assert.equal(fetches.length,1);
 context.run(im);await wait();assert.equal(im.src,first);assert.equal(made.length,1);
 doc.hidden=true;context.run(im);assert.equal(im.src,im.dataset.nativeStill);assert.deepEqual(revoked,[first]);assert.equal(im.dataset.nativeRestart,undefined);
 doc.hidden=false;context.run(im);await wait();const second=im.src;assert.notEqual(second,first);assert.equal(made.length,2);assert.equal(fetches.length,1);
 reduced.matches=true;context.run(im);assert.equal(im.src,im.dataset.nativeStill);assert.deepEqual(revoked,[first,second]);
 reduced.matches=false;context.run(im);await wait();const third=im.src;assert.notEqual(third,second);
 // Changing physical renderer mode releases old URL immediately and waits on distinct mode-specific bytes.
 im.dataset.nativeUrl='frog-6-thumb.webp';im.dataset.nativeStill='frog-6-thumb-still.webp';context.run(im);assert.equal(im.src,im.dataset.nativeStill);assert.deepEqual(revoked,[first,second,third]);assert.equal(fetches.length,2);resolveFetch();await wait();assert.equal(im.src,'blob:frog-4');
 // Disconnect releases the active URL; no native request on hidden fresh mount.
 im.isConnected=false;context.run(im);assert.equal(im.src,im.dataset.nativeStill);assert.deepEqual(revoked,[first,second,third,'blob:frog-4']);const other=make();context.run(other);assert.equal(fetches.length,2);
 // Ordinary assets unchanged URI policy.
 other.dataset.frameAsset='frog-9';other.dataset.motionVisible='true';context.run(other);assert.equal(other.src,other.dataset.nativeUrl);assert.equal(fetches.length,2);
 console.log('Frog6/7 scoped fresh-URL lifecycle model PASS: cached bytes, no hidden fetch, no stale pending activation, fresh restore, revoke on hidden/mode/reduced/disconnect, stable active, non-Frog unaffected.');
})().catch(e=>{console.error(e);process.exitCode=1});
