"""QA-only differentiate the compositor's exact static poster from native pose 1.
Never modify an animated file. The 3x3 sentinel occupies source-verified
fully transparent pixels in EVERY native frame; it is not deployable artwork.
The original complete native duration and artwork are byte-identical.
"""
from pathlib import Path
from PIL import Image
from hashlib import sha256
from io import BytesIO
import json
rows=[]; box=(1,1,4,4); marker=(255,0,255,255)
for root in (Path('living-actions/native/frog-repairs-rig173'),Path('living-actions/native/frog-repairs-rig181'),Path('living-actions/native/frog-repairs-rig195-p12')):
 for p in sorted(root.glob('frog-[67]-*-still.webp')):
  clip=p.with_name(p.name.replace('-still.webp','.webp'))
  b=clip.read_bytes(); im=Image.open(BytesIO(b))
  for frame in range(im.n_frames):
   im.seek(frame); assert im.convert('RGBA').getchannel('A').crop(box).getextrema()==(0,0),(clip,frame)
  pre=p.read_bytes(); old=Image.open(BytesIO(pre)).convert('RGBA')
  assert old.getchannel('A').crop(box).getextrema()==(0,0), p
  z=old.copy(); z.paste(marker,box)
  out=BytesIO();z.save(out,format='WEBP',lossless=True,exact=True,method=6)
  data=out.getvalue(); reread=Image.open(BytesIO(data)).convert('RGBA')
  # Compare full RGBA except hidden RGB: older Pillow/libwebp may canonicalize
  # invisible RGB. Every visible source pixel and every alpha outside the
  # diagnostic box must stay exact, no visual modification elsewhere.
  for y in range(old.height):
   for x in range(old.width):
    a=old.getpixel((x,y));c=reread.getpixel((x,y))
    if box[0]<=x<box[2] and box[1]<=y<box[3]:
     assert c==marker,(p,x,y,c)
    else:
     assert a[3]==c[3] and (not a[3] or a==c),(p,x,y,a,c)
  p.write_bytes(data)
  assert b==clip.read_bytes()
  rows.append(dict(poster=str(p),animated=str(clip),size=old.size,mark_box=box,marker_rgba=marker,poster_sha_original=sha256(pre).hexdigest(),poster_sha_QA_only=sha256(data).hexdigest(),animated_sha_unchanged=sha256(b).hexdigest(),native_frames=im.n_frames,native_marker_area_alpha_all_zero=True))
assert len(rows)==25,len(rows)
Path('frog-qa-evidence/poster-onset-sentinel-audit.json').write_text(json.dumps(rows,indent=2))
print('QA-only static sentinel in 25 verified wholly transparent 3x3 areas; animated bytes unchanged')
