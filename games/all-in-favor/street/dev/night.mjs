// Who is outdoors at night, asleep outdoors, or at home in a shop? Does everyone who works on the street walk there and back? Run: node dev/night.mjs
const E=await import('../src/economy.mjs'),{CHAPTERS,begin}=await import('../src/chapters.mjs'),{SHOPS}=await import('../src/world.mjs');
let bad=0,trips=0,early=0; // early: already there, for breakfast or shopping, when work began
for(const c of CHAPTERS){const S=begin(E,c),n={};let seen={};for(const h of Object.values(S.hh))if(SHOPS[h.home]){bad++;console.log(c.id,h.id,'lives in a shop')}for(let i=0;i<288*56;i++){E.step(S);const m=E.mins(S);if(m===0)seen={};for(const p of S.people){const home=S.hh[p.hh].home,g=p.small?S.P[p.guard]:p;
 const add=k=>{n[k]??=[0,`d${E.day(S)} ${E.clock(m)} ${p.mode} at ${p.at} spot ${p.spot} ${p.act?.k}/${p.act?.label}`];n[k][0]++};
 if((m>=1380||m<300)&&!(p.mode==='at'&&(p.at===home||p.small)))add('night-out '+p.id);
 if((m>=1380||m<300)&&p.mode==='at'&&p.at===home&&p.spot)add('home-but-drawn-outside '+p.id);
 if((p.act?.k==='sleep'||p.act?.k==='home')&&p.mode==='at'&&SHOPS[p.at])add('at-home-in-a-shop '+p.id);
 const go=E.commute(S,p);const o=seen[p.id]??={};if(go)o[go]=1;if(p.mode==='walk')o['at '+p.walk.to]=1;
 // Checked late in the evening, for work at a place on the street that really happened. The hotel is over the river.
 if(m===1435&&!p.small){const w=S.duty[p.id];if(w?.went&&w.k!=='hotel'&&E.day(S)>0){trips++;if(!o.to)early++;if(!o.to&&!o['at '+w.place])add('never-walked-to-work '+p.id);if(!o.home)add('never-walked-home '+p.id)}}
 if(p.act?.k==='sleep'&&(p.at!==home||p.spot))add('asleep-outside '+p.id)}}
 for(const k in n){bad++;console.log(c.id,k,n[k][0]*5+' min',n[k][1])}}
console.log(bad?`FAIL ${bad}`:`PASS everyone is home at night, nobody lives in a shop, and all ${trips} days of work on the street began and ended with a walk (${early} times they had walked there earlier, for breakfast or shopping)`);
