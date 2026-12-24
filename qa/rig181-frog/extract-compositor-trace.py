#!/usr/bin/env python3
"""Extract native trace evidence, no inference of exact image ID without proof."""
import collections, json, pathlib, re, statistics, sys
out=pathlib.Path(sys.argv[1])
d=json.loads((out/'chrome-compositor-trace.json').read_text())
events=d['traceEvents']
beacons=[json.loads(x) for x in (out/'detached-events.jsonl').open()]
anchors={b['traceAnchor']['name']:b['traceAnchor'] for b in beacons if 'traceAnchor' in b}
matches=[]
wanted=[]
names=collections.Counter()
animation_names=collections.Counter()
for e in events:
 name=e.get('name','');cat=e.get('cat','')
 names[name]+=1
 # Actual events may use different trace naming in stock browser; retain
 # observed names and all animation controller/duration/state matches.
 if name in anchors and 'ts' in e:
  a=anchors[name];matches.append({'name':name,'pid':e.get('pid'),'tid':e.get('tid'),'phase':e.get('ph'),'ts_us':e['ts'],'startTime_ms':a['startTime'],'offset_us':e['ts']-a['startTime']*1000,'wall':a['wall']})
 if re.search(r'ImageAnimationController|AnimationState|FrameDurationIndex|ShouldAnimate|Resync - early out',name,re.I):
  wanted.append(e);animation_names[name]+=1
wanted.sort(key=lambda x:x.get('ts',0))
# A mark trace event is useful only if anchored to the common renderer time
# base. Record residual spread, never equate event timestamp to presentation.
offsets=[m['offset_us'] for m in matches]
offset=statistics.median(offsets) if offsets else None
state_ids=collections.defaultdict(list)
for e in wanted:
 args=e.get('args',{})
 state=args.get('state') or (args.get('data',{}).get('state') if isinstance(args.get('data'),dict) else None)
 if isinstance(state,str):
  fields=dict(re.findall(r'([a-zA-Z_]+)\[([^\]]+)\]',state))
  if 'paint_image_id' in fields:
   state_ids[str(fields['paint_image_id'])].append({'ts_us':e.get('ts'),'pid':e.get('pid'),'tid':e.get('tid'),'fields':fields,'perf_ms':(e['ts']-offset)/1000 if offset is not None and 'ts' in e else None})
summary={'metadata':d.get('metadata',{}),'events':len(events),'categories':collections.Counter(e.get('cat','') for e in events),'nameCounts':names,'expectedAnchorCount':len(anchors),'matchedAnchors':matches,'anchorOffsetUs':offset,'anchorOffsetResidualRangeUs':[min(x-offset for x in offsets),max(x-offset for x in offsets)] if offsets else None,'animationEventNames':animation_names,'animationStateIdCounts':{k:len(v) for k,v in state_ids.items()},'scope':'Trace event clocks vs sampled OS pixels. Image ID relationship and activation/first present not proved by event presence. No actual decoder clock or offset inferred.'}
(out/'chrome-compositor-trace-summary.json').write_text(json.dumps(summary,indent=2))
(out/'chrome-compositor-animation-events.json').write_text(json.dumps(wanted,separators=(',',':')))
(out/'chrome-compositor-image-states.json').write_text(json.dumps(state_ids,separators=(',',':')))
print(json.dumps({k:summary[k] for k in ('events','expectedAnchorCount','anchorOffsetUs','anchorOffsetResidualRangeUs','animationEventNames','animationStateIdCounts')},indent=2))
