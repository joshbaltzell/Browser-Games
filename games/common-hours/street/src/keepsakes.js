// Keepsakes: small paper things that the player's choices leave on the street until the chapter ends. Each stands for something that really happened, and keepsake() in wildtext.mjs decides that.
import {keepsake} from './wildtext.mjs';
import {PROGRAMS} from './programs.mjs';
const CREAM='#fffaf0',INK='#5a4334',C=['#e2603f','#f0b53a','#2f8a78','#6474b8','#d9546a'];
// Drawing helpers. g: the canvas. Everything has a cream edge, like the rest of the town.
const card=(g,x,y,w,h,c=CREAM,a=0)=>{g.save();g.translate(x+w/2,y+h/2);g.rotate(a);g.fillStyle=CREAM;g.fillRect(-w/2-4,-h/2-4,w+8,h+8);g.fillStyle=c;g.fillRect(-w/2,-h/2,w,h);g.restore()};
const blob=(g,x,y,r,c,ry=r)=>{for(const[e,f]of[[4,CREAM],[0,c]]){g.fillStyle=f;g.beginPath();g.ellipse(x,y,r+e,ry+e,0,0,7);g.fill()}};
const shape=(g,pts,c)=>{const path=()=>{g.beginPath();pts.forEach(([x,y])=>g.lineTo(x,y));g.closePath()};g.lineJoin='round';path();g.lineWidth=9;g.strokeStyle=CREAM;g.stroke();g.fillStyle=c;g.fill()};
const pen=(g,c,w,...l)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';for(const p of l){g.beginPath();p.forEach(([x,y])=>g.lineTo(x,y));g.stroke()}};
const flags=(g,w,n)=>{pen(g,CREAM,5,[[2,8],[w/2,22],[w-2,8]]);for(let i=0;i<n;i++){const u=(i+.5)/n,x=u*w,y=10+48*u*(1-u);shape(g,[[x-12,y],[x+12,y],[x,y+30]],C[i%5])}};
// Where each one stands: [x, y, z, width, height, drawing]. y is the middle.
const AT={
 care:[16.8,.62,-1.9,2.4,.95,(g,w,h)=>{pen(g,'#b98455',6,[[0,10],[w,10]]);[[8,-.05],[80,.04],[152,-.03]].forEach(([x,a],i)=>{card(g,x,14,56,62,'#fff',a);const X=x+28;if(i===0){g.fillStyle='#f0b53a';g.beginPath();g.arc(X,42,13,0,7);g.fill();pen(g,'#f0b53a',3,...[0,1,2,3,4,5,6,7].map(k=>[[X+Math.cos(k*.785)*17,42+Math.sin(k*.785)*17],[X+Math.cos(k*.785)*23,42+Math.sin(k*.785)*23]]))}else if(i===1){g.fillStyle='#d9546a';g.fillRect(X-14,42,28,24);g.fillStyle='#6474b8';g.beginPath();g.moveTo(X-19,42);g.lineTo(X,24);g.lineTo(X+19,42);g.fill()}else pen(g,'#2f8a78',4,[[X,38],[X,56]],[[X-12,46],[X+12,46]],[[X,56],[X-9,69]],[[X,56],[X+9,69]],[[X-4,30],[X+4,30],[X+4,36],[X-4,36],[X-4,30]])})}],
 cash:[22.4,.42,-2.5,1.3,.72,(g,w,h)=>{shape(g,[[8,34],[w-8,34],[w-16,h-6],[16,h-6]],'#b9603a');[14,40,66].forEach((x,i)=>{card(g,x,8,36,24,'#fff6e0',(i-1)*.12);pen(g,'#c9b18c',2,[[x+2,10],[x+18,22],[x+34,10]])})}],
 jobs:[-27.3,.36,-1.9,.8,.65,(g,w,h)=>{shape(g,[[8,h-8],[w-8,h-8],[w-12,h-18],[12,h-18]],'#7a3b22');shape(g,[[14,h-20],[18,h-36],[36,h-44],[54,h-36],[58,h-20]],'#eab13c');blob(g,36,9,3,'#eab13c')}],
 train:[20.3,.62,-2.05,1.3,1.1,(g,w,h)=>{shape(g,[[30,h-4],[58,30],[86,h-4]],'#b98455');card(g,10,10,w-20,62,'#2f6b57');['#e8b98f','#8a5a3c','#c98d62'].forEach((c,i)=>{const x=32+i*26;g.fillStyle=C[i];g.beginPath();g.arc(x,66,12,Math.PI,0);g.fill();g.fillStyle=c;g.beginPath();g.arc(x,44,9,0,7);g.fill()})}],
 rent:[-16.6,.36,-2.3,.8,.7,(g,w,h)=>{card(g,12,10,46,42,'#6474b8',-.06);g.fillStyle='#fffaf0';g.fillRect(20,18,28,7);g.fillStyle='#f0b53a';g.beginPath();g.arc(35,38,7,0,7);g.fill()}],
 build:[62.6,2.7,-2.4,4.4,.7,(g,w)=>flags(g,w,11)],
 clinic:[-37,.45,-2.1,.75,.85,(g,w,h)=>{g.fillStyle=CREAM;g.beginPath();g.roundRect(8,12,w-16,h-16,12);g.fill();g.fillStyle='#cfe3e6';g.beginPath();g.roundRect(12,18,w-24,h-26,9);g.fill();g.fillStyle='#2f6b57';g.fillRect(14,8,w-28,10);[[24,34],[42,40],[28,54],[44,60]].forEach(([x,y],i)=>{g.fillStyle=C[i];g.beginPath();g.arc(x,y,7,0,7);g.fill()})}],
 center:[-63.6,.75,-2.2,1.5,.9,(g,w,h)=>{[[58,CREAM],[54,'#e2603f'],[44,'#f0b53a'],[34,'#2f8a78'],[24,'#6474b8'],[14,CREAM]].forEach(([r,c])=>{g.fillStyle=c;g.beginPath();g.arc(w/2,h-8,r,Math.PI,0);g.fill()})}],
 elder:[-21.7,.32,-2.2,1,.6,(g,w,h)=>{[24,64].forEach((x,i)=>{blob(g,x+14,30,6,CREAM);shape(g,[[x-14,18],[x+14,18],[x+9,h-12],[x-9,h-12]],i?'#d9546a':'#6474b8');shape(g,[[x-18,h-8],[x+18,h-8],[x+14,h-5],[x-14,h-5]],'#e6d8bd')})}],
 food:[-6.6,.42,-2,1,.85,(g,w,h)=>{shape(g,[[52,40],[62,8],[72,12],[62,42]],'#e8872f');pen(g,'#5f8a45',5,[[66,10],[60,3]],[[66,10],[72,2]]);shape(g,[[10,34],[w-10,34],[w-18,h-8],[18,h-8]],'#c98a4b');pen(g,'#8d6a50',3,[[14,46],[w-14,46]],[[16,58],[w-16,58]])}],
 fare:[7,.38,4.9,1.1,.65,(g,w,h)=>{shape(g,[[8,12],[w-14,12],[w-8,30],[w-8,h-14],[8,h-14]],'#f0b53a');g.fillStyle='#cfe3e6';[16,38,60].forEach(x=>g.fillRect(x,18,15,13));blob(g,26,h-12,6,INK);blob(g,72,h-12,6,INK)}],
 fair:[4.8,2.5,6.7,4,.7,(g,w)=>flags(g,w,10)],
 pancakes:[-4.9,.6,-1.9,1.5,1.1,(g,w,h)=>{for(let i=0;i<7;i++)blob(g,64+(i%3-1)*3,58-i*7,26,i%2?'#e9b872':CREAM,5);shape(g,[[24,58],[106,58],[92,82],[42,82]],'#2f8a78');pen(g,'#8a6a48',6,[[102,64],[130,50]]);blob(g,48,87,7,INK)}],
 jar:[27.8,.4,-2.2,.7,.75,(g,w,h)=>{g.fillStyle=CREAM;g.beginPath();g.roundRect(8,12,w-16,h-16,11);g.fill();g.fillStyle='#d9546a';g.beginPath();g.roundRect(12,24,w-24,h-32,8);g.fill();g.fillStyle='#eab13c';g.fillRect(12,8,w-24,11);card(g,20,32,22,14,CREAM,-.05)}],
 trophy:[-15.9,.42,8.2,.65,.8,(g,w,h)=>{pen(g,'#c98a1d',5,[[12,16],[8,28],[20,36]],[[46,16],[50,28],[38,36]]);shape(g,[[14,10],[44,10],[38,38],[20,38]],'#eab13c');shape(g,[[26,38],[32,38],[32,54],[26,54]],'#c98a1d');shape(g,[[16,55],[42,55],[44,66],[14,66]],'#7a3b22')}]};
// make(x,y,z,w,h,draw): a paper shape in the street, hidden. getS: the town. say(at,text): a note over it.
export function makeKeepsakes({make,getS,say,sound}){
  const all={};let wait=0;
  const label=(k,S)=>{const now=keepsake(k,S);if(now&&(!PROGRAMS[k]||S.prog[k]))return[now,0];const old=PROGRAMS[k]?keepsake('ended',S,k):null;return old?[old,1]:null};
  return{
    // Looked at about once a second: they come and go with real events, not with the frame.
    update(dt,zoom,open){if((wait-=dt)>0)return;wait=.8;const S=getS();for(const k in AT){const l=label(k,S),[x,y,z,w,h,draw]=AT[k];if(!l&&!all[k])continue;const m=all[k]??=make(x,y,z,w,h,draw);m.visible=!!l&&zoom<.5&&!open(x);if(!l)continue;m.userData.label=l[0];if(m.userData.old!==l[1]){m.userData.old=l[1];m.material.color.set(l[1]?'#cdc3b0':'#ffffff')}}},
    soon(){wait=0},
    // True if the tap was on one of them.
    tap(near){for(const k in all){const m=all[k];if(m.visible&&near(m.position.x,m.position.y,m.position.z)<32){sound.play('paper');say(m,m.userData.label);return true}}return false},
    get list(){return Object.fromEntries(Object.entries(all).filter(([,m])=>m.visible).map(([k,m])=>[k,m.userData.label]))}}}
