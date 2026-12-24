const assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process');
const parent='e7e8f7c6deefa6d9b7a812268a51599cb0c49265';
const before='<script src="status-turn-hotfix.js?v=3-active-visible1-heading1"></script><link rel="stylesheet" href="sleeping-queens-compact.css?v=rig236-adapter-reflow1"><script src="sleeping-queens-compact.js?v=rig236-adapter-reflow1"></script></body>';
const after='<script src="status-turn-hotfix.js?v=3-active-visible1-heading1"></script><link rel="stylesheet" href="sleeping-queens-compact.css?v=rig237-adapter-fit3"><script src="sleeping-queens-compact.js?v=rig237-adapter-fit3"></script></body>';
const oldIndex='-cash-status-compact9-sheet5-queens-adapter-reflow1"></script></body>';
const newIndex='-cash-status-compact9-sheet5-queens-adapter-fit3"></script></body>';
const git=(...args)=>cp.execFileSync('git',args,{encoding:'utf8'});
const testedRuntime='081b9bd09bf09226262cc7f334a5d81fd3895efe';
const qaOnly=git('diff','--name-only',testedRuntime,'HEAD').trim().split('\n').sort();
assert.deepEqual(qaOnly,['.github/workflows/rig234-queens-adapter.yml','qa/rig236-queens-loader.cjs','qa/rig237-queens-fit.cjs'].sort());

for(const [file,old,newv] of [['unlock.js',before,after],['index.html',oldIndex,newIndex]]){
 const prior=git('show',parent+':'+file),now=fs.readFileSync(file,'utf8');
 assert.equal(prior.split(old).length,2,file+' one exact anchor');
 assert.equal(now,prior.replace(old,newv),file+' exact scoped delta');
 assert.equal(now.split(newv).length,2,file+' one new versioned anchor');
}
const changed=git('diff','--name-only',parent,'HEAD').trim().split('\n').sort();
assert.deepEqual(changed,['.github/workflows/rig234-queens-adapter.yml','index.html','qa/rig236-queens-loader.cjs','qa/status-content-center.cjs','qa/status-turn-hotfix.cjs','unlock.js','sleeping-queens-compact.js','sleeping-queens-compact.css','rig234-queens-adapter.html','qa/rig237-queens-fit.cjs'].sort());
for(const f of ['qa/status-content-center.cjs','qa/status-turn-hotfix.cjs']){
 const prior=git('show',parent+':'+f),now=fs.readFileSync(f,'utf8');
 const old='-cash-status-compact9-sheet5-queens-adapter-reflow1"',newv='-cash-status-compact9-sheet5-queens-adapter-fit3"';
 assert.equal(prior.split(old).length,2,f+' exact cache anchor');
 let expected=prior.replace(old,newv);
 if(f.endsWith('status-turn-hotfix.cjs')){
  const before=String.raw`status-turn-hotfix\.js\?v=3-active-visible1-heading1"><\/script><link rel="stylesheet" href="sleeping-queens-compact\.css\?v=rig236-adapter-reflow1"><script src="sleeping-queens-compact\.js\?v=rig236-adapter-reflow1"><\/script><\/body>`;
  const after=String.raw`status-turn-hotfix\.js\?v=3-active-visible1-heading1"><\/script><link rel="stylesheet" href="sleeping-queens-compact\.css\?v=rig237-adapter-fit3"><script src="sleeping-queens-compact\.js\?v=rig237-adapter-fit3"><\/script><\/body>`;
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
