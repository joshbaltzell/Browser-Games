// What a silly law looks like on the street, on its own day and hours: lanterns and a band, a paper sign, a stack by Dot's door, notes and Zs. Only drawn. The rules live in economy.mjs.
import * as T from 'three';
import * as E from './economy.mjs';
import {PLACES} from './world.mjs';
const CREAM='#fffaf0',WOOD='#8a5a34',C=['#e2603f','#f0b53a','#2f8a78','#d9546a','#6474b8'];
const pole=(g,x,h)=>{for(const[w,c]of[[17,CREAM],[9,WOOD]]){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x,14);g.lineTo(x,h);g.stroke()}};
const board=(g,x,y,w,h,c)=>{g.fillStyle=CREAM;g.beginPath();g.roundRect(x,y,w,h,18);g.fill();g.fillStyle=c;g.beginPath();g.roundRect(x+7,y+7,w-14,h-14,13);g.fill()};
const words=(g,t,x,y,w,size,c=CREAM)=>{g.fillStyle=c;g.textAlign='center';g.font=`800 ${size}px "Avenir Next","Trebuchet MS",sans-serif`;g.fillText(t,x,y,w)};
// Flags and round lanterns by turns, on a string between two poles.
const lanterns=(g,w,h)=>{pole(g,12,h);pole(g,w-12,h);const Y=u=>20+4*46*u*(1-u);g.strokeStyle=CREAM;g.lineWidth=5;g.beginPath();for(let i=0;i<=30;i++)g.lineTo(12+(w-24)*i/30,Y(i/30));g.stroke();
  const n=13;for(let i=0;i<n;i++){const u=(i+.5)/n,x=12+(w-24)*u,y=Y(u);if(i%2){for(const[r,c]of[[25,CREAM],[20,'#ffcf5a'],[11,'#fff3c4']]){g.fillStyle=c;g.beginPath();g.arc(x,y+26,r,0,7);g.fill()}g.fillStyle=WOOD;g.fillRect(x-9,y-1,18,8)}
    else for(const[e,c]of[[6,CREAM],[0,C[i/2%5|0]]]){g.fillStyle=c;g.beginPath();g.moveTo(x-19-e,y-e/2);g.lineTo(x+19+e,y-e/2);g.lineTo(x,y+42+e*1.5);g.closePath();g.fill()}}};
const pajama=(g,w,h)=>{pole(g,34,h);pole(g,w-34,h);board(g,4,8,w-8,104,'#6474b8');words(g,'PAJAMA DAY',w/2,77,w-40,42);g.fillStyle='#f0d27a';for(const[x,y]of[[26,32],[w-26,32],[26,90],[w-26,90]]){g.beginPath();g.arc(x,y,6,0,7);g.fill()}};
const stack=(g,w,h)=>{const m=w/2;g.strokeStyle=WOOD;g.lineWidth=6;g.beginPath();g.moveTo(m,64);g.lineTo(m,16);g.stroke();board(g,m-46,2,92,46,'#c9503a');words(g,'FREE',m,34,76,25);
  for(let i=0;i<7;i++){const y=h-34-i*13,x=m+[0,3,-3,2,-2,3,0][i];g.fillStyle=CREAM;g.beginPath();g.ellipse(x,y,56,14,0,0,7);g.fill();g.fillStyle=i%2?'#d99a4e':'#e9b872';g.beginPath();g.ellipse(x,y,51,10,0,0,7);g.fill()}
  g.fillStyle='#a85a24';g.beginPath();g.ellipse(m,h-116,34,7,0,0,7);g.fill();g.beginPath();g.roundRect(m+18,h-116,11,40,6);g.fill();g.fillStyle='#ffe58a';g.fillRect(m-11,h-127,22,12);
  g.fillStyle=CREAM;g.beginPath();g.ellipse(m,h-15,70,14,0,0,7);g.fill();g.fillStyle='#2f8a78';g.beginPath();g.ellipse(m,h-17,63,9,0,0,7);g.fill()};
const till=(g,w,h)=>{board(g,2,2,w-4,h-4,'#d9546a');words(g,'SING HERE',w/2,h/2+13,w-34,36)};
let noteMat;const noteG=new T.PlaneGeometry(.75,.75);
function noteTex(){if(noteMat)return noteMat;const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d');const draw=()=>{g.beginPath();g.ellipse(34,72,15,11,-.35,0,7);g.fill();g.stroke();g.beginPath();g.moveTo(47,70);g.lineTo(47,18);g.quadraticCurveTo(66,24,70,42);g.stroke()};
  g.lineCap=g.lineJoin='round';g.strokeStyle=g.fillStyle=CREAM;g.lineWidth=20;draw();g.strokeStyle=g.fillStyle='#d9546a';g.lineWidth=7;draw();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return noteMat=t}
// make(x,y,z,w,h,draw): a flat paper thing, hidden. band: the band that is already in the town's art. zed(x,y,z): one Z drifting up.
export function makeLaws({make,band,scene,getS,puppets,zed,still}){
  const P={party:[make(-8.17,1.75,6.6,8,3.5,lanterns),make(-.43,1.75,6.6,8,3.5,lanterns),band],pajama:[make(-.7,1.6,6.8,3.1,3.2,pajama),make(20.3,3.05,-3.5,2.7,.62,(g,w,h)=>{board(g,2,2,w-4,h-4,'#6474b8');words(g,'PAJAMA DAY',w/2,h/2+13,w-34,36)})],pancakes:[make(4,1.02,-1.2,1.75,2,stack)],sing:[make(-10.9,4.05,-2.9,2.5,.62,till)]};
  for(const m of P.party.slice(0,2)){m.material.emissiveMap=m.material.map;m.material.emissive.set('#ffffff')}
  const on={},notes=[];let wait=0;
  const note=(x,y,z)=>{if(notes.length>14)return;const m=new T.Mesh(noteG,new T.MeshBasicMaterial({map:noteTex(),transparent:true,depthWrite:false,fog:false}));m.renderOrder=6;scene.add(m);notes.push({m,x,y,z,t:0})};
  return{on,
    update(dt,h,night,zoom,fast){const S=getS(),k=S.wild?.k,d=E.dow(S),dry=!E.on(S,'cold');
      on.party=k==='party'&&d===4&&h>=17.5&&h<22.5&&dry;on.pajama=k==='noschool'&&d===2&&h>=8.5&&h<17&&dry;on.pancakes=k==='pancakes'&&d===5&&h>=7&&h<12;on.sing=k==='sing';on.nap=k==='nap'&&h>=14&&h<15;
      for(const q in P)for(const m of P[q])m.visible=!!on[q]&&zoom<.6;for(const m of P.party.slice(0,2))m.material.emissiveIntensity=night*.7;
      if((wait-=dt)<0&&!fast){wait=.55;if(zoom<.32){
        if(on.party)note(2.2+Math.random()*1.6-.8,2.6,7.1);
        if(on.sing||on.nap)for(const q of puppets){const p=S.P[q.id],a=p?.act;if(!a||p.mode!=='at')continue;
          if(on.sing&&a.sing&&!q.hidden&&Math.random()<.7)note(q.pos.x+Math.random()*.8-.2,q.h+.1,q.pos.z+.1);
          if(on.nap&&(a.k==='nap'||a.do==='nap')&&Math.random()<.4)q.hidden?PLACES[p.at]?.x!==undefined&&zed(PLACES[p.at].x+Math.random()*3-1.5,2.6+Math.random(),-3.2):q.inside||zed(q.pos.x+.2,q.h*.9,q.pos.z)}}}
      for(let i=notes.length;i--;){const n=notes[i];n.t+=dt/2;if(n.t>=1){scene.remove(n.m);n.m.material.dispose();notes.splice(i,1);continue}n.m.position.set(n.x+(still()?0:.25*Math.sin(n.t*8)),n.y+n.t*1.5,n.z);n.m.material.opacity=Math.min(1,n.t*6,(1-n.t)*3)}}}}
