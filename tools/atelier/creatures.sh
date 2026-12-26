#!/bin/sh
# creatures.sh names... : sculpt creatures and copy them into the game (no argument: list the names)
cd "$(dirname "$0")" || exit 1
PY=${PYTHON:-python3}; mkdir -p cr
[ $# = 0 ] && exec "$PY" fai.py
printf '%s\n' "$@" | xargs -P "${JOBS:-3}" -I{} "$PY" fai.py {}
for n in "$@"; do cp "cr/b_$n.bin" ../../modelli/; done
