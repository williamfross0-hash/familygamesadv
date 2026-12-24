"""Native WebP first hold split into two physically identical frames, no JS stepping.
The first 11/12ms frame may encounter a Firefox startup scheduling issue; the
following identical native frame still preserves most authored first-pose dwell.
Only animation container metadata and one original bitstream copy are changed.
Fail closed on source shape, exact pixel mismatch, timing mismatch, or loop change.
"""
from pathlib import Path
from PIL import Image
import io, json, hashlib, os
partition=os.environ.get("RIG208_FIRST_PARTITION","split")
assert partition in ("split","whole")
first_ms=int(os.environ.get('RIG210_FIRST_MS','12'))
assert first_ms in (11,12,20)
def decode(b):
 im=Image.open(io.BytesIO(b)); data=[]
 for i in range(im.n_frames):
  im.seek(i);im.load()
  data.append((im.convert('RGBA').tobytes(),im.info['duration']))
 return im.size, im.info.get('loop'),data
def patch(b,first):
 if b[:4]!=b'RIFF' or b[8:12]!=b'WEBP':raise ValueError('not WebP')
 assert int.from_bytes(b[4:8],'little')==len(b)-8
 i=12; found=False; chunks=[]
 while i<len(b):
  n=int.from_bytes(b[i+4:i+8],'little');j=i+8+n+(n%2);assert j<=len(b)
  chunk=b[i:j]
  if chunk[:4]==b'ANMF' and not found:
   found=True
   body=bytearray(chunk[8:8+n]);assert len(body)>16
   dur=int.from_bytes(body[12:15],'little');assert dur==first
   flags=body[15];assert flags in (2,3),(flags,body[:16])
   firstbody=bytearray(body)
   firstbody[12:15]=first_ms.to_bytes(3,'little')
   firstbody[15]=flags&~1 # don't dispose between identical native poses
   body[12:15]=(dur-first_ms).to_bytes(3,'little')
   def encode(d):return b'ANMF'+len(d).to_bytes(4,'little')+bytes(d)+(b'\0' if len(d)%2 else b'')
   chunks.extend([encode(firstbody),encode(body)])
  else:chunks.append(chunk)
  i=j
 assert found and i==len(b)
 o=b'WEBP'+b''.join(chunks);return b'RIFF'+len(o).to_bytes(4,'little')+o
rows=[]
for d in (Path('living-actions/native/frog-repairs-rig173'),Path('living-actions/native/frog-repairs-rig181'),Path('living-actions/native/frog-repairs-rig195-p12')):
 for q in sorted(d.glob('frog-[67]-*.webp')):
  if q.name.endswith('-still.webp'): continue
  b=q.read_bytes(); size,loop,frames=decode(b)
  mode='thumb' if '-thumb' in q.name else 'game'
  rank=6 if q.name.startswith('frog-6-') else 7
  expected={6:{'game':(28,1530),'thumb':(28,2460)},7:{'game':(29,1580),'thumb':(29,2540)}}[rank][mode]
  assert loop==0 and (len(frames),sum(x[1] for x in frames))==expected,(q,expected)
  if partition=='whole':
   assert frames[0][1]==(300 if mode=='thumb' else 180)
   rows.append({'path':str(q),'sha_old':hashlib.sha256(b).hexdigest(),'sha_new':hashlib.sha256(b).hexdigest(),'size':size,'frames_old':len(frames),'frames_new':len(frames),'native_first_hold_ms':[frames[0][1]],'loop_ms':sum(x[1] for x in frames),'all_original_pose_rgba_exact':True,'partition':'whole'})
   continue
  new=patch(b,300 if mode=='thumb' else 180)
  ns,nl,nf=decode(new)
  assert ns==size and loop==nl==0
  assert len(nf)==len(frames)+1 and nf[0][0]==nf[1][0]==frames[0][0]
  assert nf[0][1]==first_ms and nf[0][1]+nf[1][1]==frames[0][1] and nf[2:]==frames[1:]
  # Exact RGBA pixel identity for every original pose and total native loop time.
  assert sum(x[1] for x in nf)==sum(x[1] for x in frames)
  q.write_bytes(new)
  rows.append({'path':str(q),'sha_old':hashlib.sha256(b).hexdigest(),'sha_new':hashlib.sha256(new).hexdigest(),'size':size,'frames_old':len(frames),'frames_new':len(nf),'native_first_hold_ms':[nf[0][1],nf[1][1]],'loop_ms':sum(x[1] for x in nf),'all_original_pose_rgba_exact':True,'partition':'split'})
assert len(rows)==25,len(rows)
Path('frog-qa-evidence/split-first-hold-audit.json').write_text(json.dumps(rows,indent=2))
print('native original poses and total durations exact; first partition',partition,'in',len(rows),'clips')
