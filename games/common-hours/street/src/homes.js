// Homes that flip over like a card to show the rooms inside. What is in a room depends on how the household is doing.
import * as T from 'three';
import {PLACES,HOUSES} from './world.mjs';
const FACE={flats:['flats',8.4],row:['rowhouse',6.6],cottageE:['house1',5],cottageW:['house2',5],crescent:['house3',5.4],corner:['house2',5],terrace:['rowhouse',6.6]};
const WALL={nora:'#f2d9a4',len:'#cfdcb4',mika:'#e9c4ae',alma:'#dcc7dc',cal:'#c9c3e6',lena:'#cfe0cb',jo:'#f3c9b9',fay:'#ded0ec',mina:'#f3d3c4',omar:'#d8d2b8',gus:'#c5d8e4',walt:'#c8d5e8',abe:'#e4cdb9',rosa:'#efc8bd',bruno:'#f0d3a8',dot:'#f6cfc6',ray:'#cfe3c0',ruth:'#d6d3ea'};
const LIKES={nora:'stove',len:'radio',mika:'shelf',alma:'piano',cal:'radio',lena:'boxes',jo:'radio',fay:'piano',mina:'stove',omar:'desk',gus:'toybox',walt:'shelf',abe:'radio',rosa:'toybox',bruno:'stove',dot:'stove',ray:'radio',ruth:'shelf'};
export const RW=3.5,RH=2.7,BUNK=.74; // BUNK: how far apart brothers' and sisters' stacked beds are
export function makeHomes({paper,scene,getS,stage,cold}){
  const H={},lamp=new T.PointLight(0xffdf9e,0,17,1.1);scene.add(lamp);
  for(const k in FACE){const g=new T.Group();g.position.set(PLACES[k].x,0,-4);scene.add(g);const list=HOUSES.filter(h=>h.home===k).map(h=>h.id),cols=list.length>4?3:list.length>1?2:1,rows=Math.ceil(list.length/cols);
    const face=paper(FACE[k][0],FACE[k][1],0,0,0,g);H[k]={k,g,face,list,cols,rows,t:0,want:false,inner:null,key:''}}
  const room=(k,i)=>{const h=H[k],c=i%h.cols,r=Math.floor(i/h.cols),n=r===h.rows-1?h.list.length-r*h.cols:h.cols;return[(c-(n-1)/2)*RW,(h.rows-1-r)*RH+.12]};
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
  return{H,room,BUNK,
    // Which room a person is in, as world coordinates, or null when that house is shut.
    where(place,hh){const h=H[place];if(!h||h.t<.92||!h.inner)return null;const i=h.list.indexOf(hh);if(i<0)return null;const[x,y]=room(place,i);return[h.g.position.x+x,y]},
    open(k){for(const n in H)H[n].want=n===k},get opened(){return Object.keys(H).find(k=>H[k].want)||null},
    update(dt,onFlip,dark=0){const S=getS(),o=Object.values(H).find(h=>h.t>.5);if(o)lamp.position.set(o.g.position.x,o.rows*RH/2+.6,1.6);lamp.intensity=o?(o.t-.5)*2*(3+dark*17):0;for(const k in H){const h=H[k],was=h.t;h.t=Math.min(1,Math.max(0,h.t+(h.want?dt:-dt)*1.7));if(h.want||h.t){const key=h.list.map(id=>S.hh[id]?stage(S,S.hh[id])+'k'+S.people.filter(p=>p.hh===id&&p.child).length:'-').join()+cold();if(key!==h.key){h.key=key;build(h)}}
        if(h.t!==was){if(!was||was===1)onFlip?.();const e=h.t*h.t*(3-2*h.t);h.g.rotation.y=e*Math.PI;h.g.position.y=Math.sin(e*Math.PI)*.8;h.face.visible=h.t<.5;h.inner.visible=h.t>=.5}else if(h.inner)h.inner.visible=h.t>=.5}}}
}
