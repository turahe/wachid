#!/bin/bash
set -euo pipefail

WORK="/home/wachid/Repo/homepage-wachid/scroll-world-work"
OUTDIR="/home/wachid/Repo/homepage-wachid/public/scroll-world/stills"
mkdir -p "$OUTDIR" "$WORK/logs"

urlencode() {
  python3 -c 'import urllib.parse,sys; print(urllib.parse.quote(sys.stdin.read().strip()))'
}

# Each row: slug, prompt file, image_size
scenes=(
  "01_terminal|still_01_terminal.txt|landscape_16_9"
  "02_code_to_system|still_02_code_to_system.txt|landscape_16_9"
  "03_architecture|still_03_architecture.txt|landscape_16_9"
  "04_invisible_infra|still_04_invisible_infra.txt|landscape_16_9"
  "05_ai_engineer|still_05_ai_engineer.txt|landscape_16_9"
  "06_projects|still_06_projects.txt|landscape_16_9"
  "07_contact|still_07_contact.txt|landscape_16_9"
)

API_BASE="https://coresg-normal.trae.ai/api/ide/v1/text_to_image"

pids=()
for row in "${scenes[@]}"; do
  slug="${row%%|*}"; rest="${row#*|}"
  pfile="${rest%%|*}"; size="${rest##*|}"
  prompt="$(cat "$WORK/prompts/$pfile")"
  prompt_enc="$(printf '%s' "$prompt" | urlencode)"
  url="${API_BASE}?prompt=${prompt_enc}&image_size=${size}"
  out="$OUTDIR/still_${slug}.png"
  echo "[$slug] fetching ($size) -> $out"
  curl -sSL --max-time 240 -o "$out" "$url" > "$WORK/logs/curl_${slug}.log" 2> "$WORK/logs/curl_${slug}.err" &
  pids+=($!)
done

echo "launched ${#pids[@]} curls (pids ${pids[*]}). waiting."
fail=0
for i in "${!pids[@]}"; do
  pid="${pids[$i]}"
  slug="${scenes[$i]%%|*}"
  if wait "$pid"; then
    bytes=$(stat -c%s "$OUTDIR/still_${slug}.png" 2>/dev/null || echo 0)
    echo "[$slug] OK (pid=$pid, $bytes bytes)"
    file "$OUTDIR/still_${slug}.png"
  else
    echo "[$slug] FAIL pid=$pid; stderr tail:"
    tail -20 "$WORK/logs/curl_${slug}.err"
    fail=$((fail + 1))
  fi
done

echo "==="
if [ "$fail" -gt 0 ]; then
  echo "FAILED: $fail scenes. check logs"
  exit 1
else
  echo "all 7 downloaded."
  ls -la "$OUTDIR"/
fi
