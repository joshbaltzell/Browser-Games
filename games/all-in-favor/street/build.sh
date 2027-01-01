#!/bin/sh
# Bundles the game with the three.js copy already installed for Gyms of War. The worker is built first and embedded as text.
# If anything fails it says BUILD FAILED on the last line, exits with 1, and leaves the old street.js alone.
fail(){ echo "$1" >&2; echo "BUILD FAILED: street.js is still the old one" >&2; rm -f street.js.new; exit 1; }
cd "$(dirname "$0")" || fail "no game folder"
G=../../gyms-of-war/node_modules; export NODE_PATH=$G
[ -x $G/.bin/esbuild ] || fail "esbuild is not installed in $G"
$G/.bin/esbuild src/worker.mjs --bundle --minify --format=iife --outfile=src/worker.txt --log-level=warning || fail "the worker did not build"
$G/.bin/esbuild src/main.js --bundle --minify --format=iife --loader:.txt=text --outfile=street.js.new --log-level=warning || fail "the game did not build"
[ -s street.js.new ] && mv street.js.new street.js || fail "nothing was written"
ls -la street.js
