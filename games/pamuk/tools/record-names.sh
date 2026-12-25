#!/bin/sh
# Records the names (js/names.js), slowly, into sounds/tr/<key>.m4a and sounds/en/<key>.m4a with the Mac's
# voices. See ../../mahalle/tools/record-clips.sh for the voices it needs.
# Usage: tools/record-names.sh [--force]   (without --force, clips that already exist are kept)
set -eu

here=$(cd "$(dirname "$0")/.." && pwd)
names=$(node -e '
require(process.argv[1] + "/js/names.js");
for (const [key, [tr, en]] of Object.entries(P.words)) console.log([key, tr, en].join("\t"));
' "$here")
printf '%s\n' "$names" | RATE=60 "$here/../mahalle/tools/record-clips.sh" "$here/sounds" "$@"
