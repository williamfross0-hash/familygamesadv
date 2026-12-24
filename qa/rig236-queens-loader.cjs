const assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process');
const parent='f2f5e2ab5ef1f21a4e4391ef2b895975cb8c5c3f';
const before='<script src="status-turn-hotfix.js?v=3-active-visible1-heading1"></script></body>';
const after='<script src="status-turn-hotfix.js?v=3-active-visible1-heading1"></script><link rel="stylesheet" href="sleeping-queens-compact.css?v=rig236-adapter-reflow1"><script src="sleeping-queens-compact.js?v=rig236-adapter-reflow1"></script></body>';
const oldIndex='-cash-status-compact9-sheet5"></script></body>';
const newIndex='-cash-status-compact9-sheet5-queens-adapter-reflow1"></script></body>';
const git=(...args)=>cp.execFileSync('git',args,{encoding:'utf8'});
for(const [file,old,newv] of [['unlock.js',before,after],['index.html',oldIndex,newIndex]]){
 const prior=git('show',parent+':'+file),now=fs.readFileSync(file,'utf8');
 assert.equal(prior.split(old).length,2,file+' one exact anchor');
 assert.equal(now,prior.replace(old,newv),file+' exact scoped delta');
 assert.equal(now.split(newv).length,2,file+' one new versioned anchor');
}
const changed=git('diff','--name-only',parent,'HEAD').trim().split('\n').sort();
assert.deepEqual(changed,['.github/workflows/rig234-queens-adapter.yml','index.html','qa/rig236-queens-loader.cjs','qa/status-content-center.cjs','qa/status-turn-hotfix.cjs','unlock.js'].sort());
for(const f of ['qa/status-content-center.cjs','qa/status-turn-hotfix.cjs']){
 const prior=git('show',parent+':'+f),now=fs.readFileSync(f,'utf8');
 const old='-cash-status-compact9-sheet5"',newv='-cash-status-compact9-sheet5-queens-adapter-reflow1"';
 assert.equal(prior.split(old).length,2,f+' exact cache anchor');
 let expected=prior.replace(old,newv);
 if(f.endsWith('status-turn-hotfix.cjs')){
  const before=String.raw`status-turn-hotfix\.js\?v=3-active-visible1-heading1"><\/script><\/body>`;
  const after=String.raw`status-turn-hotfix\.js\?v=3-active-visible1-heading1"><\/script><link rel="stylesheet" href="sleeping-queens-compact\.css\?v=rig236-adapter-reflow1"><script src="sleeping-queens-compact\.js\?v=rig236-adapter-reflow1"><\/script><\/body>`;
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
