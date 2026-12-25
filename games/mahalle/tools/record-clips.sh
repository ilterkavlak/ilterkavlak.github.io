#!/bin/sh
# Records names into <folder>/tr/<key>.m4a and <folder>/en/<key>.m4a with the Mac's voices, for the record-names.sh of
# each game. Reads lines of key<TAB>Turkish<TAB>English. `say -o` writes a file and plays nothing. Needs macOS with the
# Yelda (Enhanced) and Zoe (Enhanced) voices (System Settings > Accessibility > Spoken Content > System voice > Manage
# Voices).
# RATE is how fast they speak, in words a minute (150).
# Usage: record-clips.sh <folder> [--force] < names.tsv   (without --force, clips that already exist are kept)
set -eu

folder=$1
force=0
[ "${2:-}" = "--force" ] && force=1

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

mkdir -p "$folder/tr" "$folder/en"
count=0
names=0
tab=$(printf '\t')
while IFS="$tab" read -r key tr en; do
  names=$((names + 1))
  for language in tr en; do
    out="$folder/$language/$key.m4a"
    [ "$force" = 0 ] && [ -s "$out" ] && continue
    if [ "$language" = tr ]; then voice=$tr_voice; text=$tr; else voice=$en_voice; text=$en; fi
    say -v "$voice" -r "${RATE:-150}" -o "$work/clip.aiff" "$text"
    afconvert -f m4af -d aac -b 48000 -c 1 "$work/clip.aiff" "$work/clip.m4a"
    mv "$work/clip.m4a" "$out"
    count=$((count + 1))
  done
done

echo "Recorded $count clips ($names names); $folder is $(du -sh "$folder" | cut -f1)."
