// Everything the cutouts stand on and in: paper textures, contact shadows, lamp light, plants, fields, haze.
// Decoration only. It uses its own fixed random numbers and never touches the simulation.
import * as T from 'three';
let seed=7; const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647}, R=(a,b)=>a+rnd()*(b-a);
const canvas=(w,h=w)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
const tex=(c,wrap)=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(wrap)t.wrapS=t.wrapT=T.RepeatWrapping;return t};

// Pale tiles that multiply a flat color, so the seasons can still recolor everything. SIZE is world units per tile.
export const SIZE={felt:9,grass:9,paver:4.8,road:7,rows:5,water:12};
const made={};
export function grain(kind){
  if(made[kind])return made[kind];
  const N=512,[c,g]=canvas(N);g.fillStyle='#ffffff';g.fillRect(0,0,N,N);
  const wrap=(x,y,r,f)=>{for(const a of[-N,0,N])for(const b of[-N,0,N])if(x+a>-r&&x+a<N+r&&y+b>-r&&y+b<N+r){g.save();g.translate(x+a,y+b);f();g.restore()}};
  const blot=(n,r0,r1,o)=>{for(let i=0;i<n;i++){const r=R(r0,r1),d=rnd()<.5?'0,0,0':'255,255,255';wrap(rnd()*N,rnd()*N,r,()=>{const q=g.createRadialGradient(0,0,0,0,0,r);q.addColorStop(0,`rgba(${d},${o})`);q.addColorStop(1,`rgba(${d},0)`);g.fillStyle=q;g.fillRect(-r,-r,2*r,2*r)})}};
  const fibres=(n,l,o,up)=>{g.lineCap='round';for(let i=0;i<n;i++){const a=up?-Math.PI/2+R(-.5,.5):R(0,7),k=R(l*.4,l),b=R(-.6,.6);g.strokeStyle=`rgba(${rnd()<.55?'40,30,10':'255,255,255'},${R(.3,1)*o})`;g.lineWidth=R(.8,up?3:1.8);wrap(rnd()*N,rnd()*N,k,()=>{g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(Math.cos(a+b)*k*.5,Math.sin(a+b)*k*.5,Math.cos(a)*k,Math.sin(a)*k);g.stroke()})}};
  if(kind==='felt'){fibres(2600,20,.13)}
  if(kind==='grass'){blot(40,30,80,.035);fibres(1500,14,.1);fibres(420,16,.22,true)}
  if(kind==='road'){blot(22,40,150,.07);for(let i=0;i<4200;i++){g.fillStyle=`rgba(${rnd()<.5?'0,0,0':'255,255,255'},${R(.05,.22)})`;g.fillRect(rnd()*N,rnd()*N,R(1,3),R(1,3))}}
  if(kind==='paver'){const h=N/6;g.fillStyle='#d2cabb';g.fillRect(0,0,N,N);for(let r=0;r<6;r++){const w=N/4;for(let i=0;i<4;i++){const v=R(228,255)|0;g.fillStyle=`rgb(${v},${v-2},${v-6})`;wrap(i*w+(r%2)*w/2+w/2,r*h+h/2,w,()=>{g.beginPath();g.roundRect(-w/2+2.5,-h/2+2.5,w-5,h-5,9);g.fill()})}}fibres(1200,12,.12)}
  if(kind==='rows'){for(let i=0;i<8;i++){const y=i*N/8;g.fillStyle='rgba(60,40,10,.2)';g.fillRect(0,y,N,20);g.fillStyle='rgba(255,255,255,.45)';g.fillRect(0,y+22,N,9)}fibres(1800,16,.2)}
  if(kind==='water'){blot(24,60,160,.09);g.lineCap='round';for(let i=0;i<70;i++){const w=R(16,60);g.strokeStyle=`rgba(255,255,255,${R(.25,.8)})`;g.lineWidth=R(2,4);wrap(rnd()*N,rnd()*N,w,()=>{g.beginPath();g.moveTo(-w/2,0);g.quadraticCurveTo(0,-7,w/2,0);g.stroke()})}}
  return made[kind]=tex(c,true);
}

// A soft dark smudge where paper meets ground.
let blobM;const blobG=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
export function contact(parent,w,d=1.1,z=.12){
  if(!blobM){const[c,g]=canvas(128),q=g.createRadialGradient(64,64,4,64,64,64);q.addColorStop(0,'rgba(48,30,34,.62)');q.addColorStop(.5,'rgba(48,30,34,.3)');q.addColorStop(1,'rgba(48,30,34,0)');g.fillStyle=q;g.fillRect(0,0,128,128);blobM=new T.MeshBasicMaterial({map:tex(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})}
  const m=new T.Mesh(blobG,blobM);m.scale.set(w*1.12,1,d);m.position.set(0,.075,z);m.renderOrder=1;parent.add(m);return m;
}

// Lamplight: a pool on the pavement and a glow round the lantern.
let poolM,haloM;
export function lamplight(lamp,h){
  if(!poolM){const mk=(a,b)=>{const[c,g]=canvas(128),q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,a);q.addColorStop(.35,b);q.addColorStop(1,'rgba(0,0,0,1)');g.fillStyle=q;g.fillRect(0,0,128,128);return new T.MeshBasicMaterial({map:tex(c),transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0,fog:false})};poolM=mk('#c98a3c','#7a4a1c');haloM=mk('#ffd68a','#6e4417')}
  const p=new T.Mesh(blobG,poolM);p.scale.set(8.5,1,6);p.position.set(0,.09,.9);p.renderOrder=2;const q=new T.Mesh(new T.PlaneGeometry(3.4,3.4),haloM);q.position.set(0,h*.77,.12);q.renderOrder=3;lamp.add(p,q);
}

const inst=(geo,mat,list,scene,put)=>{const m=new T.InstancedMesh(geo,mat,list.length),o=new T.Object3D();list.forEach((v,i)=>{o.position.set(0,0,0);o.rotation.set(0,0,0);o.scale.set(1,1,1);put(o,v,i,m);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.frustumCulled=false;m.receiveShadow=true;scene.add(m);return m};
export function makeScenery({scene,colour,taken}){
  const out={};
  // A shape lying on the ground, from [x,z] points.
  const lay=(pts,c,kind,y)=>{const s=new T.Shape(pts.map(([x,z])=>new T.Vector2(x,-z))),m=new T.Mesh(new T.ShapeGeometry(s),colour(c,kind));m.rotation.x=-Math.PI/2;m.position.y=y;m.receiveShadow=true;scene.add(m);return m};
  const oval=(x,z,a,b,w=0)=>Array.from({length:44},(_,i)=>{const t=i/44*Math.PI*2,k=1+w*Math.sin(t*5+x);return[x+Math.cos(t)*a*k,z+Math.sin(t)*b*k]});
  const ribbon=(x0,x1,mid,w)=>{const n=110,X=i=>x0+(x1-x0)*i/n,a=[],b=[];for(let i=0;i<=n;i++){a.push([X(i),mid(X(i))-w/2]);b.unshift([X(i),mid(X(i))+w/2])}return a.concat(b)};
  // Kerbs, park path, fountain plaza and river bank.
  for(const z of[-.02,4.62]){const m=new T.Mesh(new T.BoxGeometry(180,.13,.2),colour('#efe3c8','felt'));m.position.set(0,.05,z);m.receiveShadow=true;scene.add(m)}
  const mid=x=>10.1+.55*Math.sin(x*.16+.6);
  lay(ribbon(-58,58,mid,1.75),'#c7ad7c','felt',.03);lay(ribbon(-58,58,mid,1.4),'#e6d3a9','felt',.036);
  lay(oval(-4.3,8.7,3.5,1.75),'#c7ad7c','felt',.032);lay(oval(-4.3,8.7,3.2,1.5),'#e4d6b8','paver',.04);
  lay(ribbon(-90,90,x=>14.75+.16*Math.sin(x*.7),.9),'#e0cb96','felt',.034);
  // Fields over the river: a patchwork with hedges, instead of loose rectangles.
  const cols=['#d8b24d','#7f9d4c','#c98e3d','#a9b765','#8fae62'],hedge=[];let z0=46;
  [11,13,16,19].forEach((d,r)=>{let x=-150+R(0,9);while(x<150){const w=R(17,30),i=.55,j=()=>R(-.5,.5),a=[x+i+j(),z0+i],b=[x+w-i+j(),z0+i],e=[x+w-i+j(),z0+d-i],f=[x+i+j(),z0+d-i];lay([a,b,e,f],cols[(rnd()*5)|0],rnd()<.72?'rows':'grass',.03);
    for(let k=x;k<x+w;k+=R(1.1,2))hedge.push([k,z0+R(-.2,.2)]);for(let k=z0;k<z0+d;k+=R(1.2,2))hedge.push([x,k]);x+=w}z0+=d});
  // Little cut-paper plants, one draw call each.
  const sprite=(w,h,draw)=>{const[c,g]=canvas(w,h);draw(g);return new T.MeshLambertMaterial({map:tex(c),alphaTest:.4,side:T.DoubleSide})},std=(w,h)=>new T.PlaneGeometry(w,h).translate(0,h/2,0);
  const bush=sprite(128,96,g=>{const puff=(o,f)=>{g.fillStyle=f;for(const[x,y,r]of[[32,62,26],[64,46,34],[96,62,26],[64,70,34]]){g.beginPath();g.arc(x,y,r+o,0,7);g.fill()}g.fillRect(8-o,66,112+2*o,30)};puff(5,'#f6ecd6');puff(0,'#6f8f45');g.strokeStyle='#8fae5c';g.lineWidth=4;g.lineCap='round';for(const[x,y]of[[36,56],[62,36],[92,58],[62,66],[80,44]]){g.beginPath();g.arc(x,y,9,3.6,5.6);g.stroke()}});
  inst(std(2.1,1.5),bush,hedge,scene,(o,[x,z])=>{o.position.set(x,0,z);o.scale.setScalar(R(.75,1.15))});
  const tuft=sprite(96,80,g=>{g.lineCap='round';const bl=(f,w)=>{g.strokeStyle=f;for(const[a,b,t]of[[30,8,26],[42,22,6],[50,46,0],[58,72,8],[66,90,30]]){g.lineWidth=w;g.beginPath();g.moveTo(a,80);g.quadraticCurveTo(a,40,b,t+8);g.stroke()}};bl('#fff',10);bl('#e4e4e4',4)});
  out.tuft=tuft;tuft.userData.year=['#a5d070','#90c25c','#b4b65c','#ced4b6'];tuft.color.set(tuft.userData.year[2]);
  const free=(n,x0,x1,a,b,gap=.7)=>{const l=[];while(l.length<n){const x=R(x0,x1),z=R(a,b);if(Math.abs(z-mid(x))<gap+.55&&z<13||Math.hypot((x+4.3)/3.7,(z-8.7)/1.9)<1)continue;l.push([x,z])}return l};
  const lawn=free(490,-72,72,6.7,14.1),bank=free(170,-90,90,14.3,15.1),back=Array.from({length:175},()=>{let x,n=0;do{x=R(-72,72)}while(taken(x)&&n++<9);return[x,R(-3.75,-3.2)]}).filter(([x])=>!taken(x)),far=free(260,-90,90,31.5,44);
  const blades=inst(std(.62,.5),tuft,[...lawn,...back,...far],scene,(o,[x,z])=>{o.position.set(x,0,z);o.scale.setScalar(R(.6,1.15)*(z>30?1.7:1))});
  // Cuts the grass by the houses between x-w and x+w, or lets it grow back.
  let cut=[];out.mow=(x,w,on)=>{if(on===!!cut.length)return;const m=new T.Matrix4();if(on)back.forEach(([a],i)=>{if(Math.abs(a-x)>w)return;const n=lawn.length+i,was=new T.Matrix4();blades.getMatrixAt(n,was);cut.push([n,was]);blades.setMatrixAt(n,m.makeScale(0,0,0))});else{for(const[n,was]of cut)blades.setMatrixAt(n,was);cut=[]}blades.instanceMatrix.needsUpdate=true};
  inst(std(.6,1.25),tuft,bank,scene,(o,[x,z])=>{o.position.set(x,-.05,z);o.scale.setScalar(R(.6,1.1))});
  const daisy=sprite(64,96,g=>{g.strokeStyle='#6f8f45';g.lineWidth=6;g.beginPath();g.moveTo(32,96);g.lineTo(32,36);g.stroke();g.fillStyle='#fff';for(let i=0;i<7;i++){const a=i/7*6.283;g.beginPath();g.arc(32+15*Math.cos(a),30+15*Math.sin(a),10,0,7);g.fill()}g.fillStyle='#eab13c';g.beginPath();g.arc(32,30,9,0,7);g.fill()});
  out.daisy=inst(std(.32,.48),daisy,free(230,-62,62,6.8,14.2),scene,(o,[x,z],i,m)=>{o.position.set(x,0,z);o.scale.setScalar(R(.7,1.2));m.setColorAt(i,new T.Color(['#ffffff','#ffc9d2','#ffe08a','#c9b8f0'][(rnd()*4)|0]))});
  // Leaves in autumn, petals in spring, lying where they fell.
  const leaf=sprite(64,48,g=>{g.fillStyle='#fff';g.beginPath();g.moveTo(2,24);g.quadraticCurveTo(28,-10,62,24);g.quadraticCurveTo(28,58,2,24);g.fill();g.strokeStyle='#c4b49a';g.lineWidth=3;g.beginPath();g.moveTo(4,24);g.lineTo(56,24);g.stroke()});
  const flat=new T.PlaneGeometry(.42,.3).rotateX(-Math.PI/2),lie=[...Array.from({length:330},()=>[R(-60,60),R(6.5,14.3)]),...Array.from({length:170},()=>[R(-60,60),rnd()<.75?R(-3.4,-.3):R(4.8,6.2)]),...Array.from({length:26},()=>[R(-60,60),R(.2,.7)])];
  const litter=cs=>inst(flat,leaf,lie,scene,(o,[x,z],i,m)=>{o.position.set(x,.062+rnd()*.02,z);o.rotation.set(0,R(0,6.3),0);o.scale.setScalar(R(.6,1.1));m.setColorAt(i,new T.Color(cs[(rnd()*cs.length)|0]))});
  out.leaves=litter(['#d9812e','#c9503a','#eab13c','#b9742c']);out.petals=litter(['#f7b7c4','#fbd3da','#ffffff']);out.petals.scale.y=1;
  // Snow on the peaks, and pine woods along the far hills.
  out.snowcap=(edge,line,group,z)=>{let run=[];const flush=()=>{if(run.length>2){const s=new T.Shape();run.forEach(([x,y],i)=>i?s.lineTo(x,y-.12):s.moveTo(x,y-.12));for(let i=run.length;i--;){const[x,y]=run[i];s.lineTo(x,Math.min(y-.12,line+1.1*Math.sin(x*1.1)+.7*Math.sin(x*2.7)))}const m=new T.Mesh(new T.ShapeGeometry(s),colour('#f3f6fa','felt'));m.position.z=z+.06;group.add(m)}run=[]};for(let x=-250;x<=250;x+=.8){const y=edge(x);y>line+1.4?run.push([x,y]):flush()}flush()};
  const pine=sprite(80,128,g=>{const tri=(o,f)=>{g.fillStyle=f;for(const[y,w]of[[4,20],[32,28],[62,36]]){g.beginPath();g.moveTo(40,y-o);g.lineTo(40+w+o,y+48+o);g.lineTo(40-w-o,y+48+o);g.fill()}};tri(4,'#f0e8d2');tri(0,'#54806a');g.fillStyle='#7a5a40';g.fillRect(34,112,12,16)});
  out.woods=(edge,z,n)=>{const l=[];while(l.length<n){const c=R(-190,190),k=R(5,13)|0;for(let i=0;i<k;i++){const x=c+R(-9,9);l.push([x,edge(x)-R(.4,3.4)])}}l.sort((a,b)=>b[1]-a[1]);inst(std(1.5,2.4),pine,l,scene,(o,[x,y],i)=>{o.position.set(x,y,z+.1+i*.004);o.scale.setScalar(R(.8,1.35))})};
  // Banks of cloud standing behind the hills.
  out.banks=[[13.5,-96,.055],[10,-90,.075]].map(([h,z,f],i)=>{const s=new T.Shape(),W=560;s.moveTo(-W/2,-10);let x=-W/2;s.lineTo(x,h);while(x<W/2){const r=R(4,8.5),y=h+2.4*Math.sin(x*f)+1.2*Math.sin(x*f*2.7);s.absarc(x+r,y,r,Math.PI,0,true);x+=r*1.75}s.lineTo(W/2,-10);const m=new T.Mesh(new T.ShapeGeometry(s,10),new T.MeshBasicMaterial({fog:false}));m.position.z=z;scene.add(m);return m});
  scene.fog=new T.Fog('#ffffff',60,260);const hz=new T.Color(),white=new T.Color('#ffffff');
  out.season=(i,snowy)=>{tuft.userData.to=new T.Color(tuft.userData.year[i]);out.daisy.visible=i<2;out.leaves.visible=i===2&&!snowy;out.petals.visible=i===0;pine.color.set(snowy?'#e3edf2':'#ffffff');bush.color.set(snowy?'#dfe8ee':['#ffffff','#f1f7e2','#ffe9c4','#e8ead8'][i])};
  let drift=0;out.update=(dt,{night,horizon,dist,zoom,snow})=>{hz.set(horizon);scene.fog.color.copy(hz);scene.fog.near=dist+18;scene.fog.far=dist+240;
    out.banks.forEach((m,i)=>{m.material.color.copy(hz).lerp(white,(i?.5:.28)*(1-night*.88));m.scale.y=1+zoom*.75});
    if(poolM){poolM.opacity=night*.8;haloM.opacity=night*.75}if(tuft.userData.to)tuft.color.lerp(tuft.userData.to,.03);
    drift+=dt;grain('water').offset.set(drift*.012,Math.sin(drift*.5)*.012)};
  return out;
}
