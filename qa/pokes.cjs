const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const context=vm.createContext({Math:Object.create(Math)});
vm.runInContext(fs.readFileSync(path.resolve(__dirname,'../mascot-pokes.js'),'utf8'),context);
const effects=vm.runInContext('mascotPokes',context);
const ids=effects.ids();
assert.deepEqual(Array.from(ids.slice(0,3),id=>effects.get(id).label),['Boop','Beep','Squish']);
assert.equal(effects.get('cannon').caption,'Beeped by');
assert.strictEqual(effects.get('unrecognized'),effects.get('bump'));
for(const id of ['bubble','twirl','ufo','photo','popcorn','yoyo']){
  const effect=effects.get(id);
  const timers=[];
  const scene={layer:{classList:{add(){}}},targets:[],visitor:{animate(){}},pose(){return '';},
    impact(){},after(ms,fn){timers.push(ms);if(ms===2000)fn();},stop(){}};
  effect.play(scene);
  assert.deepEqual(timers,['bubble','twirl','ufo'].includes(id)?[2000,3000,5000]:[3000,5000]);
}
for(const id of ['bump','drop','tada']){
  const timers=[];
  effects.get(id).play({targets:[],layer:{classList:{add(){}}},visitor:{animate(frames,opts){
    assert.equal(opts.duration,5000);assert.equal(frames.length,91);
  }},move(){},pose(){return '';},after(ms){timers.push(ms);}});
  assert.deepEqual(timers,[5000,7000]);
}
const extra={label:'Visit',caption:'Visited by',play(){}};
effects.register('visit',extra);
assert(effects.ids().includes('visit'));
assert.strictEqual(effects.get('visit'),extra);
assert.throws(()=>effects.register('visit',extra));
console.log('Selector order and cannon caption, compatibility fallback and new-effect registration passed');
