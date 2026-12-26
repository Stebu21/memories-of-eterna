#!/bin/sh
# heroes.sh names... : same as people.sh for the eight heroes (ste sofia riki fabri mirko pasq elly vero)
cd "$(dirname "$0")" || exit 1
PY=${PYTHON:-python3}; mkdir -p gioco mod
printf '%s\n' "$@" | xargs -P "${JOBS:-3}" -I{} "$PY" esporta.py {}
for n in "$@"; do node lod.mjs "gioco/$n.bin"; cp "gioco/$n.bin" "gioco/$n.webp" ../../modelli/; done
