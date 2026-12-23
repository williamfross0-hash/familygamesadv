"""Independently reproduce prior held exact localized F6 p7 wrist artwork.
No other authored frame, source duration, poster or F7 assets changed."""
from PIL import Image
from pathlib import Path
import hashlib,json,shutil
ROOT=Path('living-actions/native/frog-repairs-rig173')
OUT=Path('living-actions/native/frog-repairs-rig183-wrist');OUT.mkdir(exist_ok=True)
CREAM=(245,232,202,255)
def frames(p):
 im=Image.open(p);a=[];d=[]
 for i in range(getattr(im,'n_frames',1)):
  im.seek(i);im.load();a.append(im.convert('RGBA'));d.append(im.info.get('duration',0))
 return a,d
def comp(x):return Image.alpha_composite(Image.new('RGBA',x.size,CREAM),x).convert('RGB')
def diff(a,b):return [i+1 for i,(x,y) in enumerate(zip(a,b)) if comp(x).tobytes()!=comp(y).tobytes()]
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def count(a,b):return sum(x!=y for x,y in zip(comp(a).getdata(),comp(b).getdata()))
def gsha(p):
 b=p.read_bytes();return hashlib.sha1(b'blob '+str(len(b)).encode()+b'\0'+b).hexdigest()
def save(a,d,p):
 a[0].save(p,format='WEBP',save_all=True,append_images=a[1:],duration=d,loop=0,lossless=True,method=6)
 z,Z=frames(p);assert d==Z and len(a)==len(z) and not diff(a,z)
report=[]
for mode,sizes,crop_sha,source_sha,box in [
 ('game',[64,112,128,224],'7c8e4cf6165a6c7595571cdd86eab5a5afac9663','5a2699b2e56b0af92faaf4ad48e8258e118a0337',(118,98,137,123)),
 ('thumb',[35,56,70,112],'92ebc3a0300cb12a5c58475f9fe3d01db8c510f6','c82cff69d0dd8c9d6546b182346586021abf8889',(44,37,51,46))]:
 raw=ROOT/f'frog-6-{mode}.webp'; crop_file=Path('qa/rig180-wrist')/f'{mode}-wrist-crop.png'
 assert gsha(raw)==source_sha and gsha(crop_file)==crop_sha
 a,d=frames(raw);b=a[:];b[6]=a[6].copy();crop=Image.open(crop_file).convert('RGBA')
 assert crop.size==(box[2]-box[0],box[3]-box[1]);b[6].paste(crop,box[:2])
 assert diff(a,b)==[7] and len(a)==28
 p=OUT/f'frog-6-{mode}.webp';save(b,d,p)
 p0=ROOT/f'frog-6-{mode}-still.webp';p1=OUT/p0.name;shutil.copyfile(p0,p1);assert not diff(frames(p1)[0],[a[0]])
 report.append({'mode':mode,'size':b[0].size[0],'changed_frames':[7],'changed_pixels':count(a[6],b[6]),'cycle':sum(d),'native_sha256':sha(p),'still_sha256':sha(p1)})
 for n in sizes:
  x=[i.resize((n,n),Image.Resampling.LANCZOS) for i in a];y=[i.resize((n,n),Image.Resampling.LANCZOS) for i in b];assert diff(x,y)==[7]
  q=OUT/f'frog-6-{mode}-{n}.webp';save(y,d,q)
  still=OUT/f'frog-6-{mode}-{n}-still.webp';y[0].save(still,lossless=True,method=6)
  assert not diff(frames(still)[0],[x[0]]) and not diff(frames(still)[0],[y[0]])
  report.append({'mode':mode,'size':n,'changed_frames':[7],'changed_pixels':count(x[6],y[6]),'cycle':sum(d),'native_sha256':sha(q),'still_sha256':sha(still)})
(OUT/'source-wrist-audit.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))
