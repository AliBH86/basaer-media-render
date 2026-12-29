#!/usr/bin/env bash
# New look, all steps for one part, AFTER the usual Reel is finished in <out>. If the switch is off, no scenes are written, or any
# check fails, the usual Reel stays exactly as it is. Never fails the job. Usage: scripts/look/run.sh <reels|shorts> <out>
set -u; [ -d /tmp/look/bin ] && export PATH="/tmp/look/bin:$PATH"; CH="$1"; OUT="$2"; HERE="$(cd "$(dirname "$0")" && pwd)"; ROOT="$HERE/../.."; REEL=$(ls "$OUT"/reel_*.mp4 | head -1); L="$OUT/look"; mkdir -p "$L"
keep() { rm -f "$L"/*.wav; echo "NEW LOOK: usual design kept: $1"; jq -n --arg r "$1" '{used:false,reason:$r}' > "$OUT/look_status.json"; exit 0; }
[ "${LOOK_FORCE:-}" = 1 ] || [ "$(jq -r ".$CH" "$ROOT/data/look/switch.json")" = true ] || keep "switched off"
KEY=$(jq -r '"\(.surah)_\(.ayahStart)-\(.ayahEnd)"' "$OUT/timeline.json"); [ -n "${WORD_START:-}" ] && KEY="${KEY}_w${WORD_START}-${WORD_END}"; PLAN="$ROOT/data/look/plans/$KEY.json"
[ -f "$PLAN" ] || keep "no scenes written for $KEY"
timeout 1200 python "$HERE/prepare.py" "$REEL" "$OUT/timeline.json" "$OUT/render_stats.json" "$L" > "$L/prepare.log" 2>&1 || { tail -5 "$L/prepare.log"; keep "the word check could not run"; }
grep "SOUND CHECK" "$L/prepare.log"; [ "$(jq -r .ok "$L/look_checks.json")" = true ] || keep "the words could not be confirmed by sound: $(jq -c '[.rules|to_entries[]|select(.value==false)|.key]' "$L/look_checks.json")"
python "$HERE/check_plan.py" "$PLAN" "$L/look_timeline.json" || keep "the scene plan did not pass its checks"
ffmpeg -nostdin -loglevel error -y -i "$REEL" -vn -c:a copy "$L/audio.m4a"
timeout 1300 python "$HERE/make.py" "$PLAN" "$L/look_timeline.json" "$L/audio.m4a" "$L/film.mp4" > "$L/make.log" 2>&1 || { tail -5 "$L/make.log"; keep "the film could not be drawn"; }
python "$HERE/check_film.py" "$L/film.mp4" "$REEL" "$L/look_timeline.json" "$PLAN" || keep "the finished film did not pass its checks"
cp "$REEL" "$L/usual.mp4" && cp "$L/film.mp4" "$OUT/.new.mp4" && mv -f "$OUT/.new.mp4" "$REEL" || keep "the file could not be swapped"
rm -f "$L"/*.wav "$L/film.mp4"; jq -n --arg k "$KEY" '{used:true,plan:$k}' > "$OUT/look_status.json"; echo "NEW LOOK: used for $KEY"
