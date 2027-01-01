#!/bin/sh
# sh dev/test.sh quick   simulation checks, side by side, about 10 seconds
# sh dev/test.sh full    quick, then the goal checks across 20 towns, then the browser checks, at most four pages at once
cd "$(dirname "$0")/.." || exit 1
MODE=${1:-quick}; T=$(mktemp -d); BAD=0
export NODE_PATH=${NODE_PATH:-$HOME/.npm/_npx/5e2e484947874241/node_modules}
export OUT=${OUT:-$T}
# start NAME command...   runs in the background and keeps the output
start(){ N=$1; shift; NAMES="$NAMES $N"; ( "$@" >"$T/$N.txt" 2>&1; echo $? >"$T/$N.exit" ) & }
# A check fails if it exits with an error or prints FAIL, ERR, an uncaught error or a page error.
report(){ wait; for N in $NAMES; do
  if [ "$(cat "$T/$N.exit")" != 0 ] || grep -Eq '^ *(FAIL|ERR|CRASH)|errors \[ *[^] ]|table false|Error:' "$T/$N.txt"; then echo "FAIL $N"; tail -25 "$T/$N.txt" | cut -c1-400; BAD=1; else echo "PASS $N"; fi; done; NAMES=; }
start replay node dev/replay.mjs
start night node dev/night.mjs
start money node dev/check.mjs 1 5 84
start money-48-people env BIG=1 node dev/check.mjs 1 2 84 jobs:need:2,train:all:2
start money-tax5 node dev/check.mjs 21 3 84 fair:all:1
start money-programs node dev/check.mjs 1 3 84 care:all:2,cash:need:2,rent:all:2,elder:need:2,food:strict:2,center:need:1
start goals node dev/goals.mjs --quick
start wild node dev/wild.mjs 1
start work node dev/work.mjs --quick
report
if [ "$MODE" = full ]; then
  start goals-20-towns node dev/goals.mjs --check; report
  sh build.sh >"$T/build.txt" 2>&1 || { echo "FAIL build"; cat "$T/build.txt"; BAD=1; }
  B=dev/browser
  start live node $B/live.cjs; report
  start play-1 node $B/playall.cjs nora payday winter slump; report
  start play-2 node $B/playall.cjs older rent center elder; report
  start play-3 node $B/playall.cjs closing years; report
  start taps node $B/taps.cjs; report
  start shop node $B/shop.cjs; report
  start random-taps env SECS=25 node $B/fuzz.cjs; report
  [ -f $B/engines.cjs ] && { start safari-firefox node $B/engines.cjs; report; }
  [ -f $B/goals.cjs ] && { start goal-screens node $B/goals.cjs; report; }
fi
[ $BAD = 0 ] && echo "ALL PASS ($MODE)" || echo "SOMETHING FAILED ($MODE)"; echo "output: $T, pictures: $OUT"; exit $BAD
