#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p assets
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
url='https://upload.wikimedia.org/wikipedia/commons/0/01/Freight_Train_passing_by_at_Natchez%2C_Louisiana.webm'
# Wikimedia requires an identifying User-Agent. Download only the fixed licensed source.
if [[ -s assets/railway.webm ]]; then cp assets/railway.webm "$work/source.webm"; else
 curl --fail --location --retry 3 --retry-all-errors --connect-timeout 15 --max-time 180 --max-filesize 40000000 --user-agent 'GlobexxRedesignPreview/1.0 (https://github.com/Meng0la/globexx)' "$url" -o "$work/source.webm"
fi
ffprobe -v error -select_streams v:0 -show_entries stream=codec_name -of default=nw=1 "$work/source.webm" | grep -q 'codec_name='
# Encode a short, silent clip; H.264 + yuv420p works with most browsers.
ffmpeg -hide_banner -loglevel error -y -i "$work/source.webm" -t 24 -an -vf 'scale=1280:-2,fps=24' -c:v libx264 -preset fast -crf 24 -pix_fmt yuv420p -movflags +faststart "$work/railway.mp4"
ffmpeg -hide_banner -loglevel error -y -i "$work/railway.mp4" -an -c:v libvpx-vp9 -crf 34 -b:v 0 -deadline good -cpu-used 4 "$work/railway.webm"
ffmpeg -hide_banner -loglevel error -y -ss 2 -i "$work/railway.mp4" -frames:v 1 -q:v 3 "$work/railway-poster.jpg"
for file in railway.mp4 railway.webm railway-poster.jpg; do test -s "$work/$file"; mv "$work/$file" "assets/$file"; done
