// Newsprint: a tile of paper fibers and specks, drawn in code and repeated behind the Gazette.
// It never gets darker than LOW, so that every word on it keeps a contrast of 7 to 1 or better.
const N=320,BASE=[239,230,207],LOW=[214,203,176];
export function newsprint(){const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d',{willReadFrequently:true});let s=29;const r=()=>{s=(s*16807)%2147483647;return s/2147483647};
  g.fillStyle=`rgb(${BASE})`;g.fillRect(0,0,N,N);const wrap=(x,y,f)=>{for(const a of[-N,0,N])for(const b of[-N,0,N]){g.save();g.translate(x+a,y+b);f();g.restore()}};
  for(let i=0;i<26;i++){const R=22+r()*46,d=r()<.5;wrap(r()*N,r()*N,(q=>()=>{q.addColorStop(0,d?'rgba(150,118,66,.13)':'rgba(255,252,240,.4)');q.addColorStop(1,d?'rgba(150,118,66,0)':'rgba(255,252,240,0)');g.fillStyle=q;g.fillRect(-R,-R,2*R,2*R)})(g.createRadialGradient(0,0,0,0,0,R)))}
  g.lineCap='round';for(let i=0;i<520;i++){const a=r()*7,k=3+r()*6,b=(r()-.5)*.8,d=r()<.62,w=.4+r()*.5,o=.08+r()*.15;wrap(r()*N,r()*N,()=>{g.strokeStyle=d?`rgba(128,92,44,${o})`:`rgba(255,253,244,${o+.05})`;g.lineWidth=w;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(Math.cos(a+b)*k*.5,Math.sin(a+b)*k*.5,Math.cos(a)*k,Math.sin(a)*k);g.stroke()})}
  for(let i=0;i<520;i++){const z=.4+r()*.75,o=.2+r()*.45;wrap(r()*N,r()*N,()=>{g.fillStyle=`rgba(104,70,30,${o})`;g.beginPath();g.ellipse(0,0,z,z*(.6+r()*.4),0,0,7);g.fill()})}
  const d=g.getImageData(0,0,N,N);for(let i=0;i<d.data.length;i++)if(i%4<3)d.data[i]=Math.max(d.data[i],LOW[i%4]);g.putImageData(d,0,0);
  document.documentElement.style.setProperty('--newsprint',`url(${c.toDataURL()})`)}
