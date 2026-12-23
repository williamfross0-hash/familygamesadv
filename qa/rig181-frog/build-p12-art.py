"""Assemble native WebP sequence from exact held frames and independently ImageGen-authored local pose-12 art.
No raster painting is performed here; only full decoded source frame replacement, scale/encode variants,
and exact image/pose/duration validation. F6 GAME only; thumb and F7 remain untouched controls."""
from PIL import Image
from pathlib import Path
import hashlib,json,shutil
ROOT=Path('living-actions/native/frog-repairs-rig173')
OUT=Path('living-actions/native/frog-repairs-rig195-p12');OUT.mkdir(exist_ok=True)
CREAM=(245,232,202,255)
def frames(p):
 a=Image.open(p);f=[];d=[]
 for i in range(getattr(a,'n_frames',1)):
  a.seek(i);a.load();f.append(a.convert('RGBA'));d.append(a.info.get('duration',0))
 return f,d
def comp(f):return Image.alpha_composite(Image.new('RGBA',f.size,CREAM),f).convert('RGB')
def diff(a,b):return [i+1 for i,(x,y) in enumerate(zip(a,b)) if comp(x).tobytes()!=comp(y).tobytes()]
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def gitsha(p):
 b=p.read_bytes();return hashlib.sha1(b'blob '+str(len(b)).encode()+b'\0'+b).hexdigest()
def save(a,d,p):
 a[0].save(p,format='WEBP',save_all=True,append_images=a[1:],duration=d,loop=0,lossless=True,method=6)
 z,Z=frames(p);assert d==Z and len(a)==len(z) and not diff(a,z)
src=ROOT/'frog-6-game.webp';pose=Path('qa/rig181-frog/pose12.png')
assert gitsha(src)=='5a2699b2e56b0af92faaf4ad48e8258e118a0337'
assert gitsha(pose)=='592156b5dc84a58cca082dca32e8311f6db2580c'
a,d=frames(src); assert len(a)==28
b=a[:];b[11]=Image.open(pose).convert('RGBA')
assert b[11].size==a[11].size==(256,256)
coords=[(i%256,i//256) for i,(x,y) in enumerate(zip(a[11].getdata(),b[11].getdata())) if x!=y]
assert set(coords)=={(x,y) for x in range(128,134) for y in range(122,126)}
assert diff(a,b)==[12]
q=OUT/'frog-6-game.webp'; save(b,d,q)
still=OUT/'frog-6-game-still.webp';shutil.copyfile(ROOT/still.name,still)
report=[{'size':256,'changed_frames':[12],'exact_RGBA_changed_pixels':24,'exact_RGBA_change_bbox':[128,122,134,126],'cycle':sum(d),'native_sha256':sha(q),'still_sha256':sha(still)}]
for n in (64,112,128,224):
 x=[i.resize((n,n),Image.Resampling.LANCZOS) for i in a];y=[i.resize((n,n),Image.Resampling.LANCZOS) for i in b]
 assert diff(x,y)==[12],(n,diff(x,y))
 q=OUT/f'frog-6-game-{n}.webp';save(y,d,q)
 still=OUT/f'frog-6-game-{n}-still.webp';y[0].save(still,lossless=True,method=6)
 assert not diff(frames(still)[0],[x[0]]) and not diff(frames(still)[0],[y[0]])
 report.append({'size':n,'changed_frames':[12],'visible_changed_pixels':sum(a!=b for a,b in zip(comp(x[11]).getdata(),comp(y[11]).getdata())),'cycle':sum(d),'native_sha256':sha(q),'still_sha256':sha(still)})
(OUT/'source-p12-audit.json').write_text(json.dumps(report,indent=2))
print(json.dumps(report,indent=2))
