"""Require genuine trusted hidden→visible document transitions, proper selected poster and fresh native URLs."""
import json,sys
rows=[json.loads(s) for s in open(sys.argv[1])]
def validnative(r):
 return len(r['cards'])==4 and all(c['visible']=='true' and c['source'].startswith('blob:') and c['source']==c['current'] and c['complete'] and c['natural']==[c['raster']]*2 and not c.get('failed') for c in r['cards'])
def validposter(r):
 return len(r['cards'])==4 and all(c['visible']=='false' and c['source']==c['still'] and c['current'].endswith(c['still']) and c['complete'] and c['natural']==[c['raster']]*2 and not c.get('failed') for c in r['cards'])
hiddens=[r for r in rows if r['kind']=='visibilitychange' and r['hidden'] and r['trusted']]
h=hiddens[0] if hiddens else None
pre=next((r for r in reversed(rows) if h and r['session']==h['session'] and r['t']<h['t'] and validnative(r)),None)
ret=next((r for r in rows if h and r['session']==h['session'] and r['t']>h['t'] and r['kind']=='visibilitychange' and not r['hidden'] and r['trusted']),None)
post=next((r for r in rows if ret and r['session']==ret['session'] and r['t']>=ret['t'] and validnative(r) and pre and all(c['source']!=next(p['source'] for p in pre['cards'] if p['id']==c['id']) for c in r['cards'])),None)
still=next((r for r in rows if h and r['session']==h['session'] and r['hidden'] and r['t']>=h['t'] and (not ret or r['t']<ret['t']) and validposter(r)),None)
click=next((r for r in rows if r['kind']=='trusted-swap' and r['trusted']),None)
before_swap=next((r for r in reversed(rows) if click and r['session']==click['session'] and r['t']<click['t'] and validnative(r)),None)
after_swap=next((r for r in rows if click and before_swap and r['session']==click['session'] and r['t']>click['t'] and validnative(r) and all(c['mode']!=next(p['mode'] for p in before_swap['cards'] if p['id']==c['id']) and c['source']!=next(p['source'] for p in before_swap['cards'] if p['id']==c['id']) for c in r['cards'])),None)
result={'trusted_swap':click,'pre_swap_native':before_swap,'post_swap_native':after_swap,'rows':len(rows),'visibility_events':[{'hidden':x['hidden'],'t':x['t'],'trusted':x['trusted'],'focused':x['focused']} for x in rows if x['kind']=='visibilitychange'],'pre_native':pre,'hidden_event':h,'hidden_loaded_stills':still,'returned_event':ret,'returned_fresh_native':post,'pass':all([pre,h,still,ret,post,click,before_swap,after_swap])}
print(json.dumps(result,indent=2));sys.exit(0 if result['pass'] else 1)
