// Follow a dollar: a coin with a face goes along the street from one real payment to the next. Every stop comes from E.dollar(S), so nothing here is made up.
import * as E from './economy.mjs';
import {PLACES} from './world.mjs';
import {dollarLine,DOLLAR} from './wildtext.mjs';
import {settings} from './settings.js';
// Our own coin: gold paper, two eyes, a smile, and a $ for a nose.
export const coinPic=()=>{const s=document.createElement('span');s.className='gold';s.setAttribute('aria-hidden','true');s.innerHTML='<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="23" fill="#fffaf0"/><circle cx="24" cy="24" r="20" fill="#f2bc3d"/><circle cx="24" cy="24" r="16.5" fill="none" stroke="#d08f1f" stroke-width="1.6"/><circle cx="15.5" cy="20" r="2.4" fill="#4a3426"/><circle cx="32.500" cy="20" r="2.4" fill="#4a3426"/><text x="24" y="28" text-anchor="middle" font-family="Avenir Next,Trebuchet MS,sans-serif" font-weight="800" font-size="16" fill="#8a4b12">$</text><path d="M15 29q9 9 18 0" fill="none" stroke="#4a3426" stroke-width="2.4" stroke-linecap="round"/></svg>';return s};
const AWAY=62; // where the street ends: money that leaves town goes this way
export const stops=S=>{try{return(E.dollar?.(S)||[]).filter(d=>dollarLine(d,0,S))}catch(e){return[]}};
// G: the town. u: small helpers from ui.js. shown(on): folds the page away, and brings it back.
export function dollarUI(G,{el,add,btn,pic,shown}){
  const box=el('div','paper'),coin=add(el('div','coin'),coinPic());box.id='dollar';box.hidden=coin.hidden=true;coin.setAttribute('aria-hidden','true');box.setAttribute('role','dialog');box.setAttribute('aria-label',DOLLAR.title);document.body.append(coin,box);
  let list=[],i=0,x=0,to=0,from=0,at=0,raf=0,view=null;
  const where=d=>{const p=PLACES[d.place]?.x??PLACES[G.S.hh[d.to]?.home]?.x;return p??(d.to==='outside'?AWAY:PLACES.hall.x)};
  const LONG=1700,ease=t=>t*t*(3-2*t);
  function frame(now){const u=settings.still?1:Math.min(1,(now-at)/LONG);x=from+(to-from)*ease(u);G.look(x);const[a,b]=G.px(x,1.6+Math.abs(Math.sin(u*Math.PI*4))*.7*(u<1),1);coin.style.transform=`translate(-50%,-50%) translate(${a.toFixed(1)}px,${b.toFixed(1)}px) rotate(${settings.still?0:(14*Math.sin(u*Math.PI*6)).toFixed(0)}deg)`;raf=requestAnimationFrame(frame)}
  function show(){const d=list[i],end=i===list.length-1,who=d.who&&G.S.P[d.who]?d.who:null,dots=el('span','dots');for(let n=0;n<list.length;n++)dots.append(el('i',n===i?'on':''));dots.setAttribute('role','img');dots.setAttribute('aria-label',`Stop ${i+1} of ${list.length}`);
    const line=el('p','line',dollarLine(d,i,G.S));line.setAttribute('role','status');const skip=btn('more',end?'Again':DOLLAR.skip,()=>end?play():stop()),go=btn('primary',end?'Back':'Next',()=>{if(end)return stop();G.sound.play('coin',.5);i++;move();show();box.querySelector('.primary').focus({preventScroll:true})});
    box.replaceChildren(add(el('div','kicker'),el('span','',DOLLAR.title),dots),add(el('div','who'),who?pic(who):coinPic(),line),el('p','quiet',end?DOLLAR.done:list.some(d=>d.what==='tax'||d.from==='town')?DOLLAR.note:''),add(el('div','mgo'),skip,go))}
  function move(){from=x;to=where(list[i]);at=performance.now()}
  function play(){i=0;x=to=from=where(list[0]);at=performance.now()-LONG;show();box.querySelector('.primary').focus({preventScroll:true})}
  function start(){list=stops(G.S);if(!list.length)return;view={z:G.zoom,x:G.x};G.sound.play('coin',.6);shown(true);document.body.classList.add('dollar');box.hidden=coin.hidden=false;G.setZoom(-.05);play();cancelAnimationFrame(raf);raf=requestAnimationFrame(frame)}
  // Back to the same page, or the same spot on the street.
  function stop(){if(box.hidden)return;cancelAnimationFrame(raf);box.hidden=coin.hidden=true;document.body.classList.remove('dollar');G.setZoom(view.z);G.look(view.x);G.sound.play('paper');shown(false)}
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!box.hidden){e.stopImmediatePropagation();stop()}},true);
  return{start,stop,any:()=>stops(G.S).length>0}}
