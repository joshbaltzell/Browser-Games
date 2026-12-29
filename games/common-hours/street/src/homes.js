// Homes that flip over like a card to show the rooms inside. What is in a room depends on how the household is doing.
import * as T from 'three';
import {PLACES,HOUSES} from './world.mjs';
import {HOMES2} from './neighbors.mjs';
const FACE={flats:['flats',8.4],row:['rowhouse',6.6],cottageE:['house1',5],cottageW:['house2',5],crescent:['house3',5.4],corner:['house2',5],terrace:['rowhouse',6.6],block:['block',7.9],double:['double',5.4]};
const WALL={nora:'#f2d9a4',len:'#cfdcb4',mika:'#e9c4ae',alma:'#dcc7dc',cal:'#c9c3e6',lena:'#cfe0cb',jo:'#f3c9b9',fay:'#ded0ec',mina:'#f3d3c4',omar:'#d8d2b8',gus:'#c5d8e4',walt:'#c8d5e8',abe:'#e4cdb9',rosa:'#efc8bd',bruno:'#f0d3a8',dot:'#f6cfc6',ray:'#cfe3c0',ruth:'#d6d3ea',
 hugo:'#bcd3ea',zuri:'#f6dd8f',dev:'#e8c3c8',tariq:'#f0d9ae',marge:'#e3cdea',pearl:'#f2c4bd',edie:'#d9c0d2',otto:'#bfd8d3',quinn:'#cbe3c4',uma:'#f3cba8',kofi:'#f6e6cf',wren:'#d9e59f',nils:'#ddc7b0',bex:'#d3c6e0',luz:'#fae3a0',yusuf:'#e6bfa4'};
const LIKES={nora:'stove',len:'radio',mika:'shelf',alma:'piano',cal:'radio',lena:'boxes',jo:'radio',fay:'piano',mina:'stove',omar:'desk',gus:'toybox',walt:'shelf',abe:'radio',rosa:'toybox',bruno:'stove',dot:'stove',ray:'radio',ruth:'shelf',
 hugo:'armchair',zuri:'toybox',dev:'radio',tariq:'desk',marge:'armchair',pearl:'piano',edie:'wardrobe',otto:'radio',quinn:'stove',uma:'shelf',kofi:'stove',wren:'boxes',nils:'desk',bex:'tub',luz:'houseplant',yusuf:'houseplant'};
const ALL=[...HOUSES,...HOMES2];
// Dev's door is up two steps in the picture, so a paper ramp lies over them. It is part of the front, and folds away with it.
function ramp(face,h,wide){const up=h*.1,out=1.3,len=Math.hypot(up,out),c=document.createElement('canvas');c.width=96;c.height=128;const x=c.getContext('2d');x.fillStyle='#fffaf0';x.fillRect(0,0,96,128);x.fillStyle='#c98a4b';x.fillRect(7,4,82,118);x.fillStyle='#b9763b';for(let i=0;i<7;i++)x.fillRect(7,18+i*16,82,3);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(1.02,len),new T.MeshLambertMaterial({map:t,side:T.DoubleSide})),X=wide*.222;m.rotation.x=-Math.atan2(out,up);m.position.set(X,up/2+.03,.08+out/2);
  const s=new T.Shape([new T.Vector2(0,0),new T.Vector2(out,0),new T.Vector2(0,up)]),g=new T.ShapeGeometry(s),side=new T.MeshLambertMaterial({color:'#f6ecd6',side:T.DoubleSide});face.add(m);for(const d of[-.51,.51]){const q=new T.Mesh(g,side);q.rotation.y=-Math.PI/2;q.position.set(X+d,.03,.08);face.add(q)}}
export const RW=3.5,RH=2.7,BUNK=.74; // BUNK: how far apart brothers' and sisters' stacked beds are
export function makeHomes({paper,scene,getS,stage,cold}){
  const H={},lamp=new T.PointLight(0xffdf9e,0,17,1.1);scene.add(lamp);
  // Who lives where in this town. Called when a town opens or somebody moves in. A home with no place on the street, or with nobody in it, is left out. Returns the homes put up just now.
  function settle(){const S=getS(),big=HOMES2.some(h=>S.hh[h.id]),made=[];for(const k in FACE){if(!PLACES[k])continue;const list=(big?ALL.filter(h=>h.home===k&&S.hh[h.id]):HOUSES.filter(h=>h.home===k)).map(h=>h.id).sort((a,b)=>(b==='dev')-(a==='dev')); // Dev has a room at street level
      let h=H[k];if(!h){if(!list.length)continue;const g=new T.Group();g.position.set(PLACES[k].x,0,-4);scene.add(g);h=H[k]={k,g,face:paper(FACE[k][0],FACE[k][1],0,0,0,g),list:[],cols:1,rows:1,t:0,want:false,inner:null,key:''};if(k==='double')ramp(h.face,FACE[k][1],h.face.geometry.parameters.width);made.push(k)}
      if(h.list.join()!==list.join()){h.list=list;h.up=big;h.cols=list.length>4?3:list.length>1?2:1;h.rows=Math.ceil(list.length/h.cols);h.key=''}h.g.visible=list.length>0;if(!list.length)h.want=false}
    return made}
  const room=(k,i)=>{const h=H[k],c=i%h.cols,q=Math.floor(i/h.cols),r=h.up?h.rows-1-q:q,n=q===h.rows-1?h.list.length-q*h.cols:h.cols;return[(c-(n-1)/2)*RW,(h.rows-1-r)*RH+.12]};
  const tex=(id,s)=>{const c=document.createElement('canvas');c.width=350;c.height=270;const x=c.getContext('2d');x.fillStyle='#fffaf0';x.fillRect(0,0,350,270);x.fillStyle=WALL[id]||'#eadfc6';x.fillRect(9,9,332,206);
    x.globalAlpha=.28;x.fillStyle='#fffaf0';for(let i=0;i<9;i++)for(let j=0;j<5;j++){x.beginPath();if(id.length%2)x.arc(30+i*37,28+j*42+(i%2)*18,5,0,7);else x.rect(24+i*37,10,9,205);x.fill()}x.globalAlpha=1;
    x.fillStyle=s?'#b98455':'#a58b73';x.fillRect(9,212,332,49);x.fillStyle='#0000001a';for(let i=0;i<6;i++)x.fillRect(9+i*58,212,2,49);x.fillStyle='#fff6e0';x.fillRect(9,205,332,8);
    if(s===0){x.strokeStyle='#8a7a6455';x.lineWidth=3;x.beginPath();x.moveTo(250,9);x.lineTo(238,48);x.lineTo(256,72);x.lineTo(244,104);x.stroke()}
    x.fillStyle='#fffaf0';x.font='800 21px "Avenir Next","Trebuchet MS",sans-serif';const n=id[0].toUpperCase()+id.slice(1),w=x.measureText(n).width+22;x.beginPath();x.roundRect(18,18,w,30,9);x.fill();x.fillStyle='#7a3b22';x.fillText(n,29,40);
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
  function build(h){const S=getS();if(h.inner){h.g.remove(h.inner);h.inner.traverse(o=>{if(o.userData.own){o.material.map.dispose();o.material.dispose()}})}
    const g=h.inner=new T.Group();g.rotation.y=Math.PI;g.position.z=-.12;h.g.add(g);
    h.list.forEach((id,i)=>{const hh=S.hh[id];if(!hh)return;const[x,y]=room(h.k,i),s=stage(S,hh),kids=S.people.filter(p=>p.hh===id&&p.child).length,q=(n,ht,dx,z=.1,dy=0)=>{const m=paper(n,ht,x+dx,y+dy,z,g);m.castShadow=false;return m};
      const m=new T.Mesh(new T.PlaneGeometry(RW,RH).translate(0,RH/2-.12,0),new T.MeshLambertMaterial({map:tex(id,s),emissive:0xffd58a,emissiveIntensity:.06}));m.position.set(x,y,0);m.userData.own=1;g.add(m);
      q('bed',.92,-1.02);for(let b=0;b<Math.max(kids&&1,Math.min(3,kids));b++)q('smallbed',.66,.05,.12-b*.01,b*BUNK);q(s>1?'dinner':'emptytable',s>1?.98:.66,1.02,.16);
      if(s>1||s===1&&!kids)q('floorlamp',1.15,.38,.06);if(s===0)q('bills',.6,.25,.3);if(s===3){q('picture',.6,-.3,.05,1.35);q('houseplant',.72,1.55,.05)}if(s>=2)q('window',.8,.75,.04,1.22);
      if(s>0)q(LIKES[id]||'armchair',.8,-.28,.05);if(cold())q('blanket',.5,.55,.32)})}
  return{H,room,BUNK,settle,
    // Which room a person is in, as world coordinates, or null when that house is shut.
    where(place,hh){const h=H[place];if(!h||h.t<.92||!h.inner)return null;const i=h.list.indexOf(hh);if(i<0)return null;const[x,y]=room(place,i);return[h.g.position.x+x,y]},
    open(k){for(const n in H)H[n].want=n===k&&H[n].list.length>0},get opened(){return Object.keys(H).find(k=>H[k].want)||null},
    update(dt,onFlip,dark=0){const S=getS(),o=Object.values(H).find(h=>h.t>.5);if(o)lamp.position.set(o.g.position.x,o.rows*RH/2+.6,1.6);lamp.intensity=o?(o.t-.5)*2*(3+dark*17):0;for(const k in H){const h=H[k],was=h.t;h.t=Math.min(1,Math.max(0,h.t+(h.want?dt:-dt)*1.7));if(h.want||h.t){const key=h.list.map(id=>S.hh[id]?stage(S,S.hh[id])+'k'+S.people.filter(p=>p.hh===id&&p.child).length:'-').join()+cold();if(key!==h.key){h.key=key;build(h)}}
        if(h.t!==was){if(!was||was===1)onFlip?.();const e=h.t*h.t*(3-2*h.t);h.g.rotation.y=e*Math.PI;h.g.position.y=Math.sin(e*Math.PI)*.8;h.face.visible=h.t<.5;h.inner.visible=h.t>=.5}else if(h.inner)h.inner.visible=h.t>=.5}}}
}
