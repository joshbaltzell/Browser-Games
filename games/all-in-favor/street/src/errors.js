// Keeps the last 10 errors on this device, so a bug report can say what happened. Nothing is ever sent anywhere.
// To wire it in, put this near the top of src/main.js and rebuild (sh build.sh):
//   import {watchErrors} from './errors.js';
//   watchErrors(()=>({chapter:game.ch&&game.ch.id,day:S&&E.day(S),phase:game.phase,choices:game.acts}));
// info() is only called when an error happens. It may throw (say, before the game exists); the error is still kept.
// savedErrors() returns [{message,stack,time,n,info}], oldest first. n counts repeats of the same error.
const KEY='common-hours-errors', MAX=10;
let kept=null, wrote=0, later=0, busy=false;

export function savedErrors(){
  if(!kept){kept=[];try{const a=JSON.parse(localStorage.getItem(KEY));if(Array.isArray(a))kept=a.filter(e=>e&&typeof e==='object').slice(-MAX)}catch{}}
  return kept.slice();
}

// If storage is full, give up the oldest ones. If it is blocked, the list still lives in memory.
function write(){
  later=0;wrote=Date.now();
  for(let n=kept.length;n>0;n=n>>1){try{localStorage.setItem(KEY,JSON.stringify(kept.slice(-n)));return}catch{}}
}

function keep(err,fallback,info){
  if(busy)return;busy=true;
  try{
    let message='',stack='',extra=null;
    try{message=String((err&&err.message)||fallback||err).slice(0,300)}catch{message='unknown error'}
    try{stack=String((err&&err.stack)||'').slice(0,1200)}catch{}
    try{const s=JSON.stringify(info&&info());if(s)extra=s.length>2000?s.slice(0,2000):JSON.parse(s)}catch{}
    savedErrors();
    const at=kept.findIndex(e=>e.message===message&&e.stack===stack), n=at<0?1:(kept.splice(at,1)[0].n||1)+1;
    kept.push({message,stack,time:new Date().toISOString(),n,info:extra});if(kept.length>MAX)kept.shift();
    // An error in every frame must not write to storage in every frame.
    if(Date.now()-wrote>1000)write();else if(!later)later=setTimeout(write,1000);
  }catch{}
  busy=false;
}

export function watchErrors(info){
  try{
    addEventListener('error',e=>keep(e.error,e.message+(e.filename?` at ${e.filename}:${e.lineno}:${e.colno}`:''),info));
    addEventListener('unhandledrejection',e=>keep(e.reason,'',info));
  }catch{}
}
