'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const html=fs.readFileSync(process.argv[2]||path.join(__dirname,'..','native-motion-review.html'),'utf8');
const match=html.match(/function attachReviewReadiness\([\s\S]*?\n}\nfunction draw\(/);
assert(match,'baseline has no retained-poster/native decode gate');
const src=match[0].replace(/\nfunction draw\($/,'');
let observers=[],doc={hidden:false,baseURI:'https://example.test/familygamesadv/',createElement:t=>new E(t)},reduce={matches:false};
class E {
 constructor(tag){this.tag=tag;this.attrs={};this.dataset={};this.style={};this.children=[];this.isConnected=true;this.complete=false;this.naturalWidth=0;this.pending=[];this.classList={add(){}}}
 append(...a){this.children.push(...a)}
 setAttribute(k,v){this.attrs[k]=String(v)}
 getAttribute(k){return this.attrs[k]}
 set src(v){this.attrs.src=v;this.complete=false;this.naturalWidth=0}
 get src(){return this.attrs.src}
 get currentSrc(){return this._currentSrc||''}
 decode(){return new Promise((resolve,reject)=>this.pending.push({resolve,reject}))}
 load(){this.complete=true;this.naturalWidth=112;this._currentSrc=new URL(this.src,doc.baseURI).href;this.onload?.()}
}
class MO{constructor(cb){this.cb=cb;observers.push(this)}observe(){}disconnect(){this.disconnected=true}mutate(...a){this.cb(a.map(attributeName=>({attributeName})))}records(...r){this.cb(r)}}
const cx=vm.createContext({document:doc,reduce,MutationObserver:MO,URL});vm.runInContext(src,cx);
const attach=vm.runInContext('attachReviewReadiness',cx);
const mount=(rank='1',back=false)=>{let stage=new E('stage'),card=new E('div'),im=new E('img');const posterUrl='deck-art/holidays/new-year/diamonds.svg#r'+rank,nativeUrl='living-actions/native/holiday-new-year-diamonds-'+rank+'-thumb.webp?v=rig66-holiday';im.src=posterUrl;im.dataset.nativeUrl=nativeUrl;im.dataset.motionVisible='false';stage.append(im);const dispose=attach(stage,card,im,posterUrl,back);let [_,poster,status]=stage.children;return {stage,card,im,poster,status,dispose,obs:observers.at(-1),posterUrl,nativeUrl}};
const flush=async()=>{await Promise.resolve();await Promise.resolve();await Promise.resolve()};
const posterShown=x=>{assert.equal(x.poster.style.visibility,'visible');assert.equal(x.im.style.visibility,'hidden');assert.equal(x.status.style.visibility,'hidden')};
const nativeShown=x=>{assert.equal(x.poster.style.visibility,'hidden');assert.equal(x.im.style.visibility,'visible');assert.equal(x.status.style.visibility,'hidden')};
const visible=x=>{x.im.src=x.nativeUrl;x.im.dataset.motionVisible='true';x.obs.mutate('src','data-motion-visible')};
const hidden=x=>{x.im.src=x.posterUrl;x.im.dataset.motionVisible='false';x.obs.mutate('src','data-motion-visible')};
(async()=>{
 let x=mount();assert.equal(x.poster.src,x.posterUrl);assert.equal(x.card.dataset.reviewState,'poster-loading');assert.equal(x.status.textContent,'Loading artwork');assert.equal(x.im.style.visibility,'hidden');assert.equal(x.status.style.visibility,'visible');
 visible(x);x.im.complete=true;x.im.naturalWidth=112;x.im._currentSrc=new URL(x.posterUrl,doc.baseURI).href;x.obs.mutate('src');assert.equal(x.im.pending.length,0);x.im.complete=false;x.poster.load();assert.equal(x.poster.style.visibility,'hidden');x.poster.pending[0].resolve();await flush();posterShown(x);
 x.im.load();assert.equal(x.im.pending.length,1);posterShown(x);
 const stale=x.im.pending[0];hidden(x);posterShown(x);visible(x);x.im.load();const fresh=x.im.pending[1];stale.resolve();await flush();posterShown(x);fresh.resolve();await flush();nativeShown(x);
 hidden(x);posterShown(x);visible(x);x.im.load();const rejected=x.im.pending[2];rejected.reject(Error('decode'));await flush();posterShown(x);assert.equal(x.card.dataset.fail,'true');
 hidden(x);visible(x);x.im.load();let late=x.im.pending[3];x.im.isConnected=false;x.poster.isConnected=false;x.obs.mutate('src');assert(x.obs.disconnected);late.resolve();await flush();assert.equal(x.im.style.visibility,'hidden');
 let y=mount('2',true);assert.equal(y.poster.style.objectFit,'cover');y.poster.onerror();assert.equal(y.status.textContent,'Artwork unavailable');assert.equal(y.card.dataset.reviewState,'poster-failed');
 visible(y);y.im.load();y.im.pending[0].resolve();await flush();nativeShown(y);
 doc.hidden=true;y.obs.mutate('data-motion-visible');assert.equal(y.im.style.visibility,'hidden');assert.equal(y.status.textContent,'Artwork unavailable');doc.hidden=false;
 let z=mount('3');z.poster.load();z.poster.pending[0].resolve();await flush();posterShown(z);visible(z);z.im.load();let pending=z.im.pending[0];reduce.matches=true;z.obs.mutate('data-motion-visible');pending.resolve();await flush();posterShown(z);reduce.matches=false;
 // Repeated load and redundant same-value mutations must not restart decode.
 let r=mount('4');r.poster.load();r.poster.onload();assert.equal(r.poster.pending.length,1);
 r.poster.pending[0].resolve();await flush();posterShown(r);visible(r);r.im.load();
 r.im.onload();r.obs.records({attributeName:'src',oldValue:r.nativeUrl});
 assert.equal(r.im.pending.length,1);r.im.pending[0].resolve();await flush();nativeShown(r);
 r.obs.records({attributeName:'src',oldValue:r.nativeUrl});nativeShown(r);
 // A batch that switches away and back to the same URL must invalidate.
 r.obs.records({attributeName:'src',oldValue:r.nativeUrl},{attributeName:'src',oldValue:r.posterUrl});
 posterShown(r);assert.equal(r.im.pending.length,2);
 r.im.pending[1].resolve();await flush();nativeShown(r);
 // Explicit disposal BEFORE removing nodes prevents callback retention even
 // without future attribute mutations on a detached element.
 let w=mount('5');w.poster.load();visible(w);w.im.load();
 const loadAfterDispose=w.im.onload,posterLoadAfterDispose=w.poster.onload;
 w.dispose();assert(w.obs.disconnected);assert.equal(w.im.onload,null);assert.equal(w.im.onerror,null);assert.equal(w.poster.onload,null);assert.equal(w.poster.onerror,null);
 loadAfterDispose();posterLoadAfterDispose();w.poster.pending[0].resolve();w.im.pending[0].resolve();await flush();
 assert.equal(w.card.dataset.reviewState,'poster-loading');assert.equal(w.im.style.visibility,'hidden');w.dispose();
 // Poster completion while native has become hidden cannot revive old native layer.
 let t=mount('6');t.poster.load();visible(t);t.im.load();t.im.pending[0].resolve();await flush();nativeShown(t);
 doc.hidden=true;t.poster.pending[0].resolve();await flush();posterShown(t);doc.hidden=false;
 console.log('PASS diagnostic retained poster, pending/decode readiness, generation stale, redundant callbacks, explicit disposal, hidden/reduced, portrait fit (mock asynchronous decoded states; not real browser pixels)');
})().catch(e=>{console.error(e);process.exitCode=1});
