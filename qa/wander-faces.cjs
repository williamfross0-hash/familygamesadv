const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const {newWorld}=require('../wander-face.js');
const env={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(root,'wander-face-art.js'),'utf8'),env);
const manifest=env.window.FGWanderFaceArt;
assert(manifest.length>=40);
assert.equal(new Set(manifest.map(a=>a.deck+'/'+a.rank)).size,manifest.length);
for(const art of manifest){
  assert(art.durations.length>=8&&art.durations.every(t=>Number.isFinite(t)&&t>0));
  assert.equal(fs.readFileSync(path.join(root,'wander-art',art.asset+'.webp')).subarray(8,12).toString(),'WEBP');
}
const modes=['walk','swim','fly','hop','float','glide'];
const cards=modes.map((mode,index)=>({id:String(index),art:{mode,asset:mode}}));
const world=newWorld(33323);
world.setCards(cards,0);
let transfers=0,stacks=0,empty=0;
for(let ms=0;ms<240000;ms+=38){
  const calls=world.frame(ms),members=new Map(),occupancy=new Map();
  for(const a of calls){
    assert(cards.some(c=>c.id===a.id));
    assert(a.x>=-.30001&&a.x<=1.30001);
    assert(a.y>=.16&&a.y<=.84);
    assert(a.time>=0);
    if(!members.has(a.key))members.set(a.key,[]);
    members.get(a.key).push(a);
    occupancy.set(a.id,(occupancy.get(a.id)||0)+1);
  }
  for(const list of members.values()){
    assert(list.length<=2);
    if(list.length===2){
      const [a,b]=list;
      assert.notEqual(a.id,b.id);
      assert(Math.abs(Math.abs(a.x-b.x)-1)<1e-8);
      assert.equal(a.art,b.art);
      assert.equal(a.dir,b.dir);
      assert.equal(a.time,b.time);
      assert.equal(a.y,b.y);
      transfers++;
    }
  }
  empty+=occupancy.size<cards.length;
  stacks+=[...occupancy.values()].some(n=>n>=2);
}
assert(transfers>120&&stacks>100&&empty>100);
world.setCards(cards.slice(0,3),241000);
for(const p of world.frame(248000))assert(['0','1','2'].includes(p.id)&&['0','1','2'].includes(p.key));
world.setCards(cards.slice(0,1),249000);
assert.equal(world.frame(251000).length,0);
world.setCards([],252000);
assert.equal(world.frame(252000).length,0);
console.log('Wandering faces: paired clipping, identity, pose phase, multiple occupants, empty faces, removal, and single-card fallback passed.');
