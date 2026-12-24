const assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process');
const parent='88a8dd532e3bbbe2553eecc98981c32c443e235e';
const before='<script src="status-turn-hotfix.js?v=3-active-visible1-heading1"></script><link rel="stylesheet" href="sleeping-queens-compact.css?v=rig237-adapter-fit3"><script src="sleeping-queens-compact.js?v=rig237-adapter-fit3"></script></body>';
const after='<script src="status-turn-hotfix.js?v=3-active-visible1-heading1"></script><link rel="stylesheet" href="sleeping-queens-compact.css?v=rig238-adapter-fit4"><script src="sleeping-queens-compact.js?v=rig238-adapter-fit4"></script></body>';
const oldIndex='-cash-status-compact9-sheet5-queens-adapter-fit3"></script></body>';
const newIndex='-cash-status-compact9-sheet5-queens-adapter-fit4"></script></body>';
const git=(...args)=>cp.execFileSync('git',args,{encoding:'utf8'});
const testedRuntime='cd929fabf58591f6ccd55f69ad0a13b1e970d578';
const qa2=git('diff','--name-only','8b5ff91410138b0687eb52e62080a4b1c990fa6f','HEAD').trim().split('\n').sort();
assert.deepEqual(qa2,['.github/workflows/rig234-queens-adapter.yml','qa/rig236-queens-loader.cjs','qa/rig238-queens-fit.cjs','rig238-queens-actual-model.html'].sort());
const qaOnly=git('diff','--name-only',testedRuntime,'HEAD').trim().split('\n').sort();
assert.deepEqual(qaOnly,['.github/workflows/rig234-queens-adapter.yml','qa/rig236-queens-loader.cjs','qa/rig238-queens-fit.cjs','rig238-queens-actual-model.html'].sort());

for(const [file,old,newv] of [['unlock.js',before,after],['index.html',oldIndex,newIndex]]){
 const prior=git('show',parent+':'+file),now=fs.readFileSync(file,'utf8');
 assert.equal(prior.split(old).length,2,file+' one exact anchor');
 assert.equal(now,prior.replace(old,newv),file+' exact scoped delta');
 assert.equal(now.split(newv).length,2,file+' one new versioned anchor');
}
const changed=git('diff','--name-only',parent,'HEAD').trim().split('\n').sort();
assert.deepEqual(changed,['.github/workflows/rig234-queens-adapter.yml','index.html','qa/rig236-queens-loader.cjs','qa/status-content-center.cjs','qa/status-turn-hotfix.cjs','unlock.js','sleeping-queens-compact.css','rig238-queens-actual-model.html','qa/rig238-queens-fit.cjs'].sort());
for(const f of ['qa/status-content-center.cjs','qa/status-turn-hotfix.cjs']){
 const prior=git('show',parent+':'+f),now=fs.readFileSync(f,'utf8');
 const old='-cash-status-compact9-sheet5-queens-adapter-fit3"',newv='-cash-status-compact9-sheet5-queens-adapter-fit4"';
 assert.equal(prior.split(old).length,2,f+' exact cache anchor');
 let expected=prior.replace(old,newv);
 if(f.endsWith('status-turn-hotfix.cjs')){
  const before=String.raw`status-turn-hotfix\.js\?v=3-active-visible1-heading1"><\/script><link rel="stylesheet" href="sleeping-queens-compact\.css\?v=rig237-adapter-fit3"><script src="sleeping-queens-compact\.js\?v=rig237-adapter-fit3"><\/script><\/body>`;
  const after=String.raw`status-turn-hotfix\.js\?v=3-active-visible1-heading1"><\/script><link rel="stylesheet" href="sleeping-queens-compact\.css\?v=rig238-adapter-fit4"><script src="sleeping-queens-compact\.js\?v=rig238-adapter-fit4"><\/script><\/body>`;
  assert.equal(expected.split(before).length,2,f+' exact order anchor');
  expected=expected.replace(before,after);
 }
 assert.equal(now,expected,f+' exact new loader/cache guards');
}
const fixture=fs.readFileSync('rig234-queens-adapter.html','utf8');
for (const f of ['specialty-cards.js','hand-sort.js','status-drag.js','status-turn-hotfix.js','sleeping-queens-compact.js']){
 assert(fixture.includes('src="'+f+'"'),f+' native fixture dependency');
 assert(fs.readFileSync('unlock.js','utf8').includes('src="'+f+'?v='),f+' actual dependency');
}
console.log('Exact loader scope, order, index cache, unchanged encrypted pack and modeled fixture leases: PASS. No decrypted runtime test.');
