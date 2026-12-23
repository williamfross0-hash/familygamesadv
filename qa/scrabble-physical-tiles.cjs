const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
const js=fs.readFileSync(process.argv[2]||path.join(__dirname,'../scrabble.js'),'utf8');
const css=fs.readFileSync(process.argv[3]||path.join(__dirname,'../scrabble.css'),'utf8');
const loader=fs.readFileSync(path.join(__dirname,'../unlock.js'),'utf8');
const index=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
assert.equal((loader.match(/scrabble\.css\?v=1-coordinates-tiles1"/g)||[]).length,1);
assert.equal((loader.match(/scrabble\.js\?v=physical-inventory2-coordinates-tiles1"/g)||[]).length,1);
assert.match(index,/unlock\.js\?v=[^"]*-public-responsive2-scrabble-coordinates-tiles1(?:-uno-cascade2)?(?:-skipbo-caption-tablet2-cribbage-phone-roster2-board-rail-residual2)?(?:-skipbo-tight-landscape1)?(?:-estate-action-rail1)?(?:-chutes-compact-pick1)?(?:-fleet-coordinates-rail1)?(?:-local-count-only1)?"/);
const begin=js.indexOf('  function addWordCoordinates(board)');
const end=js.indexOf('  function tile(el,c)',begin);
assert.ok(begin>=0&&end>begin,'missing scoped board-coordinate and physical tile fit helpers');
assert.match(css,/\.fg-board-field>\.word-board\{[\s\S]*?--word-coordinate-gutter/);
assert.match(css,/\.word-board>\.word-coordinate\{[\s\S]*?pointer-events:none/);
assert.match(css,/\.word-board\[data-word-fit\]>\.word-cell>\.word-tile,[\s\S]*?width:var\(--word-tile-size\)!important;height:var\(--word-tile-size\)!important/);
assert.match(js,/addWordCoordinates\(board\);\s*const controls=/);
assert.match(js,/fitWordTiles\(board,rack\);\s*\$\('turn-status-text'\)/);
const frames=[],observers=[];
class El{
 constructor(w=0,h=0,z='1'){this.rect={width:w,height:h};this.children=[];this.parentElement=null;this.attrs=new Map;this.dataset={};this.classList={contains:()=>false};this.hidden=false;this.isConnected=true;this.zoom=z;this.display='block';this.paddingLeft='0';this.paddingRight='0';this.columnGap='3';const map=new Map;this.style={setProperty:(k,v)=>map.set(k,v),getPropertyValue:k=>map.get(k)||''};}
 getBoundingClientRect(){return this.rect}
 append(el){el.parentElement=this;this.children.push(el)}
 hasAttribute(k){return this.attrs.has(k)}
 setAttribute(k,v){this.attrs.set(k,v)}
 contains(el){return el===this||this.children.some(x=>x.contains(el))}
}
const root=new El(1363,936,'0.914956');root.dataset.pieceType='scrabble';
const dock=new El(229.92,239.78),panel=new El(211.7,196.61),rack=new El(204.39,37.58);rack.paddingLeft='3';rack.paddingRight='3';
root.append(dock);dock.append(panel);panel.append(new El(204,32.08));panel.append(rack);panel.append(new El(204,71.67));
const stage=new El(877.63,877.64),board=new El(877.61,877.61,'1.0001'),cell=new El(57.22,57.22);
root.append(stage);stage.append(board);
for(let i=0;i<225;i++){const c=i===0?cell:new El(57.22,57.22);c.dataset.wordAt=String(i);board.append(c);}
const seat=new El(229.91,215.30,'0.98'),backs=new El(100.88,12.84,'1');backs.columnGap='2';seat.paddingLeft='5';seat.paddingRight='5';
root.append(seat);seat.append(backs);
seat.querySelector=s=>s==='.word-rack-backs'?backs:null;
board.closest=s=>s==='#screen-game'?root:null;
board.querySelector=s=>s==='.word-cell'?cell:null;
root.querySelectorAll=s=>s==='.fg-table-seat'?[seat]:[];
const ctx={document:{getElementById:()=>dock},getComputedStyle:e=>e,cardElement(parent,tag,text,className){const e=new El();e.tag=tag;e.textContent=text;e.className=className;parent.append(e);return e;},
 ResizeObserver:class{constructor(cb){this.cb=cb;this.nodes=new Set;observers.push(this)}observe(n){this.nodes.add(n)}disconnect(){this.disconnected=true;}},
 requestAnimationFrame:cb=>{frames.push(cb);return frames.length||1},cancelAnimationFrame:()=>{}};
const code=js.slice(begin,end)+';return {addWordCoordinates,wordRackFit,wordZoom,fitWordTiles};';
const helpers=new Function(...Object.keys(ctx), code)(...Object.values(ctx));
helpers.addWordCoordinates(board);
assert.equal(board.children.length,255);assert.equal(board.children[0],cell);
assert.deepEqual(board.children.slice(0,225).map(c=>c.dataset.wordAt),Array.from({length:225},(_,i)=>String(i)));
const labels=kind=>board.children.filter(e=>e.className==='word-coordinate word-coordinate-'+kind);
assert.deepEqual(labels('column').map(e=>e.textContent),'ABCDEFGHIJKLMNO'.split(''));
assert.deepEqual(labels('row').map(e=>e.textContent),Array.from({length:15},(_,i)=>String(i+1)));
for(const e of [...labels('column'),...labels('row')])assert.equal(e.attrs.get('aria-hidden'),'true');
for(const [i,e] of labels('column').entries())assert.equal(e.style.getPropertyValue('--word-coordinate-index'),String(i));
const {wordRackFit,wordZoom,fitWordTiles}=helpers;
function flush(){for(const cb of frames.splice(0))cb()}
function physical(el){return parseFloat(el.style.getPropertyValue('--word-tile-size'))*wordZoom(el)}
function near(a,b){assert.ok(Math.abs(a-b)<.003,JSON.stringify({a,b}))}
assert.equal(wordRackFit(100,0,3),0);
fitWordTiles(board,rack);flush();
assert.ok(board.hasAttribute('data-word-fit'));near(physical(board),physical(rack));near(physical(board),physical(backs));
const start=physical(board);
assert.ok(start>42&&start<50,JSON.stringify({start}));
assert.ok(observers[0].nodes.has(board)&&observers[0].nodes.has(dock)&&observers[0].nodes.has(seat));
for(const [w,h] of [[120,60],[180,50],[250,70],[204.39,119]]){
 const v=wordRackFit(w,h,3);assert.ok(v>0);
 assert.ok([4,5,6,7].some(cols=>cols*v+(cols-1)*3<=w+1e-8&&Math.ceil(7/cols)*v+(Math.ceil(7/cols)-1)*3<=h+1e-8));
}
// Width shrinks on viewport change, even with nesting and hidden phone
// back rows. Actual legal moves/drag and CSS-engine rendering remain held.
rack.rect.width=130;dock.rect.height=224;backs.display='none';observers[0].cb();flush();
assert.ok(physical(board)<start);near(physical(board),physical(rack));
seat.rect.width=100;seat.rect.height=150;backs.display='flex';observers[0].cb();flush();
near(physical(board),physical(backs));near(physical(board),physical(rack));
const old=physical(board);root.dataset.pieceType='chess';dock.rect.height=600;observers[0].cb();flush();near(physical(board),old);
fitWordTiles(board,rack);assert.ok(observers[0].disconnected);
console.log('PASS actual Scrabble coordinate builder, two-row fit, mocked ResizeObserver, nested zoom and common physical unit; real CSS browser not exercised.');
