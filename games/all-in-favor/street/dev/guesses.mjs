// Is the question before the days go by a real one? It must not have an answer anybody could know from the choice just made.
// nice -n 19 node dev/guesses.mjs [towns]   each chapter's common choices in 8 towns, three at a time, a little over a minute.
// One exception to the second rule: in the older-people chapter with no help, 0 is common, and that is the surprise. Few players would guess it. The first rule still holds there.
// Fails if 7 of 8 towns give the same answer, or if the answer is 0 in most of them. Answers are rounded the way the card steps: big counts in fives, money in five dollars.
import {Worker,isMainThread,parentPort} from 'node:worker_threads';
import * as E from '../src/economy.mjs';
import {CHAPTERS,begin} from '../src/chapters.mjs';
import {count} from '../src/goals.mjs';
import {guessFor} from '../src/wildtext.mjs';
const N=+process.argv[2]||8, on=(k,who,size=2)=>({[k]:[who,size]});
// [name, programs, tax rate, what matters most (the last chapter only)]. No rate: the chapter's low one.
const PLAY={
 nora:[['nothing',{}],['room for all',on('care','all')]],
 payday:[['keep the room',on('care','all')],['raise tax',on('care','all'),15],['close it',{}],['small, for homes that are short',on('care','need',1),10]],
 winter:[['nothing',{}],['help all',on('cash','all'),15],['help homes that are short',on('cash','need',1),10]],
 slump:[['nothing',{}],['staff money',on('jobs','need',1),10],['classes',on('train','all'),10]],
 older:[['keep the room',on('care','all')],['close it',{}],['small, for homes that are short',on('care','need',1)]],
 rent:[['nothing',{}],['cap',on('rent','all',1)],['help with rent',on('rent','need',1),10],['build',on('build','all',1),10]],
 center:[['nothing',{}],['open to all',on('center','all'),10],['for homes that are short',on('center','need',1)]],
 elder:[['nothing',{}],['help all',on('elder','all'),10],['a rota',on('elder','rota',1)],['homes that are short',on('elder','need',1)]],
 closing:[['nothing',{}],['classes',on('train','all'),10]],
 years:[['nothing',{},9,'kids'],['room and cash',{...on('care','all',1),...on('cash','need',1)},15,'work'],['classes',on('train','all'),10,'learn'],['help all',on('elder','all',1),10,'care'],['nothing',{},9,'care'],['nothing',{},5,'tax'],['cap',on('rent','all',1),9,'home']]};
if(!isMainThread){parentPort.postMessage(null);parentPort.on('message',([id,i,town])=>{
  const c=CHAPTERS.find(x=>x.id===id),[,P,tax,pick]=PLAY[id][i],S=begin(E,c,town?100+town*37:c.seed||22),out=[];while(S.t<600)E.step(S);
  for(const k of Object.keys(S.prog))if(!P[k])E.act(S,{prog:{k,who:null}});for(const k in P)E.act(S,{prog:{k,who:P[k][0],size:P[k][1]}});E.act(S,{tax:tax??c.low});
  // Two meetings, or one where the seasons between them are many. A chapter that opens with its own question is asked at the second.
  for(let m=0,last=c.every>2&&!guessFor(id,S,[pick]).old?1:2;m<last;m++){const g=guessFor(id,S,[pick],{later:m>0});while(S.t<(m+1)*c.every*28*E.DAY+600)E.step(S);if(!g||g.old)continue;
    const by=g.unit==='$'?500:g.max>60?5:g.step,a=count(S)[g.measure];out.push({id,i,town,m,q:g.q,k:g.measure,ok:g.start>=g.min&&g.start<=g.max,n:a?Math.round(a.n/by)*by:null,max:g.max})}
  parentPort.postMessage(out)})}
else{
const jobs=CHAPTERS.flatMap(c=>PLAY[c.id].flatMap((_,i)=>Array.from({length:N},(_,t)=>[c.id,i,t]))).sort((a,b)=>(b[0]==='center')-(a[0]==='center')),got=[],bad=[];let k=0;
await Promise.all([0,1,2].map(()=>new Promise((ok,no)=>{const w=new Worker(new URL(import.meta.url));w.on('error',no);w.on('message',r=>{if(r)got.push(...r);if(k<jobs.length)w.postMessage(jobs[k++]);else{w.terminate();ok()}})})));
for(const c of CHAPTERS)PLAY[c.id].forEach(([name,,,pick],i)=>{for(const m of[0,1]){const L=got.filter(x=>x.id===c.id&&x.i===i&&x.m===m).sort((a,b)=>a.town-b.town);if(!L.length)continue;
  for(const q of new Set(L.map(x=>x.k))){const l=L.filter(x=>x.k===q),n=l.map(x=>x.n),top=Math.max(...n.map(v=>n.filter(w=>w===v).length)),zero=n.filter(v=>v===0).length,where=`${c.id}, ${name}${pick?', '+pick+' first':''}, meeting ${m+1}`;
    if(n.includes(null))bad.push(`no answer | ${where}`);if(l.some(x=>!x.ok))bad.push(`the card starts out of range | ${where}`);if(l.length<4)continue; // too few towns were asked this one to say
    if(top>=l.length*7/8)bad.push(`the same answer in ${top} of ${l.length} towns | ${where} | ${l[0].q} ${n}`);if(zero>l.length/2&&!(/^elder, nothing/.test(where)&&zero<l.length*7/8))bad.push(`0 in ${zero} of ${l.length} towns | ${where} | ${l[0].q} ${n}`);if(n.some((v,j)=>v>l[j].max))bad.push(`an answer nobody could have picked | ${where} | ${n} max ${l[0].max}`);
    console.log(`${where}: ${l[0].q}  [${n.join(' ')}]`)}}});
console.log(bad.length?`FAIL ${bad.length}\n${bad.join('\n')}`:`ALL OK: ${got.length} questions, none with an answer that was known beforehand`);process.exit(bad.length?1:0)}
