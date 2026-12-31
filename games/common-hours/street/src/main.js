// Common Hours: the Street. This file only draws what economy.mjs decides.
import {settings} from './settings.js';
import * as T from 'three';
import SHEETS from './art.js';
import WORKER from './worker.txt';
import {PLACES,SHOPS,PEOPLE as FIRST,HOUSES,CROSS} from './world.mjs';
import {NEIGHBORS,HOMES2} from './neighbors.mjs';
import * as E from './economy.mjs';
import {startUI} from './ui.js';
import {watchErrors} from './errors.js';
import {keepTrail} from './goalui.js';
import {baseline} from './since.js';
import {PICK} from './goaltext.mjs';
import * as PROG from './programs.mjs';
import {newHist,record,trend,stage} from './gauges.mjs';
import {EVENTS} from './programs.mjs';
import {CHAPTERS,begin,seasonOf} from './chapters.mjs';
import {measure,replay,season} from './compare.mjs';
import {count} from './goals.mjs';
import {makeHomes} from './homes.js';
import {makeTokens} from './tokens.js';
import {makeKeepsakes} from './keepsakes.js';
import {makePet} from './pet.js';
import {makeLaws} from './laws.js';
import {sound} from './sound.js';
import {makePanes} from './windows.js';
import {makeHall} from './hall.js';
import {FEET,SAYS} from './poses.js';
import * as VOICES from './voices.mjs';
import {makeQuilt,wornOut,asleep as sleeping,flop,breath,snore,snores,zs} from './rest.js';
import {SIZE,grain,contact,lamplight,makeScenery} from './scenery.js';
const Q=new URLSearchParams(location.search), $=s=>document.querySelector(s);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), lerp=(a,b,t)=>a+(b-a)*t, smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const R=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.random()*a.length|0], step=(t,fps)=>Math.floor(t*fps)/fps;

const renderer=new T.WebGLRenderer({antialias:true});
document.body.prepend(renderer.domElement);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=T.PCFShadowMap;
const scene=new T.Scene(), cam=new T.PerspectiveCamera(38,1,.5,500); scene.add(cam);
const ambient=new T.AmbientLight(0xffffff,2), sunL=new T.DirectionalLight(0xffffff,1.7);
sunL.castShadow=true; sunL.shadow.mapSize.set(2048,2048); sunL.shadow.bias=-.0015; scene.add(ambient,sunL,sunL.target);

// ---------- paper ----------
const rect={}, img={}, PEOPLE=[...FIRST,...NEIGHBORS], NEW=new Set(NEIGHBORS.map(p=>p.id));
// Pictures that only the bigger town needs. They are opened when that town is, and leave the graphics card with it.
const LATE=Object.values(SHEETS).filter(s=>Object.keys(s.r).every(n=>NEW.has(n.split('-')[0])||n==='block'||n==='double'));
const bring=l=>Promise.all(l.filter(s=>!s.im).map(async s=>{const im=new Image();im.src=s.src;await im.decode();s.im=im;s.tex.image=im;s.tex.needsUpdate=true;for(const k in s.r)img[k]=im}));
// Nothing to wait for, or a promise that the bigger town's pictures are open. id: a chapter, or none for the town that is open now.
const ready=id=>(id?CHAPTERS.find(c=>c.id===id)?.big:S.people.some(p=>NEW.has(p.id)))&&LATE.some(s=>!s.im)?bring(LATE):null;
async function loadArt(){
  for(const s of Object.values(SHEETS)){
    const t=s.tex=new T.Texture(); t.colorSpace=T.SRGBColorSpace; t.anisotropy=4;
    const opt={map:t,side:T.DoubleSide,alphaTest:.45,alphaToCoverage:true};
    s.lit=new T.MeshLambertMaterial({...opt,emissive:0xffb648,emissiveMap:t,emissiveIntensity:0}); s.flat=new T.MeshBasicMaterial({...opt,fog:false});
    for(const k in s.r)rect[k]={s,r:s.r[k]};
  }
  await bring(Object.values(SHEETS).filter(s=>!LATE.includes(s)));
}
const geos={}, LOOK=Object.fromEntries(PEOPLE.map(p=>[p.id,p]));
// A cutout whose base sits at y=0 (or is centred for sky things). Size is its height in world units.
function geo(name,h,centre){
  const id=name+h+(centre?'c':''); if(geos[id])return geos[id];
  const {s,r:[x,y,w,hh]}=rect[name], g=new T.PlaneGeometry(h*w/hh,h); if(!centre)g.translate(0,h/2,0);
  const u0=x/s.w,u1=(x+w)/s.w,v0=1-(y+hh)/s.h,v1=1-y/s.h; g.attributes.uv.set([u0,v1,u1,v1,u0,v0,u1,v0]); return geos[id]=g;
}
function paper(name,h,x=0,y=0,z=0,parent=scene){
  const G=geo(name,h),m=new T.Mesh(G,rect[name].s.lit); m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=false; m.userData={name,h}; parent.add(m); if(parent===scene&&y>=0&&y<.06&&z>-9&&z<40)contact(m,h*rect[name].r[2]/rect[name].r[3],clamp(h*.24,.45,1.5)); return m;
}
function skyPaper(name,h){const m=new T.Mesh(geo(name,h,true),rect[name].s.flat); m.userData={name,h}; sky.add(m); return m}
function swap(m,name,h=m.userData.h,centre){geo(name,h,centre);if(m.userData.name!==name||m.userData.h!==h){m.geometry=geo(name,h,centre);m.material=centre?rect[name].s.flat:rect[name].s.lit;m.userData.name=name;m.userData.h=h}}
const flatMat={}; function colour(c,kind){const k=kind?c+kind:c;if(!flatMat[k]){flatMat[k]=new T.MeshLambertMaterial({color:c,side:T.DoubleSide,map:kind?worldTile(kind):null});flatMat[k].userData.c=c}return flatMat[k]}
// Tiles are laid in world units, so one texture lines up across every piece.
const tiles={};function worldTile(kind){if(!tiles[kind]){tiles[kind]=grain(kind);tiles[kind].repeat.setScalar(1/SIZE[kind])}return tiles[kind]}
function ground(c,x0,x1,z0,z1,y=0,kind='grass'){const g=new T.PlaneGeometry(x1-x0,z1-z0),m=new T.Mesh(g,colour(c,kind));g.attributes.uv.set([x0,-z0,x1,-z0,x0,-z1,x1,-z1]); m.rotation.x=-Math.PI/2; m.position.set((x0+x1)/2,y,(z0+z1)/2); m.receiveShadow=true; scene.add(m); return m}
// Strip of coloured paper with a cut top edge: hills, hedges, waves.
function strip(c,width,edge,x,y,z,n=60,parent=scene,basic){
  const s=new T.Shape(); s.moveTo(-width/2,0); for(let i=0;i<=n;i++){const px=-width/2+width*i/n; s.lineTo(px,edge(px))} s.lineTo(width/2,0);
  const g=new T.Group(), a=new T.Mesh(new T.ShapeGeometry(s),colour(c,'felt')), b=new T.Mesh(a.geometry,colour('#f6ecd6')); b.position.set(0,.16,-.03); g.add(b,a); g.position.set(x,y,z); parent.add(g); return g;
}

// ---------- the town ----------
const pops=[], sway=[], BUS_X=9.5, LAMPS=[], HANG={}, PANE={}, SIGN={}, trees=[];
function sign(text,x,y,z,h=.8,bg='#fffaf0',fg='#7a3b22'){const c=document.createElement('canvas'),g=c.getContext('2d'),f='800 60px "Avenir Next","Trebuchet MS",sans-serif';g.font=f;c.width=g.measureText(text).width+60;c.height=100;g.font=f;g.fillStyle='#f6ecd6';g.beginPath();g.roundRect(0,0,c.width,100,22);g.fill();g.fillStyle=bg;g.beginPath();g.roundRect(7,7,c.width-14,86,16);g.fill();g.fillStyle=fg;g.textAlign='center';g.fillText(text,c.width/2,71);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(h*c.width/100,h),new T.MeshLambertMaterial({map:t,side:T.DoubleSide,alphaTest:.4}));m.position.set(x,y,z);m.castShadow=true;scene.add(m);signs.push(m);m.scale.setScalar(.001);return m}
// Planks across a window, and paint coming off a wall.
function patch(x,y,z,w,h,draw){const c=document.createElement('canvas');c.width=Math.round(w*90);c.height=Math.round(h*90);draw(c.getContext('2d'),c.width,c.height);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshLambertMaterial({map:t,alphaTest:.4}));m.position.set(x,y,z);m.visible=false;scene.add(m);return m}
// A shop's sign, OPEN on one side and CLOSED on the other. It hangs by two cords, or stands on legs in front of the diner, whose front folds down.
function hangSign(x,y,z,legs){const side=(text,bg)=>{const c=document.createElement('canvas'),g=c.getContext('2d');c.width=250;c.height=170;g.strokeStyle='#8a6a48';g.lineWidth=legs?12:6;g.beginPath();if(legs){g.moveTo(60,80);g.lineTo(36,170);g.moveTo(190,80);g.lineTo(214,170)}else{g.moveTo(40,80);g.lineTo(125,6);g.lineTo(210,80)}g.stroke();const Y=legs?6:64;g.fillStyle='#f6ecd6';g.beginPath();g.roundRect(4,Y,242,100,22);g.fill();g.fillStyle=bg;g.beginPath();g.roundRect(12,Y+8,226,84,16);g.fill();g.fillStyle='#fffaf0';g.font='800 52px "Avenir Next","Trebuchet MS",sans-serif';g.textAlign='center';g.fillText(text,125,Y+69);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(1.24,.84),new T.MeshLambertMaterial({map:t,alphaTest:.4,side:T.DoubleSide,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.12}));m.position.set(x,y,z);m.castShadow=true;scene.add(m);return m};
  return{yes:side('OPEN','#2f6b57'),no:side('CLOSED','#c9503a'),on:null,t:1}}
const boards=(x,y,z)=>patch(x,y,z,1.5,1.3,(g,w,h)=>{for(const[at,a]of[[.24,-.07],[.52,.05],[.79,-.03]]){g.save();g.translate(w/2,h*at);g.rotate(a);g.fillStyle='#f6ecd6';g.fillRect(-w*.48,-13,w*.96,26);g.fillStyle='#b98455';g.fillRect(-w*.46,-10,w*.92,20);g.fillStyle='#6b4a30';for(const s of[-1,1]){g.beginPath();g.arc(s*w*.41,0,3,0,7);g.fill()}g.restore()}});
const peeling=(x,y,w,h)=>patch(x,y,-3.85,w,h,(g,W,H)=>{for(let i=0;i<7;i++){const a=W*(.2+.6*E.rnd({seed:7},'peel',x,i)),b=H*(.2+.6*E.rnd({seed:7},'flake',y,i)),r=W*(.07+.08*E.rnd({seed:7},'size',x+y,i)),blob=(k,c,d)=>{g.fillStyle=c;g.beginPath();for(let j=0;j<18;j++){const t=j/18*Math.PI*2,q=r*k*(.55+.8*E.rnd({seed:7},'edge',x,i,j));g.lineTo(a+Math.cos(t)*q,b+d+Math.sin(t)*q*1.3)}g.closePath();g.fill()};blob(1,'#8d6a50',4);blob(1,'#ead9bb',0);g.strokeStyle='#c9b18c';g.lineWidth=2;g.beginPath();g.moveTo(a-r*.5,b);g.lineTo(a,b+r*.2);g.lineTo(a+r*.4,b-r*.1);g.stroke()}});
const signs=[], front=[]; // near trees, hidden up close so they never block the street
let sky,waves=[],mountains,frontHinge,bus,car,monster,boat,fountain,homes,tokens,land,woods,peaks,extra={};
function pop(m,delay){pops.push({m,delay});return m}
// Trees change with the season. Each keeps its own pick, so the street never turns all one color.
const LEAF={Spring:['treeblossom','treegreen','treeblossom'],Summer:['treesummer','treegreen','treesummer'],Autumn:['treered','treegold','treegold'],Winter:['treebare','treebare','treebare']};
// Ground colors through the year, keyed by their autumn color.
const YEAR={'#7e9a86':['#86ab8c','#7a9f80','#7e9a86','#a3b3ac'],'#8fae62':['#9cc46a','#86b65a','#a8ad5c','#c3c8a8'],'#9dbb6b':['#aace74','#93c062','#b5b465','#cdd1b4'],'#7f9f55':['#8fb95e','#76a64e','#9b9c50','#b5bc9c'],'#93ad5c':['#a2c766','#88b456','#b0a855','#c3c8aa'],'#a9b765':['#b4d070','#9bbd5f','#c0ae5a','#d0d3b8'],'#a3b75f':['#b3d06c','#94bb5a','#bda953','#ccd0b2'],'#d8b24d':['#c7d267','#b4c556','#dcae48','#d8d3b8'],'#c98e3d':['#b8c65c','#a4b84e','#cf8a38','#cdc4a6'],'#7f9d4c':['#8dbb58','#73a448','#94934a','#b7bd9e'],'#8ea26a':['#9cba74','#83a663','#a89c62','#c2c7b2']};
function buildTown(){
  // Grass grows round these.
  const PLANTED=['flats','row','cottageE','crescent','cottageW','corner','terrace','double','block','clinic','hall','grocery','diner','books','school','bakery','stop','park','chess'];
  sky=new T.Group(); sky.position.z=-170; cam.add(sky);
  ground('#8fae62',-160,160,-80,15); ground('#8fae62',-90,90,-9,-3.7,.012); ground('#e6d8bd',-90,90,-3.7,0,.01,'paver'); ground('#74737c',-160,160,0,4.6,.02,'road'); ground('#e6d8bd',-90,90,4.6,6.4,.03,'paver'); ground('#9dbb6b',-90,90,6.4,15,.02);
  for(let x=-150;x<150;x+=4)ground('#f3e9cf',x,x+1.8,2.25,2.42,.03,'felt');
  for(const cx of CROSS)for(let z=.2;z<4.4;z+=.75)ground('#f7f0de',cx-1.1,cx+1.1,z,z+.4,.035,'felt');
  ground('#58a9b6',-160,160,15,31,-.25,'water'); ground('#a3b75f',-160,160,31,110,0);
  land=makeScenery({scene,colour,taken:x=>PLANTED.some(k=>PLACES[k]?.x!==undefined&&Math.abs(PLACES[k].x+(k==='double'?.6:0)-x)<4.4)});
  [16.5,19.5,22.5,25.5,28.5].forEach((z,i)=>waves.push(strip(['#7cc0c6','#5dabb6','#4a9aaa'][i%3],330,x=>.45+.28*Math.abs(Math.sin(x*.8+i)),0,-.35,z,640)));
  const B=(n,h,x,d)=>pop(paper(n,h,x,0,-4),d),panes=(k,n,m)=>PANE[k]=makePanes(m,n,{img,rect});
  panes('hall','townhall',B('townhall',8,-31,.9));panes('grocery','grocery',B('grocery',5.8,-10.5,.35));panes('books','bookshop',B('bookshop',6.4,9.2,.35));panes('school','school',B('school',7,17.5,.6));panes('bakery','bakeryfront',B('bakeryfront',5.7,33.2,.9));panes('clinic','clinicfront',B('clinicfront',5.4,-39.5,1));
  homes=makeHomes({paper,scene,getS:()=>S,stage,cold:()=>E.on(S,'cold')});putUp=()=>{for(const k of homes.settle()){const f=homes.H[k].face;pop(f,.7+Math.abs(PLACES[k].x)*.012);panes(k,f.userData.name,f)}};putUp();
  sign('JOBS',-28.4,1.55,-2.5,.6,'#2f6b57','#fffaf0');
  for(const[k,x,y,z,l]of[['grocery',-8.3,2.05,-3.7],['bakery',34.55,1.75,-3.7],['books',11.05,1.75,-3.7],['diner',-3.9,.43,-1.5,1]])HANG[k]=hangSign(x,y,z,l);
  // What the council runs, where you can see it. Shown and hidden in programsUpdate.
  const P=(k,...m)=>{SIGN[k]=(SIGN[k]||[]).concat(m)};
  P('care',sign('CHILDCARE ROOM',14.9,3.05,-3.6,.58,'#d9812e','#fffaf0'),paper('toybox',1.15,13.5,0,-2.6));P('train',sign('EVENING CLASSES',20.2,3.05,-3.6,.5,'#2f6b57','#fffaf0'));
  P('capped',sign('RENTS CAPPED',-20.5,4.5,-3.6,.6,'#6474b8','#fffaf0'),sign('RENTS CAPPED',25.4,3.6,-3.6,.5,'#6474b8','#fffaf0'));P('frozen',sign('PRICES FROZEN',-11.6,5.05,-3.6,.5,'#6474b8','#fffaf0'));P('lunch',sign('FREE LUNCHES',17.5,4.1,-3.6,.5,'#c98a1d','#fffaf0'));
  P('fare',sign('FREE RIDES',BUS_X+1.4,2.95,5.3,.5,'#2f6b57','#fffaf0'));P('clinic',sign('CHEAPER VISITS',-39.5,3.4,-3.6,.5,'#2f6b57','#fffaf0'));P('elder',paper('truck',1.7,-24.8,0,-1.9),sign('HELP AT HOME',-24.8,2,-1.85,.36,'#d9546a','#fffaf0'));
  P('center',paper('center',6.4,-62.8,0,-4));P('site',paper('crane',9,65,0,-5));P('sitecouncil',sign('COUNCIL HOMES SOON',62.6,1.4,-2.5,.55,'#eab13c'));P('siteown',sign('OWNERS ARE BUILDING',62.6,1.4,-2.5,.55,'#eab13c'));P('rota',sign('SIGN-UP SHEET',-33,1.5,-2.4,.4,'#eab13c'));P('shutflat',boards(-19.1,5.65,-3.7),sign('CLOSED FOR REPAIRS',-19.1,5.02,-3.6,.34,'#c9503a','#fffaf0'));P('peel',peeling(-21.22,5.4,.8,2),peeling(-19.8,3.3,.8,1.5),peeling(-22.85,2.6,.7,1.8));P('peelrow',peeling(23.7,2.6,1.8,2),peeling(27.2,3.3,1.5,1.5));P('built',paper('bellwick',7.4,64,0,-4));
  P('fair',paper('band',3.4,2.2,0,7),paper('icecream',1.9,7.4,0,7),paper('stall',2.3,-10.6,0,7));
  P('picnic',paper('picnic',1.2,10.6,0,10.6));P('snowman',paper('snowman',1.9,-10.8,0,10.2));P('kite',paper('kite',2.2,17,5.4,11));
  // Dot's opens up: the back wall and tables stand behind a front that folds down
  frontHinge=new T.Group(); frontHinge.position.set(0,0,-4); scene.add(frontHinge); pop(frontHinge,.1); panes('diner','diner',paper('diner',6.2,0,0,0,frontHinge));
  ground('#e8d9b8',-3.5,3.5,-7.4,-4,.03); paper('dinerinside',5,0,0,-7.5); paper('counter',1.45,-1.5,0,-6.3);
  paper('table',1.25,1.05,.03,-4.5); paper('table',1.25,-2.3,.03,-4.5);
  extra.stop=paper('stop',2.7,BUS_X+1.4,0,5.1); [-58.6,-50.4,-43,-35.5,-25.6,-15,-5.2,5.4,13,21.6,29.4,37,44,51.3,59,68.4,79.2,-66.2,-76.6].forEach(x=>{const l=paper('lamp',3.7,x,0,-.35);lamplight(l,3.7);LAMPS.push(l)});
  paper('bench',1.15,-7.5,0,8.4);paper('bench',1.15,14.6,0,8.4);paper('chess',1.15,-14.4,0,8.6);paper('bench',1.15,69.6,0,8.4);paper('bench',1.15,-66.5,0,8.4); fountain=paper('fountain',2.3,-4.3,0,8.2);
  [[-2.2,9.4],[6.5,9.4],[-18,7.2],[18.5,7.4],[67.6,8.9],[71.7,8.7],[-64.4,8.8],[-68.6,8.9],[78.6,-3.2],[-76,-3.1]].forEach(([x,z])=>(extra.beds??=[]).push(paper('flowers',.95,x,0,z)));
  const tree=(k,h,x,y,z)=>{const m=paper(k,h,x,y,z);sway.push({m,p:R(0,6)});trees.push({m,pine:k==='pine',n:Math.random()*3|0});return m};
  [['treered',4.7,-26.2,-3.4],['treegold',4.6,-15.4,-3.6],['treegreen',4.5,4.9,-4.6],['treegold',4.4,21.6,-4.6],['treered',4.5,29.2,-4.6],['treered',5,44.2,-4.8],['treegreen',4.6,-35.4,-4.6],['treegold',4.4,-43.2,-4.6],
   ['treegold',4.6,-11.6,12.6],['treered',4.8,-21,12],['treegreen',4.4,17.8,12.4],['treegold',4.8,24.6,11],['treered',4.7,34,12],['pine',5,-31,11],['treegreen',4.6,-40,11],['pine',5.2,44,10],
   // round the two homes at the ends of the street
   ['treegold',4.7,67.6,-4.7],['treegreen',4.8,80.6,-4.7],['pine',5.2,84.6,-4.9],['treered',4.7,-77.6,-4.7],['pine',5,-81.4,-4.9],['treered',4.7,77,11.6],['treegreen',4.5,63,12.2],['treegold',4.7,-61,11.8],['pine',5,-75.4,11.4]].forEach(([k,h,x,z])=>{const m=tree(k,h,x,0,z);if(z>0)front.push(m)});
  // terraces behind the street, each a pop-up page higher
  [[2,-10,'#7f9f55',1.2],[4.2,-20,'#93ad5c',1.35],[6.4,-31,'#a9b765',1.5]].forEach(([y,z,c,d],row)=>{
    strip(c,300,x=>y+.18*Math.sin(x*1.3+row),0,0,z,300); ground(c,-150,150,z-11,z,y);
    for(let x=-68+row*3;x<70;x+=R(5.6,7.6)){const k=pick(['house1','house2','house3','house1','house2','rowhouse']); pop(paper(k,k==='house3'?5.4:R(3.7,4.5),x,y,z-3-R(0,1.5)),d+Math.abs(x)*.01)}
    for(let x=-86;x<86;x+=R(4,8))tree(pick(['treered','treegold','treegreen','pine']),R(2.4,3.6),x,y,z-R(.6,1.4));
  });
  const hillA=x=>10+2.4*Math.sin(x*.05)+1.2*Math.sin(x*.13),hillB=x=>12+2.6*Math.sin(x*.04+2),peakA=x=>19+8*Math.abs(Math.sin(x*.045))+3*Math.sin(x*.11),peakB=x=>25+9*Math.abs(Math.sin(x*.036+1));
  strip('#8ea26a',420,hillA,0,0,-46,120); strip('#7e9a86',460,hillB,0,0,-56,120); woods=[[hillA,-46,150],[hillB,-56,190]];
  mountains=new T.Group(); mountains.position.z=-72; scene.add(mountains);
  strip('#7f9fb4',520,peakA,0,0,0,150,mountains); strip('#a3b4cf',520,peakB,0,0,-5,150,mountains); peaks=[[peakA,26,0],[peakB,31,-5]];
  for(const w of woods)land.woods(...w);for(const[f,l,z]of peaks)land.snowcap(f,l,mountains,z);
  // Across the river: the hotel, and Bellwick, which has the same people's luck and no programs at all.
  extra.hotel=paper('hotel',9.6,14,0,36);for(const[x,h]of[[-31,8],[-21,7.4],[-40.5,7]])paper('bellwick',h,x,0,37+R(-.6,.6));paper('dayroom',4.6,-12,0,36.6);extra.works=paper('dayroom',5.4,30,0,36.6);
  extra.bellwick=sign('BELLWICK',-28,9.6,37,1.7,'#6474b8','#fffaf0');extra.alder=sign('ALDERBANK',-2,12.6,-3,1.9,'#2f6b57','#fffaf0');extra.hotelsign=sign('HOTEL',14,10.4,36.2,1.1,'#7a3b22','#fffaf0');extra.worksign=sign('BICYCLE WORKS',30,6,36.8,1,'#2f6b57','#fffaf0');
  for(let i=0;i<9;i++){const m=paper(i%3?'sheep':'cow',1.7,R(40,72)*(i%2?1:-1),0,R(35,42));sway.push({m,p:R(0,6),hop:1})}
  for(let x=-90;x<90;x+=R(7,13))tree(pick(['treegold','treered','pine']),R(3,4.4),x,0,R(66,74));
  bus=paper('bus',3.3,-80,.05,2.9); car=paper('car',2,90,.05,1); boat=paper('boat',3,-40,-.1,21); monster=paper('monster',4.4,16,-6,24); extra.van=paper('van',2.5,-99,.05,1.2);extra.van.visible=false;
}
let putUp;
let leafKey='';function seasonUpdate(){const s=seasonOf(S),snowy=E.on(S,'cold'),k=s+snowy;if(k===leafKey)return;leafKey=k;
  for(const t of trees)swap(t.m,t.pine?(snowy?'pinesnow':'pine'):snowy?'treesnow':LEAF[s][t.n]);
  const i=['Spring','Summer','Autumn','Winter'].indexOf(s);for(const k in flatMat){const y=YEAR[flatMat[k].userData.c];if(y){flatMat[k].userData.to=new T.Color(y[i]);if(snowy)flatMat[k].userData.to.lerp(new T.Color('#eef3f7'),.82)}}land.season(i,snowy);extra.beds.forEach(m=>m.visible=s!=='Winter');SIGN.picnic.forEach(m=>m.visible=s==='Summer');SIGN.kite.forEach(m=>m.visible=s==='Spring');SIGN.snowman.forEach(m=>m.visible=snowy)}

// ---------- people ----------
const BENCH=z=>z>8.5, people=[];
// Said out loud by somebody who has just started on something. Each has to make sense to a stranger who sees only where they are. outside: children who play in the park.
const QUIP={groceries:['Do you have any eggs?','Just milk and bread today.'],jobs:['Any new jobs on the board?'],meal:['Mmm, that smells good.','Extra syrup, please!'],coffee:['Ahh. I needed this coffee.'],book:['Just one book. Maybe two.'],chess:['Your move!','Hmm… not my little horse!'],visit:['Guess what happened to me today!','How are you, really?','Tell me everything!','It’s so good to see you!','No! Really?'],dance:['I love this song!'],sing:['La la LAAA!'],pastry:['This bun is still warm!'],garden:['Drink up, little flowers!'],sky:['That cloud is a bunny!'],outside:['Watch me spin!','I’m a dinosaur today!','Tag! You’re it!'],fair:['I love the street fair!','Come and dance with me!','Best Saturday ever!'],juggle:['Fresh oranges! Watch them fly!']};
// Which special pose suits what they are doing. Children grow into new cutouts.
const ACT={nora:{coffee:'x1',meal:'x1'},len:{rest:'x1'},jo:{dance:'x2',happy:'x2',cross:'x1'},mika:{read:'x1',book:'x1',happy:'x1'},dot:{work:'x1',happy:'x2'},ray:{happy:'x2'},alma:{garden:'x1',chess:'x2',happy:'x2'},fay:{sing:'x2',happy:'x1'},kit:{play:'x1',happy:'x1'},pip:{play:'x1',happy:'x2'},sol:{sky:'x1',happy:'x1'},
 bruno:{work:'x1',happy:'x2'},priya:{work:'x1',tired:'x2',happy:'x1'},tess:{read:'x1',book:'x1',happy:'x2',cross:'x2'},walt:{work:'x1',happy:'x2'},inez:{work:'x1',happy:'x2'},theo:{play:'x2',happy:'x2',bus:'x1'},mina:{work:'x1',happy:'x2',dance:'x2'},ruth:{work:'x1',read:'x2',happy:'x2'},omar:{work:'x1',happy:'x2'},gus:{work:'x1',happy:'x2'},cal:{work:'x1',dance:'x2',happy:'x2'},lena:{jobs:'x2',read:'x2',happy:'x2'},abe:{park:'x1',happy:'x2',visit:'x2'},
 kit2:{play:'x2',happy:'x1',sky:'x2'},pip2:{play:'x1',happy:'x2',sky:'x1'},sol2:{sky:'x1',happy:'x2'},rosa:{tired:'x2',happy:'x1'},ivy:{play:'x2',happy:'x1'},bo:{play:'x1',happy:'x1',tired:'x2'},kit3:{happy:'x1',jobs:'x2',work:'x2'},
 ezra:{play:'x1',sky:'x1',happy:'wave'},birdy:{play:'x1',happy:'x1'},hana:{read:'x1',book:'x1',happy:'wave'},ike:{read:'x1',book:'x1',happy:'wave'},marge:{visit:'x1',happy:'wave'},kofi:{work:'x1',sing:'x1',happy:'wave'},yusuf:{work:'x1',garden:'x1',happy:'wave'},nils:{work:'x1',read:'sit',happy:'wave'}};
// The newer neighbors have fewer pictures. ALT: what stands in for one that a person does not have.
const ACT2={work:'x1',happy:'wave'},ALT={act:'x1',egg2:'egg1'},WHEELS=new Set(['dev']);
const baseOf=p=>p.id==='kit'?(p.age>=16?'kit3':p.age>=9?'kit2':'kit'):p.id==='pip'?(p.age>=9?'pip2':'pip'):p.id==='sol'?(p.age>=13?'sol2':'sol'):p.id;
const tall=p=>p.age>=18?LOOK[p.id].age>=18?LOOK[p.id].h:Math.max(2.05,LOOK[p.id].h):Math.max(LOOK[p.id].h,1.05+p.age*.058);
// Children in the childcare room play in the school yard, by the toy box, where you can see them: two on each side of the doors. In a cold snap, after dark, or while the classes have their break outside, they are indoors behind a lit window.
const YARD=[[15.15,-1.7],[16.25,-1.45],[18.7,-1.7],[19.75,-1.45],[14.05,-1.35],[20.78,-1.75]],OWN={kit:0,pip:1,sol:2,theo:3,ivy:0,bo:1},GAMES=['play','act','play','wave','play','egg1','act','egg2'];
const inRoom=p=>p.guard==='school'&&p.mode==='at'&&p.act?.label!=='At school',recess=m=>m>=600&&m<630||m>=730&&m<765;
const roomOut=()=>!E.on(S,'cold')&&night(clockNow%1440/60)<.5&&!(recess(clockNow%1440)&&S.people.some(p=>p.guard==='school'&&p.mode==='at'&&p.age>4&&!inRoom(p)));
function yardSpot(p){if(!roomOut())return null;const taken=[];for(const q of S.people)if(inRoom(q)){let i=OWN[q.id]??0;if(taken[i])i=YARD.findIndex((_,j)=>!taken[j]);if(q===p)return YARD[i]||null;if(i>=0)taken[i]=1}return null}
// A paper puppet for one simulated person. It reads their state and never changes it.
class Puppet{
  constructor(id){this.id=id;this.wheels=WHEELS.has(id);this.L=LOOK[id];this.g=new T.Group();const p=S.P[id]||{id,age:this.L.age};this.base=baseOf(p);this.h=tall(p);this.m=paper(this.base+'-stand',this.h,0,0,0,this.g);this.shade=contact(this.g,this.h*.52,.62,.05);this.quilt=makeQuilt(id);this.g.add(this.quilt);this.lay=0;this.woke=0;this.zz=R(0,2);scene.add(this.g);this.pos=this.g.position;this.seed=R(0,9);this.face=1;this.turn=0;this.hop=0;this.joy=0;this.hi=0;this.lean=0;this.went=false;this.egg=null;this.hidden=true;this.g.visible=false;this.size=1;
    this.bag=new T.Mesh(new T.PlaneGeometry(.62,.8),bagMat());this.bag.position.set(.42,.72,.06);this.bag.visible=false;this.g.add(this.bag);people.push(this)}
  pose(p){let n=this.base+'-'+p;if(!rect[n])n=this.base+'-'+ALT[p];if(!rect[n])n=this.base+'-stand';swap(this.m,n,this.h*rect[n].r[3]/rect[this.base+'-stand'].r[3]);this.m.position.x=(FEET[n]||0)*this.h;return rect[n].r[2]/rect[this.base+'-stand'].r[3]*this.h}
  // Lie down at the current spot. bed: tucked under a quilt. Length is capped so nobody overhangs a small bed.
  lie(dt,t,{bed,sleep,max=9,k=1,pair=0}){
    if(jumped&&!this.lay)this.lay=9;this.lay+=dt;this.woke=.7;const f=flop(this.lay),R0=rect[this.base+'-lie'].r,len=Math.min(max,this.h*1.03),ht=len*R0[3]/R0[2],b=breath(t,this.seed)*f.up;
    if(f.pose==='lie')swap(this.m,this.base+'-lie',Math.round(ht*200)/200);else this.pose('sit');
    this.m.rotation.z=f.tilt;this.m.position.set(0,0,0);this.m.scale.set(f.sx,f.sy*(1+.045*b),1);
    this.quilt.visible=!!bed&&sleep&&this.lay>.75&&pair<2;if(this.quilt.visible){this.quilt.position.set(len*.2,-.02,.02);this.quilt.scale.set(len*.66,ht*(.84+.1*b)*(pair?1.62:1),1)}
    this.shade.visible=!bed;this.shade.scale.x=len*1.1;this.bag.visible=false;
    if(bed&&sleep&&this.lay>1&&(this.zz-=dt)<0){this.zz=R(1.3,2.2);snore(scene,this.pos.x-len*.3*k,this.pos.y+ht*k*.9,this.pos.z,k)}
  }
  where(p){ // position on the street, or null when indoors or away
    this.extra=false;
    if(this.crowd)return this.crowd;if(this.crowd===0)return null; // no room on the square: they are out of sight until the meeting is over
    if(p.mode==='walk'){const w=p.walk;if(this.w!==w.t0+w.to+p.id){this.w=w.t0+w.to+p.id;this.rt=E.route(w.a,w.b)}let d=this.rt.len*clamp((clockNow-w.t0)/(w.t1-w.t0),0,1);const q=this.rt.pts;for(let i=1;i<q.length;i++){const l=Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]);if(d<=l||i===q.length-1){const f=l?clamp(d/l,0,1):1,dx=q[i][0]-q[i-1][0];if(Math.abs(dx)>.2)this.face=dx<0?-1:1;return[lerp(q[i-1][0],q[i][0],f),lerp(q[i-1][1],q[i][1],f)]}d-=l}}
    if(p.mode!=='at')return null;const m=clockNow%1440,k=p.act?.k;if(inRoom(p))return yardSpot(p);
    if(p.at==='school'&&(k==='school'||p.id==='inez')&&E.dow(S)<5&&recess(m)&&p.age>4)return PLACES.school.yard[['kit','pip','sol','theo','inez'].indexOf(p.id)]||big&&YARD2[p.id]||null;
    if(k==='garden')return[-18.8,-1.8];if(p.act?.x?.gig&&!p.spot)return[PLACES[p.at].x+2.9,-1.7];if(S.jobs[p.job]?.drive&&k==='work')return null;return this.stand(p)}
  // Where they stand at a place. In the bigger town two people can be sent to one spot, and then the second one has a spot of their own, or waits out of sight.
  stand(p){let w=p.spot;const q=big&&w&&slots[(p.small&&S.P[p.guard]||p).id];this.extra=!!q;if(q&&(q.at||followed!==this))w=q.at;
    if(this.wheels&&w){const[x,z]=w;if(p.at==='chess')return[x+(x<-14.4?-.55:.55),z];if(p.at==='park')for(const[b,to]of[[-7.5,-5.7],[14.55,16.1]])if(Math.abs(x-b)<.6)return[to,8.45]}return w} // the chair stays beside the bench
  // In the town hall: on a bench, in a chair, or standing at the front. Feet stay on the floor and seats on the bench. A nod, a raised hand now and then, and whoever speaks bobs a little.
  meet(t){const q=this.seat,still=settings.still,n=t+this.seed*7;let pose=q.kind==='sit'||q.kind==='chair'?'sit':'stand',bob=0,tilt=0,y=q.y;
    this.hidden=this.inside=false;this.size=1;this.g.visible=true;this.g.scale.setScalar(1);this.m.scale.setScalar(1);this.quilt.visible=this.bag.visible=false;this.hop=this.hi=this.lay=0;this.egg=null;
    if(!still){if(q.kind==='sit'&&hall.hand===this.id){pose='wave';y=q.floor}else if(q.kind==='talk'){if(Math.floor(t/4)%2===q.n)bob=.05*Math.abs(Math.sin(t*6))}else if(q.kind!=='chair'&&n%11<.6)tilt=-.035*Math.sin(n%11/.6*Math.PI)}
    const wide=this.pose(pose);this.pos.set(hall.HX+q.x,y,q.z);this.m.position.y=bob;this.m.rotation.z=tilt;this.g.rotation.y=q.face<0?Math.PI:0;this.turn=q.face<0?Math.PI:0;this.face=q.face;
    this.shade.visible=true;this.shade.scale.x=Math.max(this.h*.5,wide*.6);this.shade.position.set(0,.03-(y-(q.floor??q.y)),.05)}
  update(dt,t){
    const p=S.P[this.id];if(!p){this.g.visible=false;return}const b0=baseOf(p);if(b0!==this.base||Math.abs(this.h-tall(p))>.02){this.base=b0;this.h=tall(p)}
    if(this.seat)return this.meet(t);
    const a=p.act||{},k=a.k,small=p.small&&p.guard!=='school',X=ACT[this.base]||(NEW.has(this.id)?ACT2:{});let w=this.where(p);const was=this.hidden;this.at=p.at;
    if(p.mode==='bus'&&this.mode==='at'&&!this.hidden&&!jumped&&zoom<.4)this.board={t:0,x:this.pos.x,z:this.pos.z};
    const from=this.mode,trip=E.commute(S,p),walks=p.mode==='walk';this.mode=p.mode;if(walks&&this.trip!==trip)this.trip=trip;
    if(from==='walk'&&!walks&&this.trip==='home'&&p.mode==='at'&&p.at===S.hh[p.hh].home)tell(asSpot({position:{x:PLACES[p.at].x+1,y:0,z:-2.5}},1.9),'Home again');if(!walks)this.trip=null;
    this.hi=Math.max(0,this.hi-dt);this.lean=Math.max(0,this.lean-dt);if(walks!==this.went){this.went=walks;this.lean=.35}if(this.egg&&(this.egg.t+=zoom<.33?dt:0)>this.egg.s)this.egg=null;if(this.egg?.line&&zoom<.31&&w){const n=notes.length;bubble(this,this.egg.line,undefined,undefined,3.5,tagOf(this));if(notes.length>n)this.egg.line=''}
    if(this.board){const b=this.board;b.t+=dt/.8;const s=smooth(b.t);this.pos.set(lerp(b.x,BUS_X+2,s),0,lerp(b.z,3.05,s));this.m.position.y=this.wheels?s*.5:Math.sin(s*Math.PI)*2.2+s*1.1;this.m.rotation.z=this.wheels?0:-s*Math.PI/2;this.m.scale.setScalar(1-.45*s);if(b.t<1)return;this.board=null}
    this.m.scale.setScalar(1);this.quilt.visible=false;this.shade.visible=true;this.shade.scale.x=this.h*.58;const lay0=this.lay;this.woke=Math.max(0,this.woke-dt);
    const beat=Math.floor((t+this.seed)*(this.L.slow?2.6:4.6))%2;this.joy=Math.max(0,this.joy-dt);this.hop=Math.max(0,this.hop-dt);
    // At home with the house flipped open: show them in their own room.
    const g=small?S.P[p.guard]:p,home=!w&&p.mode==='at'&&g&&homes.where(p.at,g.hh);
    if(home){const m=clockNow%1440,asleep=sleeping(p),mates=S.people.filter(q=>q.mode==='at'&&q.at===p.at&&(q.small?S.P[q.guard]?.hh:q.hh)===g.hh),i=mates.indexOf(p),eat=!asleep&&(m>1065&&m<1165||m>390&&m<470);
      this.hidden=false;this.inside=true;this.g.visible=true;const kid=p.child;
      if(asleep||!eat&&wornOut(p,hour)){const bedmates=mates.filter(q=>q.child===kid&&(sleeping(q)||wornOut(q,hour))),j=Math.max(0,bedmates.indexOf(p));this.size=.58;this.g.scale.setScalar(.58);this.g.rotation.y=0;this.turn=0;this.face=1;
        this.pos.set(home[0]+(kid?.05:-1.0+.05*j),home[1]+(kid?.3+homes.BUNK*j:.42+.19*j),-3.42-(kid?0:.05*j));return this.lie(dt,t,{bed:true,sleep:asleep,max:kid?1.42:2.2,k:.58,pair:kid||bedmates.length<2?0:j+1})}
      if(lay0)this.lay=0;let dx=asleep?(kid?.05+.12*(i%2):-1.0):eat?[.55,1.5,1.0,1.25][i%4]:[-.15,.55,-.6,1.2][i%4],y=home[1]+(asleep?.5:0),pose=asleep?'stand':eat?'sit':X.tired&&p.energy<.35?X.tired:p.energy<.5?'sit':'stand';
      if(this.joy>0&&!asleep)pose=X.happy||'stand';if(this.woke>0)pose=this.woke>.35?'sit':X.happy||'stand';if(this.egg&&!asleep){pose=this.egg.n;if(this.egg.line&&zoom<.31){bubble(this,this.egg.line,undefined,undefined,undefined,tagOf(this));this.egg.line=''}}this.size=.58;this.pos.set(home[0]+dx,y,-3.42+i*.03);this.g.scale.setScalar(.58);this.pose(pose);this.m.rotation.z=asleep?Math.PI/2:this.wheels?0:.03*Math.sign(Math.sin(step(t+this.seed,5)*2));this.m.position.y=(asleep?.25+.05*Math.sin(t*1.6+this.seed):0)+(this.wheels?0:Math.sin(clamp(this.hop/.5,0,1)*Math.PI)*.5);if(asleep)this.m.position.x=.75;this.bag.visible=false;this.g.rotation.y=dx>.9&&!asleep?Math.PI:0;return}
    this.m.position.x=0;this.inside=false;this.size=1;this.g.scale.setScalar(1);this.hidden=!w;this.g.visible=!!w&&zoom<.62;if(!w)return;if(was&&!jumped){this.hop=.5;if(walks&&trip==='to'&&!this.crowd){this.hi=.9;tell(this,/^Off to/.test(a.label)?a.label:'Off to work')}}
    let [x,z]=w,pose='stand',bob=0,tilt=0;const walking=p.mode==='walk'&&!this.crowd;
    if(small&&!this.crowd){const g=people.find(q=>q.id===p.guard),n=S.people.filter(q=>q.small&&q.guard===p.guard).indexOf(p);x-=(walking?.95*(g?.face||1):.95)*(1+n*.8);z+=.18+n*.1;if(walking&&g)this.face=g.face}
    // Going to the yard or leaving it: a short walk between the grown-up's side and the toy box.
    const room=!this.crowd&&inRoom(p);const own=this.crowd||!this.extra?'':w+'',moved=own!==(this.own||'');this.own=own;if(room!==!!this.room||moved){this.room=room;this.slip=was||jumped||skip||settings.still||this.crowd?null:{x:this.pos.x,z:this.pos.z,t:0}}
    let slip=false;if(this.slip){const q=this.slip,far=Math.hypot(x-q.x,z-q.z);q.t+=dt/clamp(far/4,.3,1.4);if(q.t>=1||far>9)this.slip=null;else{const f=smooth(q.t);slip=true;if(Math.abs(x-q.x)>.2)this.face=x<q.x?-1:1;x=lerp(q.x,x,f);z=lerp(q.z,z,f)}}
    this.pos.set(x,0,z);
    if(this.crowd){this.face=x<-24?1:-1;const v=this.cheer||0;pose=v>0?(beat?X.happy||'stand':'stand'):v<0?(X.cross||'sit'):'stand';bob=v>0?Math.abs(Math.sin((t+this.seed)*6))*.6:0;tilt=v>0?.1*(beat*2-1):.02*Math.sin(t+this.seed)}
    else if(slip)pose=beat?'walka':'stand';
    else if(room){const n=Math.floor((t+this.seed)/1.5),g=GAMES[n%8];pose=g==='play'?X.play||X.sky||'act':g;this.face=x<17?1:-1;if(g==='play'||g==='act'){bob=beat*.08;tilt=.04*(beat*2-1)}}
    else if(walking){const n=Math.floor((t+this.seed)*(this.L.slow?5:8.4)),f=n%4,haul=!p.bag&&!!rect[this.base+'-carry']&&(this.trip||E.dow(S)<5&&(p.walk.to==='school'||p.at==='school'));pose=haul?'carry':(KICK.has(this.base)?['step','walka','stand','walka']:['walka','step','stand','step'])[f];bob=haul?(f%2?.12:0):f%2&&!KICK.has(this.base)?.05:0;tilt=(haul?[-.05,0,.05,0]:[-.04,0,.03,0])[f];if(this.base==='mika'&&!haul)pose=beat?'walka':'x1';if(followed===this&&f%2&&n!==this.foot&&!this.wheels){this.foot=n;sound.play('step',.12)}if(this.base==='lena'&&p.seek&&!p.job)pose=beat?'x1':'walka';if(this.id==='nora'&&/bus/.test(a.label)&&E.buses(S).some(b=>b>=clockNow%1440&&b-clockNow%1440<14))pose=beat?'x2':'walka'}
    else{
      const dine=this.extra?false:p.at==='diner'&&!p.owns&&!S.jobs[p.job]?.at?.startsWith('diner')||p.at==='diner'&&['meal','coffee'].includes(k),bench=!this.extra&&p.at==='park'&&BENCH(z-.18*small)&&x>-9||p.at==='chess';
      this.face=x>-8&&x<-6.5||x===1.95||x===-13.3||x===-1.45?-1:p.at==='diner'||p.at==='chess'||bench?1:Math.sin(t*.35+this.seed*3)>-.5?1:-1;
      if(dine||bench)pose='sit';if(X[k]&&!(bench&&k==='chess'&&!beat))pose=X[k];else if(k==='read')pose='sit';if(PAIR[this.base]?.has(k)&&pose===X[k]&&Math.floor((t+this.seed)/1.7)%2)pose='act';
      const party=laws?.on.party&&p.at==='park'&&!bench,music=k==='dance'||k==='sing'||k==='fair'||!!a.sing||party,play=!party&&k==='pajama'||k==='play'||p.child&&!bench&&p.at==='park'||p.at==='school'&&p.child;
      if(music||play){const b=Math.floor((t+this.seed)*3)%4;bob=[0,.35,0,.22][b];tilt=[-.14,0,.14,0][b];pose=X[k]||(k==='fair'?(b%2?X.dance||X.happy:'walka'):play&&k!=='sky'&&b%2&&Math.floor((t+this.seed)/2.7)%2?'act':play&&k!=='sky'&&X.play&&b%2?X.play:b%2?'stand':'walka');if(party)pose=['wave','walka',X.dance||'wave','step'][b];else if(a.sing)pose=b%2?X.sing||X.happy||'act':'stand';else if(laws?.on.pajama&&play){pose=GAMES[(n=>n%8)(Math.floor((t+this.seed)/1.3))];if(pose==='play')pose=X.play||X.sky||'act'}if(k==='sky'){bob=tilt=0;if(X.sky)pose=X.sky}
        if(this.base==='kit'&&play){const c=(t+this.seed)%13;if(c<3.4){const f=c/3.4;pose='x2';bob=Math.sin(f*Math.PI)*4.2;this.pos.x+=(1-Math.cos(f*Math.PI*2))*1.8;this.face=f<.5?1:-1;tilt=Math.cos(f*Math.PI)*.4*this.face}}}
      else if(k==='nap'||a.do==='nap'){pose='sit';tilt=.09+.03*Math.sin(t*1.5+this.seed)}
      else if(a.do==='juggle'){pose='x1';bob=beat*.05;tilt=.05*(beat*2-1)}
      else if(k==='work'){const b=Math.floor((t+this.seed)*1.6)%4,busy=!/Count|account|Pricing/.test(a.label||'');pose=busy&&X.work&&b!==3?(b===2||this.base==='omar'&&b?'act':X.work):b===1?'walka':'stand';if(this.base==='ruth'&&b%2)pose='stand';bob=b===1?.06:0;tilt=[0,.05,0,-.05][b]}
      else if(!dine&&!bench)tilt=.025*Math.sign(Math.sin(step(t+this.seed,7)*2));
      if(p.at==='park'&&wornOut(p,hour)&&!this.wheels&&!this.crowd&&this.joy<=0){const on=bench,seat=x<0?-7.5:14.6,free=!on||!S.people.some(q=>q!==p&&q.at==='park'&&q.mode==='at'&&q.spot&&Math.abs(q.spot[0]-seat)<1.2&&BENCH(q.spot[1]));
        if(free){this.face=1;this.turn=0;this.g.rotation.y=yaw*.6;if(on)this.pos.set(seat,.5,8.52);this.lie(dt,t,{bed:false,sleep:p.energy<.36,max:on?2:9});this.shade.visible=!on;return}}
      if((bench||dine)&&this.id==='len'&&p.rest<.45&&hour<17)pose=p.energy<.4?'x2':'x1';
      if(this.kk!==k){this.kk=k;const q=k==='sky'&&!/cloud/.test(a.label||'')?QUIP.outside:QUIP[a.do||k];if(q&&!jumped&&!this.egg&&Math.random()<.6)bubble(this,pick(q))}
    }
    this.lay=0;if(this.woke>0&&!walking)pose=this.woke>.35?'sit':X.happy||'stand';
    if(this.joy>0){pose=X.happy||pose;tilt=.08*(beat*2-1)}if(this.hi>0&&!(this.joy>0)&&pose!=='sit'){pose='wave';tilt=.05*(Math.floor(this.hi*7)%2*2-1)}if(this.egg){pose=this.egg.n;tilt=0;bob=0}
    // A chair rolls: arms push, then coast, and nothing bounces or tips.
    if(this.wheels){bob=tilt=0;if((walking||slip)&&!this.egg&&!(this.hi>0))pose=settings.still||Math.floor((t+this.seed)*1.5)%2?'walka':'step'}
    else if(settings.still)bob=tilt=0;else if(this.lean>0&&!this.egg)tilt+=(walking?-.16:.12)*Math.sin(this.lean/.35*Math.PI);
    if(this.hop>0&&!settings.still&&!this.wheels){bob+=Math.sin(clamp(this.hop/.5,0,1)*Math.PI)*.9}
    this.bag.visible=!!p.bag&&walking&&!this.egg;const wide=this.pose(pose);this.shade.scale.x=Math.max(this.h*.58,wide*.62);this.shade.position.x=0;this.m.position.y=bob;this.m.rotation.z=tilt;this.bag.position.y=.72+bob;
    this.turn+=clamp((this.face<0?Math.PI:0)-this.turn,-dt*13,dt*13);this.g.rotation.y=step(this.turn,5)+yaw*.6;if(!settings.still)this.m.scale.y=1-.13*Math.sin(clamp(this.turn,0,Math.PI));
  }
}
let bagM;function bagMat(){if(bagM)return bagM;const c=document.createElement('canvas');c.width=93;c.height=120;const g=c.getContext('2d');g.fillStyle='#fffaf0';g.beginPath();g.roundRect(6,30,81,88,8);g.fill();for(const[x,y,r,f]of[[28,26,15,'#6f9a4a'],[62,24,13,'#d9562f'],[45,18,13,'#e3a52f']]){g.fillStyle='#fffaf0';g.beginPath();g.arc(x,y,r+4,0,7);g.fill();g.fillStyle=f;g.beginPath();g.arc(x,y,r,0,7);g.fill()}g.fillStyle='#c79a63';g.beginPath();g.roundRect(12,36,69,76,5);g.fill();g.fillStyle='#b3854f';g.fillRect(12,36,69,9);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return bagM=new T.MeshLambertMaterial({map:t,side:T.DoubleSide,alphaTest:.4})}

// What a person carries alternates with nothing else, since a lunch box cannot come and go. Three people's step kicks forward, so theirs comes before the stride.
const KICK=new Set(['mina','ruth','omar']);
// Pastimes where the second picture shows the same thing a moment later.
const PAIR=Object.fromEntries(Object.entries({nora:'coffee',jo:'dance',mika:'read book',alma:'garden',fay:'sing',sol:'sky',sol2:'sky',tess:'read book',theo:'bus',lena:'read jobs',abe:'park visit',kit2:'sky play',kit3:'jobs',pip2:'play'}).map(([k,v])=>[k,new Set(v.split(' '))]));

// ---------- little surprises: one when a person is tapped, and a rare one that just happens. They are only drawn, and change nothing in the town. ----------
// How many there are to find, and how many are found. The bigger town counts the people who live in it, and the ages its children can reach before the chapter ends.
const GROW={kit:[['kit',0,9],['kit2',9,16],['kit3',16,99]],pip:[['pip',0,9],['pip2',9,99]],sol:[['sol',0,13],['sol2',13,99]]};
function eggs(){const all=Object.keys(SAYS),was=k=>!!game.eggs[k];let l=all.filter(k=>!NEW.has(k.split('-')[0]));
  if(big){const years=Math.ceil(Math.max(0,(game.ch?.seasons||0)*28-E.day(S))/112),here=new Set(S.people.flatMap(p=>(GROW[p.id]||[[p.id,0,99]]).filter(([,a,b])=>p.age<b&&p.age+years>=a).map(x=>x[0]))),kin=k=>S.people.some(p=>(GROW[p.id]||[]).some(x=>x[0]===k));l=all.filter(k=>{const b=k.split('-')[0];return here.has(b)||was(k)&&kin(b)})}
  return{found:l.filter(was).length,of:l.length}}

// ---------- the bigger town: who is here, and where they stand ----------
// More spots for when a place's own are taken. Anyone still left over waits indoors, or round the corner.
let big=false,peopled=0;const slots={},holds={},MORE={stop:[[4.6,5.4],[3.8,5.2],[3,5.5],[2.2,5.25],[8.4,6],[7.5,6.05],[6.6,6],[5.8,5.95]],park:[[5,8.4],[7.9,8.6],[-3.2,7.2],[17.5,8.2],[18.3,8.6],[-17.4,8.3],[10.4,7.5],[2,8.9],[-12.6,7.6],[6.2,7.5],[-18.4,8.6],[19.2,8.1]],chess:[[-16.9,8.3],[-12,8.5]],
 grocery:[[-13.2,-.9],[-7.3,-.75],[-11.3,-.5],[-9.9,-.45]],diner:[[2.8,-.85],[3.8,-1.1],[-5.1,-1.1]],books:[[10.3,-.9],[6,-1.1]],bakery:[[31.4,-.9],[35.6,-1],[30.3,-1.1]],hall:[[-30,-1.1],[-32.2,-1],[-34.4,-1.3]]},
 STAFF={diner:[[-1.2,-4.1],[3,-4.9]],bakery:[[36.2,-1.9]],grocery:[[-14.6,-1.9]],books:[[6.2,-2]]},YARD2={hana:[13.2,-.8],ike:[21.8,-.9],ezra:[15.5,-.3]};
function seats(){if(!big)return;const at=(id,k)=>{const p=S.P[id];return!!p&&p.mode==='at'&&!!p.spot&&p.at+'|'+p.spot===k};for(const id in slots)if(!at(id,slots[id].k))delete slots[id];for(const k in holds)if(!at(holds[k],k))delete holds[k];
  for(const p of S.people){if(p.mode!=='at'||!p.spot||p.small&&p.guard||slots[p.id])continue;const k=p.at+'|'+p.spot,by=holds[k];if(!by)holds[k]=p.id;else if(by!==p.id){const l=(p.act?.k==='work'?STAFF:MORE)[p.at]||[],used=Object.values(slots).map(q=>q.at);slots[p.id]={k,at:l.find(a=>!used.includes(a))||null}}}}
// Puppets, homes and flowerpots for exactly the people who live here now.
function settle(){big=S.people.some(p=>NEW.has(p.id));peopled=S.people.length;for(const p of S.people)if(!people.some(q=>q.id===p.id))new Puppet(p.id);
  for(let i=people.length;i--;){const p=people[i];if(NEW.has(p.id)&&!S.P[p.id]){scene.remove(p.g);people.splice(i,1)}}for(const o of[slots,holds])for(const k in o)delete o[k];hover=null;if(big&&LATE.some(s=>!s.im))bring(LATE);putUp();plant();
  if(!big){for(const s of LATE)s.tex.dispose();if(crisp<2){crisp=2;size()}}}
let rareT=R(25,45),lastRare=null,meetT=0;
function surprise(p,n){const s=n==='egg1'?2.3:3.8;if(!rect[p.base+'-'+n])n=ALT[n]||n;const k=p.base+'-'+n;if(!rect[k])return false;p.egg={n,t:0,s,line:SAYS[k]};p.hop=.5;p.joy=p.hi=0;game.eggs[k]=1;return true}
function delights(dt){
  if(game.phase!=='play'||paused||skip||zoom>.31||jumped)return;
  if((rareT-=dt)<0){const ok=people.filter(p=>{const s=S.P[p.id];if(!s||p.hidden||p.inside||p.crowd||p.lay||p.egg||p===lastRare||s.mode!=='at'||sleeping(s))return false;const h=S.hh[s.hh],x=px(p.pos.x,1,p.pos.z);return stage(S,h)>0&&!(h.late.rent+h.late.bills)&&h.food>-.01&&x[0]>innerWidth*.08&&x[0]<innerWidth*.92&&x[1]<innerHeight*(document.body.classList.contains('open')&&innerWidth<900?.5:.85)});
    rareT=4;if(ok.length){lastRare=pick(ok);surprise(lastRare,'egg2');rareT=R(48,72)}}
  // Friends who pass each other wave.
  if((meetT-=dt)<0){meetT=.4;const out=people.filter(p=>S.P[p.id]&&!p.hidden&&!p.inside&&!p.crowd&&!p.lay&&!p.egg);for(const a of out)for(const b of out)if(a.L.pals.includes(b.id)&&S.P[a.id].hh!==S.P[b.id].hh&&(S.P[a.id].mode==='walk'||S.P[b.id].mode==='walk')&&Math.hypot(a.pos.x-b.pos.x,a.pos.z-b.pos.z)<2.2&&time>(a.met||0)&&time>(b.met||0)){a.hi=b.hi=.9;a.met=b.met=time+9}}
}
// Coming and going, said on a note. Never more than three at once, and never while time is flying.
function tell(p,text){if(!jumped&&!skip&&notes.filter(n=>n.trip&&!n.dead).length<3){const n=notes.length;bubble(p,text,undefined,undefined,1);if(notes.length>n)notes.at(-1).trip=1}}

// ---------- windows and shop signs ----------
let paneT=0;
function places(dt){for(const k in HANG){const h=HANG[k];if(h.t<1&&(h.t=Math.min(1,h.t+(settings.still?1:dt*2.4)))>=.5&&h.show!==h.on)h.show=h.on;h.yes.visible=zoom<.3&&h.show;h.no.visible=zoom<.3&&!h.show;h.yes.scale.x=h.no.scale.x=Math.max(.02,Math.abs(Math.cos(h.t*Math.PI)))}
  if((paneT-=dt)>0||zoom>.62)return;paneT=.4;const n=night(hv),m=clockNow%1440,up={},in_={};
  for(const p of S.people)if(p.mode==='at'){if(!sleeping(p)&&p.at===S.hh[p.hh].home)up[p.hh]=1;in_[p.at]=1;if(p.owns===p.at||S.jobs[p.job]?.by===p.at&&p.act?.k==='work')in_[p.at+'!']=1}
  for(const k in PANE)PANE[k].set(homes.H[k]?homes.H[k].list.filter(id=>S.hh[id]).map(id=>!!up[id]).concat(homes.H[k].list.some(id=>S.hh[id])?[]:[false]):[!!in_[k]],n);
  for(const k in HANG){const h=HANG[k],o=E.shopCard(S,k).open,on=o&&(h.on||!!in_[k+'!']||m>=SHOPS[k].open[0]*60+45);if(on!==h.on){const first=h.on===null||jumped;h.on=on;h.t=first?1:0;if(first)h.show=on;else if(zoom<.2&&Math.abs(PLACES[k].x-focus)<9)sound.play('flip',.4)}}}

// speech on little paper notes
const notes=[];
// In the bigger town only a few notes show at once. The person you follow comes first, then trouble, then talk, then money and comings and goings. Notes nobody could see are not made.
function fits(p,pri,small){if(!big||p===followed)return true;const seen=q=>{const x=px(q.pos.x,1.5,q.pos.z)[0];return x>-40&&x<innerWidth+40};if(!seen(p))return false;const live=notes.filter(n=>!n.dead&&!(n.p===p&&n.small===small)&&seen(n.p));if(live.length<(innerWidth<900?3:6))return true;const low=live.reduce((a,b)=>b.pri<a.pri||b.pri===a.pri&&b.t>a.t?b:a);if(low.pri>=pri||low.t<.8)return false;return low.dead=true}
// head: who is speaking, on a small line of its own. A note with words wraps, and is up long enough to read. It is wide enough to be read on this screen, and keepIn below keeps the whole of it in view.
const FACE='"Avenir Next","Trebuchet MS",sans-serif',NOTE=.62/112,READ=n=>Math.max(3.4,2+n/15),pen=document.createElement('canvas').getContext('2d');
// As few lines as fit, and then as even as they can be.
function wrap(text,max){const w=s=>pen.measureText(s).width,cut=m=>{const l=[''];for(const x of text.split(' ')){const s=l.at(-1)?l.at(-1)+' '+x:x;if(!l.at(-1)||w(s)<=m)l[l.length-1]=s;else l.push(x)}return l};const n=cut(max).length;if(n<2)return[text];let a=w(text)/n,b=max;for(let i=0;i<8;i++){const c=(a+b)/2;if(cut(c).length>n)a=c;else b=c}return cut(b)}
const tagOf=p=>{const s=S.P[p.id];if(!s)return'';const t=VOICES.tag?.(S,s)||'';return t.startsWith(s.name)?t:t?s.name+' · '+t:s.name};
const tailG=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([-.09,.17,0,0,.02,0,.1,.17,0],3)),tailM=new T.MeshBasicMaterial({color:'#fffaf0',transparent:true,depthTest:false,side:T.DoubleSide});
function bubble(p,text,small,ink='#3a2a20',pri=p===followed?4:small?1:2,head=''){
  if(!text||p.hidden||zoom>.32||!small&&notes.some(n=>n.text===text&&!n.dead)||!small&&!head&&notes.some(n=>n.p===p&&n.head&&!n.dead)||!fits(p,pri,small))return;
  notes.filter(n=>n.p===p&&n.small===small).forEach(n=>n.dead=true);
  const one=pxPerUnit(p.pos.x,p.pos.z)*NOTE*(1+zoom*1.6),k=small?.62:clamp(13/(44*one),1,2.4),F=`800 44px ${FACE}`;pen.font=F;
  const lines=small?[text]:wrap(text,clamp((innerWidth-24)/(one*k)-64,220,680)),say=Math.max(...lines.map(l=>pen.measureText(l).width));let hs=31;pen.font=`800 ${hs}px ${FACE}`;const hw=head?pen.measureText(head).width:0,most=Math.max(say,460);if(hw>most)hs=Math.max(22,hs*most/hw);
  const w=Math.ceil(Math.max(say,hw*hs/31)+64),top=head?40:0,body=26+top+lines.length*52,H=body+34,c=document.createElement('canvas'),x=c.getContext('2d');c.width=w;c.height=H;
  x.fillStyle='#fffaf0';x.strokeStyle='#d8c6a2';x.lineWidth=5;x.beginPath();x.roundRect(4,4,w-8,body,24);x.fill();x.stroke();x.textAlign='center';if(head){x.font=`800 ${hs}px ${FACE}`;x.fillStyle='#96491f';x.fillText(head,w/2,43)}x.font=F;x.fillStyle=ink;lines.forEach((l,i)=>x.fillText(l,w/2,59+top+i*52));
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(NOTE*w,NOTE*H).translate(0,NOTE*H/2,0),new T.MeshBasicMaterial({map:t,transparent:true,alphaTest:.1,depthTest:false})),tail=new T.Mesh(tailG,tailM);m.renderOrder=9;tail.renderOrder=10;tail.position.z=.001;m.add(tail);scene.add(m);m.userData.k=k;if(small)m.position.y=9;notes.push({m,p,t:0,small,text,pri,head,tail,lines:lines.length,life:small?3.4:READ(text.length+head.length)});
}
// A thought: what just got better or worse for someone. The arrow says which way.
const ICON={friends:(x,c)=>{x.moveTo(0,26);x.bezierCurveTo(-48,-6,-26,-40,0,-16);x.bezierCurveTo(26,-40,48,-6,0,26)},fun:x=>{for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?13:31;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.closePath()},rest:x=>{x.arc(0,0,27,.6,5.2);x.arc(13,-9,21,4.6,1.1,true);x.closePath()},money:x=>x.arc(0,0,27,0,7)};
const TINT={friends:'#d9546a',fun:'#e3a52f',rest:'#6474b8',money:'#dfa32e'};
function thought(p,kind,up){
  const pri=p===followed?4:up?1:3;if(p.hidden||p.inside||zoom>.32||!fits(p,pri,2))return;notes.filter(n=>n.p===p&&n.small===2).forEach(n=>n.dead=true);
  const c=document.createElement('canvas'),x=c.getContext('2d');c.width=150;c.height=112;x.fillStyle='#fffaf0';x.strokeStyle='#d8c6a2';x.lineWidth=5;x.beginPath();x.roundRect(4,4,142,82,40);x.fill();x.stroke();x.beginPath();x.arc(66,97,8,0,7);x.fill();
  x.save();x.translate(50,46);x.beginPath();ICON[kind](x);x.fillStyle=up?TINT[kind]:'#a89c8c';x.fill();if(kind==='money'){x.fillStyle='#fffaf0';x.font='800 38px "Trebuchet MS",sans-serif';x.textAlign='center';x.fillText('$',0,13)}x.restore();
  x.save();x.translate(107,45);if(!up)x.scale(1,-1);x.fillStyle=up?'#2e7040':'#b03320';x.beginPath();x.moveTo(0,-24);x.lineTo(21,2);x.lineTo(8,2);x.lineTo(8,22);x.lineTo(-8,22);x.lineTo(-8,2);x.lineTo(-21,2);x.closePath();x.fill();x.restore();
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const h=.62,m=new T.Mesh(new T.PlaneGeometry(h*150/112,h).translate(.35,h/2,0),new T.MeshBasicMaterial({map:t,transparent:true,alphaTest:.1,depthTest:false}));m.renderOrder=9;m.userData.k=.95;m.position.y=9;scene.add(m);notes.push({m,p,t:0,small:2,pri});
}
// Flowerpots: one per home. Full bloom means comfortable, two flowers steady, a bud tight, wilted worried or behind.
const spotAt=(x,y,z)=>({pos:new T.Vector3(x,0,z),g:{visible:true},m:{position:{y:0}},h:y,hidden:false}), pots=[], POTMAT=[], trade={}, felt={};
function potMat(s){if(POTMAT[s])return POTMAT[s];const c=document.createElement('canvas');c.width=200;c.height=250;const x=c.getContext('2d');x.lineCap=x.lineJoin='round';
  const stem=[[[100,170,60,120,44,150]],[[100,170,98,130,100,98]],[[100,170,82,130,66,92],[100,170,118,130,136,80]],[[100,170,70,130,46,96],[100,170,100,110,100,56],[100,170,130,130,156,92]]][s];
  for(const edge of[1,0]){x.lineWidth=edge?26:9;x.strokeStyle=edge?'#fffaf0':s?'#5f8a45':'#8d7a55';for(const[a,b,q,r,u,v]of stem){x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(q,r,u,v);x.stroke()}
    const e=edge?9:0;x.fillStyle=edge?'#fffaf0':'#b9603a';x.beginPath();x.moveTo(56-e,164-e);x.lineTo(144+e,164-e);x.lineTo(130+e,240+e*.6);x.lineTo(70-e,240+e*.6);x.closePath();x.fill();if(!edge){x.fillStyle='#d07a4c';x.beginPath();x.roundRect(50,158,100,22,8);x.fill()}
    stem.forEach(([,,,,u,v],i)=>{if(s===0){x.fillStyle=edge?'#fffaf0':'#9b7a52';x.beginPath();x.ellipse(u,v+10,15+e,20+e,.3,0,7);x.fill()}else if(s===1){x.fillStyle=edge?'#fffaf0':'#8fae55';x.beginPath();x.ellipse(u,v,15+e,22+e,0,0,7);x.fill()}else{x.fillStyle=edge?'#fffaf0':['#e2603f','#f0b53a','#d9546a'][i];for(let k=0;k<6;k++){x.beginPath();x.arc(u+Math.cos(k*1.047)*18,v+Math.sin(k*1.047)*18,14+e,0,7);x.fill()}if(!edge){x.fillStyle='#fff0c0';x.beginPath();x.arc(u,v,12,0,7);x.fill()}}})}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return POTMAT[s]=new T.MeshLambertMaterial({map:t,side:T.DoubleSide,alphaTest:.4})}
// A pot for each home that has a place on the street. The bigger town adds its own and takes them away again.
function plant(){for(let i=pots.length;i--;)if(pots[i].late&&!S.hh[pots[i].h]){scene.remove(pots[i].m);pots.splice(i,1)}
  const by={};for(const h of big?[...HOUSES,...HOMES2]:HOUSES)if(PLACES[h.home])(by[h.home]??=[]).push(h);const side=[-2.5,2.5,-1.75,1.75,-3.25,3.25,-4,4];
  for(const k in by)by[k].forEach((h,i)=>{if(pots.some(q=>q.h===h.id)||h.home&&HOMES2.includes(h)&&!S.hh[h.id])return;const x=PLACES[k].x+side[i]*(k==='flats'||k==='row'?1:1.05),m=new T.Mesh(new T.PlaneGeometry(.92,1.15).translate(0,.575,0),potMat(0));m.position.set(x,0,-2.75);m.castShadow=true;scene.add(m);const id=PEOPLE.find(p=>p.hh===h.id&&p.age>17).id;pots.push({h:h.id,id,m,s:-1,hop:0,got:S.led.cash?.homes[h.id]||0,late:HOMES2.includes(h),at:spotAt(x,1.1,-2.75)})})}
function buildSigns(){
  for(const k in SHOPS){const c=document.createElement('canvas');c.width=640;c.height=120;let x=c.getContext('2d');x.strokeStyle='#fffaf0';x.lineWidth=7;x.beginPath();x.moveTo(4,10);x.quadraticCurveTo(320,70,636,10);x.stroke();for(let i=0;i<10;i++){const u=(i+.5)/10,a=u*640,b=10+4*30*u*(1-u);for(const[e,f]of[[7,'#fffaf0'],[0,['#e2603f','#f0b53a','#2f8a78','#d9546a'][i%4]]]){x.fillStyle=f;x.beginPath();x.moveTo(a-22-e,b-e/2);x.lineTo(a+22+e,b-e/2);x.lineTo(a,b+50+e*1.6);x.closePath();x.fill()}}
    const leaves=document.createElement('canvas');leaves.width=260;leaves.height=90;x=leaves.getContext('2d');for(const e of[6,0])for(let i=0;i<26;i++){x.save();x.translate(130+(i*47%200-100)*(1-(i%5)*.13),74-(i%5)*11);x.rotate(i*1.7);x.fillStyle=e?'#fffaf0':['#b5702f','#9b5a2c','#c98e3d'][i%3];x.beginPath();x.ellipse(0,0,17+e,9+e,0,0,7);x.fill();x.restore()}
    const mk=(cv,w,h,X,y,z)=>{const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshLambertMaterial({map:t,side:T.DoubleSide,alphaTest:.4}));m.position.set(X,y,z);m.visible=false;scene.add(m);return m},X=PLACES[k].x;
    trade[k]={flags:mk(c,6,1.12,X,4.15,-3.3),leaves:mk(leaves,1.9,.66,k==='diner'?X-4.5:X-1.2,.33,-2.4),at:spotAt(X,3.1,-3.2),sold:S.shops[k].today}}
}
let signT=0,signHour=-1;
function signals(dt){
  for(const q of pots){const oh=homes.opened;q.m.visible=!!S.hh[q.h]&&!(oh&&Math.abs(q.m.position.x-PLACES[oh].x)<8.2);q.hop=Math.max(0,q.hop-dt);q.m.position.y=Math.sin(q.hop/.6*Math.PI)*.5;q.m.rotation.y=yaw*.6}
  if((signT-=dt)>0)return;signT=.5;
  for(const q of pots){if(!S.hh[q.h])continue;const s=stage(S,S.hh[q.h]);if(s!==q.s){if(q.s>=0){q.hop=.6;if(!jumped)thought(q.at,'money',s>q.s)}q.s=s;q.m.material=potMat(s)}}
  const hr=Math.floor(S.t/60);for(const k in trade){const c=trade[k],b=S.shops[k].today,t=trend(hist,k);c.flags.visible=t!==null&&t>.05;c.leaves.visible=t!==null&&t<-.05;if(hr!==signHour){if(!jumped&&b-c.sold>=50)bubble(c.at,'+'+E.money(b-c.sold),true,'#2e7040');c.sold=b}}signHour=hr;
  for(const p of people){const s=S.P[p.id];if(!s)continue;const f=felt[p.id]??={friends:s.company,fun:s.fun,rest:s.energy};
    for(const[k,v,low]of[['friends',s.company,.3],['fun',s.fun,.25],['rest',s.energy,.3]]){if(v-f[k]>.07){if(k!=='rest'&&!jumped)thought(p,k,true);f[k]=v}else if(f[k]>=low&&v<low){if(!jumped)thought(p,k,false);f[k]=v}else if(v<f[k]&&!(f[k]>=low&&v<low+.02))f[k]=v}}
  if(Math.random()<.05){const w=people.filter(p=>S.P[p.id]&&!p.hidden&&!S.P[p.id].child&&stage(S,S.hh[S.P[p.id].hh])===0);if(w.length)thought(pick(w),'money',false)}
}
// Notes that would cover each other stand one above the other. The ones already up keep their place, and a new one goes on top.
// None of them leaves the screen: one near an edge moves in, and its point stays over whoever is speaking. On a phone the top of the screen is taken by the bars.
let edge={top:8,right:0,from:0,to:0,news:[]},edgeT=0;
function edges(){const box=q=>{const e=$(q),r=e?.getBoundingClientRect();return r?.width?r:null},w=innerWidth,z=box('#zoom');edge={top:w<900&&!hall.on?Math.max(8,...['#top','#trip','#meters','#news'].map(q=>(box(q)?.bottom||0)+4)):8,right:z?w-z.left+4:0,from:z?.top||0,to:z?.bottom||0,news:[...document.querySelectorAll('#cards .postcard')].map(e=>e.getBoundingClientRect())}}
function stackNotes(dt){const put=[];if((edgeT-=dt)<0){edgeT=.3;edges()}for(const n of notes){if(!n.m.visible||n.dead)continue;const q=n.m.position,g=n.m.geometry.parameters,[x,y]=px(q.x,q.y,q.z),u=Math.max(1,y-px(q.x,q.y+1,q.z)[1]),f=(1+zoom*1.6)*u,k=n.m.userData.k,s=n.small?1:Math.min(1,(innerWidth-16)/(g.width*k*f)),w=g.width*k*s*f/2,h=g.height*k*s*f;if(x<-60||x>innerWidth+60){n.m.visible=false;continue}
  const over=b=>put.find(p=>Math.abs(p.x-cx)<p.w+w&&b>p.y-p.h&&b-h<p.y);let right=innerWidth-8;if(!n.small&&edge.right&&y-h<edge.to&&y>edge.from&&innerWidth-edge.right-8>=w*2)right=innerWidth-edge.right;
  let cx=clamp(x,8+w,Math.max(8+w,right-w)),b=y,hit=1,i=0;while(hit&&i++<8){hit=over(b);if(hit)b=hit.y-hit.h-1}
  if(b-h<edge.top){b=edge.top+h;i=0;while((hit=over(b))&&i++<8)b=hit.y+h+1}
  // A news card at the bottom would cover it: it goes above the card, or beside it where there is no room above.
  if(!n.small)for(const r of edge.news)if(cx+w>r.left&&cx-w<r.right&&b>r.top&&b-h<r.bottom){if(r.top-4-h>=edge.top)b=Math.min(b,r.top-4);else if(right-r.right-4>=w*2)cx=Math.max(cx,r.right+4+w)}
  const up=(y-b)/u;n.up=n.up===undefined?up:n.up+(up-n.up)*Math.min(1,dt*10);q.y+=n.up;const side=(cx-x)/Math.max(1,px(q.x+1,q.y,q.z)[0]-px(q.x,q.y,q.z)[0]);q.x+=side;if(s<1)n.m.scale.multiplyScalar(s);
  if(n.tail){const c=n.m.scale.x||1,e=g.width/2-.17;n.tail.position.x=clamp(-side/c,-e,e);n.tail.visible=Math.abs(n.up)*u<h*.6}put.push({x:cx,y:y-n.up*u,w,h})}}
function updateNotes(dt){for(let i=notes.length;i--;){const n=notes[i];n.t+=dt;if(hall.on)n.dead=true;const q=n.p;n.m.visible=q.g.visible&&zoom<.6;n.m.position.set(q.pos.x,q.pos.y+(q.m.position.y+q.h)*(q.size||1)+.18,q.pos.z);n.m.scale.setScalar(Math.max(.01,Math.min(step(n.t*6,2.01),1,((n.life||3.4)-n.t)*5))*(1+zoom*1.6)*n.m.userData.k);if(n.small)n.m.position.y+=n.t*.35;n.m.rotation.y=yaw;if(n.t>(n.life||3.4)||n.dead){scene.remove(n.m);n.m.material.map.dispose();n.m.material.dispose();n.m.geometry.dispose();notes.splice(i,1)}}stackNotes(dt)}

// ---------- animals and traffic ----------
let dog,cat,pigeons;
function buildAnimals(){dog={m:paper('dog-stand',1.15,-3,0,6)};cat={m:paper('cat-sit',1.05,-8.6,4.05,-3.9)};pigeons=[-9.8,-9.1,-5.9,-5.2].map((x,i)=>({m:paper('pigeon-stand',.72,x,0,9.3+i%2*.5),x,z:9.3+i%2*.5,s:R(0,9)}))}
function animals(dt,h,t){
  {const night=h>21||h<6,run=(dog.run=Math.max(0,(dog.run||0)-dt))>0;swap(dog.m,run?'dog-run':'dog-stand',1.15);dog.m.position.set(night?-5.6:4.6+2*Math.sin(t*.13),Math.sin(t*7)>.86?.14:0,night?-2.4:9.6);dog.m.rotation.set(0,Math.cos(t*.13)>0?0:Math.PI,0)}
  const cw=Math.floor(t/9)%2; swap(cat.m,cw?'cat-walk':'cat-sit',cw?.95:1.05); if(cw){cat.dir??=1;cat.m.position.x+=cat.dir*dt*.45;if(cat.m.position.x>-8.1)cat.dir=-1;if(cat.m.position.x<-10.4)cat.dir=1;cat.m.rotation.y=cat.dir<0?Math.PI:0}
  cat.m.position.y=5.66-Math.abs(cat.m.position.x+10.5)*.62+(cw?.05*Math.sign(Math.sin(t*8)):0);
  const scare=(pigeons.scare=Math.max(0,(pigeons.scare||0)-dt))>0||people.some(p=>p.id==='pip'&&!p.hidden&&p.pos.distanceToSquared(new T.Vector3(-6.5,0,9.3))<5);
  pigeons.forEach((p,i)=>{p.up=clamp((p.up||0)+(scare?dt*.9:-dt*.25),0,1);const pk=Math.sin(step(t+p.s,3)*2.2)>.1;swap(p.m,pk&&!p.up?'pigeon-peck':'pigeon-stand',pk&&!p.up?.52:.72);p.m.position.set(p.x+p.up*(i-1.5)*3,p.up*(5+i)+(p.up?.3*Math.sin(t*20+i):0),p.z);p.m.rotation.z=p.up?.3*Math.sign(Math.sin(t*22+i)):0});
  // bus
  let bx=-95; bus.stopped=false; const stops=E.buses(S); for(const s of stops){const r=(clockNow%1440)-s+4; if(zoom<.35&&r>-20&&r<32){bx=r<0?BUS_X-95*Math.pow(-r/20,1.8):r<9?BUS_X:BUS_X+95*Math.pow((r-9)/23,1.8); bus.stopped=r>=0&&r<9}}
  if(zoom>=.35&&stops.length&&h>7&&h<19){bx=-60+(t*26)%130}if(bus.stopped&&!bus.rang&&zoom<.3){bus.rang=true;sound.play('horn',3)}else if(!bus.stopped)bus.rang=false;
  bus.position.x=bx; bus.position.y=.05+(bus.stopped?.03:.07)*Math.sign(Math.sin(step(t,9)*8)); bus.rotation.z=bus.stopped?0:.012*Math.sign(Math.sin(step(t,8)*7));
  car.position.x=95-(t*6.5+60)%260; car.position.y=.05+.06*Math.abs(Math.sin(step(t,9)*9)); if(car.position.x<-90)car.position.x=-200;
  boat.position.x=-62+(t*1.3+46)%130; boat.rotation.z=.08*Math.sin(step(t,6)*1.5); waves.forEach((w,i)=>{w.position.x=(i%2?1:-1)*1.3*Math.sin(step(t,8)*.8+i);w.position.y=-.35+.08*Math.sin(t*1.2+i)});
  const mp=(t%34)/34; monster.position.y=-6+5.6*clamp(Math.sin(mp*Math.PI*2)*2,0,1); monster.position.x=16-20*mp; monster.rotation.y=Math.PI; monster.visible=mp<.5;
  fountain.scale.y=1+.03*Math.sign(Math.sin(t*6));
  sway.forEach(s=>{const k=step(t+s.p,4);s.m.rotation.z=.03*Math.sin(k*1.3);if(s.hop)s.m.position.y=Math.max(0,Math.sin(k*2.1+s.p)-.8)*1.6});
}

// ---------- sky ----------
let sun,moon,stars=[],clouds=[],gag=null,nextGag=3; const strings=[];
const SKYKEYS=[[0,'#1f2a57','#4a4a80'],[5,'#2d3768','#7a6590'],[6.4,'#f0b08c','#fbe0b8'],[8,'#8fcfe2','#e2f1e4'],[16.5,'#86c8dd','#f3eccf'],[18.3,'#d98a72','#f9cf93'],[19.6,'#56508c','#cf8a8c'],[21,'#1f2a57','#4a4a80'],[24,'#1f2a57','#4a4a80']];
const skyC=document.createElement('canvas');skyC.width=2;skyC.height=128;const skyX=skyC.getContext('2d'),skyT=new T.CanvasTexture(skyC);skyT.colorSpace=T.SRGBColorSpace;scene.background=skyT;
function hung(m){const s=new T.Mesh(new T.PlaneGeometry(.22,90).translate(0,45,0),new T.MeshBasicMaterial({color:0xfff6e0,transparent:true,opacity:.55}));s.position.z=-.5;sky.add(s);strings.push({s,m});return m}
function buildSky(){
  sun=hung(skyPaper('sun',17));moon=hung(skyPaper('moon',14));
  for(let i=0;i<24;i++){const m=hung(skyPaper('star',R(2.2,4.4)));stars.push({m,u:-.96+1.92*(i+R(.1,.9))/24,v:R(.56,.95),d:R(0,1)})}
  for(let i=0;i<5;i++)clouds.push({m:hung(skyPaper(i%2?'cloudbunny':'cloud',R(7,10))),u:-1+i*.45,v:.62+.3*((i*7)%5)/5,s:R(.006,.013)});
}
const H=()=>170*Math.tan(cam.fov*Math.PI/360);
const put=(m,u,v,z=0)=>m.position.set(u*H()*cam.aspect,v*H(),z);
// One passer-by at a time. f(progress, dt) moves it; return value is ignored.
const GAGS={
 plane:{day:1,s:11,make:()=>[skyPaper('plane',5.5)],f:([m],p)=>{let u=-1.15+2.3*p,v=.72+.08*Math.sin(p*9),r=.1+.15*Math.cos(p*9);if(p>.4&&p<.6){const a=(p-.4)/.2*Math.PI*2;u=-.23+.46*(p-.4)/.2+.12*Math.sin(a);v+=.13*(1-Math.cos(a));r+=a}put(m,u,v,3);m.rotation.z=r}},
 geese:{day:1,s:15,make:()=>[skyPaper('geese',7)],f:([m],p,t)=>{put(m,-1.25+2.5*p,.84+.02*Math.sign(Math.sin(t*7)),3);m.rotation.z=.04*Math.sign(Math.sin(t*7))}},
 whale:{day:1,s:20,make:()=>[skyPaper('whale',14)],f:([m],p,t)=>{put(m,-1.3+2.6*p,.7+.1*Math.sin(p*14),2);m.rotation.z=.2*Math.cos(p*14)}},
 balloon:{day:1,s:24,make:()=>[skyPaper('balloon',15)],f:([m],p,t)=>{put(m,1.15-2.3*p,.55+.28*Math.sin(p*3),4);m.rotation.z=.07*Math.sin(t*1.2)}},
 ufo:{s:15,make:()=>{const b=new T.Mesh(new T.ShapeGeometry(new T.Shape([new T.Vector2(-1.5,0),new T.Vector2(1.5,0),new T.Vector2(10,-50),new T.Vector2(-10,-50)])),new T.MeshBasicMaterial({color:0xf8efa0,transparent:true,opacity:.45,side:2}));sky.add(b);return[skyPaper('ufo',9),skyPaper('cow',7),b]},f:([m,c,b],p,t)=>{const u=p<.3?lerp(-1.2,.25,smooth(p/.3)):p>.82?lerp(.25,1.3,((p-.82)/.18)**2):.25,v=.84;put(m,u,v+.01*Math.sin(t*5),5);m.rotation.z=.1*Math.sin(t*4);const on=p>.32&&p<.8;b.visible=c.visible=on;const q=clamp((p-.34)/.42,0,1);put(b,u,v-.05,3);const fall=q>.8;put(c,u,lerp(.25,v-.08,q),4);c.rotation.z=.4*Math.sin(t*3);c.scale.setScalar(1-.6*Math.max(0,q-.7)/.3)}},
 shooting:{s:3.2,make:()=>[skyPaper('shooting',7)],f:([m],p)=>{put(m,-1.1+2.2*p,.95-.3*p*p,4);m.rotation.z=-.2-.3*p}},
 sheep:{s:13,make:()=>[0,1,2].map(()=>skyPaper('sheep',6)),f:(a,p,t)=>a.forEach((m,i)=>{const q=clamp(p*1.7-i*.35,0,1),x=moon.position.x,y=moon.position.y;m.visible=q>0&&q<1;m.position.set(x-34+68*q,y-9+25*Math.sin(q*Math.PI),4);m.rotation.z=.5-1*q})}
};
function skyUpdate(dt,h,t){
  let i=SKYKEYS.findIndex(k=>k[0]>h); const a=SKYKEYS[i-1],b=SKYKEYS[i],f=(h-a[0])/(b[0]-a[0]),mix=j=>new T.Color(a[j]).lerp(new T.Color(b[j]),f).getStyle();
  const g=skyX.createLinearGradient(0,0,0,128);g.addColorStop(0,mix(1));g.addColorStop(.62,mix(2));skyX.fillStyle=g;skyX.fillRect(0,0,2,128);skyT.needsUpdate=true;horizon=mix(2);
  const arc=(m,p)=>{put(m,-1.12+2.24*p,.36+.46*Math.sin(clamp(p,0,1)*Math.PI),0);m.visible=p>0&&p<1};
  arc(sun,(h-5.4)/14); swap(sun,h>10.5&&h<16?'sunshades':'sun',17,true); sun.rotation.z=.09*Math.sign(Math.sin(step(t,2)*3));
  arc(moon,((h-18.3+24)%24)/12.2); const ms=h>=0&&h<5.5||h>=23.5; swap(moon,ms?'moonsleep':'moon',ms?15:14,true); moon.rotation.z=.07*Math.sin(t*.9);
  const n=night(h); stars.forEach(s=>{const p=clamp(n*1.8-s.d*.8,0,1);put(s.m,s.u,lerp(1.25,s.v,smooth(p))+.006*Math.sin(t*1.5+s.d*20),-3);s.m.visible=p>0;s.m.rotation.z=.18*Math.sin(step(t+s.d*9,3)*2)});
  clouds.forEach((c,k)=>{c.u+=c.s*dt;if(c.u>1.3)c.u=-1.3;put(c.m,c.u,c.v+.008*Math.sin(t*.8+k),-1.5);});
  const tint=new T.Color('#ffffff').lerp(new T.Color('#aeb4e6'),n*.55); SHEETS[10].flat.color.copy(tint);
  strings.forEach(({s,m})=>{s.position.set(m.position.x,m.position.y,m.position.z-.2);s.visible=m.visible});
  if(settings.still){if(gag){gag.a.forEach(m=>sky.remove(m));gag=null}}else if(gag){gag.t+=dt/gag.d.s;if(gag.t>=1){gag.a.forEach(m=>sky.remove(m));gag=null;nextGag=R(2,6)}else gag.d.f(gag.a,gag.t,t)}
  else if((nextGag-=dt)<0)startGag();
}
let lastGag; function startGag(name){gag?.a.forEach(m=>sky.remove(m));const n=night(hour)>.6;name??=pick(Object.keys(GAGS).filter(k=>!!GAGS[k].day===!n&&k!==lastGag));lastGag=name;const d=GAGS[name];gag={d,name,t:0,a:d.make()};d.f(gag.a,0,time)}
const night=h=>h<12?1-smooth((h-5)/1.6):smooth((h-18.2)/1.8);

// ---------- the council's programs, where you can see them ----------
const letters=[];let letterM;
function letterMat(){if(letterM)return letterM;const c=document.createElement('canvas');c.width=120;c.height=84;const x=c.getContext('2d');x.fillStyle='#fffaf0';x.beginPath();x.roundRect(2,2,116,80,10);x.fill();x.fillStyle='#f3dcae';x.fillRect(10,10,100,64);x.strokeStyle='#b9603a';x.lineWidth=5;x.beginPath();x.moveTo(10,10);x.lineTo(60,48);x.lineTo(110,10);x.stroke();x.fillStyle='#d9546a';x.beginPath();x.arc(60,50,10,0,7);x.fill();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return letterM=new T.MeshBasicMaterial({map:t,side:T.DoubleSide,transparent:true,alphaTest:.3})}
// The money goes in just after midnight. The envelope waits until somebody at that home is up to open it.
const awake=id=>hour>=6&&hour<22&&!!S.P[id]&&S.P[id].act?.k!=='sleep';
function post(){for(const q of pots)if(S.hh[q.h]){const L=S.led.cash,got=(L.homes[q.h]||0)>(q.got||0);q.got=L.homes[q.h]||0;if(got)q.mail=1}}
function deliver(q){q.mail=0;if(zoom>=.62)return;const m=new T.Mesh(new T.PlaneGeometry(1.1,.77),letterMat());scene.add(m);letters.push({m,q,t:-Math.random()*1.5,x:PLACES.hall.x})}
let cashSeen=null; // null until the first look, so that opening a saved game does not post old envelopes again
function programsUpdate(dt){
  const P=S.prog,sat=E.dow(S)===5,own=P.build?.who==='allow'&&S.rentIdx>=1.05,open=homes.opened,on={care:P.care&&P.care.who!=='rota',rota:P.care?.who==='rota'||P.elder?.who==='rota',shutflat:S.shut&&open!=='flats',peel:S.wear>.25&&open!=='flats',peelrow:S.wear>.25&&open!=='row',train:P.train&&(hour>16||hour<7||zoom>.3),capped:P.rent?.who==='all',frozen:P.food?.who==='all',lunch:P.food?.who==='strict',fare:P.fare,clinic:P.clinic,elder:P.elder&&P.elder.who!=='rota'&&hour>8&&hour<18,center:P.center,site:S.site||own,sitecouncil:S.site,siteown:own&&!S.site,built:S.homes>0,fair:P.fair&&(sat&&hour>8.5&&hour<18.5||zoom>.3)&&!E.on(S,'cold')};
  for(const k in on)for(const m of SIGN[k]){const v=!!on[k];if(m.visible!==v){m.visible=v;if(v&&!jumped)m.userData.grow=0}if(v&&m.userData.grow<1){m.userData.grow=Math.min(1,m.userData.grow+dt*2);const g=m.userData.grow;m.scale.setScalar(Math.max(.001,1+1.9*Math.pow(g-1,3)+.9*Math.pow(g-1,2)))}}
  extra.worksign.visible=extra.works.visible=!!S.works;extra.bellwick.visible=extra.hotelsign.visible=zoom>.55;extra.alder.visible=zoom>.8;if(!S.works)extra.worksign.visible=false;
  const c=S.led.cash?.cost||0;if(cashSeen===null){cashSeen=c;for(const q of pots)q.got=S.led.cash?.homes[q.h]||0}if(c>cashSeen)post();cashSeen=c;for(const q of pots)if(q.mail&&awake(q.h==='bruno'?'priya':q.id))deliver(q);
  for(let i=letters.length;i--;){const l=letters[i];l.t+=dt/1.6;const p=clamp(l.t,0,1);l.m.visible=l.t>0;l.m.position.set(lerp(l.x,l.q.at.pos.x,p),1.2+Math.sin(p*Math.PI)*6,lerp(-3,-2.4,p));l.m.rotation.set(0,yaw,Math.sin(p*14)*.35);if(l.t>=1){scene.remove(l.m);letters.splice(i,1);l.q.hop=.6;sound.play('paper',.12);kettle(l.q)}}
  if(vanT>0){vanT-=dt;extra.van.visible=true;const u=1-vanT/7;extra.van.position.x=u<.4?lerp(-20,46,smooth(u/.4)):u<.75?46:lerp(46,110,(u-.75)/.25);extra.van.position.y=.05+.05*Math.sign(Math.sin(time*20))}else extra.van.visible=false;
}
let vanT=0;
// The check goes to every home, so it also goes to one that is doing well. Priya has a word about it, once a season.
let kettles=-1,shelf=0;function kettle(q){const h=S.hh.bruno;if(q.h!=='bruno'||S.prog.cash?.who!=='all'||kettles===E.season(S)||E.outlook(S,h)<=12000||h.late.rent+h.late.bills>0)return;kettles=E.season(S);const p=people.find(p=>p.id==='priya'),L=[(E.on(S,'cold')?'Heating':'Bill')+' money from the council! I’ll buy a kettle.','More bill money! My kettles have their own shelf now.','Bill money again! I’ve run out of room for kettles.'];const say=t=>awake('priya')&&bubble(p.hidden?{...q.at,hidden:false}:p,t,undefined,undefined,undefined,tagOf(p));if(!p||zoom>.32||!awake('priya'))return kettles=-1;say(L[shelf%3]);if(shelf++%3===0)setTimeout(()=>say('Now I have two kettles. One is just for Sundays.'),3200)}

// ---------- camera and input ----------
let S,B,clockNow=0,hour=6,hv=6,time=0,zoom=+(Q.get('z')??0),zoomTo=zoom,focus=+(Q.get('x')??2.5),focusTo=focus,yaw=0,yawTo=0,followed=null,paused=true,fast=false,skip=null;
const KEYS=[[-.3,3.2,11.4,2],[0,5.7,21.5,3.3],[.45,16,46,9.6],[1,37,110,10]]; // zoom, camera height, distance, look height
let sheet=0,side=0;
const ease=x=>settings.still?1:Math.min(1,x); // with less motion the camera cuts instead of sliding
let hall,hallBox=null;
// The free part of the screen while a meeting card is open: above it on a phone, beside it on anything wider. The room glides there, and never moves for a page that covers everything.
function hallView(dt){const r=$('#sheet').getBoundingClientRect(),W=innerWidth,H=innerHeight,top=W<900&&H>520?clamp((r.top-190)*.6,0,52):0,side=[{x:0,y:top,w:W,h:r.top-top-4},{x:0,y:0,w:r.left-4,h:H},{x:r.right+4,y:0,w:W-r.right-4,h:H}].filter(b=>b.w>150&&b.h>90).sort((a,b)=>b.w*b.h-a.w*a.h)[0],to=r.width&&side||hallBox||{x:0,y:top,w:W,h:H-top};
  if(!hallBox)hallBox={...to};else for(const k in to)hallBox[k]+=(to[k]-hallBox[k])*ease(dt*6);dist=hall.frame(cam,hallBox);
  const sc=sunL.shadow.camera;if(Math.abs(sc.right-20)>.1){sc.left=-20;sc.right=20;sc.top=20;sc.bottom=-20;sc.near=1;sc.far=320;sc.updateProjectionMatrix()}sunL.target.position.set(hall.HX,4,0);sunL.position.set(hall.HX-30,74,80)}
function camera(dt){
  if(hall.on)return hallView(dt);
  zoom+=(zoomTo-zoom)*ease(dt*4); yaw+=(yawTo-yaw)*ease(dt*6);
  if(followed&&!followed.hidden)focusTo=followed.pos.x;const lim=lerp(big?Math.max(65,...Object.keys(homes.H).map(k=>Math.abs(PLACES[k].x)+2)):65,14,clamp(Math.min(zoom,zoomTo),0,1)); focusTo=clamp(focusTo,-lim,lim); focus+=(focusTo-focus)*ease(dt*4);
  let i=KEYS.findIndex(k=>k[0]>zoom)-1;if(i<0)i=zoom<=KEYS[0][0]?0:KEYS.length-2;const a=KEYS[i],b=KEYS[i+1],f=clamp((zoom-a[0])/(b[0]-a[0]),0,1),far=clamp(1.15/cam.aspect,1,1.55),v=j=>lerp(a[j],b[j],f);
  const lift=homes.opened?homes.H[homes.opened].rows-1:0;lifted+=(lift-lifted)*ease(dt*4);reach+=((followed&&!followed.hidden&&zoom<.3?Math.max(0,followed.pos.z-2)*.85:0)-reach)*ease(dt*4);const d=dist=v(2)*far+lifted*2+Math.max(0,lifted-1)*(cam.aspect<1?9:3)+reach,y=v(1)*far,ly=v(3)*far+lifted*(zoom<.2?.6:0); cam.position.set(focus+Math.sin(yaw)*d,y,Math.cos(yaw)*d); cam.lookAt(focus,ly,0);
  // An open house gets a clear view: nothing stands in front of it.
  const hx=homes.opened?PLACES[homes.opened].x:null,clear=m=>hx!==null&&Math.abs(m.position.x-hx)<8.2;front.forEach(m=>m.visible=zoom>.2);LAMPS.forEach(m=>m.visible=!clear(m));trees.forEach(({m})=>{if(m.position.z>-4.7&&m.position.z<0)m.visible=!clear(m)});
  // Keep the action in the part of the screen that is not under a panel.
  const wide=innerWidth>=900,open=document.body.classList.contains('open'),meet=game.phase!=='play',tall=open&&!wide&&/intro|pick/.test(game.phase)?Math.max(0,$('#sheet').offsetHeight/innerHeight-.64):0,up=open&&!wide?(meet?.38+tall:.27):!open?(wide?.05:.09):meet?.03:0,left=open&&wide?Math.min(.2,230/innerWidth):0;sheet+=(up-sheet)*ease(dt*6);side+=(left-side)*ease(dt*6);
  if(sheet>.002||side>.002)cam.setViewOffset(innerWidth,innerHeight,innerWidth*side,innerHeight*sheet,innerWidth,innerHeight);else if(cam.view?.enabled)cam.clearViewOffset();
  fountain.visible=zoom>-.1||reach>2; mountains.scale.y=Math.max(.001,smooth((zoom-.12)/.4)); mountains.visible=zoom>.12;
  const s=lerp(26,85,clamp(zoom,0,1))*Math.sqrt(far),sc=sunL.shadow.camera; if(Math.abs(sc.right-s)>.5){sc.left=-s;sc.right=s;sc.top=s;sc.bottom=-s;sc.near=1;sc.far=320;sc.updateProjectionMatrix()}
  sunL.target.position.set(focus,0,0); sunL.position.set(focus-45,85,70);
}
const FOLK=[...[19,20,11,12,13,14,15,1,2,3,4,5,6],...Object.keys(SHEETS).filter(k=>k>20)]; // the sheets with people on them
let lifted=0,horizon='#e2f1e4',dist=22,reach=0;
function light(h){const n=night(h),dusk=Math.max(0,1-Math.abs(h-18.4)/1.6,1-Math.abs(h-6.4)/1.3),wint=E.on(S,'cold')?.12:0;
  ambient.color.set('#ffffff').lerp(new T.Color('#8f9be0'),Math.max(n,wint));ambient.intensity=lerp(2.05,1.5,n);sunL.color.set('#fff3dc').lerp(new T.Color('#ff9d5c'),dusk*(1-n)*.7).lerp(new T.Color('#8fa4ff'),n);sunL.intensity=lerp(1.75,.7,n);
  [7,8,17].forEach(k=>SHEETS[k].lit.emissiveIntensity=n*.5);SHEETS[9].lit.emissiveIntensity=n*.22;SHEETS[16].lit.emissiveIntensity=n*.3;for(const k in PANE)PANE[k].own.emissiveIntensity=n*.14;for(const k of FOLK)SHEETS[k].lit.emissiveIntensity=homes.opened?n*.12:0;
  if(hall.on){ambient.color.set('#ffffff').lerp(new T.Color('#ffdcae'),n);ambient.intensity=lerp(2.1,1.9,n);sunL.color.set('#fff3dc');sunL.intensity=lerp(1.3,.8,n);hall.update(h,n,seasonOf(S),cold)}
  for(const c in flatMat){const m=flatMat[c];if(m.userData.to)m.color.lerp(m.userData.to,.03)}land.update(.016,{night:n,horizon,dist,zoom:clamp(zoom,0,1)})}
let crisp=2; // goes down a little when a phone cannot keep up with the bigger town
function size(){renderer.setPixelRatio(Math.min(devicePixelRatio,crisp));renderer.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
function setZoom(z){zoomTo=clamp(z,-.3,1);if(zoomTo>.4&&followed){followed=null;ui?.unfollow()}ui?.zoomed(zoomTo)}
// Following someone moves in close and, if they are at home, opens the front of their house.
function follow(p,keep){followed=p;if(p&&!keep)setZoom(Math.min(zoomTo,-.15));if(p){const s=S.P[p.id];if(p.hidden){const q=PLACES[s.mode==='at'?s.at:'stop']||PLACES.stop;focusTo=q.x}else p.hi=1}ui.pick(p?{person:p.id}:null)}
function peek(){if(followed){const s=S.P[followed.id],g=s?.small?S.P[s.guard]:s;homes.open(s?.mode==='at'&&g&&s.at===S.hh[g.hh]?.home&&homes.H[s.at]&&(!homes.where(s.at,g.hh)?!s.spot:true)&&!s.spot?s.at:null)}}
const V=new T.Vector3(), px=(x,y,z)=>{V.set(x,y,z).project(cam);return[(V.x+1)/2*innerWidth,(1-V.y)/2*innerHeight]}, near=(e,x,y,z)=>{const p=px(x,y,z);return Math.hypot(p[0]-e.clientX,p[1]-e.clientY)};
// How many pixels tall one step of the town is, at a spot on the street.
function pxPerUnit(x,z){return Math.max(1,px(x,1.5,z)[1]-px(x,2.5,z)[1])}
function personAt(e,r=58){let best=null,bd=r;if(zoom<.62)for(const p of people){if(p.hidden||!p.g.visible)continue;const d=near(e,p.pos.x,p.pos.y+(p.m.position.y+p.h/2)*(p.size||1),p.pos.z);if(d<bd*(p.inside?.7:1)){bd=d;best=p}}
  if(!best&&zoom>.25)for(const id in tokens.all){const q=tokens.all[id];if(q.s<.5)continue;const d=near(e,q.g.position.x,q.g.position.y,-3);if(d<Math.min(bd,34)){bd=d;best=people.find(p=>p.id===id)}}return best}
// Small things that answer when you tap them.
const TOYS=[['fountain',()=>[fountain.position.x,1.1,8.2],()=>{sound.play('splash');for(let i=0;i<14;i++)drop(fountain.position.x,1.6,8.3,'#bfe6ee')}],['dog',()=>[dog.m.position.x,.6,dog.m.position.z],()=>{sound.play('bark');dog.run=1.6;bubble(asSpot(dog.m,1.2),'Woof!')}],['cat',()=>[cat.m.position.x,cat.m.position.y+.5,-3.9],()=>{sound.play('hello');bubble(asSpot(cat.m,1.1),'No.')}],['pigeons',()=>[-7.5,.5,9.4],()=>{pigeons.scare=2.4;sound.play('coo')}],
 ['bus',()=>[bus.position.x,1.6,2.9],()=>{sound.play('horn');bubble(asSpot(bus,3.2),'Honk!')}],['snowman',()=>SIGN.snowman[0].visible?[-10.8,1,10.2]:null,()=>{sound.play('hello');bubble(asSpot(SIGN.snowman[0],1.9),'What lovely weather!')}],['hotel',()=>zoom>.5?[14,5,36]:null,()=>{sound.play('bell');ui.toast((n=>`This is the hotel. ${n} ${n===1?'person':'people'} from Alderbank work${n===1?'s':''} here.`)(S.people.filter(p=>S.jobs[p.job]?.by==='hotel').length))}],['bellwick',()=>zoom>.5?[-31,5,37]:null,()=>{sound.play('page'in{}?'page':'paper');ui.pick({bellwick:1})}]];
const asSpot=(m,h)=>({pos:m.position,g:{visible:true},m:{position:{y:0}},h,hidden:false}), drops=[];
function drop(x,y,z,c){const m=new T.Mesh(dropG,colour(c));m.position.set(x,y,z);m.userData.v=[R(-2,2),R(3,6),R(-.5,.8)];scene.add(m);drops.push(m)}const dropG=new T.CircleGeometry(.12,8);
function dropsUpdate(dt){for(let i=drops.length;i--;){const m=drops[i],v=m.userData.v;v[1]-=dt*12;m.position.x+=v[0]*dt;m.position.y+=v[1]*dt;m.position.z+=v[2]*dt;if(m.position.y<0){scene.remove(m);drops.splice(i,1)}}}
// The first tap gets a surprise. A tap soon after gets what is on their mind instead.
function poke(p){const s=S.P[p.id];sound.play('hello');if(!sleeping(s)&&!p.lay&&!p.crowd&&!p.hidden&&!p.egg&&time>(p.next||0)&&surprise(p,'egg1')){p.next=time+25;return}p.egg=null;p.hop=.5;p.joy=.9;bubble(p,ui.say(s),undefined,undefined,undefined,tagOf(p))}
function tap(e){
  const p=personAt(e);if(p){if(followed===p||zoom>.4){poke(p);if(followed!==p){sound.play('paper');follow(p)}}else{follow(p);poke(p)}return}
  if(zoom<.3)for(const q of pots)if(S.hh[q.h]&&near(e,q.at.pos.x,.6,-2.75)<26){sound.play('paper');q.hop=.6;return follow(people.find(p=>p.id===q.id))}
  if(zoom<.4){const at=(x,y,z)=>near(e,x,y,z);if(pet.tap(at)||keeps.tap(at))return}
  for(const[,at,go]of TOYS){const a=at();if(a&&near(e,...a)<44)return go()}
  for(const m of trees)if(zoom<.2&&m.m.visible&&m.m.position.z>-6&&near(e,m.m.position.x,m.m.position.y+2.6,m.m.position.z)<46){sound.play('paper');const c={Spring:'#f3a9b8',Summer:'#7fb04e',Autumn:'#d9812e',Winter:'#ffffff'}[seasonOf(S)];for(let i=0;i<10;i++)drop(m.m.position.x+R(-1,1),m.m.position.y+R(2,4),m.m.position.z+.3,c);return}
  const r=90/(1+Math.max(0,zoom)*2.4);
  for(const k in homes.H){const h=homes.H[k];if(!h.list.some(id=>S.hh[id]))continue;if(near(e,PLACES[k].x,h.t>.5?h.rows*1.35:2.8,-4)<r*(h.t>.5?1.6:1)){followed=null;const o=homes.opened===k?null:k;homes.open(o);if(o){focusTo=PLACES[k].x;setZoom(-.3)}return ui.pick(o?{home:o}:null)}}
  for(const k of['grocery','diner','bakery','books','hall','school','clinic'])if(near(e,PLACES[k].x,2.6,-4)<r){sound.play('bell');followed=null;homes.open(null);return ui.pick(k==='hall'?{town:1}:k==='school'||k==='clinic'?null:{shop:k})}
  if(zoom<.7&&near(e,...Object.values(sunAt()))<60){sound.play('hello');gag||settings.still?0:startGag();return}
  followed=null;homes.open(null);ui.pick(null)}
const sunAt=()=>{const m=sun.visible?sun:moon;m.getWorldPosition(V);return{x:V.x,y:V.y,z:V.z}};
function input(){
  const el=renderer.domElement,pts=new Map();let moved=0,pinch=0;
  el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===1)moved=0;pinch=0});
  el.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p){if(e.pointerType==='mouse'){hover=personAt(e,46);el.style.cursor=hover?'pointer':'grab'}return}const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);
    if(pts.size===2){moved=99;const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)setZoom(zoomTo-(d-pinch)*.004);pinch=d;return}
    if(moved>6){if(followed&&Math.abs(dx)>1){followed=null;ui.unfollow()}focusTo-=dx/innerHeight*lerp(14,70,clamp(zoom,0,1));yawTo=clamp(yawTo-dx*.0009,-.3,.3)}});
  const up=e=>{if(pts.delete(e.pointerId)&&moved<7&&e.type==='pointerup')tap(e);yawTo=0};
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('pointerleave',()=>hover=null);
  el.addEventListener('wheel',e=>{e.preventDefault();const z=zoomTo;setZoom(zoomTo+clamp(e.deltaY,-60,60)*.0016);if(zoomTo<z&&!followed)focusTo+=(e.clientX/innerWidth-.5)*lerp(4,16,clamp(zoom,0,1))},{passive:false});
  addEventListener('keydown',e=>{if(e.target.closest?.('input,select'))return;const k=e.key;if(k==='ArrowLeft'||k==='ArrowRight'){followed=null;ui.unfollow();focusTo+=(k==='ArrowLeft'?-1:1)*lerp(4,16,clamp(zoom,0,1))}else if(k==='+'||k==='=')setZoom(zoomTo-.15);else if(k==='-')setZoom(zoomTo+.15);else if(k===' '&&e.target===document.body){e.preventDefault();ui.toggle()}else if(k==='Escape'){followed=null;homes.open(null);ui.pick(null)}});
  addEventListener('resize',size);document.addEventListener('visibilitychange',()=>sound.sleep(document.hidden));
}
let hover=null;
function tag(){const p=followed&&!followed.hidden?followed:hover&&!hover.hidden?hover:null,t=$('#tag');if(!p||!S.P[p.id]||zoom>.45||game.phase==='meeting'){t.hidden=true;return}const[x,y]=px(p.pos.x,p.pos.y-.05,p.pos.z);const a=S.P[p.id].act?.label||'';const s=p.L.name+'|'+a;if(t.dataset.s!==s){t.dataset.s=s;t.replaceChildren(Object.assign(document.createElement('b'),{textContent:p.L.name}),' '+a)}t.hidden=false;t.style.transform=`translate(-50%,6px) translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`}

// ---------- the chapter being played ----------
let ui,keeps,pet,laws,jumped=false,lastEv=0,hist=null,gone=false;
const SAVE='common-hours-2',game={ch:null,phase:'menu',snap:null,acts:[],guess:null,done:{},line:[],from:null,alts:null,picks:null,after:null,trail:null,run:null,last:null,result:null,eggs:{}};
watchErrors(()=>({chapter:game.ch&&game.ch.id,day:S&&E.day(S),phase:game.phase,seed:S&&S.seed,choices:game.acts}));
const daysPer=()=>28*game.ch.every, nextMeet=()=>Math.min(game.ch.seasons,(Math.floor((E.day(S)+(E.mins(S)>=600?0:-1))/28/game.ch.every)+1)*game.ch.every)*28*1440+(0);
// From the chapter list, the game to carry on with is still kept.
function save(){if(gone)return;const phase=game.phase==='menu'?game.saved:game.phase,text=JSON.stringify({done:game.done,eggs:game.eggs,cur:game.ch&&phase?{id:game.ch.id,phase,picks:game.picks,after:game.after,trail:game.trail,start:game.start,run:game.run,last:game.last,result:game.result,said:game.said,noted:game.noted,bets:game.bets,paper:game.paper,printed:game.printed,snap:game.snap,acts:game.acts,guess:game.guess,line:game.line,from:game.from,meet:game.meet,S,B,hist}:null});
  // If storage is full, the kept meetings make room. The town itself matters more, and a lost meeting can be played again.
  for(;;)try{localStorage.setItem(SAVE,text);return}catch(e){const k=pageKeys().pop();if(!k)return;try{localStorage.removeItem(k)}catch(e){return}}}
function load(){try{const d=JSON.parse(localStorage.getItem(SAVE));if(!d)return false;game.done=d.done||{};game.eggs=d.eggs||{};const c=d.cur;if(!c)return false;const ch=CHAPTERS.find(x=>x.id===c.id);if(!ch)return false;Object.assign(game,{ch,phase:c.phase,acts:c.acts,guess:c.guess,line:c.line||[],from:c.from,meet:c.meet,snap:E.copy(c.snap),picks:c.picks||null,after:c.after||null,start:c.start||null,trail:c.trail||null,run:c.run||newRun(),last:c.last||null,result:c.result||null,said:c.said||[],noted:c.noted||[],bets:c.bets||[],paper:c.paper||null,printed:c.printed||[]});pages=[];S=E.copy(c.S);B=E.copy(c.B);hist=c.hist;if(!S.rec)rebuild();if(game.meet)readPage(game.meet);return true}catch(e){return false}}
// A game saved before the goals were counted: play the same choices again from the start of the chapter, so the counts cover all of it.
// It takes about a third of a second for each season, so a long chapter just starts counting from now.
function rebuild(){if(E.day(S)>8*28)return;try{const p=firstPage(),w=walk(p,game.acts,S.t);while(!w.next().done);p.S.mark=S.mark;S=p.S;B=p.B;hist=p.hist;game.line=p.line;game.trail=p.trail}catch(e){}}

// ---------- going back to an earlier meeting ----------
// The town as it stood when each meeting opened, before anything was chosen, kept as text. They are also written to storage, squeezed small.
// One that is missing (an older save, or a full storage) is played again from the nearest one before it. Same luck, same choices, same town.
const PAGE='common-hours-page-';let pages=[],turning=false;
// kids: how each child stood, so that the next meeting can say what changed.
// How things stood when the player last chose. before: the town as that meeting opened. old: the same note from the choice before.
const since=(s,b,before,old)=>({...baseline(s,before,old),S:measure(s),B:measure(b),kids:Object.fromEntries(s.people.filter(p=>p.age<22).map(p=>[p.id,{well:p.well,company:p.company,small:!!p.small,job:!!s.jobs[p.job],miss:E.records(s).all.miss?.[p.id]||0}]))});
const meetAt=i=>i*daysPer()*1440+600, newRun=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const pageKeys=()=>{try{return Object.keys(localStorage).filter(k=>k.startsWith(PAGE)).sort((a,b)=>a.slice(PAGE.length)-b.slice(PAGE.length))}catch(e){return[]}};
const dropPages=after=>{pages.length=Math.min(pages.length,after+1);for(const k of pageKeys())if(+k.slice(PAGE.length)>after)try{localStorage.removeItem(k)}catch(e){}};
const pageText=p=>JSON.stringify({n:p.line.length,trail:p.trail,from:p.from,hist:p.hist,S:{...p.S,ev:[]},B:{...p.B,ev:[]}});
const openPage=text=>{const p=JSON.parse(text);return{line:game.line.slice(0,p.n),trail:p.trail,from:p.from,hist:p.hist,S:E.copy(p.S),B:E.copy(p.B)}};
function firstPage(){const S=E.copy(game.snap),B=E.copy(game.snap);for(const k in B.prog)E.act(B,{prog:{k,who:null}});E.act(B,{tax:game.ch.low});return{line:[],trail:null,from:since(S,B),hist:newHist(S),S,B}}
async function squeeze(text){const b=new Uint8Array(await new Response(new Blob([text]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(s)}
const unsqueeze=s=>new Response(new Blob([Uint8Array.from(atob(s),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
function keepPage(i,p){const text=pages[i]=pageText(p),run=game.run;squeeze(text).then(z=>{if(!gone&&game.run===run&&pages[i]===text)localStorage.setItem(PAGE+i,run+'|'+z)}).catch(()=>{})}
async function readPage(i){if(pages[i])return pages[i];const run=game.run;try{const v=localStorage.getItem(PAGE+i),at=v?v.indexOf('|'):-1;if(at<0||v.slice(0,at)!==run)return null;const text=await unsqueeze(v.slice(at+1));return game.run===run?pages[i]??=text:null}catch(e){return null}}
// Plays a page forward with the choices already made, the same way the live town does it, up to the moment `end`.
function*walk(p,acts,end){const s=p.S,b=p.B;for(let n=0;s.t<end;){if(E.mins(s)===600&&E.day(s)%daysPer()===0){const before=E.copy(s);for(const x of acts)if(x.t===s.t)E.act(s,x.a);delete s.broke;mark(s);p.from=since(s,b,before,E.day(s)?p.from:null)}
  E.step(s);record(s,p.hist);E.step(b);s.ev.length=b.ev.length=0;if(E.mins(s)===1200){const t={trail:p.trail};keepTrail(t,s);p.trail=t.trail;if(E.dom(s)===27)p.line.push(lineOf(s,b))}if(++n%200===0)yield}}
async function rewind(i){if(turning||!game.ch||i<0||i>game.meet)return;turning=true;stopAsking();document.body.inert=true;paused=true;skip=null;
  try{let p=null,j=i;for(;j>0&&!p;j--){const text=await readPage(j);if(text){p=openPage(text);break}}
    p??=firstPage();if(j<i){ui.toast('Turning back the pages…');await new Promise(r=>setTimeout(r,60));while(j<i){const w=walk(p,game.acts,meetAt(j+1));for(let t=performance.now();!w.next().done;)if(performance.now()-t>40){await new Promise(r=>setTimeout(r));t=performance.now()}j++;keepPage(j,p)}}
    if(game.result){game.last=game.result;game.result=null}
    Object.assign(game,{acts:game.acts.filter(x=>x.t<meetAt(i)),line:p.line,trail:p.trail,from:p.from,meet:i,said:(game.said||[]).filter(x=>x.m<i),bets:(game.bets||[]).filter(x=>x.m<i),paper:null,printed:(game.printed||[]).filter(x=>x.m<i),alts:null,after:null,saved:null,phase:'meeting'});hist=p.hist;B=p.B;followed=null;homes.open(null);setTown(p.S);dropPages(i);save();ui.phase()}
  finally{turning=false;document.body.inert=false}}
const lineOf=(S,B)=>({s:E.season(S),a:season(S),b:season(B),prog:Object.fromEntries(Object.entries(S.prog).map(([k,c])=>[k,c.who])),ev:S.now.map(e=>e.k)});
function setTown(s){S=s;settle();clockNow=S.t;hv=hour=(S.t%1440)/60;leafKey='';keeps?.soon();for(const p of people){p.hidden=true;p.g.visible=false;p.board=null;p.crowd=null;p.kk=null;p.egg=null;p.hi=0;p.mode=p.trip=null}for(const k in HANG)HANG[k].on=null;paneT=0;for(const q of pots){q.s=-1;q.got=S.led.cash?.homes[q.h]||0;q.mail=0}for(const k in trade)trade[k].sold=0;for(const k in felt)delete felt[k];cashSeen=S.led.cash?.cost||0;S.ev.length=0;lastEv=S.t;jumped=true;setTimeout(()=>jumped=false,200)}
function startChapter(id,seed){stopAsking();const c=CHAPTERS.find(x=>x.id===id);const s=begin(E,c,seed);while(s.t<600)E.step(s);game.ch=c;game.snap=E.copy(s);game.acts=[];game.guess=null;game.line=[];game.alts=null;game.picks=null;game.after=null;game.trail=null;game.run=newRun();game.last=null;game.result=null;game.said=[];game.noted=[];dropPages(-1);game.bets=[];game.paper=null;game.printed=[];game.meet=0;game.phase='intro';hist=newHist(s);setTown(s);B=E.copy(s);for(const k in B.prog)E.act(B,{prog:{k,who:null}});E.act(B,{tax:c.low});game.from=since(S,B);mark();paused=true;followed=null;homes.open(null);tokens.lens='money';save();return c}
const mark=(s=S)=>{s.mark={};for(const k in s.led)s.mark[k]={homes:{...s.led[k].homes},missed:{...s.led[k].missed},cost:s.led[k].cost}};
// Everyone comes into the town hall. talk: the two neighbors who speak, who stand at the front. The rest sit on the benches, short ones and the first cast nearest.
// The street waits as it was. room(false) goes back to it while the meeting is still on, to look at something there.
function gather(talk=hall.talk||[]){hall.talk=talk;const spot=hall.seat(people.filter(p=>S.P[p.id]).map(p=>{const s=S.P[p.id];return{id:p.id,base:baseOf(s),h:tall(s),first:!NEW.has(p.id),chair:p.wheels}}),talk);
  for(const p of people){p.w=null;p.cheer=0;p.board=null;if(!S.P[p.id]){p.seat=p.crowd=null;continue}const q=p.seat=spot[p.id]||null;p.crowd=q?[hall.HX+q.x,q.z]:0}followed=null;homes.open(null);focusTo=-31;setZoom(.06);hall.show(true);hallBox=null}
function leave(){if(!hall.on)return;hall.show(false);hall.hand=null;focus=focusTo;zoom=zoomTo;for(const p of people){p.seat=null;p.crowd=null;p.shade.position.set(0,.075,.05);p.hidden=true;p.g.visible=false;p.pos.set(0,0,0)}}
const room=on=>{if(on){if(!hall.on)gather()}else leave()};
const scatter=()=>{leave();people.forEach(p=>{p.crowd=null;p.cheer=0})};
// Whoever makes the wish stands outside their own front door to say it.
function stand(id){const p=people.find(p=>p.id===id),x=PLACES[S.hh[S.P[id]?.hh]?.home]?.x;if(!p||x===undefined)return false;p.crowd=[x+1.6,-.6];p.cheer=0;p.w=null;focusTo=x+1.6;return true}
function advance(){
  E.step(S);record(S,hist);E.step(B);B.ev.length=0;const m=E.mins(S),d=E.day(S);
  if(m===1255&&E.dow(S)===6)ui.sunday?.();
  if(m===1200){keepTrail(game,S);if(E.dom(S)===27)game.line.push(lineOf(S,B))}
  if(m===600&&S.now.some(e=>e.k==='family'&&e.at===d))vanT=7;
  if(m===600&&d>0&&d%daysPer()===0){skip=null;game.meet++;game.phase=d>=game.ch.seasons*28?'end':'meeting';paused=true;if(game.phase==='meeting')keepPage(game.meet,{line:game.line,trail:game.trail,from:game.from,hist,S,B});save();ui.phase();return false}
  if(m===0&&d%7===0)save();return true;
}
// Each press starts again from how the meeting opened and puts every choice of this meeting on top. So trying things out first leaves no trace, and a replay matches.
function act(a){const same=x=>x.t===S.t&&('tax'in a&&'tax'in x.a||'wild'in a&&'wild'in x.a||a.prog&&x.a.prog?.k===a.prog.k);game.acts=game.acts.filter(x=>!same(x));if(!('wild'in a)||a.wild)game.acts.push({t:S.t,a}); // no silly law is the same as never having pressed it, so it is not kept
  const text=game.meet&&pages[game.meet],fresh=game.meet?text&&E.copy(JSON.parse(text).S):E.copy(game.snap);if(!fresh||fresh.t!==S.t)return E.act(S,a);fresh.mark=S.mark;S=fresh;for(const x of game.acts)if(x.t===S.t)E.act(S,x.a)}
// What was running as this meeting opened, before anything was pressed.
let opened={};const opening=()=>{const text=game.meet&&pages[game.meet];if(!text)return S.prog;if(opened.text!==text)opened={text,prog:JSON.parse(text).S.prog};return opened.prog};
function go(){scatter();mark();const page=game.meet&&pages[game.meet],before=game.meet?page&&E.copy(JSON.parse(page).S):game.snap;game.from=since(S,B,before&&before.t===S.t?before:S,game.meet?game.from:null);game.noted=[];game.phase='play';paused=false;save()}
// Jump to the next meeting without missing it: time runs fast while you watch the season pass.
function skipAhead(){const end=(Math.floor((S.t-600*1)/1440/daysPer())+1)*daysPer()*1440+600,left=end-S.t;skip={rate:left/clamp(left/1440/28*4.2,3,13)};if(followed){followed=null}homes.open(null);ui.pick(null);setZoom(Math.max(zoomTo,.5));focusTo=0;paused=false}
// The same chapter again with other choices for its main program. Everything else stays as the player chose it.
let asking=0,busy=[];const stopAsking=()=>{asking++;busy.forEach(w=>w.terminate());busy=[]}; // leaving the account ends its what-ifs
function whatIfs(done){stopAsking();const me=asking,k=game.ch.key,end=S.t,t0=game.snap.t,had=game.acts.filter(x=>x.a.prog?.k===k&&x.a.prog.who).at(-1)?.a.prog,size=(S.prog[k]||had)?.size||2,rest=game.acts.filter(x=>x.a.prog?.k!==k),at=a=>({t:t0,a}),only=(k,who,size)=>at({prog:{k,who,size}});
  const off=Object.keys(game.snap.prog).map(k=>only(k,null)),low=game.ch.low,plain=(k,w)=>PROG.NOSIZE[k]?.includes(w),R={none:[only(k,null),...rest],all:[only(k,'all',size),...rest],need:[only(k,'need',size),...rest],strict:[only(k,'strict',size),...rest]};
  if(game.ch.tools.build)R.build=[only(k,null),...rest.filter(x=>x.a.prog?.k!=='build'),only('build','all',2)].sort((a,b)=>a.t-b.t);
  if(game.ch.tools.build)R.allow=[only(k,null),...rest.filter(x=>x.a.prog?.k!=='build'),only('build','allow',1)].sort((a,b)=>a.t-b.t);
  if(PROG.PROGRAMS[k].who.rota&&!game.ch.only)R.rota=[only(k,'rota',1),...rest];
  if(game.ch.tools.tax)R.low=[...off,at({tax:low,shape:'flat'})]; // leaving people more of their pay is a route too
  if(game.ch.versus)R.other=[only(game.ch.versus,'all',2),...rest.filter(x=>x.a.prog?.k!==game.ch.versus)]; // some questions compare two programs
  // Two lists of choices are the same if the town starts the same way and the later choices match. The same run is done once, and shown once.
  const sig=acts=>{const key_=(k,w,z)=>w+(plain(k,w)?'':z),s={tax:game.snap.tax,shape:game.snap.shape||'flat',prog:Object.fromEntries(Object.entries(game.snap.prog).map(([k,c])=>[k,key_(k,c.who,c.size)]))},later=[];for(const{t,a}of acts){const id=a.prog&&(a.prog.who?key_(a.prog.k,a.prog.who,a.prog.size):null);if(t>t0)later.push([t,a.tax??null,a.shape??null,a.prog?.k||'',id,a.wild??null]);else{if('tax'in a)s.tax=+a.tax;if(a.shape)s.shape=a.shape;if(a.prog){if(id)s.prog[a.prog.k]=id;else delete s.prog[a.prog.k]}}}return JSON.stringify([s.tax,s.shape,Object.entries(s.prog).sort(),later])};
  const mine=sig(game.acts),seen={},alone=sig(game.acts.filter(x=>x.t===t0&&x.a.prog?.k===k)),rows={same:[],lowtax:low,you:{rest:mine!==alone&&!(R.low&&mine===sig(R.low))}};let left=1;const ready=()=>{if(--left)return;for(const key of rows.same){rows[key]=rows[seen[sig(R[key])]];if(key==='low'&&rows.low===rows.none)rows.lowIsNone=true}done(rows)};
  for(const key of['none','all','need','strict','rota','allow','build','low','other']){if(!R[key])continue;const g=sig(R[key]);if(seen[g]){rows.same.push(key);continue}seen[g]=key;if(g===mine){rows[key]={...measure(S),line:game.line.map(l=>l.a),mine:1};continue}left++;run(R[key],r=>{rows[key]=r;ready()})}
  ready();
  function run(acts,then){let told=false,late;const cb=r=>{if(told)return;told=true;clearTimeout(late);if(me===asking)then(r)},snap=JSON.parse(JSON.stringify(game.snap));let w;try{w=new Worker(URL.createObjectURL(new Blob([WORKER],{type:'text/javascript'})));busy.push(w);w.onmessage=e=>{w.terminate();cb(e.data.row)};w.onerror=()=>{w.terminate();clearTimeout(late);slow()};late=setTimeout(slow,30000);w.postMessage({id:1,snap,acts,end})}catch(e){clearTimeout(late);slow()} // a browser can drop a worker without a word: then the page works it out too, and the first answer counts
    function slow(){const g=replay(snap,acts,end),f=()=>{if(told||me!==asking)return;const t=performance.now();let r;do{r=g.next()}while(!r.done&&performance.now()-t<12);r.done?cb(r.value):setTimeout(f,4)};f()}}}
// Weather and notices that go with an event.
let snow,fall,snowGround,noBus;
function buildEvents(){
  const dots=(n,size,op)=>{const g=new T.BufferGeometry(),p=new Float32Array(n*3);for(let i=0;i<n;i++){p[i*3]=R(-24,24);p[i*3+1]=R(0,15);p[i*3+2]=R(-8,13)}g.setAttribute('position',new T.BufferAttribute(p,3));const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d');x.fillStyle='#fff';x.beginPath();if(size>.31)x.ellipse(16,16,14,7,.6,0,7);else x.arc(16,16,14,0,7);x.fill();const s=new T.Points(g,new T.PointsMaterial({size,map:new T.CanvasTexture(c),transparent:true,depthWrite:false,opacity:op}));s.frustumCulled=false;s.visible=false;scene.add(s);return s};
  snow=dots(1500,.3,.95);fall=dots(70,.42,.95);
  snowGround=[[-90,90,-9,0],[-90,90,4.6,15],[-150,150,31,80]].map(([a,b,q,r])=>{const m=new T.Mesh(new T.PlaneGeometry(b-a,r-q),new T.MeshLambertMaterial({color:'#f4f7fb',transparent:true,opacity:0,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set((a+b)/2,.045,(q+r)/2);m.receiveShadow=true;scene.add(m);return m});
  noBus=sign('NO BUS: BRIDGE REPAIRS',BUS_X+1.4,2.9,5.3,.5,'#c9503a','#fffaf0');noBus.visible=false}
let cold=0;function eventsUpdate(dt){
  const near=zoom<.7,sway=(o,v,w)=>{const a=o.geometry.attributes.position;for(let i=0;i<a.count;i++){let y=a.getY(i)-dt*(v+(i%7)*.12);if(y<0)y+=15;a.setY(i,y);a.setX(i,a.getX(i)+Math.sin(time*w+i)*dt*.6)}a.needsUpdate=true;o.position.x=focus;const k=1+Math.max(0,zoom)*3;o.scale.set(k,k,1)};
  cold+=((E.on(S,'cold')?1:0)-cold)*Math.min(1,dt*.8);snow.visible=cold>.05;if(snow.visible){sway(snow,1.1,1);snow.material.opacity=cold}
  const s=seasonOf(S),c={Spring:'#f7b7c4',Autumn:'#d9812e',Summer:null,Winter:null}[s];fall.visible=!!c&&near&&cold<.3;if(fall.visible){fall.material.color.set(c);sway(fall,.7,1.4)}
  if(hall.on)snow.visible=fall.visible=false;
  snowGround.forEach(m=>{m.visible=cold>.05;m.material.opacity=cold*.8});noBus.visible=E.on(S,'bridge')}
// Tells the music where the player is, so it can choose a song.
const playing=()=>{const q=game.phase,where=q==='menu'?'title':q==='play'?'street':q==='end'?'ending':'meeting';sound.scene?.({where,chapter:where==='title'?null:game.ch?.id??null,fast:where==='street'&&!paused&&(fast||!!skip)})};
const rateNow=()=>skip?skip.rate:4.8*Math.exp(Math.max(0,zoom)*5.7)*(fast?3:1);
function tick(dt,run=true){
  time+=dt;if(run){const m=clockNow%1440,nightly=!skip&&zoom<.2&&(m>=1385||m<325)&&!(followed&&homes.opened),r=nightly?Math.max(26,rateNow()):rateNow();clockNow+=dt*r;while(clockNow>=S.t+E.TICK)if(!advance()){clockNow=S.t;break}}
  hour=(clockNow%1440)/60;
  // Far out, days pass too quickly to show, so the light settles on a long afternoon.
  const far=rateNow()>260||game.phase==='meeting'&&run,want=far?14+2*Math.sin(time*.12):hour;let diff=want-hv;if(!far&&diff<-12)diff+=24;hv=far||Math.abs(diff)>.6?(hv+clamp(diff,-dt*16,dt*16)+24)%24:want;
  if(!skip)for(const e of S.ev)if(e.t>lastEv&&e.who&&zoom<.35){const q=people.find(p=>p.id===e.who);if(e.kind==='wages'||e.kind==='shop'||e.kind==='council grant'){const pot=pots.find(b=>b.h===e.to);if(pot)bubble(q&&!q.hidden?q:pot.at,'+'+E.money(e.amt),true,'#2e7040');sound.play('coin',.5)}else if(q){bubble(q,'−'+E.money(e.amt),true,'#b03320');if(q===followed)sound.play('spend',.3)}}if(S.ev.length)lastEv=Math.max(lastEv,S.ev.at(-1).t);S.ev.length=0;
  if(S.people.length!==peopled)settle();seats();peek();homes.update(dt,()=>sound.play('flip',.2),night(hv));if(hall.on){const c=time%8;if(c>1.7)hall.hand=null;else if(!hall.hand){const l=people.filter(p=>p.seat?.kind==='sit'&&rect[p.base+'-wave']);hall.hand=l.length?l[Math.floor(Math.max(0,time)/8*7.3)%l.length].id:null}}people.forEach(p=>p.update(dt,time));snores(dt,scene);tokens.update(dt,zoom,yaw,baseOf,clamp(1.15/cam.aspect,1,1.55),inRoom,jumped||settings.still);animals(dt,hour,time);skyUpdate(dt,hv,time);signals(dt);eventsUpdate(dt);places(dt);delights(dt);seasonUpdate();programsUpdate(dt);keeps.update(dt,zoom,x=>homes.opened&&Math.abs(x-PLACES[homes.opened].x)<8.2);pet.update(dt,time,hour,game.phase);laws.update(dt,hour,night(hv),zoom,jumped||!!skip);dropsUpdate(dt);updateNotes(dt);
  for(const p of pops){const q=clamp((time-p.delay)/.7,0,1);p.m.rotation.x=q>=1?0:-Math.PI/2*(1-(1+2.2*Math.pow(q-1,3)+1.2*Math.pow(q-1,2)))} // buildings pop up
  if(signs[0].scale.x<1){const up=smooth(clamp((time-2.2)/.4,.001,1));signs.forEach(m=>m.scale.setScalar(up||.001))}
  const on=k=>!SHOPS[k].shut.includes(E.dow(S))&&hour>=SHOPS[k].open[0]-(k==='diner'?.4:0)&&hour<SHOPS[k].open[1]+.2;
  const dine=on('diner')||zoom>.35&&openT>.5;openT=clamp((openT??(dine?1:0))+(dine?dt:-dt)*.8,0,1);if(time>1.2)frontHinge.rotation.x=step(smooth(openT),24)*Math.PI/2*.985; // Dot's folds open
}
let openT;
async function start(){
  await loadArt();const had=!Q.has('ch')&&load();if(!had){const s=begin(E,CHAPTERS[0]);while(s.t<600)E.step(s);S=s;B=E.copy(s);E.act(B,{tax:CHAPTERS[0].low});hist=newHist(s)}
  await ready();buildTown();buildAnimals();buildSky();
  clockNow=S.t;for(const p of FIRST)new Puppet(p.id);buildSigns();buildEvents();settle();
  const over=(m,t)=>bubble(asSpot(m,m.geometry.parameters.height*.6),t);keeps=makeKeepsakes({make:patch,getS:()=>S,sound,say:over});laws=makeLaws({make:patch,band:(m=>(m.visible=false,m))(paper('band',3.4,2.2,0,7)),scene,getS:()=>S,puppets:people,zed:(x,y,z)=>snore(scene,x,y,z,1.2),still:()=>settings.still});pet=makePet({paper,swap,rect,make:patch,getS:()=>S,sound,say:over,test:Q.has('pet'),still:()=>settings.still,perch:()=>hall.on?hall.sill:null});
  // With a level, 0 to 3, it is the whole child: sitting to think, standing, striding or jumping. The same level is the same picture in both towns.
  const FIGURE=['sit','stand','walka','x1'],face=(n,level)=>{const c=document.createElement('canvas');c.width=c.height=128;const base=LOOK[n]?baseOf(S.P[n]||{id:n,age:LOOK[n].age}):n,full=level!==undefined,v=base+'-'+(full?FIGURE[level]:'stand'),k=rect[v]?v:base+'-stand',[x,y,w,h]=rect[k].r,s=Math.min(w,h*.56);if(!img[k])return c;if(full){const q=200/rect[base+'-stand'].r[3];c.width=Math.round(w*q);c.height=Math.round(h*q);c.getContext('2d').drawImage(img[k],x,y,w,h,0,0,c.width,c.height);return c}c.getContext('2d').drawImage(img[k],x+(w-s)/2,y+2,s,s,2,4,124,124);return c};
  // A building or a thing from the street, whole, for the front page.
  const prop=n=>{const c=document.createElement('canvas');c.width=c.height=144;const[x,y,w,h]=rect[rect[n]?n:'townhall'].r,q=Math.min(132/w,132/h);c.getContext('2d').drawImage(img[rect[n]?n:'townhall'],x,y,w,h,(144-w*q)/2,138-h*q,w*q,h*q);return c};
  hall=makeHall({scene,sky:skyC,LEAF,art:n=>rect[n]&&img[n]?[img[n],...rect[n].r]:null});
  tokens=makeTokens({scene,face,getS:()=>S,stage,E});size();
  ui=startUI({eggs,ready,get big(){return big},isNew:id=>NEW.has(id),get S(){return S},get B(){return B},get hist(){return hist},game,CHAPTERS,people:PEOPLE,face,prop,sound,tokens,homes,scene:playing,follow:id=>follow(people.find(p=>p.id===id)),unfollow:()=>{followed=null;homes.open(null)},look:x=>{focusTo=x},
    act,go,skipAhead,startChapter,opening,gather,scatter,room,stand,rewind,whatIfs,save,setZoom,get zoom(){return zoomTo},get x(){return focusTo},px,rate:()=>rateNow(),get skipping(){return !!skip},pause:v=>{paused=v},speed:v=>fast=v,home:()=>{game.phase='menu';paused=true;save()},wipe:()=>{gone=true;try{localStorage.removeItem(SAVE);for(const k of pageKeys())localStorage.removeItem(k)}catch(e){}location.reload()}});
  input();if(Q.has('ch')){await ready(Q.get('ch'));startChapter(Q.get('ch'),+Q.get('seed')||0);for(const x of(Q.get('do')||'').split(',').filter(Boolean)){const[k,w,z]=x.split(':');act(k==='tax'?{tax:+w}:{prog:{k,who:w,size:+z||2}})}
    if(Q.has('day')){if(Q.get('ch')==='years')game.picks=PICK.ids.slice(0,3);go();const to=+Q.get('day')*1440;while(S.t<to&&advance());clockNow=S.t;hv=hour=(S.t%1440)/60;for(const p of people)p.hidden=true;if(game.phase==='play')paused=Q.has('hold')}if(Q.has('follow'))setTimeout(()=>follow(people.find(p=>p.id===Q.get('follow')),Q.has('z')),300);if(Q.has('open'))setTimeout(()=>{homes.open(Q.get('open'));focusTo=PLACES[Q.get('open')].x;setZoom(-.3);ui.pick({home:Q.get('open')})},300)}
  setZoom(zoomTo);if(Q.has('x'))focusTo=focus=+Q.get('x');ui.phase(true);
  window.town={get ui(){return ui},get hall(){return hall},bubble,tagOf,CHAPTERS,get keeps(){return keeps},get pet(){return pet},PANE,HANG,zs,surprise,slots,eggs,settle,SHEETS,LATE,get big(){return big},get crisp(){return crisp},rare:()=>rareT=0,sees:x=>{focusTo=focus=x},count,people,tick,startGag,renderer,E,pots,trade,notes,game,homes,tokens,sound,advance,rewind,get hist(){return hist},get S(){return S},get B(){return B},get clock(){return clockNow},sync:()=>clockNow=S.t,get zoom(){return zoom},act,px};
  let last=performance.now(),uiT=1,slow=0,pace=.016,frame=0;renderer.setAnimationLoop(now=>{let dt=Math.min(.05,(now-last)/1000);last=now;
    // If the bigger town runs under about 30 pictures a second for two seconds, draw a little less sharply, and shadows every other time.
    pace+=(dt-pace)*.05;if(big&&pace>.033){if((slow+=dt)>2&&crisp>1){crisp-=.5;slow=0;size()}}else slow=0;renderer.shadowMap.autoUpdate=crisp===2;if(crisp<2&&frame++%2)renderer.shadowMap.needsUpdate=true;camera(dt);tick(dt,!paused);light(hv);
    if((uiT+=dt)>.25){uiT=0;ui.refresh(clockNow);playing();sound.mood({night:night(hv),season:seasonOf(S),zoom:clamp(zoom,0,1),snow:cold,trouble:S.now.some(e=>EVENTS[e.k].bad&&e.to-E.day(S)>0)?1:0})}tag();renderer.render(scene,cam)});
  addEventListener('pagehide',save);document.body.classList.add('ready');
  // The pictures of people go to the graphics card a sheet at a time, so nobody's first wave makes the street stutter.
  const rest=FOLK.filter(k=>SHEETS[k].im).map(k=>SHEETS[k].lit.map);const warm=()=>{const t=rest.shift();if(t){renderer.initTexture(t);setTimeout(warm,120)}};setTimeout(warm,600);
}
start();
