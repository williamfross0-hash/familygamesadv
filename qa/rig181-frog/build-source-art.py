from PIL import Image
from pathlib import Path
import hashlib,json
ROOT=Path('living-actions/native/frog-repairs-rig173')
OUT=Path('living-actions/native/frog-repairs-rig181');OUT.mkdir(exist_ok=True)
CREAM=(245,232,202,255)
def frames(path):
 a=Image.open(path);f=[];d=[]
 for i in range(getattr(a,'n_frames',1)):
  a.seek(i);a.load();f.append(a.convert('RGBA'));d.append(a.info.get('duration',0))
 return f,d
def comp(f):return Image.alpha_composite(Image.new('RGBA',f.size,CREAM),f).convert('RGB')
def save(f,d,path):
 f[0].save(path,format='WEBP',save_all=True,append_images=f[1:],duration=d,loop=0,lossless=True,method=6)
 z,t=frames(path);assert d==t and len(z)==len(f),(path,d,t)
 assert all(comp(x).tobytes()==comp(y).tobytes() for x,y in zip(f,z)),str(path)
def gitsha(path):
 b=path.read_bytes();return hashlib.sha1(b'blob '+str(len(b)).encode()+b'\0'+b).hexdigest()
leases={'frog-6-game.webp':'5a2699b2e56b0af92faaf4ad48e8258e118a0337','frog-7-game.webp':'ec1591e259eae313d52cc2a5e9e1ea27f5b6c695','frog-6-thumb.webp':'c82cff69d0dd8c9d6546b182346586021abf8889','frog-7-thumb.webp':'b05ec0c6ff17056f6886215678938b9615d51752','frog-6-game-still.webp':'dcdc9a617bee3ce4c7173820439d7eb4214517e6','frog-6-thumb-still.webp':'469373dbc05d02dbe723da46951d8f456ab6d1d4','frog-7-game-still.webp':'6a2bc694bb540608ca444106d0174dba9563aa7c','frog-7-thumb-still.webp':'e8067cfdde655c8ee487129e50a1b7388f62dbbb'}
assert all(gitsha(ROOT/p)==sha for p,sha in leases.items())
report={'source_leases':leases,'candidates':[]}
for rank in (6,7):
 for mode,sizes in [('game',[64,112,128,224]),('thumb',[35,56,70,112])]:
  f,d=frames(ROOT/f'frog-{rank}-{mode}.webp')
  assert len(f)==(28 if rank==6 else 29)
  for size in sizes:
   scaled=[x.resize((size,size),Image.Resampling.LANCZOS) for x in f]
   out=OUT/f'frog-{rank}-{mode}-{size}.webp';save(scaled,d,out)
   still=OUT/f'frog-{rank}-{mode}-{size}-still.webp';scaled[0].save(still,lossless=True,method=6)
   assert comp(frames(still)[0][0]).tobytes()==comp(scaled[0]).tobytes()
   report['candidates'].append({'kind':'exact physical raster','rank':rank,'mode':mode,'size':size,'duration':sum(d),'frame_count':len(f),'file':str(out),'sha256':hashlib.sha256(out.read_bytes()).hexdigest(),'native_static_exact_composite':True})
(OUT/'source-audit.json').write_text(json.dumps(report,indent=2))
