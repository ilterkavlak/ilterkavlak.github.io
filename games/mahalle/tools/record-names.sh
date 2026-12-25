#!/bin/sh
# Records every spoken name of Mahalle into sounds/tr/<key>.m4a and sounds/en/<key>.m4a with the Mac's voices.
# See record-clips.sh for the voices it needs.
# Usage: tools/record-names.sh [--force]   (without --force, clips that already exist are kept)
set -eu

here=$(cd "$(dirname "$0")/.." && pwd)

# One line per clip: key<TAB>Turkish<TAB>English, from the catalog the game speaks from.
names=$(node -e '
const { load } = require(process.argv[1] + "/test/load");
// Not `M`: a top-level const named M would hide the global the game scripts write to.
const G = load({ upTo: "catalog" });
const lines = [{ key: "line-goodnight", tr: "İyi geceler!", en: "Goodnight!" }];
const names = G.ThingKind.allCases.map((k) => G.ThingKind.name(k))
  .concat(G.PersonRole.allCases.map((r) => G.PersonRole.name(r)), lines);
const seen = new Set();
for (const name of names) {
  if (!name.key) throw new Error("no clip key for " + name.en);
  if (seen.has(name.key)) continue;
  seen.add(name.key);
  console.log([name.key, name.tr, name.en].join("\t"));
}
' "$here")
printf '%s\n' "$names" | "$here/tools/record-clips.sh" "$here/sounds" "$@"
