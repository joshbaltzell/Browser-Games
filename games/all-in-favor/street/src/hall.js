// The inside of the town hall, where every meeting happens: wooden walls, tall windows, benches on steps, a council table and a lectern.
// It is built from shapes and pictures the street already has, far to the west of the street, so the two are never in one view.
import * as T from 'three';
import {contact} from './scenery.js';
export const HX=-600;
const SEATS=7,ROWS=7,DX=1.24,DZ=1.4,STEP=.68,BENCH=.5,X0=-4.6,Z0=3.4;
const at=(r,c)=>[X0+c*DX+(r%2)*.42,r*STEP,Z0-r*DZ];
// How far the seat of each sitting picture is above its feet, as a share of the standing height. Measured from the pictures.
const SIT={nora:.202,kit:.179,len:.186,jo:.204,mika:.195,dot:.162,ray:.192,alma:.181,fay:.182,pip:.199,sol:.2,bruno:.144,priya:.183,tess:.2,walt:.172,inez:.159,theo:.158,mina:.183,ruth:.135,omar:.175,gus:.177,cal:.171,lena:.177,abe:.182,kit2:.174,pip2:.205,sol2:.206,rosa:.175,ivy:.136,bo:.054,kit3:.154,hugo:.088,zuri:.132,birdy:.063,greta:.152,ezra:.154,sven:.132,cleo:.098,tariq:.13,ike:.085,marge:.116,vito:.137,pearl:.121,edie:.098,otto:.131,quinn:.154,uma:.118,hana:.135,kofi:.1,wren:.186,nils:.119,bex:.118,yusuf:.062,luz:.183};
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
const tex=c=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
// Boards with a little grain. n: how many across the tile.
function boards(base,line,n,flat){const N=512,[c,g]=canvas(N,N),w=N/n;for(let i=0;i<n;i++){const v=(rnd()-.5)*18;g.fillStyle=base.replace(/\d+/g,d=>Math.max(0,Math.min(255,+d+v|0)));g.fillRect(i*w,0,w,N);g.lineWidth=1.4;for(let k=0;k<7;k++){const x=i*w+4+rnd()*(w-8);g.strokeStyle=`rgba(70,40,15,${.05+rnd()*.1})`;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+rnd()*8-4,N*.3,x+rnd()*8-4,N*.7,x,N);g.stroke()}g.fillStyle=line;g.fillRect(i*w,0,3,N);g.fillStyle='rgba(255,246,224,.35)';g.fillRect(i*w+3,0,2,N)}
  const t=tex(c);t.wrapS=t.wrapT=T.RepeatWrapping;if(flat){t.center.set(.5,.5);t.rotation=Math.PI/2}return t}
export function makeHall({scene,art,sky,LEAF}){
  const g=new T.Group();g.position.x=HX;g.visible=false;scene.add(g);
  const mat=(o)=>new T.MeshLambertMaterial(o),wood=mat({color:'#b9814c'}),dark=mat({color:'#8d5b34'}),pale=mat({color:'#f3e4c4'}),cloth=mat({color:'#2f6b57'}),red=mat({color:'#b5532b'}),paper=mat({color:'#fffaf0'});
  const box=(m,w,h,d,x,y,z)=>{const b=new T.Mesh(new T.BoxGeometry(w,h,d),m);b.position.set(x,y+h/2,z);b.castShadow=b.receiveShadow=true;g.add(b);return b};
  const tiled=(t,x,y)=>{const u=t.clone();u.repeat.set(x,y);u.needsUpdate=true;return mat({map:u})};
  const plane=(m,w,h,x,y,z)=>{const p=new T.Mesh(new T.PlaneGeometry(w,h),m);p.position.set(x,y,z);p.receiveShadow=true;g.add(p);return p};
  const draw=(w,h,x,y,z,f,basic)=>{const[c,q]=canvas(Math.round(w*90),Math.round(h*90));f(q,c.width,c.height);const t=tex(c),m=new(basic?T.MeshBasicMaterial:T.MeshLambertMaterial)({map:t,alphaTest:.4,side:T.DoubleSide,...(basic?{fog:false}:{})}),p=plane(m,w,h,x,y,z);p.userData={c,q,t};return p};
  // Walls: boards below, painted boards above, a cream rail between them, and beams overhead.
  const WZ=-6.5,low=boards('rgb(190,132,78)','rgba(80,45,20,.55)',8),high=boards('rgb(238,216,172)','rgba(150,110,60,.32)',8);
  plane(tiled(high,16,6),90,34,0,20.9,WZ);plane(tiled(low,16,1),90,6.1,0,3.05,WZ+.06);box(pale,90,.28,.24,0,6,WZ+.1);box(dark,90,.55,.5,0,12.95,WZ+.3);
  for(const x of[-6.2,-2.15,1.75,5.55,9.7])box(dark,.34,6.95,.3,x,6.2,WZ+.12);
  const floor=plane(tiled(boards('rgb(206,158,104)','rgba(80,45,20,.5)',6,true),9,14),90,140,0,0,58);floor.rotation.x=-Math.PI/2;
  // The windows. What they show is drawn again when the hour or the season changes.
  const WIN=[-4.1,-.2,3.7].map(x=>{box(pale,3.4,.2,.6,x,7.2,WZ+.3);return draw(3.1,4.6,x,9.7,WZ+.14,()=>{},true)});let shown='';
  function windows(hour,season,cold){const k=[season,Math.round(hour*2),cold>.3].join();if(k===shown)return;shown=k;const n=hour<6.5||hour>19;
    WIN.forEach((m,i)=>{const{c,q,t}=m.userData,W=c.width,H=c.height,white=cold>.3||season==='Winter';q.clearRect(0,0,W,H);q.save();q.beginPath();q.roundRect(14,14,W-28,H-14,[W/2,W/2,4,4]);q.fillStyle='#f6ecd6';q.fill();q.restore();
      q.save();q.beginPath();q.roundRect(30,30,W-60,H-46,[W/2,W/2,2,2]);q.clip();q.drawImage(sky,0,0,2,128,0,0,W,H);
      const pic=(name,h,x,y)=>{const a=art(name);if(a){const[im,X,Y,w,hh]=a,wd=h*w/hh;q.drawImage(im,X,Y,w,hh,x-wd/2,y-h,wd,h)}};
      if(n){pic(i===2?'moon':'star',i===2?90:26,W*.62,H*.3);pic('star',22,W*.3,H*.42)}
      q.fillStyle=white?'#e8eef3':{Spring:'#a5c878',Summer:'#8bb35f',Autumn:'#c2ad5c'}[season];q.beginPath();q.ellipse(W*(.2+.3*i),H*1.02,W*1.1,H*.24,0,0,7);q.fill();
      if(n){q.fillStyle='#1f2a5788';q.fillRect(0,0,W,H)}pic(LEAF[season][i],H*.62,W*(.36+.14*i),H*.97);pic(['house1','house2','house3'][i],H*.3,W*(.82-.12*i),H*.99);if(n){q.fillStyle='#1f2a5744';q.fillRect(0,0,W,H)}
      if(white){q.fillStyle='#ffffff';for(let j=0;j<46;j++){q.beginPath();q.arc((j*73+i*31)%W,(j*127+i*57)%H,1.6+j%3,0,7);q.fill()}q.beginPath();q.ellipse(W/2,H-14,W/2,20,0,0,7);q.fill()}
      q.restore();q.fillStyle='#f6ecd6';q.fillRect(W/2-5,30,10,H);q.fillRect(30,H*.36,W-60,9);q.fillRect(30,H*.68,W-60,9);q.fillRect(14,H-16,W-28,16);t.needsUpdate=true})}
  // The town banner and the bunting.
  draw(3.5,2.8,7.62,9.2,WZ+.2,(q,w,h)=>{const edge=(o)=>{q.beginPath();q.moveTo(o,o);q.lineTo(w-o,o);q.lineTo(w-o,h*.74);q.lineTo(w/2,h-o*1.6);q.lineTo(o,h*.74);q.closePath()};edge(4);q.fillStyle='#f6ecd6';q.fill();edge(15);q.fillStyle='#2f6b57';q.fill();q.fillStyle='#fffaf0';q.textAlign='center';q.font='800 42px "Avenir Next","Trebuchet MS",sans-serif';q.fillText('ALDERBANK',w/2,h*.31);q.font='700 27px "Avenir Next","Trebuchet MS",sans-serif';q.fillText('Town meeting',w/2,h*.46);q.fillStyle='#e8b84a';for(const s of[-1,0,1]){q.beginPath();q.ellipse(w/2+s*26,h*.66,11,24,s*.6,0,7);q.fill()}});
  draw(16.4,1.5,1.75,12.2,WZ+.62,(q,w,h)=>{const col=['#d9546a','#e8b84a','#2f6b57','#56659f','#d98a4f'],Y=x=>10+34*Math.sin((x/w*4%1)*Math.PI);q.strokeStyle='#f6ecd6';q.lineWidth=5;q.beginPath();for(let x=0;x<=w;x+=8)q.lineTo(x,Y(x));q.stroke();for(let i=0;i<34;i++){const x=(i+.5)*w/34,y=Y(x);for(const[o,f]of[[5,'#f6ecd6'],[0,col[i%5]]]){q.fillStyle=f;q.beginPath();q.moveTo(x-19-o,y-1);q.lineTo(x+19+o,y-1);q.lineTo(x,y+54+o*1.6);q.fill()}}});
  // Steps with a bench on each. The front bench is one seat shorter, so there is room for a wheelchair.
  const len=SEATS*DX+.7,mid=X0+(SEATS-1)*DX/2+.2;
  for(let r=0;r<ROWS;r++){const[,y,z]=at(r,0),L=r?len:len-DX,x=r?mid:mid+DX/2;if(r){box(dark,len+.5,STEP,z+.8-WZ,mid,y-STEP,(z+.8+WZ)/2).material=r%2?wood:dark;box(pale,len+.5,.07,.1,mid,y-.07,z+.78)}
    box(wood,L,.1,.62,x,y+BENCH-.1,z-.3);box(dark,L-.4,BENCH-.1,.08,x,y,z-.14);box(wood,L,.5,.08,x,y+.86,z-.62);box(pale,L,.06,.1,x,y+1.34,z-.62)}
  // The front of the room: a low stage, a lectern, and the council table behind it.
  const FX=6.75,TOP=.28;box(wood,4.6,TOP,4.6,FX,0,2.6);box(pale,4.6,.07,.1,FX,TOP-.05,4.92);
  box(cloth,4,1.25,1.3,FX,TOP,.9);box(paper,4.2,.09,1.45,FX,TOP+1.25,.9);draw(4,.5,FX,TOP+1.05,1.6,(q,w,h)=>{q.fillStyle='#fffaf0';for(let x=0;x<w;x+=36){q.beginPath();q.moveTo(x,0);q.lineTo(x+36,0);q.lineTo(x+18,h*.62);q.fill()}});
  for(const[x,c]of[[-1.3,paper],[.2,paper]]){const p=box(c,.6,.03,.4,FX+x,TOP+1.34,1.05);p.rotation.y=.3*x}box(dark,.5,.14,.2,FX+1.35,TOP+1.34,1.1);box(dark,.09,.5,.09,FX+1.35,TOP+1.4,1.1).rotation.z=-1;
  box(dark,.9,1.25,.5,FX,TOP,3.5);box(wood,1.25,.12,.75,FX,TOP+1.25,3.5).rotation.x=.22;draw(.62,.62,FX,TOP+.68,3.77,(q,w,h)=>{q.fillStyle='#f6ecd6';q.beginPath();q.arc(w/2,h/2,w/2-1,0,7);q.fill();q.fillStyle='#e8b84a';q.beginPath();q.arc(w/2,h/2,w/2-7,0,7);q.fill();q.fillStyle='#7a3b22';q.font='800 34px Georgia,serif';q.textAlign='center';q.fillText('A',w/2,h/2+12)});
  // Paper lanterns, lit after dark.
  const lamps=[-2.15,1.75].map(x=>{const m=new T.MeshBasicMaterial({color:'#fff3d6',fog:false}),s=new T.Mesh(new T.SphereGeometry(.42,18,12),m);s.scale.y=.82;s.position.set(x,10.8,WZ+1);g.add(s);box(dark,.05,3.4,.05,x,11.1,WZ+1).castShadow=false;return m});
  // A cushion for each seat that needs one, so that nobody hovers over the wood.
  const pads=[],padM=[red,cloth,mat({color:'#56659f'}),mat({color:'#e8b84a'})];
  const hall={on:false,g,HX,BENCH,TOP,
    show(on){this.on=g.visible=on},
    // list: {id, base, h, first, chair} for everyone in town. talk: who speaks. Returns a place for each id, or null when the room is full.
    seat(list,talk){for(const p of pads)g.remove(p);pads.length=0;const out={},rest=[];let up=0;
      for(const p of list){const i=talk.indexOf(p.id);if(i>=0&&i<2)out[p.id]={kind:'talk',n:i,x:FX+(i?1.5:-1.5),y:TOP,z:3.7,face:i?-1:1};else if(p.chair)out[p.id]={kind:'chair',x:X0-.1,y:0,z:Z0,face:1};else rest.push(p)}
      const free=[];for(let r=0;r<ROWS;r++)for(const c of[3,2,4,1,5,6,0])if(r||c)free.push([r,c]);
      rest.sort((a,b)=>(a.h-(a.first?.45:0))-(b.h-(b.first?.45:0)));
      for(const p of rest){const s=free.shift();if(!s){out[p.id]=up<3?{kind:'stand',x:5.3+1.15*up,y:0,z:-2.6-.25*(up++%2),face:-1}:null;continue}const[x,y,z]=at(...s),seat=(SIT[p.base]??.15)*p.h,gap=seat-BENCH;
        if(gap>.015){const m=box(padM[(s[0]+s[1])%4],.95,gap,.5,x-.12,y+BENCH,z-.3);pads.push(m)}out[p.id]={kind:'sit',x,y:y+Math.max(0,-gap),z,floor:y,top:y+BENCH+Math.max(0,gap),seat,face:1}}
      return out},
    // The pigeon's place: the sill of the middle window.
    sill:[HX+.6,7.4,WZ+.65],
    update(hour,n,season,cold){if(!this.on)return;windows(hour,season,cold);for(const m of lamps)m.color.set('#f3e6c6').lerp(new T.Color('#ffd98a'),n)},
    // The camera: the whole room, in the part of the screen that the card leaves free. In a narrow strip it looks at the people and leaves out the top of the wall. box: {x,y,w,h} in pixels.
    frame(cam,b){const k=2*Math.tan(cam.fov*Math.PI/360),W=innerWidth,H=innerHeight,vis=15.6*b.h/b.w,tall=Math.max(8.4,Math.min(13.9,vis*1.08)),d=Math.max(15.6*H/(k*b.w),tall*H/(k*b.h)),y=tall/2-1.05+Math.max(0,vis-tall)*.3;cam.position.set(HX+1.7,y+d*.19,d);cam.lookAt(HX+1.7,y,0);cam.setViewOffset(W,H,W/2-(b.x+b.w/2),H/2-(b.y+b.h/2),W,H);return d}};
  return hall}
