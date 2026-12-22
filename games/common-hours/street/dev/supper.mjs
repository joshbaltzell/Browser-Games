const R=new URL('../src/',import.meta.url).href;
const E=await import(R+'economy.mjs'),{CHAPTERS,begin}=await import(R+'chapters.mjs');
for(const id of['winter','slump','rent']){const c=CHAPTERS.find(c=>c.id===id),S=begin(E,c),n={},ex=[];const seen={};
for(let i=0;i<28*3*288;i++){E.step(S);for(const p of S.people)for(const l of p.log){if(!/Skipped supper/.test(l.text))continue;const k=p.id+l.t;if(seen[k])continue;seen[k]=1;const h=S.hh[p.hh];n[p.hh]=(n[p.hh]||0)+1;if(ex.length<9)ex.push(`d${l.t/1440|0} dow${(l.t/1440|0)%7} ${p.hh} has ${E.has(S,h)} food ${h.food?.toFixed?.(1)} act ${p.plan?.map(x=>x.k+x.t0).join(' ')}`)}}
console.log(id,JSON.stringify(n),'\n '+ex.join('\n '))}
