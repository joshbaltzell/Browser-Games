// Who is outdoors at night, or looks asleep outdoors at any hour? Run: node dev/night.mjs
const E=await import('../src/economy.mjs'),{CHAPTERS,begin}=await import('../src/chapters.mjs');
let bad=0;for(const c of CHAPTERS){const S=begin(E,c),n={};for(let i=0;i<288*56;i++){E.step(S);const m=E.mins(S);for(const p of S.people){const home=S.hh[p.hh].home,g=p.small?S.P[p.guard]:p;
 const add=k=>{n[k]??=[0,`d${E.day(S)} ${E.clock(m)} ${p.mode} at ${p.at} spot ${p.spot} ${p.act?.k}/${p.act?.label}`];n[k][0]++};
 if((m>=1380||m<300)&&!(p.mode==='at'&&(p.at===home||p.small)))add('night-out '+p.id);
 if((m>=1380||m<300)&&p.mode==='at'&&p.at===home&&p.spot)add('home-but-drawn-outside '+p.id);
 if(p.act?.k==='sleep'&&(p.at!==home||p.spot))add('asleep-outside '+p.id)}}
 for(const k in n){bad++;console.log(c.id,k,n[k][0]*5+' min',n[k][1])}}
console.log(bad?`FAIL ${bad}`:'PASS everyone is home at night');
