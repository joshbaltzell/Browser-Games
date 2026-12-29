// Everyone's face, pinned above their home, or above the school for a child in the childcare room, for when you are too far away to see the people.
import * as T from 'three';
import {PLACES} from './world.mjs';
const TOP={flats:8.6,row:6.9,cottageE:5.3,cottageW:5.3,crescent:5.7,corner:5.3,terrace:6.9,block:8.1,double:5.7,school:7.2};
export const LENS={
 money:{name:'Money',key:[['#4f8f58','Comfortable'],['#a9c25d','Steady'],['#eab13c','Tight'],['#c9412d','Worried or behind']]},
 help:{name:'Who gets help',key:[['#2f7fa8','Got help this season'],['#d9812e','Could get it, no form'],['#cfc4ae','No help']]},
 rest:{name:'Rest',key:[['#4f8f58','Rested'],['#eab13c','Tired'],['#c9412d','Worn out']]},
 work:{name:'Work',key:[['#4f8f58','Working'],['#c9412d','Looking for work'],['#8d7fb5','Studying'],['#cfc4ae','Child or retired']]}};
export function tint(S,p,lens,E,stage){const h=S.hh[p.hh];
  if(lens==='money')return LENS.money.key[3-stage(S,h)][0];
  if(lens==='rest')return p.rest>.6?'#4f8f58':p.rest>.45?'#eab13c':'#c9412d';
  if(lens==='work')return p.study?'#8d7fb5':S.jobs[p.job]||p.owns?'#4f8f58':p.seek?'#c9412d':'#cfc4ae';
  let got=0,miss=0;for(const k in S.prog){const L=S.led[k],m=S.mark[k]||{};if((L.homes[h.id]||0)>(m.homes?.[h.id]||0)||k==='care'&&p.room>E.day(S)-9||k==='fair'||k==='rent'&&S.prog.rent.who==='all'&&h.rent&&!h.own)got=1;else if((L.missed[h.id]||0)>(m.missed?.[h.id]||0))miss=1}return got?'#2f7fa8':miss?'#d9812e':'#cfc4ae'}
export function makeTokens({scene,face,getS,stage,E}){
  const all={},ring=new T.CircleGeometry(.5,36),disc=new T.CircleGeometry(.41,36);
  const make=(p,base)=>{const g=new T.Group(),c=face(base),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const flat=o=>new T.MeshBasicMaterial({fog:false,...o});
    const edge=new T.Mesh(new T.CircleGeometry(.56,36),flat({color:'#fffaf0'})),r=new T.Mesh(ring,flat({color:'#ccc'})),f=new T.Mesh(disc,flat({map:t}));r.position.z=.01;f.position.z=.02;g.add(edge,r,f);g.scale.setScalar(.001);g.visible=false;scene.add(g);return{g,r,base,s:0,hop:0,col:''}};
  let lens='money',tick=0;
  return{all,set lens(v){lens=v;tick=0},get lens(){return lens},
    update(dt,zoom,yaw,baseOf,far,inRoom,still){const S=getS(),show=zoom>.27,by={},big=S.people.length>30,size=(1.75+Math.max(0,zoom-.4)*1.5)*Math.sqrt(far)*(big?.82:1);tick-=dt;const fresh=tick<=0;if(fresh)tick=.4;
      if(show)for(const p of S.people)(by[inRoom(p)?'school':S.hh[p.hh].home]??=[]).push(p);
      for(const id in all)if(!S.P[id])all[id].want=0;else all[id].want=show?1:0;
      for(const home in by){const L=by[home],cols=big?L.length>8?4:L.length===4?2:Math.min(3,L.length):L.length>4?Math.ceil(L.length/2):L.length; // in the bigger town the faces stack up, so that next-door homes stay apart
        L.forEach((p,i)=>{const b=baseOf(p);if(all[p.id]&&all[p.id].base!==b){scene.remove(all[p.id].g);delete all[p.id]}const q=all[p.id]??=make(p,b),row=Math.floor(i/cols),n=Math.min(cols,L.length-row*cols);q.want=1;q.x=PLACES[home].x+(i%cols-(n-1)/2)*size*1.05;q.y=TOP[home]+size*(.6+row*1.02)+zoom*1.5;
          if(fresh){const c=tint(S,p,lens,E,stage);if(c!==q.col){if(q.col)q.hop=.5;q.col=c;q.r.material.color.set(c)}}})}
      for(const id in all){const q=all[id];q.s+=((q.want?size:0)-q.s)*Math.min(1,dt*9);q.hop=Math.max(0,q.hop-dt);q.g.visible=q.s>.05;if(!q.g.visible)continue;q.g.scale.setScalar(q.s);const go=still||q.X===undefined||!q.s?1:Math.min(1,dt*5);q.X=go===1?q.x:q.X+(q.x-q.X)*go;q.Y=go===1?q.y:q.Y+(q.y-q.Y)*go;q.g.position.set(q.X,q.Y+Math.sin(q.hop*2*Math.PI)*.8,-3);q.g.rotation.y=yaw}}}
}
