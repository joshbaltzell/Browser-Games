// Silly laws and "follow a dollar".  node dev/wild.mjs [towns]
// For each chapter and each law: the offer is steady, the price is close, money balances, a replay agrees, it ends on time, taking it back leaves no trace, and every stop of a dollar is a payment that was really made.
import * as E from '../src/economy.mjs';
import {CHAPTERS,begin} from '../src/chapters.mjs';
import {WILD} from '../src/programs.mjs';
import {measure,replay,finish} from '../src/compare.mjs';
const towns=+process.argv[2]||1,J=JSON.stringify,SEASON=E.MONTH*E.DAY;let bad=0,trails=0,shapes={};
const say=(ok,...w)=>{if(!ok&&++bad<20)console.log('FAIL',...w)};
// Every payment made, seen from outside: how much each account changed is checked against total(), and each home's own list is read step by step.
function trail(S,at){const was=J(S),d=E.dollar(S);say(J(S)===was&&J(E.dollar(S))===J(d),at,'following a dollar changed the town or its mind');if(!d.length)return;trails++;
  const kind=d.map(x=>x.what).slice(1).map(w=>['tax','saved','wages'].includes(w)?w:'x').join(' ');shapes[kind]=(shapes[kind]||0)+1;
  say(d.length>1&&d.length<5||d.length===1&&!d.some(x=>x.what==='tax'),at,'a trail of',d.length);
  d.forEach((x,i)=>{say(Number.isInteger(x.cents)&&x.cents>=0&&(!i||x.t>=d[i-1].t)&&x.t<=S.t&&x.place&&(!x.who||S.P[x.who]),at,'odd stop',J(x));
    const h=S.hh[x.to]||S.hh[x.from];if(S.hh[x.to]&&x.to!=='alma'||S.hh[x.from]&&S.shops[x.to]){const list=h.tx;if(list.length<40||list.at(-1).t<=x.t)say(list.some(q=>q.from===x.from&&q.to===x.to&&q.amt===x.cents&&q.t===x.t),at,'no such payment',J(x))}});
  if(!S.tax)say(d.every(x=>x.what!=='tax'||x.t<S.t-7*E.DAY),at,'tax in a town without any')}
for(const c of CHAPTERS)for(let g=0;g<towns;g++){const S=begin(E,c,(c.seed||22)+g*13);say(E.wild(S)===null,c.id,'a law at the first meeting');say(!E.dollar(S).length,c.id,'a dollar before the first payday');while(S.t<c.every*SEASON+600)E.step(S);
  const o=E.wild(S);say(o&&WILD[o.id]&&J(E.wild(S))===J(o),c.id,'no steady offer');trail(S,c.id);
  const T=E.copy(S);E.act(T,{tax:0});for(let n=0;n<10*E.DAY/5;n++)E.step(T);trail(T,c.id+' no tax');say(E.dollar(T).length<=2,c.id,'tax followed at 0%');
  for(const k in WILD){const at=c.id+' '+k,A=E.copy(S),plain=J(S);E.act(A,{wild:k});E.act(A,{wild:null});say(J(A)===plain,at,'taking it back left a trace');
    E.act(A,{wild:'nap'});E.act(A,{wild:k});say(A.wilds.length===1&&J(E.wild(A))===J(o),at,'changing your mind left a trace');A.acct.town+=200000;A.acct.outside-=200000;const snap=E.copy(A);E.act(snap,{wild:null});
    const says=E.wildCost(A,k),end=S.t+SEASON,b=E.budget(A);say(b.wild===says&&b.out-E.budget(A,A.prog,A.tax,A.shape,null).out===says,at,'the budget leaves it out');
    while(A.t<end){E.step(A);if((A.t-600)%(7*E.DAY)===0)trail(A,at)}
    const w=A.wilds[0];say(!A.wild,at,'did not end');say(E.total(A)===A.total,at,'money does not balance');say(Math.abs(says-w.cost)<=Math.max(says*.25,600),at,'quoted',says,'cost',w.cost);
    const{line,...r}=finish(replay(JSON.parse(J(snap)),[{t:S.t,a:{wild:k}}],end));say(J(r)===J(measure(A)),at,'a replay differs from live play')}}
console.log(bad?`FAIL ${bad} wild card checks`:`PASS silly laws cost what they say, end on time and replay exactly. Followed ${trails} dollars: ${Object.entries(shapes).map(([k,n])=>k+' '+n).join(', ')}`);process.exitCode=bad?1:0;
