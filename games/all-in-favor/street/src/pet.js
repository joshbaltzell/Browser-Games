// The town pigeon. It walks the street, sits on the town hall and stands by the cards. It shows what the day is like and never what it thinks of a choice.
// If art.js has no pictures of it, it stays hidden. ?pet=1 in the address then shows a plain stand-in, for testing.
import * as E from './economy.mjs';
import {petTap} from './wildtext.mjs';
export const LOOKS=['pet','pet-walk','pet-happy','pet-worried','pet-nap','pet-surprise'];
const HALL=-31,ROOF=[HALL+1.9,5.1,-3.6];
function stand(g,w,h,look){const nap=look==='pet-nap',x=w/2,y=h*.6;for(const[e,body,sash]of[[5,'#fffaf0','#fffaf0'],[0,'#8f9bb3','#d9546a']]){g.fillStyle=body;g.beginPath();g.ellipse(x,y,w*.33+e,h*(nap?.24:.29)+e,0,0,7);g.fill();if(!nap){g.beginPath();g.arc(x+w*.16,y-h*.31,w*.15+e,0,7);g.fill()}g.strokeStyle=sash;g.lineWidth=e?0.01:9;g.beginPath();g.moveTo(x-w*.2,y-h*.18);g.lineTo(x+w*.2,y+h*.18);g.stroke()}
  g.strokeStyle='#e8872f';g.lineWidth=4;for(const s of[-9,9]){g.beginPath();g.moveTo(x+s,y+h*.27);g.lineTo(x+s+(look==='pet-walk'?s:0),h-3);g.stroke()}if(!nap){g.fillStyle='#3a2a20';g.beginPath();g.arc(x+w*.2,y-h*.33,look==='pet-surprise'?5:3,0,7);g.fill();g.fillStyle='#e8872f';g.beginPath();g.moveTo(x+w*.29,y-h*.34);g.lineTo(x+w*.4,y-h*.29);g.lineTo(x+w*.29,y-h*.26);g.fill()}}
// paper, swap and rect are how main.js puts a picture on the street. make: a shape drawn in code.
export function makePet({paper,swap,rect,make,getS,say,sound,test,still,perch}){
  const real=LOOKS.every(k=>rect[k]);if(!real&&!test)return{update(){},tap:()=>false,state:null};
  const kids=real?null:Object.fromEntries(LOOKS.map(k=>[k,make(0,0,0,1,1.05,(g,w,h)=>stand(g,w,h,k))])),m=real?paper('pet',1.05,HALL,0,4):null;
  let x=HALL,z=5.6,dir=1,taps=0,last=null,joy=0,state='walk',look='pet';
  const fed=S=>{const R=E.records(S),r=R.now.weeks?R.now:R.last;return!!r?.due&&!Object.values(r.miss||{}).some(Boolean)};
  function set(X,Y,Z,k,t){look=k;const bob=k==='pet-walk'&&!still()?Math.abs(Math.sin(t*9))*.07:0;if(real){swap(m,k,1.05*rect[k].r[3]/rect.pet.r[3]);for(const c of m.children)c.visible=Y<1;m.position.set(X,Y+bob,Z);m.rotation.y=dir<0?Math.PI:0}else for(const n in kids){const q=kids[n];q.visible=n===k;q.position.set(X,Y+.52+bob,Z);q.rotation.y=dir<0?Math.PI:0}}
  return{
    update(dt,t,hour,phase){const S=getS(),storm=S.now.some(e=>e.k==='winter'||e.k==='cold'),night=hour>=21||hour<5.5,nap=S.wild?.k==='nap'&&hour>=14&&hour<15;joy=Math.max(0,joy-dt);
      state=joy>0?state:phase!=='play'?'cards':nap||night?'nap':storm?'hide':hour>=17.5&&hour<19.5&&fed(S)?'crumbs':(E.day(S)+Math.floor(hour/3))%3===0?'roof':'walk';
      const sill=perch?.();if(sill)return set(...sill,joy>0?'pet-surprise':'pet',t);
      if(state==='cards')x=HALL+4.6; // in front of the crowd, by the curb, where it covers nobody's face
      else if(state==='walk'){if(!still())x+=dir*dt*.55;if(x>HALL+11)dir=-1;if(x<HALL-3)dir=1}else if(state==='crumbs')x=-1.8;else if(state==='hide'||state==='nap')x=HALL;
      const up=state==='roof'||state==='nap'&&!joy,k=joy>0?'pet-surprise':{cards:'pet',nap:'pet-nap',hide:'pet-worried',crumbs:'pet-happy',roof:'pet',walk:still()?'pet':'pet-walk'}[state];
      if(up)set(...ROOF,k,t);else set(x,0,state==='cards'?4.8:state==='hide'?-3:z,k,t)},
    tap(near){const q=real?m:kids[look];if(near(q.position.x,q.position.y+(real?.5:0),q.position.z)>36)return false;const l=petTap(getS(),taps++,last);last=l.id;joy=1.6;sound.play('hello');say(q,l.text);return true},
    get state(){return state}}}
