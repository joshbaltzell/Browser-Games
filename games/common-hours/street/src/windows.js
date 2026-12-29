// Windows that are lit while somebody is in and up, and dark when a place is empty or asleep. One picture is laid over each building.
import * as T from 'three';
// Where the panes are in each picture, as shares of its width and height. 1 at the end: a shop window, all of it. The rest take only the yellow glass.
const PANES={flats:[[.28,.09,.37,.2],[.57,.09,.65,.2],[.23,.28,.33,.38],[.42,.28,.52,.41],[.6,.28,.7,.38],[.23,.49,.33,.58],[.41,.49,.53,.61],[.6,.49,.7,.58],[.22,.7,.33,.83],[.6,.7,.7,.83]],
 rowhouse:[[.35,.36,.49,.52],[.67,.36,.8,.52],[.21,.65,.35,.82],[.68,.65,.83,.82]],house1:[[.43,.34,.58,.5],[.19,.55,.33,.72],[.67,.55,.82,.72]],house2:[[.44,.28,.57,.41],[.2,.6,.33,.73],[.685,.6,.81,.73]],house3:[[.39,.11,.61,.2],[.37,.26,.63,.38],[.37,.47,.63,.6]],
 grocery:[[.4,.19,.61,.3],[.2,.52,.59,.69],[.67,.55,.79,.75]],bakeryfront:[[.65,.53,.79,.72],[.19,.55,.58,.88,1]],bookshop:[[.37,.3,.51,.48],[.655,.3,.79,.48],[.7,.64,.82,.8],[.31,.66,.62,.86,1]],diner:[[.19,.52,.31,.67],[.415,.485,.9,.745,1]],
 townhall:[[.12,.6,.23,.8],[.41,.63,.55,.72],[.72,.66,.82,.79]],school:[[.4,.43,.62,.56],[.13,.59,.27,.77],[.73,.59,.88,.77],[.41,.65,.49,.78],[.52,.65,.6,.78]],clinicfront:[[.13,.49,.26,.71],[.44,.55,.57,.71],[.73,.49,.88,.71]],
 block:[[.195,.28,.31,.355],[.445,.28,.56,.37],[.685,.28,.8,.355],[.195,.518,.31,.588],[.445,.518,.56,.606],[.685,.518,.8,.588],[.195,.748,.31,.852],[.685,.748,.8,.852]],
 double:[[.15,.43,.24,.556],[.338,.43,.427,.556],[.575,.43,.664,.556],[.761,.43,.85,.556],[.148,.662,.222,.788],[.341,.662,.427,.788],[.575,.662,.659,.788],[.775,.662,.852,.788]]};
export function makePanes(face,name,{img,rect}){
  const[X,Y,W,H]=rect[name].r,cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
  const wins=PANES[name].map(([a,b,c,d,all])=>{const x=Math.round(a*W),y=Math.round(b*H),w=Math.round((c-a)*W),h=Math.round((d-b)*H),[lit,g]=cv(w,h),[dark,q]=cv(w,h),[deep,z]=cv(w,h);g.drawImage(img[name],X+x,Y+y,w,h,0,0,w,h);
    const D=g.getImageData(0,0,w,h),N=q.createImageData(w,h),V=z.createImageData(w,h);for(let i=0;i<D.data.length;i+=4){const[r,v,u]=D.data.slice(i,i+3),k=all?1:r<165?0:Math.min(1,Math.max(0,((r-u)/r-.5)/.16)),s=(r+v)/440;D.data[i+3]*=k;const put=(I,c,a)=>{for(let j=0;j<3;j++)I.data[i+j]=c[j]*s;I.data[i+3]=k*a};put(N,[112,132,158],all?130:245);put(V,[44,54,98],all?205:250)}
    g.putImageData(D,0,0);q.putImageData(N,0,0);z.putImageData(V,0,0);return{x,y,lit,dark,deep}});
  const[c,g]=cv(W,H),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const own=face.material=face.material.clone(),G=face.geometry.clone();G.attributes.uv=G.attributes.uv.clone();G.attributes.uv.set([0,1,1,1,0,0,1,0]);const m=new T.Mesh(G,new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,side:T.FrontSide}));m.position.z=.02;m.renderOrder=1;face.add(m);let key='';
  // up: for each window in turn, is somebody up? One answer can serve several windows. n: how dark it is outside, 0 to 1.
  return{wins,own,get state(){return key},set(up,n){n=Math.round(n*5)/5;const s=wins.map((_,i)=>up.length>wins.length?up.some((v,j)=>v&&j%wins.length===i):up[i%up.length]),k=s.map(v=>v?1:0).join('')+n;if(k===key)return;key=k;g.clearRect(0,0,W,H);wins.forEach((w,i)=>{for(const[c,a]of s[i]?[[w.lit,n]]:[[w.dark,1],[w.deep,n]])if(a){g.globalAlpha=a;g.drawImage(c,w.x,w.y)}});g.globalAlpha=1;t.needsUpdate=true}}
}
