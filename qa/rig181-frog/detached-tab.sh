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
url='http://127.0.0.1:8765/frog-rig181-runtime-preview.html?qa=rig181-runtime&variant=short&detached=1'
dpr="${RIG181_DPR:-1}"
screen="${RIG181_SCREEN:-2048x1200}"
if [[ "$RIG177_ENGINE" == chrome ]]; then
 google-chrome --no-first-run --no-default-browser-check --disable-features=Translate --user-data-dir="$profile" --start-maximized --ozone-platform=x11 --force-device-scale-factor="$dpr" "$url" >"$out/detached-browser.log" 2>&1 &
else
 exe=$(node -e "process.stdout.write(require('playwright').firefox.executablePath())")
 printf 'user_pref("layout.css.devPixelsPerPx", "%s");\nuser_pref("browser.aboutwelcome.enabled", false);\nuser_pref("browser.shell.checkDefaultBrowser", false);\nuser_pref("browser.startup.homepage_override.mstone", "ignore");\n' "$dpr" >"$profile/user.js"
 "$exe" --no-remote --profile "$profile" "$url" >"$out/detached-browser.log" 2>&1 &
fi
browser=$!
for i in $(seq 1 80); do id=$(wmctrl -l | awk '/Frog 6\/7/{print $1;exit}'); [[ -n "$id" ]] && break; sleep .25; done
[[ -n "$id" ]]
wmctrl -ir "$id" -b add,maximized_vert,maximized_horz
wmctrl -ia "$id"
for i in $(seq 1 80); do grep -q '"kind": "start-done"' "$report" && break; sleep .25; done
grep -q '"kind": "start-done"' "$report"
sleep 2
wmctrl -l >"$out/detached-windows-before.txt"
xdotool getactivewindow >>"$out/detached-windows-before.txt"
ffmpeg -hide_banner -loglevel info -f x11grab -draw_mouse 0 -framerate 30 -video_size "$screen" -i "$DISPLAY+0,0" -t 12 -c:v libx264rgb -crf 0 -preset ultrafast -threads 2 -fps_mode passthrough -y "$out/detached-os-tab.mp4" >"$out/detached-video.log" 2>&1 &
record=$!
sleep 1
xdotool key --clearmodifiers ctrl+t
sleep .5
xdotool key --clearmodifiers ctrl+l
xdotool type --clearmodifiers 'about:blank'
xdotool key --clearmodifiers Return
sleep 3
wmctrl -l >"$out/detached-windows-hidden.txt"
xdotool getactivewindow >>"$out/detached-windows-hidden.txt"
xdotool key --clearmodifiers ctrl+Page_Up
sleep 3
wmctrl -l >"$out/detached-windows-after.txt"
xdotool getactivewindow >>"$out/detached-windows-after.txt"
wait "$record"
python3 qa/rig181-frog/detached-verify.py "$report" | tee "$out/detached-verdict.json"
