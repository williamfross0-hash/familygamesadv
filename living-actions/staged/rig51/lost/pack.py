from PIL import Image, ImageSequence
from pathlib import Path
import hashlib,json,numpy as np
here=Path(__file__).resolve().parent; root=here.parent
dst=here/'living-actions/ground'
dst.mkdir(parents=True,exist_ok=True)
rank_config={
 5:dict(heading=1,frames=16,gameMs=1408,thumbMs=2320,trialStridePx=72),
 6:dict(heading=-1,frames=8,gameMs=800,thumbMs=1320,trialStridePx=40),
 7:dict(heading=1,frames=8,gameMs=800,thumbMs=1320,trialStridePx=64)
}
result={}
for n,c in rank_config.items():
 pfx=f'lost-{n}'; info={}
 parent=root/f'lost{n}-agent/living-actions'
 for mode,px in [('game',256),('thumb',112)]:
  src=parent/'native'/f'{pfx}-{mode}.webp'
  im=Image.open(src)
  fs=[];times=[]
  for i in range(im.n_frames):
   im.seek(i); f=im.convert('RGBA');fs.append(f.copy());times.append(im.info['duration'])
  assert im.n_frames==c['frames'] and sum(times)==c[mode+'Ms'] and len(set(times))==1
  cols=4; rows=4
  atlas=Image.new('RGBA',(cols*px,rows*px))
  bounds=[]; digests=[]
  for i,f in enumerate(fs):
   atlas.paste(f,(i%cols*px,i//cols*px))
   a=np.asarray(f)[:,:,3];y,x=np.where(a>100)
   bounds.append((int(x.min()),int(y.min()),int(x.max()),int(y.max())))
   digests.append(hashlib.sha256(f.tobytes()).hexdigest())
  assert len(set(digests))==len(fs)
  target=dst/f'{pfx}-actor-atlas-{mode}.webp'
  atlas.save(target,lossless=True,exact=True,method=6)
  # exact comparison includes RGB under fully transparent pixels (WebP exact flag).
  recreated=Image.open(target).convert('RGBA')
  diff=0
  for i,f in enumerate(fs):
   ff=recreated.crop((i%cols*px,i//cols*px,(i%cols+1)*px,(i//cols+1)*px))
   a=np.array(f);b=np.array(ff);assert np.array_equal(a[:,:,3],b[:,:,3])
   diff+=np.count_nonzero(a[a[:,:,3]>0]!=b[a[:,:,3]>0])
  assert diff==0
  union=[min(b[0] for b in bounds),min(b[1] for b in bounds),max(b[2] for b in bounds),max(b[3] for b in bounds)]
  info[mode]=dict(dimensions=list(atlas.size),cell=px,cols=cols,rows=rows,
    timing=times,union=union,bodyGround=[min(b[3] for b in bounds),max(b[3] for b in bounds)],
    individualBounds=bounds,asset=target.name,sha256=hashlib.sha256(target.read_bytes()).hexdigest(),sourceSha256=hashlib.sha256(src.read_bytes()).hexdigest())
 poster=parent/'stills'/f'{pfx}.webp'; (dst/f'{pfx}.webp').write_bytes(poster.read_bytes())
 result[pfx]={**c,**info}
(here/'metrics.json').write_text(json.dumps(result,indent=2)+'\n')
