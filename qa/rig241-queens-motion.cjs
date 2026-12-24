const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert/strict');
const out='rig241-queens-motion-native';fs.mkdirSync(out,{recursive:true});
const probe=() => {
const q=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)],rect=e=>{const r=e.getBoundingClientRect();return[r.x,r.y,r.width,r.height]},ink=e=>{if(!e)return [];const w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);let n,out=[];while(n=w.nextNode()){if(!n.textContent.trim())continue;const r=new Range();r.selectNodeContents(n);out.push(...[...r.getClientRects()].map(x=>[x.x,x.y,x.width,x.height]));}return out;},ov=(a,b)=>Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0])>.1&&Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1])>.1,
inside=(a,b)=>a[0]>=b[0]-.15&&a[1]>=b[1]-.15&&a[0]+a[2]<=b[0]+b[2]+.15&&a[1]+a[3]<=b[1]+b[3]+.15,
box=e=>({rect:rect(e),client:[e.clientWidth,e.clientHeight],scroll:[e.scrollWidth,e.scrollHeight,e.scrollLeft,e.scrollTop]}),
head=q('#card-hand-dock .stable-card-panel>h3'),prompt=head?.querySelector('.action-prompt'),row=q('.fg-queens-heading-row'),note=row?.querySelector('.special-note'),owned=q('.fg-queens-owned-strip'),title=row.querySelector('h3'),
texts = [...ink(title),...ink(head),...ink(note)],
primary=[...head.childNodes].filter(n=>n.nodeType===3&&n.textContent.trim()).flatMap(n=>{const r=new Range();r.selectNodeContents(n);return [...r.getClientRects()].map(a=>[a.x,a.y,a.width,a.height])}),
seats=all('.special-seat-status').map(e=>({rect:rect(e),ink:ink(e)})),groups=all('.fg-queens-owned-group:not([hidden])').map(e=>({rect:rect(e),ink:ink(e)})),cards=all('.special-face').map(e=>({rect:rect(e),label:e.querySelector('.special-label')?.textContent})),pets=all('.studio-pet[data-team="poke-smiley"]').map(e=>({rect:rect(e),image:rect(e.querySelector('img')),portrait:rect(e.querySelector('.seat-portrait')),motion:e.dataset.motion,transform:getComputedStyle(e.querySelector('.seat-portrait')).transform})),
hit=(e,x,y)=>{const n=document.elementFromPoint(x,y);return !!n&&e.contains(n)}, targets=all('#screen-game button').map(e=>{const [x,y,w,h]=rect(e);return {label:e.getAttribute('aria-label')||e.textContent,rect:[x,y,w,h],all:[[x+6,y+6],[x+w-6,y+6],[x+6,y+h-6],[x+w-6,y+h-6],[x+w/2,y+h/2]].every(p=>hit(e,...p))}});
return {texts,primary,notes:ink(note),prompt:ink(prompt),title:ink(title),seats,groups,cards,pets,targets,owned:box(owned),note:note?box(note):null,root:box(q('#screen-game')),table:box(q('#tabletop-area')),dock:box(q('#card-hand-dock')),doc:box(document.documentElement),row:rect(row),
collisions:{textPet:texts.flatMap((r,i)=>pets.flatMap((m,j)=>ov(r,m.image)?[[i,j]]:[])),textSeat:texts.flatMap((r,i)=>seats.flatMap((m,j)=>ov(r,m.rect)?[[i,j]]:[])),textCard:texts.flatMap((r,i)=>cards.flatMap((m,j)=>ov(r,m.rect)?[[i,j]]:[])),petSeat:pets.flatMap((p,i)=>seats.flatMap((m,j)=>ov(p.image,m.rect)?[[i,j]]:[])),petCard:pets.flatMap((p,i)=>cards.flatMap((m,j)=>ov(p.image,m.rect)?[[i,j]]:[])),textText:texts.flatMap((p,i)=>texts.flatMap((m,j)=>i<j&&ov(p,m)?[[i,j]]:[])),groupPet:groups.flatMap((g,i)=>pets.flatMap((p,j)=>ov(g.rect,p.image)?[[i,j]]:[]))}};
};
const phase=(page,t)=>page.evaluate(t=>[...document.querySelectorAll('.studio-pet[data-team="poke-smiley"] .seat-portrait')].forEach(e=>{for(const a of e.getAnimations()){a.pause();a.currentTime=t}}),t);
(async()=>{const browser=await chromium.launch({headless:false});const report={chromium:browser.version(),scope:'Public renderer shell model, exact V6b CSS and Rig240 fixture. Native no-preference motion attribute sourced from shop-studio.js: active when seat turn, wait otherwise. Deterministic CSS phase sampling only; not encrypted multiplayer/physical/WAN.',cases:[]};
try{for(const [w,h] of [[568,320],[599,400]])for(const label of ['longNote','bothNote','crowdedNote','both2','longNoNote'])for(const active of [0,1]){
 const context=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,reducedMotion:'no-preference'});
 const page=await context.newPage(),errors=[],samples=[],key=w+'x'+h+'-'+label+'-a'+active;
 page.on('pageerror',e=>errors.push(String(e)));
 await page.goto('http://127.0.0.1:8765/rig240-queens-actual-model.html?arm=candidate&fit=measured');
 await page.waitForSelector('.fg-hand-sorts button');
 await page.evaluate(label=>{if(label==='both2'){qa.crowdedNote();g.public.won=[[1,2],[0,3]];g.public.asleep[3]=false;renderGameTable()}else if(label==='longNoNote'){qa.longNote();qa.clearNote()}else qa[label]()},label);
 await page.waitForTimeout(180);
 await page.evaluate(active=>[...document.querySelectorAll('.studio-pet[data-team="poke-smiley"]')].forEach((e,i)=>e.dataset.motion=i===active?'active':'wait'),active);
 await page.waitForTimeout(50);
 for(let t=0;t<=3000;t+=60){await phase(page,t);samples.push({ms:t,...await page.evaluate(probe)});}
 const bad=samples.filter(s=>Object.values(s.collisions).some(x=>x.length));const ts=(bad[0]??samples[10]).ms;await phase(page,ts);
 await page.screenshot({path:out+'/'+key+'-'+ts+'ms.png'});
 const collisions=Object.fromEntries(Object.keys(samples[0].collisions).map(k=>[k,samples.filter(s=>s.collisions[k].length).length]));
 report.cases.push({key,active,label,w,h,errors,collisions,samples});
 fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,1));
 console.log(key,collisions,'errors',errors);
 await context.close();
 }}finally{await browser.close()}
 assert.equal(report.cases.length,20);
 assert(report.cases.every(c=>!c.errors.length&&c.samples.length===51&&c.samples.every(s=>s.pets.length===2)&&new Set(c.samples.map(s=>s.pets[c.active].transform)).size>2),'incomplete active motion sampling');
 const scope=report.cases.filter(c=>['longNote','bothNote','longNoNote'].includes(c.label));
 assert(scope.every(c=>!Object.values(c.collisions).some(Boolean)),JSON.stringify(scope.map(c=>[c.key,c.collisions])));
})().catch(e=>{console.error(e);process.exitCode=1});
