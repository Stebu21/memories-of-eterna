#!/bin/sh
# people.sh names... : build townsfolk, foes and party outfits, simplify them, copy them into the game
cd "$(dirname "$0")" || exit 1
PY=${PYTHON:-python3}; mkdir -p gioco mod
node looks.mjs >/dev/null
printf '%s\n' "$@" | xargs -P "${JOBS:-4}" -I{} "$PY" gente.py {}
for n in "$@"; do node lod.mjs "gioco/$n.bin"; cp "gioco/$n.bin" "gioco/$n.webp" ../../modelli/; done
