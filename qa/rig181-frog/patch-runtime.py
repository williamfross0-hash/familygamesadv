from pathlib import Path
import hashlib,json,os
p=Path('living-set-motion.js');c=Path('studio-collections.js');u=Path('unlock.js');i=Path('index.html')
def gitsha(path):
 b=path.read_bytes();return hashlib.sha1(b'blob '+str(len(b)).encode()+b'\0'+b).hexdigest()
assert gitsha(p)=='d659c7e6b00044504b67df67d3c0a0aa75a1535f'
assert gitsha(c)=='c07022b415537c38f06819219cecfce278527d1e'
assert gitsha(i)=='3520746a25ff5442e757fa246f67d96f2335afb5'
assert gitsha(u)=='61314610aedb8bab30658bec4f6a338af5c22227'
def once(s,old,new):
 assert s.count(old)==1,(old[:120],s.count(old))
 return s.replace(old,new)
s=p.read_text()
# Exact manifest keys change only Frog6/7. 
start=s.index('const nativeInfo=/*NATIVE_MANIFEST*/')+len('const nativeInfo=/*NATIVE_MANIFEST*/')
end=s.index(';',start);old=s[start:end];o=json.loads(old);n={k:v for k,v in o.items()};part=os.environ.get('RIG208_FIRST_PARTITION','split');assert part in ('split','whole');extra=1 if part=='split' else 0;n['frog-6']={'game':[28+extra,1530],'thumb':[28+extra,2460]};n['frog-7']={'game':[29+extra,1580],'thumb':[29+extra,2540]};s=s[:start]+json.dumps(n,separators=(',',':'))+s[end:];assert all(n[k]==o[k] for k in o if k not in ('frog-6','frog-7'))
# Keep every existing non-Frog source route and visibility path.
s=once(s," img.dataset.nativeUrl=url;\n renderNative(img);"," img.dataset.nativeUrl=url;\n if(isSizedFrog(img))syncFrogRaster(img,mode);\n renderNative(img);")
route=r'''
function isSizedFrog(img){return /^(?:frog-6|frog-7)$/.test(img.dataset.frameAsset||'');}
function syncFrogRaster(img,mode=img.dataset.livingTempo){
 if(!isSizedFrog(img)||!['game','thumb'].includes(mode))return;
 const names=mode==='game'?[64,112,128,224]:[35,56,70,112],natural=mode==='game'?256:96;
 placeSizedFrog(img);
 const r=img.getBoundingClientRect(),dpr=window.devicePixelRatio||1;
 const w=r.width*dpr,h=r.height*dpr;
 // Exact nearest device-pixel bucket only; no geometry changes, no arbitrary stretch.
 // Preserve chosen size while hidden if the mode is unchanged; mode change gets its own default.
 let sz=img.dataset.frogRasterMode===mode?Number(img.dataset.frogRasterSize)||natural:natural;
 if(w>0&&h>0){sz=names.find(n=>Math.abs(w-n)<=.5&&Math.abs(h-n)<=.5)||natural;}
 const base='living-actions/native/'+(sz===natural?'frog-repairs-rig173/':'frog-repairs-rig181/')+img.dataset.frameAsset+'-'+mode+(sz===natural?'':'-'+sz);
 img.dataset.frogRasterMode=mode;img.dataset.frogRasterSize=String(sz);
 const selected=img.dataset.frameAsset==='frog-6'&&mode==='game'?base.replace(/frog-repairs-rig(?:173|181)\//,'frog-repairs-rig195-p12/'):base;
 img.dataset.nativeUrl=selected+'.webp';img.dataset.nativeStill=selected+'-still.webp';
}
'''
route=Path('qa/rig181-frog/placement-runtime.txt').read_text()+route
restart=Path('qa/rig181-frog/restart-runtime.txt').read_text()
s=once(s,'function renderNative(img){',route+restart+'function renderNative(img){\n if(isSizedFrog(img)){syncFrogRaster(img);renderFrogRestart(img);return;}')
s=once(s,"  if(img.getAttribute('src')===img.dataset.nativeUrl){img.dataset.nativeFailed='true';renderNative(img);}","  const restart=frogPlayback.get(img);\n  if(img.getAttribute('src')===img.dataset.nativeUrl||(restart?.active&&img.getAttribute('src')===restart.active)){img.dataset.nativeFailed='true';renderNative(img);}")
s=once(s,"  if(t.visible!==visible){t.visible=visible;el.dataset.motionVisible=String(visible);t.callback(visible);}","  if(t.visible!==visible){t.visible=visible;el.dataset.motionVisible=String(visible);t.callback(visible);}\n  else if(visible&&isSizedFrog(el))renderNative(el);")
s=once(s,"document.addEventListener?.('visibilitychange',refreshVisibility);","document.addEventListener?.('visibilitychange',refreshVisibility);\nwindow.addEventListener('resize',refreshVisibility);")
p.write_text(s)
# Native resized static fallback initializes from exact Rig173 p1; same item cost and all other metadata.
s=c.read_text();old="picture:directory + 'f' + (i+1) + (key==='frog'&&(i===5||i===6)?'-rig157':'') + '.webp'"
new="picture:key==='frog'&&(i===5||i===6)?'living-actions/native/frog-repairs-rig173/frog-'+(i+1)+'-game-still.webp':directory+'f'+(i+1)+'.webp'"
c.write_text(once(s,old,new))
# QA-only generated normal loader cache values, not a deployment.
s=u.read_text();s=once(s,'studio-collections.js?v=rig157-frog-statics','studio-collections.js?v=rig181-frog-physical');s=once(s,'living-set-motion.js?v=rig158-frog-path','living-set-motion.js?v=rig181-frog-physical');u.write_text(s)
print(json.dumps({'generated_runtime':gitsha(p),'generated_catalogue':gitsha(c),'generated_loader':gitsha(u),'scope':'actual ordinary runtime generated only in isolated QA checkout, not remote main'}))


# Exact preview guard follows selected native metadata, only QA fixture.
if part=='whole':
 preview=Path('frog-rig181-runtime-preview.html')
 v=preview.read_text()
 for split,whole in (("'29,1530'","'28,1530'"),("'30,1580'","'29,1580'"),("'29,2460'","'28,2460'"),("'30,2540'","'29,2540'")):
  v=once(v,split,whole)
 preview.write_text(v)
