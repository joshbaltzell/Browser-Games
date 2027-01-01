// Lying down: who does it and where, the quilt that breathes, and the Zs that drift up.
import * as T from 'three';
const QUILT=[['#c9503a','#f0d9a8'],['#2f7d78','#f0d9a8'],['#dfa32e','#fff3d2'],['#6474b8','#f6e3c4'],['#7f9d4c','#f6ecd6']],made=[];
function quilt(i){if(made[i])return made[i];const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d'),[a,b]=QUILT[i];
  const path=o=>{g.beginPath();g.moveTo(6+o,122-o);g.quadraticCurveTo(-4+o,40,34+o,20+o);g.quadraticCurveTo(84,-2+o*2,142-o,30+o);g.quadraticCurveTo(178,52+o,212-o,46+o);g.quadraticCurveTo(252-o,48+o,250-o,122-o);g.closePath()};
  path(0);g.fillStyle='#fffaf0';g.fill();path(8);g.save();g.clip();g.fillStyle=a;g.fillRect(0,0,256,128);for(let x=0;x<8;x++)for(let y=0;y<4;y++)if((x+y)%2){g.fillStyle=b;g.fillRect(x*34,y*34-4,34,34);g.fillStyle=a;g.beginPath();g.arc(x*34+17,y*34+13,7,0,7);g.fill()}
  g.fillStyle='#fffaf0';g.globalAlpha=.9;g.beginPath();g.ellipse(14,74,20,64,.12,0,7);g.fill();g.restore();
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return made[i]=new T.MeshLambertMaterial({map:t,alphaTest:.4,side:T.DoubleSide,emissive:0xffb648,emissiveMap:t,emissiveIntensity:.08})}
const unit=new T.PlaneGeometry(1,1).translate(0,.5,0);
export const makeQuilt=id=>{const m=new T.Mesh(unit,quilt([...id].reduce((n,c)=>n+c.charCodeAt(0),0)%QUILT.length));m.visible=false;return m};

// A tired person lies down at home, or in the park by day. Not while minding a child or getting ready.
// About one quiet spell in three is spent lying down even when they are only a little tired.
const mood=p=>((p.act?.until||0)/5+p.id.charCodeAt(0)*7+p.id.length*3|0)%3===0;
export const wornOut=(p,hour)=>{const k=p.act?.k,l=p.act?.label||'';if(p.small||k!=='home'&&k!=='park')return false;const tired=p.energy<.45||p.energy<.8&&mood(p);
  return tired&&(k==='home'?!/Watching|Putting|homework|ready/i.test(l):hour>8&&hour<18.5&&!/with/i.test(l))};
export const asleep=p=>p.act?.k==='sleep'||p.act?.label==='Asleep';

// Paper timing: sit, flop over, one small bounce, then slow breathing. s is seconds since they went to lie down.
export function flop(s){return s<.35?{pose:'sit',sx:1,sy:1,tilt:.12*(s/.35),up:0}:s<.75?{pose:'lie',sx:1+.12*Math.cos((s-.35)*14)*(1-(s-.35)/.4),sy:1-.3*Math.cos((s-.35)*14)*(1-(s-.35)/.4),tilt:0,up:0}:{pose:'lie',sx:1,sy:1,tilt:0,up:1}}
export const breath=(t,seed)=>Math.max(0,Math.sin(t*1.55+seed*3))**.7;

export const zs=[];let zMat;
export function snore(scene,x,y,z,k=1){if(!zMat){const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d');g.font='900 84px "Avenir Next","Trebuchet MS",sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=16;g.strokeStyle='#fffaf0';g.strokeText('z',48,42);g.fillStyle='#6474b8';g.fillText('z',48,42);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;zMat=t}
  if(zs.length>40)return;const m=new T.Mesh(unit,new T.MeshBasicMaterial({map:zMat,transparent:true,depthWrite:false,fog:false}));m.renderOrder=6;scene.add(m);zs.push({m,t:0,x,y,z,k})}
export function snores(dt,scene){for(let i=zs.length;i--;){const q=zs[i];q.t+=dt/2.6;const p=q.t;if(p>=1){scene.remove(q.m);q.m.material.dispose();zs.splice(i,1);continue}
  q.m.position.set(q.x+.12*Math.sin(p*9)*q.k+p*.3*q.k,q.y+p*1.05*q.k,q.z+.12);q.m.scale.setScalar((.3+.42*p)*(.4+q.k*.6));q.m.rotation.z=.3*Math.sin(p*9);q.m.material.opacity=Math.min(1,p*6,(1-p)*3)}}
