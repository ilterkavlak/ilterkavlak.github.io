#!/bin/sh
# Records every spoken name of Mahalle into sounds/tr/<key>.m4a and sounds/en/<key>.m4a with the Mac's voices.
# `say -o` writes a file and plays nothing. Needs macOS with the Yelda (Enhanced) and Zoe (Enhanced) voices
# (System Settings > Accessibility > Spoken Content > System voice > Manage Voices).
# Usage: tools/record-names.sh [--force]   (without --force, clips that already exist are kept)
set -eu

here=$(cd "$(dirname "$0")/.." && pwd)
force=0
[ "${1:-}" = "--force" ] && force=1

tr_voice="Yelda (Enhanced)"
en_voice="Zoe (Enhanced)"
for voice in "$tr_voice" "$en_voice"; do
  if ! say -v '?' | grep -q "^$voice "; then
    echo "The voice \"$voice\" is not installed." >&2
    exit 1
  fi
done

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

# One line per clip: key<TAB>Turkish<TAB>English, from the catalog the game speaks from.
node -e '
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
' "$here" > "$work/names.tsv"

mkdir -p "$here/sounds/tr" "$here/sounds/en"
count=0
tab=$(printf '\t')
while IFS="$tab" read -r key tr en; do
  for language in tr en; do
    out="$here/sounds/$language/$key.m4a"
    [ "$force" = 0 ] && [ -s "$out" ] && continue
    if [ "$language" = tr ]; then voice=$tr_voice; text=$tr; else voice=$en_voice; text=$en; fi
    say -v "$voice" -r 150 -o "$work/clip.aiff" "$text"
    afconvert -f m4af -d aac -b 48000 -c 1 "$work/clip.aiff" "$out"
    count=$((count + 1))
  done
done < "$work/names.tsv"

echo "Recorded $count clips ($(wc -l < "$work/names.tsv" | tr -d ' ') names); sounds/ is $(du -sh "$here/sounds" | cut -f1)."
