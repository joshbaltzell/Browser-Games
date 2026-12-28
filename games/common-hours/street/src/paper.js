// The Alderbank Gazette as a thing you can hold: a broadsheet of two pages, flown in as a roll, opened and turned. The words come from gazette.mjs, by way of ui.js.
import {settings} from './settings.js';
const ROLL=`<svg viewBox="0 0 300 74"><defs><linearGradient id="roll" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfc0a0"/><stop offset=".25" stop-color="#fbf4e2"/><stop offset=".62" stop-color="#eadfc4"/><stop offset="1" stop-color="#a8977a"/></linearGradient></defs>
<rect x="8" y="6" width="284" height="60" rx="16" fill="url(#roll)"/><g fill="#6b5c48" opacity=".5"><rect x="30" y="22" width="84" height="5"/><rect x="30" y="33" width="72" height="3"/><rect x="30" y="40" width="80" height="3"/><rect x="30" y="47" width="60" height="3"/><rect x="190" y="22" width="70" height="4"/><rect x="190" y="32" width="78" height="3"/><rect x="190" y="39" width="64" height="3"/><rect x="190" y="46" width="74" height="3"/></g>
<ellipse cx="286" cy="36" rx="9" ry="30" fill="#d9caa9" stroke="#8d7c61" stroke-width="2"/><path d="M286 14q7 22 0 44q-5-22 0-36q4 14 0 26" fill="none" stroke="#8d7c61" stroke-width="2"/>
<path d="M150 4q8 32 0 64" fill="none" stroke="#c9503a" stroke-width="6"/><path d="M153 34q-26-26-34-8q-2 14 34 8q26-26 34-8q2 14-34 8l-14 22m14-22l16 20" fill="none" stroke="#c9503a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
// Slightly uneven edges. The same every time, so the page does not shiver when it is drawn again.
const edge=(()=>{const n=26,j=i=>(Math.sin(i*12.9898)*43758.5453%1+1)%1*2.4,p=[];for(let i=0;i<=n;i++)p.push(`${(i/n*100).toFixed(1)}% ${j(i).toFixed(1)}px`);for(let i=0;i<=n;i++)p.push(`calc(100% - ${j(i+40).toFixed(1)}px) ${(i/n*100).toFixed(1)}%`);for(let i=n;i>=0;i--)p.push(`${(i/n*100).toFixed(1)}% calc(100% - ${j(i+80).toFixed(1)}px)`);for(let i=n;i>=0;i--)p.push(`${j(i+120).toFixed(1)}px ${(i/n*100).toFixed(1)}%`);return`polygon(${p.join()})`})();
export function paperUI({el,add,sound}){
  let stop=null; // finishes the delivery at once
  const copy=n=>{const c=n.cloneNode(true),a=n.querySelectorAll('canvas');c.querySelectorAll('canvas').forEach((x,i)=>x.getContext('2d').drawImage(a[i],0,0));c.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));return c};
  return{
    get busy(){return!!stop},finish(){stop?.()},
    // One page. head: the masthead, a real heading. parts: what is printed on it.
    page(n,head,dateline,...parts){const s=el('article','broadsheet gazette page'+n);s.style.clipPath=edge;s.setAttribute('aria-label',`Page ${n} of 2`);return add(s,add(el('header','masthead'),head,dateline),add(el('div','columns'),...parts))},
    // The front page fits the sheet. If it does not, the extra story goes first, and then everything on it gets a little smaller, but never the words you read.
    fit(sheet){const b=sheet.querySelector('.mbody'),p=b?.querySelector('.page1');if(!p)return;const L=['trim','lean','tight','tighter','tightest'];p.classList.remove(...L);for(const c of L)if(b.scrollHeight>b.clientHeight+1)p.classList.add(c)},
    // It flies in rolled up, lands, unrolls down to the fold, and the lower half drops open. About 1.4 seconds. Any tap or key finishes it, and does nothing else.
    deliver(sheet,done=()=>{}){const box=sheet.querySelector('.mbody'),page=box?.querySelector('.broadsheet');if(!page||settings.still||!page.animate)return done();
      box.scrollTop=0;const h=box.clientHeight,w=box.clientWidth,half=Math.round(h/2),L=box.offsetLeft,Tp=box.offsetTop,veil=el('div','veil'),roll=el('div','roll'),flap=el('div','flap'),inner=el('div','window'),rest=[...sheet.children].filter(x=>x!==box),runs=[],timers=[];
      roll.innerHTML=ROLL;const rw=Math.min(w,620),rh=rw*74/300*.8;Object.assign(roll.style,{width:rw+'px',left:L+(w-rw)/2+'px',top:Tp-rh/2+'px'});
      Object.assign(flap.style,{left:L+'px',top:Tp+half+'px',width:w+'px',height:h-half+'px'});inner.append(copy(page));inner.style.height=h+'px';inner.style.marginTop=-half+'px';flap.setAttribute('aria-hidden','true');flap.inert=true;flap.append(inner);sheet.append(flap,roll);document.body.append(veil);sheet.inert=true;
      const run=(n,frames,o)=>{const a=n.animate(frames,{fill:'both',...o});runs.push(a);return a},key=e=>{if(e.key==='Tab')return;e.preventDefault();e.stopImmediatePropagation();end()};
      function end(){if(!stop)return;stop=null;timers.forEach(clearTimeout);runs.forEach(a=>a.cancel());veil.remove();roll.remove();flap.remove();sheet.inert=false;removeEventListener('keydown',key,true);done()}
      stop=end;addEventListener('keydown',key,true);veil.onclick=e=>{e.stopPropagation();end()};
      const far=`translate(${-innerWidth*.75}px,${innerHeight*.55}px) rotate(-250deg) scale(.45)`;
      run(roll,[{transform:far,offset:0,easing:'cubic-bezier(.3,.1,.6,1)'},{transform:'translate(0,-34px) rotate(8deg) scale(1.16)',offset:.62,easing:'ease-in'},{transform:'none',offset:.78,easing:'ease-out'},{transform:'translate(0,-12px) rotate(-1.5deg)',offset:.89,easing:'ease-in'},{transform:'none',offset:1}],{duration:600});
      run(box,[{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 50% 0)'}],{delay:600,duration:360,easing:'cubic-bezier(.4,0,.3,1)'});
      run(roll,[{translate:'0 0',scale:'1 1',opacity:1},{translate:`0 ${half-rh*.1}px`,scale:'1 .5',opacity:1,offset:.94},{translate:`0 ${half}px`,scale:'1 .1',opacity:0}],{delay:600,duration:380,easing:'cubic-bezier(.4,0,.3,1)'});
      run(flap,[{transform:'perspective(1100px) rotateX(-92deg)',filter:'brightness(.55)',visibility:'hidden'},{transform:'perspective(1100px) rotateX(-88deg)',filter:'brightness(.6)',visibility:'visible',offset:.02,easing:'cubic-bezier(.45,0,.7,1)'},{transform:'perspective(1100px) rotateX(9deg)',filter:'brightness(1.04)',visibility:'visible',offset:.72,easing:'ease-out'},{transform:'perspective(1100px) rotateX(-3deg)',filter:'brightness(.97)',visibility:'visible',offset:.88},{transform:'none',filter:'none',visibility:'visible'}],{delay:960,duration:440});
      for(const x of rest)run(x,[{opacity:0},{opacity:1}],{delay:1150,duration:250});
      timers.push(setTimeout(()=>sound.play('stamp',.8),440),setTimeout(()=>sound.play('flip',.7),610),setTimeout(()=>sound.play('paper',.9),980),setTimeout(end,1420))},
    // Turning the page: the old one folds over to the edge, and the new one opens from there. draw() puts the new page in.
    turn(sheet,back,draw){sound.play('flip');const now=()=>sheet.querySelector('.broadsheet');if(settings.still||!now()?.animate)return draw();const side=back?'100% 50%':'0 50%',a=back?74:-74;now().style.transformOrigin=side;
      now().animate([{transform:'perspective(1600px)'},{transform:`perspective(1600px) rotateY(${a}deg)`,filter:'brightness(.7)'}],{duration:170,easing:'ease-in'}).onfinish=()=>{draw();const n=now();if(!n)return;n.style.transformOrigin=side;n.animate([{transform:`perspective(1600px) rotateY(${a}deg)`,filter:'brightness(.7)'},{transform:'perspective(1600px)'}],{duration:210,easing:'ease-out'})}}
  }}
