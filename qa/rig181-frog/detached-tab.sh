#!/bin/bash
# Actual native browser process, no Playwright launch/attach or browser automation protocol.
set -euo pipefail
out=frog-qa-evidence
mkdir -p "$out"
report="$out/detached-events.jsonl"
: > "$report"
python3 qa/rig181-frog/detached-server.py "$report" >"$out/detached-server.log" 2>&1 &
server=$!
trap 'kill "$server" "${browser:-}" 2>/dev/null || true' EXIT
for i in $(seq 1 30); do curl -fsS http://127.0.0.1:8765/frog-rig181-runtime-preview.html >/dev/null && break; sleep .2; done
profile=$(mktemp -d)
if [[ "$RIG177_ENGINE" == chrome ]]; then google-chrome --version; else "$RIG183_STOCK_FIREFOX" --version; fi >"$out/stock-browser-version.txt"
url="http://127.0.0.1:8765/frog-rig181-runtime-preview.html?qa=rig181-runtime&variant=short&detached=1&pixelSnap=0&restartVariant=${RIG185_RESTART_VARIANT:-two}&clockArm=control&traceArm=trace"
dpr="${RIG181_DPR:-1}"
screen="${RIG181_SCREEN:-2048x1200}"
if [[ "$RIG177_ENGINE" == chrome ]]; then
 trace_args=(--trace-startup=cc,disabled-by-default-cc.debug,blink.user_timing --trace-startup-duration=45 --trace-startup-format=json --trace-startup-file="$PWD/$out/chrome-compositor-trace.json")
 cadence="${RIG218_CADENCE:-stock}"
 case "$cadence" in
   stock) cadence_args=();;
   presentation-only) cadence_args=(--disable-gpu-vsync);;
   uncapped) cadence_args=(--disable-frame-rate-limit);;
   *) echo "invalid cadence arm $cadence" >&2; exit 2;;
 esac
 printf '%s\n' "$cadence" "${cadence_args[@]}" >"$out/browser-cadence-flags.txt"
 xrandr --current --verbose >"$out/xrandr-current.txt" 2>&1 || true
 google-chrome "${trace_args[@]}" "${cadence_args[@]}" --no-first-run --no-default-browser-check --disable-features=Translate --user-data-dir="$profile" --start-maximized --ozone-platform=x11 --force-device-scale-factor="$dpr" "$url" >"$out/detached-browser.log" 2>&1 &
else
 exe="${RIG183_STOCK_FIREFOX:?exact verified stock Firefox executable required}"
 printf 'user_pref("layout.css.devPixelsPerPx", "%s");\nuser_pref("browser.aboutwelcome.enabled", false);\nuser_pref("browser.shell.checkDefaultBrowser", false);\nuser_pref("browser.startup.homepage_override.mstone", "ignore");\nuser_pref("browser.newtabpage.enabled", false);\nuser_pref("browser.tabs.warnOnClose", false);\nuser_pref("toolkit.telemetry.enabled", false);\nuser_pref("datareporting.policy.dataSubmissionEnabled", false);\nuser_pref("app.update.enabled", false);\nuser_pref("browser.search.suggest.enabled", false);\n' "$dpr" >"$profile/user.js"
 "$exe" --no-remote --profile "$profile" "$url" >"$out/detached-browser.log" 2>&1 &
fi
browser=$!
for i in $(seq 1 80); do id=$(wmctrl -l | awk '/Frog 6\/7/{print $1;exit}'); [[ -n "$id" ]] && break; sleep .25; done
[[ -n "$id" ]]
wmctrl -ir "$id" -b add,maximized_vert,maximized_horz
wmctrl -ia "$id"
for i in $(seq 1 80); do grep -q '"kind": "start-done"' "$report" && break; sleep .25; done
grep -q '"kind": "start-done"' "$report"
# Rig212: seeded randomized warm delay and capture scheduling. Original
# runtime, native sources, view geometry and trusted X11 events unchanged.
read preDelay warmDelay hiddenDelay < <(python3 - "$out" <<'PY2'
import random,os,json,sys
seed=int(os.environ['RIG212_SEED']);r=random.Random(seed)
d={'seed':seed,'pre_capture_s':round(r.uniform(1.5,3.0),3),'warm_click_s':round(r.uniform(.8,1.6),3),'hidden_tab_s':round(r.uniform(3,3.7),3),'fps_requested':120}
json.dump(d,open(sys.argv[1]+'/randomization.json','w'),indent=2)
print(d['pre_capture_s'],d['warm_click_s'],d['hidden_tab_s'])
PY2
)
sleep "$preDelay"
# Real physical pointer click on actual warm swap. Native beacon provides CSS rectangle;
# derive root pixel coordinate from the maximized X11 viewport, no automation attachment.
read x y < <(python3 - "$report" "$screen" <<'PY2'
import json,sys
a=[json.loads(x) for x in open(sys.argv[1])]
r=next(x for x in reversed(a) if x.get('swapRect') and len(x['cards'])==4)
x,y,w,h=r['swapRect'];d=r['dpr'];H=int(sys.argv[2].split('x')[1])
print(round((x+w/2)*d),round(H-r['viewport'][1]*d+(y+h/2)*d))
PY2
)
# Crop capture to all four exact physical card wrappers plus 24px
# surrounding border; retain marker+poster pixels and root coordinates.
# Source geometry and original DPR, native art and Chrome runtime unchanged.
read cropX cropY cropSize < <(python3 - "$report" "$screen" "$out" <<'PY2'
import json,sys,math
a=[json.loads(x) for x in open(sys.argv[1])]
r=next(x for x in reversed(a) if x.get('swapRect') and len(x['cards'])==4)
W,H=map(int,sys.argv[2].split('x'));d=r['dpr'];offset=H-r['viewport'][1]*d
assert d==2 and all(c['computedTransform']=='none' for c in r['cards'])
q=[c['wrapper'] for c in r['cards']]
l=max(0,math.floor(min(x*d for x,y,w,h in q))-24)
t=max(0,math.floor(min(y*d+offset for x,y,w,h in q))-24)
right=min(W,math.ceil(max((x+w)*d for x,y,w,h in q))+24)
bottom=min(H,math.ceil(max((y+h)*d+offset for x,y,w,h in q))+24)
ww=right-l;hh=bottom-t
assert ww*hh<W*H/4,(ww,hh,W,H)
meta={'root':[W,H],'crop':[l,t,ww,hh],'dpr':d,'rootViewportY':offset,'requestedFPS':120,'pre_capture_cards':r['cards'],'clockArm':r['clockArm'],'clockRect':r['clockRect'],'timeOrigin':r['timeOrigin']}
if r['clockArm']!='control':
 x,y,w,h=r['clockRect'];assert x*d>=l and y*d+offset>=t and (x+w)*d<=right and (y+h)*d+offset<=bottom
json.dump(meta,open(sys.argv[3]+'/crop-capture.json','w'),indent=2)
print(l,t,str(ww)+'x'+str(hh))
PY2
)
ffmpeg -hide_banner -loglevel info -f x11grab -draw_mouse 0 -framerate 120 -video_size "$cropSize" -i "$DISPLAY+$cropX,$cropY" -t 7 -c:v libx264rgb -crf 0 -preset ultrafast -threads 2 -fps_mode passthrough -y "$out/detached-warm-swap.mp4" >"$out/detached-warm-video.log" 2>&1 &
warm=$!
sleep "$warmDelay"
date +%s%N >"$out/detached-warm-os-click-ns.txt"
xdotool mousemove "$x" "$y" click 1
wait "$warm"

wmctrl -l >"$out/detached-windows-before.txt"
xdotool getactivewindow >>"$out/detached-windows-before.txt"
ffmpeg -hide_banner -loglevel info -f x11grab -draw_mouse 0 -framerate 120 -video_size "$cropSize" -i "$DISPLAY+$cropX,$cropY" -t 12 -c:v libx264rgb -crf 0 -preset ultrafast -threads 2 -fps_mode passthrough -y "$out/detached-os-tab.mp4" >"$out/detached-video.log" 2>&1 &
record=$!
sleep 1
xdotool key --clearmodifiers ctrl+t
sleep .5
xdotool key --clearmodifiers ctrl+l
xdotool type --clearmodifiers 'about:blank'
xdotool key --clearmodifiers Return
sleep "$hiddenDelay"
wmctrl -l >"$out/detached-windows-hidden.txt"
xdotool getactivewindow >>"$out/detached-windows-hidden.txt"
if [[ "$RIG177_ENGINE" == firefox ]]; then
  xdotool mousemove "$((120*dpr))" "$((40*dpr))" click 1
else
  xdotool key --clearmodifiers ctrl+1
fi
sleep 3
wmctrl -l >"$out/detached-windows-after.txt"
xdotool getactivewindow >>"$out/detached-windows-after.txt"
wait "$record"
python3 qa/rig181-frog/detached-verify.py "$report" | tee "$out/detached-verdict.json"

# The stock startup trace controller writes a completed trace after its
# fixed duration. Trace arm only; never attach debugger/CDP or alter flags
# affecting native animation/rendering. Marks arm has identical JS markers.
if [[ "$RIG177_ENGINE" == chrome ]]; then
 for i in $(seq 1 90); do
   [[ -s "$out/chrome-compositor-trace.json" ]] && python3 - "$out/chrome-compositor-trace.json" <<'PY2' && break
import json,sys
with open(sys.argv[1]) as f:
 d=json.load(f)
assert isinstance(d,dict) and isinstance(d.get("traceEvents"),list)
PY2
   sleep 1
 done
 test -s "$out/chrome-compositor-trace.json"
 python3 qa/rig181-frog/extract-compositor-trace.py "$out"
 sha256sum "$out/chrome-compositor-trace.json" > "$out/chrome-compositor-trace.sha256"
 gzip -1 "$out/chrome-compositor-trace.json"
fi
