#!/bin/sh
# Renders one frame of the town to a PNG with headless Chrome, muted, for visual checks:
#   tools/snapshot.sh out.png "time=0.45&x=1700&zoom=1"
#   tools/snapshot.sh whole.png "time=0.8&full"
# Query options (all optional): time, x, y, zoom, warmup, full, width, height (see js/app/snapshot.js).
set -eu

if [ $# -lt 1 ]; then
  echo "usage: $0 <out.png> [\"time=0.45&x=1700&y=600&zoom=1&warmup=40&full&width=1920&height=1200\"]" >&2
  exit 2
fi
out=$1
query=${2:-}
chrome=${CHROME:-"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"}
here=$(cd "$(dirname "$0")/.." && pwd)

value() {
  printf '%s\n' "$query" | tr '&' '\n' | sed -n "s/^$1=//p" | tail -n 1
}

case "&$query&" in
  *"&full&"* | *"&full="*) width=5600; height=1200 ;;
  *) width=$(value width); height=$(value height) ;;
esac
width=${width:-1920}
height=${height:-1200}

case "$out" in
  /*) target=$out ;;
  *) target=$(pwd)/$out ;;
esac
profile=$(mktemp -d "${TMPDIR:-/tmp}/mahalle-snapshot.XXXXXX")
trap 'rm -rf "$profile"' EXIT

"$chrome" --headless=new --mute-audio --disable-gpu-sandbox --no-first-run --no-default-browser-check \
  --user-data-dir="$profile" --allow-file-access-from-files \
  --enable-unsafe-swiftshader --use-angle=swiftshader --force-device-scale-factor=1 \
  --hide-scrollbars --window-size="$width,$height" --virtual-time-budget=60000 \
  --screenshot="$target" "file://$here/index.html?snapshot&$query" >/dev/null 2>&1

[ -s "$target" ] || { echo "snapshot: no image written" >&2; exit 1; }
echo "Wrote $target"
