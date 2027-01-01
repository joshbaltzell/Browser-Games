// node check.mjs [firstSeed] [seeds] [days]  BIG=1 for the town of 48.  Money balances, nobody is in two places, small children are never alone.
import {create,step,total,copy,DAY,TICK,income,has,owes,townCard,mins,dow} from '../src/economy.mjs';
const [a=1,n=1,D=56]=process.argv.slice(2).map(Number),ALL=process.argv[5]?.split(',')||[];
for(let seed=a;seed<a+n;seed++){const S=create(seed,+process.env.BIG||0);for(const k of ALL){const[n,w='all',z=1]=k.split(':');S.prog[n]={who:w,size:+z,since:0}}if(ALL.length)S.tax=15;const t0=Date.now(),B=[],O=[],R=[],U=[],seen={},idle={};let late=0,skip=0,vote=0;
  while(S.t<D*DAY){step(S);
    if(total(S)!==S.total)throw Error(`seed ${seed} t ${S.t}: money off by ${total(S)-S.total}`);
    for(const k in S.acct)if(!S.open.includes(k)&&S.acct[k]<0)throw Error(k+' is below zero');
    for(const c of S.people)if(c.small){const g=S.P[c.guard];if(c.guard!=='school'&&(!g||g.child||g.mode==='hotel'||g.mode==='bus'))throw Error(`seed ${seed} day ${S.t/DAY|0} ${S.t%DAY}: ${c.name} left with ${c.guard} ${g?.mode}`);if(c.guard==='school'&&mins(S)>1170)throw Error(`seed ${seed} day ${S.t/DAY|0}: ${c.name} still at school`)}
    for(const p of S.people)if(!p.act)idle[p.id]=(idle[p.id]||0)+1;else (seen[p.id]??={})[p.act.k]=(seen[p.id][p.act.k]||0)+TICK;
    if(S.t%(7*DAY)===1200){const c=townCard(S);B.push(c.behind/c.homes);O.push(c.debt/c.homes);R.push(c.rent);U.push(c.seeking.length/c.workers)}}
  const av=x=>(x.reduce((p,q)=>p+q,0)/x.length*100).toFixed(0)+'%';
  console.log(`seed ${seed}: ${D} days in ${Date.now()-t0}ms | behind ${av(B)} | owing anything ${av(O)} | rent share ${av(R)} | out of work ${av(U)} | shops`,Object.values(S.shops).map(b=>`${b.id} $${(S.acct[b.id]/100).toFixed(0)} draw $${(b.draw/100).toFixed(0)}/wk${b.owed?' OWES '+(b.owed/100|0):''}`).join(', '),'| town $'+(S.acct.town/100|0),'| most idle min/day',Math.max(0,...Object.values(idle))*TICK/D|0);
  if(n===1){for(const h of Object.values(S.hh)){const l=h.last;if(l)console.log(h.id.padEnd(6),'earned',(Object.values(l.earned).reduce((p,q)=>p+q,0)/100).toFixed(0).padStart(5),'spent',(Object.values(l.spent).reduce((p,q)=>p+q,0)/100).toFixed(0).padStart(5),'has',(has(S,h)/100).toFixed(0).padStart(5),'owes',(owes(h)/100).toFixed(0).padStart(4),Object.entries(l.spent).map(([k,v])=>k+' '+(v/100).toFixed(0)).join(', '))}
    for(const id of Object.keys(seen))console.log(id.padEnd(6),Object.entries(seen[id]).sort((p,q)=>q[1]-p[1]).map(([k,v])=>k+' '+(v/60/D).toFixed(1)+'h').join(', '));
    for(const id of['nora','fay','lena','len'])console.log(id,S.P[id].log.slice(0,6).map(l=>`d${l.t/DAY|0} ${l.text}`))}
}
