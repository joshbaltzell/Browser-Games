// The Alderbank Gazette as a thing you can hold: a broadsheet of two pages, side by side where there is room and one at a time where there is not, thrown in at the door, opened and turned. The words come from gazette.mjs, by way of ui.js.
import {settings} from './settings.js';
const ROLL=`<svg viewBox="0 0 300 74"><defs><linearGradient id="roll" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfc0a0"/><stop offset=".25" stop-color="#fbf4e2"/><stop offset=".62" stop-color="#eadfc4"/><stop offset="1" stop-color="#a8977a"/></linearGradient></defs>
<rect x="8" y="6" width="284" height="60" rx="16" fill="url(#roll)"/><g fill="#6b5c48" opacity=".5"><rect x="30" y="22" width="84" height="5"/><rect x="30" y="33" width="72" height="3"/><rect x="30" y="40" width="80" height="3"/><rect x="30" y="47" width="60" height="3"/><rect x="190" y="22" width="70" height="4"/><rect x="190" y="32" width="78" height="3"/><rect x="190" y="39" width="64" height="3"/><rect x="190" y="46" width="74" height="3"/></g>
<ellipse cx="286" cy="36" rx="9" ry="30" fill="#d9caa9" stroke="#8d7c61" stroke-width="2"/><path d="M286 14q7 22 0 44q-5-22 0-36q4 14 0 26" fill="none" stroke="#8d7c61" stroke-width="2"/>
<path d="M150 4q8 32 0 64" fill="none" stroke="#c9503a" stroke-width="6"/><path d="M153 34q-26-26-34-8q-2 14 34 8q26-26 34-8q2 14-34 8l-14 22m14-22l16 20" fill="none" stroke="#c9503a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
// Slightly uneven edges, and a straight one at the fold: the right side of page 1, the left side of page 2. The same every time, so the page does not shiver when it is drawn again.
const edge=page=>{const n=26,j=i=>(Math.sin(i*12.9898)*43758.5453%1+1)%1*2.4,p=[];for(let i=0;i<=n;i++)p.push(`${(i/n*100).toFixed(1)}% ${j(i).toFixed(1)}px`);if(page===1)p.push('100% 100%');else for(let i=0;i<=n;i++)p.push(`calc(100% - ${j(i+40).toFixed(1)}px) ${(i/n*100).toFixed(1)}%`);for(let i=n;i>=0;i--)p.push(`${(i/n*100).toFixed(1)}% calc(100% - ${j(i+80).toFixed(1)}px)`);if(page===2)p.push('0 0');else for(let i=n;i>=0;i--)p.push(`${j(i+120).toFixed(1)}px ${(i/n*100).toFixed(1)}%`);return`polygon(${p.join()})`};
export function paperUI({el,add,sound}){
  let stop=null; // finishes the delivery at once
  // The outside of the folded paper: its name, and gray lines where the words are.
  const outside=page=>{const s=el('div','shut'),shot=el('div','shot'),a=page.querySelector('.photo canvas'),c=a?.cloneNode();if(c){c.getContext('2d').drawImage(a,0,0);shot.append(c)}s.setAttribute('aria-hidden','true');return add(s,el('b','','The Alderbank Gazette'),shot,add(el('div','lines'),el('i'),el('i'),el('i')))};
  return{
    get busy(){return!!stop},finish(){stop?.()},
    // Is there room for both pages side by side? Bigger words need more of it.
    wide(){const z=settings.big?1.15:1;return innerWidth/z>=1000&&innerHeight/z>=640},
    // One page. head: the masthead, a real heading. parts: what is printed on it.
    page(n,head,dateline,...parts){const s=el('article','broadsheet gazette page'+n);s.style.clipPath=edge(n);s.setAttribute('aria-label',`Page ${n} of 2`);return add(s,add(el('header','masthead'),head,dateline),add(el('div','columns'),...parts))},
    // The front page fits the sheet. If it does not, the extra story goes first, and then everything on it gets a little smaller, but never the words you read.
    fit(sheet){const b=sheet.querySelector('.mbody'),p=b?.querySelector('.page1'),L=['trim','lean','tight','tighter','tightest'];if(sheet.hasAttribute('data-two'))return this.spread(b);if(!p)return;p.classList.remove(...L);for(const c of L)if(b.scrollHeight>b.clientHeight+1)p.classList.add(c)},
    // Two pages side by side. The lines move closer and a story may move to the front page. Then spare items go, one kind at a time, and only the ones that make room. If all of it fits, the words and then the picture grow into the space that is left.
    spread(b){const P=[...b?.querySelectorAll('.broadsheet')||[]];if(P.length<2||b.querySelector('details[open]'))return;const[one,two]=P,tall=p=>p.querySelector('.columns').scrollHeight,over=p=>tall(p)>p.querySelector('.columns').clientHeight+1,set=(k,v)=>b.style.setProperty(k,v+'px'),grow=(k,from,to,by,l)=>{let v=from;for(;v+by<=to;v+=by){set(k,v+by);if(l.some(over))break}set(k,v)},
        cut=(p,l)=>{for(const c of l)if(over(p)){const h=tall(p);p.classList.add(c);if(tall(p)>=h)p.classList.remove(c)}if(over(p))p.classList.add(...l)},tale=b.querySelector('.brief'),aside=one.querySelector('.aside'),after=two.querySelector('.letters'),L=['tight','lean','nosky','tighter','fewer','bare','row4'],back=(p,l)=>{for(const c of l)if(p.classList.contains(c)){p.classList.remove(c);if(over(p))p.classList.add(c)}};
      b.querySelectorAll('.top').forEach(x=>x.classList.remove('top'));P.forEach(p=>p.classList.remove(...L,'flow','brisk','rest'));two.querySelectorAll('.ad').forEach(x=>x.classList.remove('gone','broad'));if(tale)after?.after(tale);set('--fs',16);set('--ph',150);set('--pad',5);cut(one,['tight','lean','flow','tighter']);cut(two,['tight']);
      if(over(two)&&tale){const was=one.className;one.classList.add('tight','lean');aside.append(tale);if(over(one)){after.after(tale);one.className=was}}
      cut(two,[...L.slice(1),'brisk','rest']);for(const x of[...two.querySelectorAll('.small .ad')].reverse())if(over(two))x.classList.add('gone');back(two,['rest','brisk','bare','row4','tighter','lean','nosky']);back(one,['tighter','flow','lean','tight']);if(!P.some(p=>over(p)||p.classList.contains('tighter')))grow('--fs',16,23,.5,P);if(!over(one))grow('--ph',150,380,10,[one]);else for(let v=140;v>=100&&over(one);v-=10)set('--ph',v);if(!over(two))grow('--pad',5,15,1,[two]);
      // When the programs on page 1 are not said again, the heading says so.
      {const h=two.querySelector('.how h3');if(h){h.dataset.all??=h.textContent;h.textContent=two.classList.contains('rest')?h.dataset.all.replace(/, in full$/,': the rest'):h.dataset.all}}
      // Two boxes left over in a row of three: the last one takes the empty place.
      {const A=[...two.querySelectorAll('.classified .ad')].filter(x=>x.getClientRects().length),n=getComputedStyle(two.querySelector('.classified')).gridTemplateColumns.split(' ').length;if(n===3&&A.length%3===2)A.at(-1).classList.add('broad')}
      // No rule above a story that starts the second column.
      const S=[...two.querySelectorAll('.stories>section')];S.find((x,i)=>i&&x.offsetLeft>S[0].offsetLeft+9)?.classList.add('top')},
    // The paper is thrown in, lands with a thump, and opens. About 1.4 seconds. Any tap or key finishes it, and does nothing else.
    deliver(sheet,done=()=>{}){const box=sheet.querySelector('.mbody'),page=box?.querySelector('.broadsheet');if(!page||settings.still||!page.animate)return done();
      box.scrollTop=0;const two=box.querySelector('.page2')&&sheet.hasAttribute('data-two'),veil=el('div','veil'),rest=[...sheet.children].filter(x=>x!==box),runs=[],timers=[],far=`translate(${-innerWidth*.75}px,${innerHeight*.55}px) rotate(-250deg) scale(.45)`;let thing;
      document.body.append(veil);sheet.inert=true;
      const run=(n,frames,o)=>{const a=n.animate(frames,{fill:'both',...o});runs.push(a);return a},key=e=>{if(e.key==='Tab')return;e.preventDefault();e.stopImmediatePropagation();end()};
      function end(){if(!stop)return;stop=null;timers.forEach(clearTimeout);runs.forEach(a=>a.cancel());veil.remove();thing.remove();box.classList.remove('opening');sheet.inert=false;removeEventListener('keydown',key,true);done()}
      stop=end;addEventListener('keydown',key,true);veil.onclick=e=>{e.stopPropagation();end()};
      if(two){ // folded shut on the fold between the pages, and opened like a book: the cover swings over to the left and is page 1 on its other side
        const mid=`translateX(${-box.clientWidth/4}px)`,p3='perspective(2400px) ';thing=outside(page);box.classList.add('opening');box.append(thing);
        run(box,[{transform:`${mid} ${far}`,easing:'cubic-bezier(.3,.1,.6,1)'},{transform:`${mid} translate(0,-30px) rotate(5deg) scale(1.08)`,offset:.33,easing:'ease-in'},{transform:mid,offset:.42},{transform:mid,offset:.47,easing:'cubic-bezier(.45,0,.3,1)'},{transform:'translateX(0)'}],{duration:1330});
        run(thing,[{transform:p3+'rotateY(0deg)',filter:'none',visibility:'visible'},{transform:p3+'rotateY(-90deg)',filter:'brightness(.62)',visibility:'visible',offset:.999},{transform:p3+'rotateY(-90deg)',visibility:'hidden'}],{delay:640,duration:340,easing:'cubic-bezier(.5,0,.9,.6)'});
        run(page,[{transform:p3+'rotateY(90deg)',filter:'brightness(.62)',visibility:'hidden'},{transform:p3+'rotateY(89deg)',filter:'brightness(.62)',visibility:'visible',offset:.01,easing:'cubic-bezier(.1,.4,.4,1)'},{transform:p3+'rotateY(-5deg)',filter:'brightness(1.03)',visibility:'visible',offset:.8,easing:'ease-in-out'},{transform:p3+'rotateY(0deg)',filter:'none',visibility:'visible'}],{delay:980,duration:420})}
      else{ // rolled up, and unrolled in one go from the top to the bottom
        const h=box.clientHeight,w=box.clientWidth,rw=Math.min(w,620),rh=rw*74/300*.8;thing=el('div','roll');thing.innerHTML=ROLL;Object.assign(thing.style,{width:rw+'px',left:box.offsetLeft+(w-rw)/2+'px',top:box.offsetTop-rh/2+'px'});sheet.append(thing);
        run(thing,[{transform:far,offset:0,easing:'cubic-bezier(.3,.1,.6,1)'},{transform:'translate(0,-34px) rotate(8deg) scale(1.16)',offset:.62,easing:'ease-in'},{transform:'none',offset:.78,easing:'ease-out'},{transform:'translate(0,-12px) rotate(-1.5deg)',offset:.89,easing:'ease-in'},{transform:'none',offset:1}],{duration:600});
        const o={delay:600,duration:780,easing:'cubic-bezier(.45,0,.3,1)'};run(box,[{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 0% 0)'}],o);
        run(thing,[{translate:'0 0',scale:'1 1',opacity:1},{translate:`0 ${h*.92}px`,scale:'1 .4',opacity:1,offset:.92},{translate:`0 ${h}px`,scale:'1 .1',opacity:0}],o)}
      for(const x of rest)run(x,[{opacity:0},{opacity:1}],{delay:1150,duration:250});
      timers.push(setTimeout(()=>sound.play('stamp',.8),two?540:440),setTimeout(()=>sound.play('flip',.7),two?660:610),setTimeout(()=>sound.play('paper',.9),980),setTimeout(end,1420))},
    // Turning the page: the old one folds over to the edge, and the new one opens from there. draw() puts the new page in.
    turn(sheet,back,draw){sound.play('flip');const now=()=>sheet.querySelector('.broadsheet');if(settings.still||!now()?.animate)return draw();const side=back?'100% 50%':'0 50%',a=back?74:-74;now().style.transformOrigin=side;
      now().animate([{transform:'perspective(1600px)'},{transform:`perspective(1600px) rotateY(${a}deg)`,filter:'brightness(.7)'}],{duration:170,easing:'ease-in'}).onfinish=()=>{draw();const n=now();if(!n)return;n.style.transformOrigin=side;n.animate([{transform:`perspective(1600px) rotateY(${a}deg)`,filter:'brightness(.7)'},{transform:'perspective(1600px)'}],{duration:210,easing:'ease-out'})}}
  }}
