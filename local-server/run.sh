#!/usr/bin/env sh
set -eu
cd "$(dirname "$0")"
export XDG_CACHE_HOME="${XDG_CACHE_HOME:-$PWD/.cache}"
mkdir -p "$XDG_CACHE_HOME"
if [ -x .venv/bin/python ]; then
    exec .venv/bin/python server.py "$@"
fi
exec "${SHORTS_PYTHON:-python3}" server.py "$@"
