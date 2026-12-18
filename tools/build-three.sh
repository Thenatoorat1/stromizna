#!/bin/sh
# Buduje lib/three-fx.js (Three.js + GLTFLoader + postprocessing) jako zwykły skrypt z globalnym THREE.
# Użycie: sh tools/build-three.sh   (wymaga node/npm; katalog roboczy /tmp/three-build)
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
V=${THREE_VERSION:-0.187.0}
D=/tmp/three-build; mkdir -p $D
cp "$ROOT/tools/three-entry.js" $D/entry.js
cd $D
[ -d node_modules/three ] || npm i three@$V esbuild >/dev/null
npx esbuild entry.js --bundle --minify --format=iife --legal-comments=none --outfile="$ROOT/lib/three-fx.js"
