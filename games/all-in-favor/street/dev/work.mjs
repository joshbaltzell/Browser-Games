// Who is looking for work, and for how long, in towns with no programs.
//   node dev/work.mjs [chapters] [towns]   the table, 20 towns each. Fails outside the target.
//   node dev/work.mjs --quick              a small look at four chapters, with wider limits
//   WHO=1 also prints why people left their jobs, and who looked.
// "Looking" is counted the way goals.mjs counts work: grown-ups who are not in work and are looking, or would be if somebody could mind the children. Out of everybody in work or looking. Somebody who has a job waiting still counts until the first day of it.
import {Worker,isMainThread,parentPort} from 'node:worker_threads';
import * as E from '../src/economy.mjs';
import {CHAPTERS,begin} from '../src/chapters.mjs';
const WORKERS=+process.env.WORKERS||3, WEEK=7, SEASON=E.MONTH*E.DAY;
const LOW=4, HIGH=9, SHOCK=['slump','closing']; // percent, in chapters with no blow to the hotel. Those with one have to stand clearly higher
const FEWER={years:28}; // seasons to play. Two thirds of years is before or after its slump, so it is held to the wider limit
const BEFORE=[5,9]; // percent, in the days before the blow falls, for the town of 48. It is a short time, so the quick look allows 2 points more
const looking=S=>S.people.filter(p=>!p.child&&!E.inWork(S,p)&&(p.seek||p.stuck));
function town({id,seed,seasons}){const c=CHAPTERS.find(x=>x.id===id),S=begin(E,c,seed);while(S.t<600)E.step(S);for(const k of Object.keys(S.prog))E.act(S,{prog:{k,who:null}});
  const shock=(c.queue||[]).find(q=>q[0]==='slump'||q[0]==='closing')?.[1],pre=[],post=[],since={},spells=[],who={},why={},day=[];let open=0,full=0,both=0,last=E.day(S)-1;const told=new Set();
  while(S.t<seasons*SEASON+600){E.step(S);if(E.mins(S)!==720)continue;const D=E.day(S),L=looking(S),n=L.length+S.people.filter(p=>E.inWork(S,p)).length,v=S.openings.filter(o=>o.at<=D).length;
    day.push(L.length/n*100);if(shock)(D<shock?pre:post).push([L.length,L.length/n*100]);open+=v;if(!L.length)full++;if(L.length&&v)both++;
    for(const p of L){if(since[p.id]===undefined){since[p.id]=D;who[p.id]=(who[p.id]||0)+1;const x=p.log.find(l=>/^(The hotel|Left|Gave|Worn|The job|.* let them go|.* did not keep them|.* could not afford|Finished school|Cannot look)/.test(l.text));why[x&&S.t-x.t<3*E.DAY?x.text.replace(/\$\d+(?:,\d{3})*(?:\.\d+)?/g,'$'):'started out looking']=(why[x&&S.t-x.t<3*E.DAY?x.text.replace(/\$\d+(?:,\d{3})*(?:\.\d+)?/g,'$'):'started out looking']||0)+1}}
    for(const p in since)if(!L.some(q=>q.id===p)){if(E.inWork(S,S.P[p]))spells.push((D-since[p])/WEEK);delete since[p]}}
  const weeks=[];for(let i=0;i<day.length;i+=WEEK)weeks.push(day.slice(i,i+WEEK).reduce((a,b)=>a+b,0)/Math.min(WEEK,day.length-i));
  const part=a=>a.length?[0,1].map(i=>a.reduce((x,y)=>x+y[i],0)/a.length):null;return{pre:part(pre),post:part(post),avg:day.reduce((a,b)=>a+b,0)/day.length,low:Math.min(...weeks),high:Math.max(...weeks),spells,who,why,open:open/day.length,full:full/day.length*100,both:both/day.length*100,stuck:Math.max(0,...Object.values(since).map(d=>(E.day(S)-d)/WEEK),...spells)}}
if(!isMainThread)parentPort.on('message',j=>{try{parentPort.postMessage({r:town(j)})}catch(e){parentPort.postMessage({err:e.stack})}});
else{const quick=process.argv[2]==='--quick',ids=quick?['payday','rent','elder','slump']:process.argv[2]&&process.argv[2]!=='all'?process.argv[2].split(','):CHAPTERS.map(c=>c.id),N=quick?6:+process.argv[3]||20;
  const jobs=ids.flatMap(id=>{const c=CHAPTERS.find(x=>x.id===id);return Array.from({length:N},(_,g)=>({id,seed:(c.seed||22)+g*13,seasons:Math.min(c.seasons,FEWER[id]||99,quick?6:99)}))}),out=[];let i=0;
  await Promise.all(Array.from({length:WORKERS},()=>new Promise((done,fail)=>{const w=new Worker(new URL(import.meta.url));let at;const next=()=>{at=i++;if(at>=jobs.length){w.terminate();done()}else w.postMessage(jobs[at])};w.on('message',m=>{if(m.err)return fail(Error(JSON.stringify(jobs[at])+'\n'+m.err));out[at]=m.r;next()});w.on('error',fail);next()})));
  const mean=a=>a.reduce((x,y)=>x+y,0)/a.length,mid=a=>a.length?[...a].sort((x,y)=>x-y)[a.length>>1]:NaN,f=(v,n=1)=>v.toFixed(n).padStart(6);let bad=0;
  console.log(`Share of people who want work and are looking, no programs, ${N} towns each\nchapter    average  range of towns  worst week  everyone in work  weeks to find  longest  people who looked  vacancies  both at once`);
  for(const id of ids){const R=out.filter((_,k)=>jobs[k].id===id),a=mean(R.map(r=>r.avg)),sp=R.flatMap(r=>r.spells),shock=SHOCK.includes(id),slack=quick?2:0;
    const all=k=>[0,1].map(i=>mean(R.map(r=>r[k][i]))),big=CHAPTERS.find(c=>c.id===id).big,two=shock?[all('pre'),all('post')]:null,early=!big||!two||two[0][1]>=BEFORE[0]-slack&&two[0][1]<=BEFORE[1]+slack;
    const ok=!early?false:shock?a>=HIGH+(quick?0:1):id==='years'?a>=LOW&&a<=HIGH+4:a>=LOW-slack&&a<=HIGH+slack,ppl=mean(R.map(r=>Object.keys(r.who).length)),usual=shock||mean(R.map(r=>r.full))<=50+slack*10;if(!ok||!usual)bad++;
    console.log(`${ok&&usual?'PASS':'FAIL'} ${id.padEnd(8)}${f(a)}%  ${f(Math.min(...R.map(r=>r.avg)))}-${Math.max(...R.map(r=>r.avg)).toFixed(1)}%   ${f(mean(R.map(r=>r.high)))}%  ${f(mean(R.map(r=>r.full)),0)}% of days ${f(mid(sp))}   ${f(Math.max(...R.map(r=>r.stuck)),0)}   ${f(ppl)}         ${f(mean(R.map(r=>r.open)))}  ${f(mean(R.map(r=>r.both)),0)}%`);
    if(two)console.log(`     before the blow ${two[0][0].toFixed(1)} people, ${two[0][1].toFixed(1)}%. After it ${two[1][0].toFixed(1)} people, ${two[1][1].toFixed(1)}%${big?` (town of 48: ${BEFORE.join(' to ')}% before)`:''}`);
    if(process.env.WHO){const add=k=>{const o={};for(const r of R)for(const x in r[k])o[x]=(o[x]||0)+r[k][x];return Object.entries(o).sort((p,q)=>q[1]-p[1]).map(([x,n])=>x+' '+n).join(' | ')};console.log('     '+add('who')+'\n     '+add('why'))}}
  console.log(bad?`FAIL ${bad} chapters outside the target`:'All chapters inside the target');process.exitCode=bad?1:0}
