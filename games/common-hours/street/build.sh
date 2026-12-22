#!/bin/sh
# Bundles the game with the three.js copy already installed for Gyms of War. The worker is built first and embedded as text.
cd "$(dirname "$0")" && G=../../gyms-of-war/node_modules && NODE_PATH=$G && export NODE_PATH
$G/.bin/esbuild src/worker.mjs --bundle --minify --format=iife --outfile=src/worker.txt --log-level=warning && $G/.bin/esbuild src/main.js --bundle --minify --format=iife --loader:.txt=text --outfile=street.js --log-level=warning && ls -la street.js
