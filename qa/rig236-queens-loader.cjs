const assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process');
const parent='3ce61a89ddf3aaa33d8fccce05584eb130ca9b6c';
const before='<script src="status-turn-hotfix.js?v=3-active-visible1-heading1"></script><link rel="stylesheet" href="sleeping-queens-compact.css?v=rig239-adapter-fit5b"><script src="sleeping-queens-compact.js?v=rig239-adapter-fit5b"></script></body>';
const after='<script src="status-turn-hotfix.js?v=3-active-visible1-heading1"></script><link rel="stylesheet" href="sleeping-queens-compact.css?v=rig240-adapter-fit6b"><script src="sleeping-queens-compact.js?v=rig240-adapter-fit6b"></script></body>';
const oldIndex='-cash-status-compact9-sheet5-queens-adapter-fit5b"></script></body>';
const newIndex='-cash-status-compact9-sheet5-queens-adapter-fit6b"></script></body>';
const git=(...args)=>cp.execFileSync('git',args,{encoding:'utf8'});
const testedRuntime='3874cf61202ccfa2de89f05124c074b243692d48';
const qaOnly=git('diff','--name-only',testedRuntime,'HEAD').trim().split('\n').sort();
assert.deepEqual(qaOnly,['.github/workflows/rig234-queens-adapter.yml','qa/rig236-queens-loader.cjs','qa/rig240-queens-fit.cjs','rig240-queens-actual-model.html'].sort());

for(const [file,old,newv] of [['unlock.js',before,after],['index.html',oldIndex,newIndex]]){
 const prior=git('show',parent+':'+file),now=fs.readFileSync(file,'utf8');
 assert.equal(prior.split(old).length,2,file+' one exact anchor');
 assert.equal(now,prior.replace(old,newv),file+' exact scoped delta');
 assert.equal(now.split(newv).length,2,file+' one new versioned anchor');
}
const changed=git('diff','--name-only',parent,'HEAD').trim().split('\n').sort();
assert.deepEqual(changed,['.github/workflows/rig234-queens-adapter.yml','index.html','qa/rig236-queens-loader.cjs','qa/status-content-center.cjs','qa/status-turn-hotfix.cjs','unlock.js','sleeping-queens-compact.css','rig240-queens-actual-model.html','qa/rig240-queens-fit.cjs'].sort());
for(const f of ['qa/status-content-center.cjs','qa/status-turn-hotfix.cjs']){
 const prior=git('show',parent+':'+f),now=fs.readFileSync(f,'utf8');
 const old='-cash-status-compact9-sheet5-queens-adapter-fit5b"',newv='-cash-status-compact9-sheet5-queens-adapter-fit6b"';
 assert.equal(prior.split(old).length,2,f+' exact cache anchor');
 let expected=prior.replace(old,newv);
 if(f.endsWith('status-turn-hotfix.cjs')){
  const before=String.raw`status-turn-hotfix\.js\?v=3-active-visible1-heading1"><\/script><link rel="stylesheet" href="sleeping-queens-compact\.css\?v=rig239-adapter-fit5b"><script src="sleeping-queens-compact\.js\?v=rig239-adapter-fit5b"><\/script><\/body>`;
  const after=String.raw`status-turn-hotfix\.js\?v=3-active-visible1-heading1"><\/script><link rel="stylesheet" href="sleeping-queens-compact\.css\?v=rig240-adapter-fit6b"><script src="sleeping-queens-compact\.js\?v=rig240-adapter-fit6b"><\/script><\/body>`;
  assert.equal(expected.split(before).length,2,f+' exact order anchor');
  expected=expected.replace(before,after);
 }
 assert.equal(now,expected,f+' exact new loader/cache guards');
}
const fixture=fs.readFileSync('rig240-queens-actual-model.html','utf8');
for (const f of ['specialty-cards.js','hand-sort.js','status-drag.js','status-turn-hotfix.js','sleeping-queens-compact.js']){
 assert(fixture.includes('src="'+f+'"'),f+' native fixture dependency');
 assert(fs.readFileSync('unlock.js','utf8').includes('src="'+f+'?v='),f+' actual dependency');
}
console.log('Exact loader scope, order, index cache, unchanged encrypted pack and modeled fixture leases: PASS. No decrypted runtime test.');
