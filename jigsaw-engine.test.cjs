const assert = require('node:assert/strict');
const E = require('./jigsaw-engine.js');
const drop = (state, scene, group, dx, dy) =>
  E.applyDrop(state, scene, {type:'drop',id:group.id,revision:group.revision,dx,dy});
const pair = (x,y)=>[x,y];
function items(edge){
  return edge.map(x=>x.line || [...x.controls,x.end]);
}
function reversed(start, edge) {
  let anchor=start;
  const output=[];
  for (const x of edge) {
    output.push(x.line?anchor:[...x.controls].reverse().concat([anchor]));
    anchor=x.line||x.end;
  }
  return output.reverse();
}
for (const [width,height] of [[1920,1279],[1920,900],[1937,1440]]) {
  for (const seed of [0,1,723,2147483647]) {
    const g=E.geometry(width,height,seed);
    const s=E.create('test',width,height,seed);
    assert.equal(s.groups.length,100);
    assert.deepEqual(s,E.create('test',width,height,seed));
    assert.notDeepEqual(s.groups,E.create('test',width,height,seed+2).groups);
    for (const p of g.pieces) {
      const column=p.id%10,row=Math.floor(p.id/10);
      if (column<10-1) {
        const right=g.pieces[p.id+1];
        assert.deepEqual(items(right.edges[3]),reversed(right.start,p.edges[1]));
      }
      if (row<10-1) {
        const below=g.pieces[p.id+10];
        assert.deepEqual(items(p.edges[2]),reversed(below.start,below.edges[0]));
      }
    }
  }
}
const shape=E.geometry(1920,1280,72);
const initial=E.create('nature',1920,1280,72);
assert.equal(drop(initial,shape,initial.groups[0],NaN,15).ok,false);
const safe=[Math.ceil(shape.pad+30),Math.ceil(shape.pad+40)];
const placed=initial.groups.map(group=>group.pieces[0]===0 ?
  {...group,rotation:0,dx:safe[0],dy:safe[1]}:{...group,rotation:0});
let state={...initial,groups:placed};
const nonNeighbor=state.groups.find(group=>group.pieces.includes(11));
const wrong=drop(state,shape,nonNeighbor,...safe);
assert.equal(wrong.joined,0);
assert.equal(wrong.state.groups.length,100);
for (let i=1;i<100;i++) {
  const group=state.groups.find(g=>g.pieces.includes(i));
  const result=drop(state,shape,group,...safe);
  assert.equal(result.ok,true);
  assert.equal(result.joined,1);
  assert.equal(E.applyDrop(result.state,shape,{type:'drop',id:group.id,revision:group.revision,dx:safe[0],dy:safe[1]}).ok,false);
  state=JSON.parse(JSON.stringify(result.state));
  assert.equal(state.groups.flatMap(g=>g.pieces).length,100);
  assert.equal(new Set(state.groups.flatMap(g=>g.pieces)).size,100);
}
assert.equal(state.finished,true);
assert.deepEqual(pair(state.groups[0].dx,state.groups[0].dy),safe);
assert.equal(state.groups.length,1);
assert.equal(drop(state,shape,state.groups[0],100,100).ok,false);
console.log('PASS exact complementary edges, distinct deterministic shuffles, wrong-neighbor rejection, stale drag rejection, serialized state, and 99 merges to 100 pieces.');

const photos=Array.from({length:50},(_,i)=>'photo-'+i);
let cycle, preceding;
for(let pass=0;pass<3;pass++){
  const used=new Set();
  for(let t=0;t<50;t++){
    const result=E.nextPhoto(photos,cycle,9321+(pass*50+t)*193);
    assert.notEqual(result.photo,preceding);
    assert(!used.has(result.photo));
    used.add(result.photo);
    preceding=result.photo;
    cycle=JSON.parse(JSON.stringify(result.cycle));
  }
  assert.equal(used.size,50);
}
console.log('PASS three serialized random photo cycles with 50 unique photos each, and no repeat across cycle boundaries.');


const rotation = (s,g,id) => E.applyDrop(s,g,{type:'rotate',id,revision:s.groups.find(x=>x.id===id).revision});
const [turned,savedNeighbor]=[initial.groups[0],initial.groups[1]];
const a={...turned,dx:1000,dy:1000,rotation:0}, b={...savedNeighbor,dx:1000,dy:1000,rotation:1};
const pairState={...initial,groups:[a,b]};
assert(!E.canJoin(shape,a,b));
assert.equal(E.findFit(pairState.groups,shape,a,a.dx,a.dy),null);
assert.equal(drop(pairState,shape,a,a.dx,a.dy).joined,0);
assert(E.canJoin(shape,a,{...b,rotation:0}));
const rotated=rotation({...initial,groups:[a]},shape,a.id);
assert(rotated.ok);
const rotatedGroup=rotated.state.groups[0];
assert.equal(rotatedGroup.rotation,1);
const p=shape.pieces[a.id];
const center=[p.x+shape.cellWidth/2,p.y+shape.cellHeight/2];
const pivot=E.quarterTurn(...center,rotatedGroup.rotation);
assert(Math.abs(rotatedGroup.dx+pivot[0]-(a.dx+center[0]))<=.5);
assert(Math.abs(rotatedGroup.dy+pivot[1]-(a.dy+center[1]))<=.5);
assert.equal(E.applyDrop(rotated.state,shape,{type:'rotate',id:a.id,revision:a.revision}).ok,false);
const joined=drop({...pairState,groups:[{...a,rotation:1},b]},shape,{...a,rotation:1},a.dx,a.dy);
assert.equal(joined.joined,1);
assert.equal(joined.state.groups[0].rotation,1);
assert.equal(joined.state.finished,false);

const legacyGeometry=E.geometry(1920,1280,72,250);
const legacy={...initial,groups:[a]};
delete legacy.count;
assert.equal(legacyGeometry.pieces.length,250);
assert.equal(E.countFor(legacy),250);
assert.equal(rotation(legacy,legacyGeometry,a.id).ok,false);
assert.equal(drop(legacy,legacyGeometry,a,a.dx,a.dy).ok,true);
console.log('PASS rotation identity, pivot, stale revision, mismatched orientation, aligned rotated join and legacy 250-piece resume.');
