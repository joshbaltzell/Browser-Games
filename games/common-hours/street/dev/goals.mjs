// How the shared goals turn out, whatever the council does.
// node dev/goals.mjs <chapter> [towns] [seasons]   a table: the player's own town / the average of the others (default 5), for the whole chapter
// node dev/goals.mjs --quick                       are the counts sound? A few seconds
// node dev/goals.mjs --check [chapter,chapter] [towns]   the four "Stage 1 is done when" rules, over the player's own town and 20 others.
//                                                  All of it takes about ten minutes. For a quick look while tuning: --check rent,slump 5
// WORKERS=3 (the default) is how many towns run at once. Run it under nice -n 19: more than a few froze a laptop.
// Every option is the only thing the council does, with everything already running switched off first. So any difference from "none" is that option.
import {Worker,isMainThread,parentPort} from 'node:worker_threads';
import * as E from '../src/economy.mjs';
import {CHAPTERS,begin} from '../src/chapters.mjs';
import * as Programs from '../src/programs.mjs';
import {SHOPS} from '../src/world.mjs';
import {count,MEASURES} from '../src/goals.mjs';
import {measure,replay,finish} from '../src/compare.mjs';
const WORKERS=Math.max(1,+process.env.WORKERS||3);
const {PROGRAMS,LOWTAX,NOSIZE}=Programs; // c.low: the lowest rate at which a council with no programs still pays its staff on time in that chapter
const NOW=600, END=n=>n*E.MONTH*E.DAY+NOW; // the town meets, and the chapter ends, at ten in the morning
const chapter=id=>CHAPTERS.find(c=>c.id===id), own=c=>c.seed||22, seeds=(c,n)=>[own(c),...Array.from({length:n},(_,i)=>own(c)+(i+1)*13)];
const start=(c,seed)=>{const S=begin(E,c,seed);while(S.t<NOW)E.step(S);return S};

// ---------- the options ----------
function options(c){
  const tools=c.tools==='all'?[...Object.keys(PROGRAMS),'tax']:Object.keys(c.tools),o={none:[]};
  for(const k of tools)if(k!=='tax')for(const who of c.only?.who||Object.keys(PROGRAMS[k].who))for(const size of c.only?.size||[2])o[k+':'+who]=[{prog:NOSIZE[k]?.includes(who)?{k,who}:{k,who,size}}];
  if(tools.includes('tax'))for(const t of new Set([5,c.low||LOWTAX,15]))if(t!==10)o['tax'+t]=[{tax:t}]; // every chapter opens at 10
  if(tools.includes('tax'))o.step=[{tax:10,shape:'step'}];
  return o}
const owners=Object.entries(SHOPS).map(([k,s])=>[k,s.owner]); // each owner's home has the owner's name
function run({id,seed,opt,seasons,calm}){
  const c=chapter(id),S=start(c,seed),line=[],spent=()=>Object.values(S.led).reduce((a,l)=>a+l.cost,0),before=spent(); // some chapters open with a program that has already cost money
  for(const k of Object.keys(S.prog))E.act(S,{prog:{k,who:null}});for(const a of options(c)[opt])E.act(S,a);
  if(calm)S.queue=S.queue.filter(q=>!HARD.includes(q.k)); // the same town and the same luck, without the big trouble
  const k=options(c)[opt][0]?.prog?.k,end=END(seasons);let small=false,eaten=0,hungry=S.sum.hungry;
  while(S.t<end){E.step(S);
    if(E.mins(S)===1200){eaten+=S.people.filter(p=>p.hh!=='dot').length;small||=S.people.some(p=>p.small)}
    if(E.dom(S)===E.MONTH-1&&E.mins(S)===1200){line.push({small,due:eaten,miss:S.sum.hungry-hungry});hungry=S.sum.hungry;eaten=0;small=false}}
  return{goals:count(S),cost:spent()-before,alma:E.net(S,S.hh.alma),shops:owners.reduce((a,[k,h])=>a+E.net(S,S.hh[h])+S.acct[k]-(S.shops[k].owed||0),0),reach:k?E.reach(S,k):null,company:S.sum.company/S.sum.days*100,sales:S.sum.sales,behind:S.sum.behind/7,rents:S.rentIdx*100,...ends(S),line}}
// The working homes: one a quarter of the way up, and the one that paid most.
function ends(S){const T=Object.entries(E.records(S).all.tax).filter(([h])=>h!=='alma'&&S.hh[h]&&S.people.some(p=>p.hh===h&&E.inWork(S,p))).map(x=>x[1]).sort((a,b)=>a-b);return{taxlow:T[Math.floor(T.length*.25)]||0,taxtop:T.at(-1)||0}}
// Troubles that hit every home. The small surprises (a cold snap, a quiet fortnight) are part of normal times.
const HARD=['winter','slump','surge','rents','closing'];

// ---------- many towns at once ----------
if(!isMainThread)parentPort.on('message',m=>{try{parentPort.postMessage({r:m.quick?quick(m.quick):run(m)})}catch(e){parentPort.postMessage({err:e.stack})}});
const pool=[],waiting=[]; // workers stay for the whole run, so they only warm up once
function all(jobs){return Promise.all(jobs.map(job=>new Promise((done,fail)=>{waiting.push({job,done,fail});if(pool.length<WORKERS){const w=new Worker(new URL(import.meta.url));pool.push(w);
  const next=()=>{const x=w.x=waiting.shift();if(x){w.ref();w.postMessage(x.job)}else w.unref()};w.next=next;
  w.on('message',m=>{const x=w.x;if(m.err)x.fail(Error(JSON.stringify(x.job)+'\n'+m.err));else x.done(m.r);next()});w.on('error',e=>w.x?.fail(e));next()}else pool.find(w=>!w.x)?.next()})))}
// rows[option] = one result a town, the player's own town first
async function rows(c,towns,seasons){const O=Object.keys(options(c)),jobs=O.flatMap(opt=>seeds(c,towns).map(seed=>({id:c.id,seed,opt,seasons}))),r=await all(jobs),n=towns+1;return Object.fromEntries(O.map((o,i)=>[o,r.slice(i*n,i*n+n)]))}

// ---------- one number for each measure ----------
// The whole-chapter figure. These are shares, because the total differs between options too (more people in work means more weeks of work).
const SHARE=['worklive','caretired'];
const value=(r,m)=>{const a=r.goals[m]?.all;return a?SHARE.includes(m)?a.n/(a.of||1)*100:a.n:null};
const mean=a=>{a=a.filter(x=>x!==null);return a.length?a.reduce((x,y)=>x+y,0)/a.length:null};
// How big a difference has to be before a player could fairly say "that changed". n: seasons. kids: children.
const CLEAR={
 kids:(n,kids)=>kids*n/2,      // one supper for each child, every second season. Fewer is one bad evening
 kidscare:(n,_,__,small)=>20*Math.max(1,small), // five hours a week, two evenings back for whoever was minding, in the seasons when there is a small child in town
 kidsgap:(n,_,__,small)=>Math.max(1,small), // times. Each one is a shift or a day's pay lost: one a season, in the seasons when there is a small child in town
 kidsstart:()=>5,              // points of 100. The words on a child's card are 12 apart, so this is most of half a step
 work:n=>10*n,                 // shifts. One more person in full-time work for half the chapter
 worklive:()=>6,               // points of 100. One worker in sixteen
 learn:()=>2,                  // people. One could be luck
 homerent:n=>n,                // weeks late. One more home behind for a week, every season
 tax:n=>300*n,                 // $3 a season, about a seventh of what a home pays at 10%
 taxowed:()=>6000,             // $60, a week's pay for the town clerk
 care:n=>n/2,                  // days alone. One every second season
 caretired:()=>5,              // points of 100
 cost:n=>2000*n,               // $20 a season, about what one home pays in tax
 alma:n=>2000*n,               // the same $20 a season, whoever's money it is
 shops:n=>2000*n               // all four owners together, homes and tills
};
// taxlow, taxtop: tax from a home near the bottom, and from the one that pays most. Two shapes of tax can raise the same and still ask different people.
// rents: how high rents stand at the end, 100 at the start.
// Things the town report shows that are not goals. An option that moves one of these has done something.
const ALSO={rents:()=>5,taxlow:n=>300*n,taxtop:n=>300*n,company:()=>3,sales:(n,_,base)=>base*.03,behind:n=>n};
const LESS=m=>m==='cost'||['kids','kidscare','kidsgap','homerent','tax','taxowed','care','caretired'].includes(m); // for these the chapter figure is better when it is lower
const MONEY=['cost','alma','shops','sales'];
const get=(r,m)=>MONEY.includes(m)||m in ALSO?r[m]:value(r,m);
const show=(m,v)=>v===null?'-':MONEY.includes(m)||m.startsWith('tax')?'$'+(v/100).toFixed(0):SHARE.includes(m)?v.toFixed(0)+'%':v.toFixed(Math.abs(v)<10&&v%1?1:0);

// ---------- the table ----------
async function table(id,towns=5,seasons){
  const c=chapter(id);if(!c)throw Error('No chapter called '+id+'. Try: '+CHAPTERS.map(c=>c.id).join(', '));
  const n=Math.min(seasons||c.seasons,c.seasons),R=await rows(c,towns,n),cols=[...Object.keys(MEASURES).filter(m=>Object.values(R).flat().some(r=>value(r,m)!==null)),'cost','alma','shops'];
  console.log(`\n${c.title} (${id}), ${n} seasons. Own town / average of ${towns} others, whole chapter.`);
  console.log('kids: child suppers missed. kidscare: hours. kidsstart: points of 100. work: shifts. worklive: share of weeks of work. learn: people. homerent: weeks late. taxowed: most ever owed. care: days alone. caretired: share of weeks. kidsgap: times nobody could mind a child. alma, shops: what the landlord and the four shop owners have at the end, tills included.\n');
  console.log(''.padEnd(14)+cols.map(m=>m.padStart(15)).join(''));
  for(const o in R)console.log(o.padEnd(14)+cols.map(m=>(show(m,get(R[o][0],m))+(towns?' / '+show(m,mean(R[o].slice(1).map(r=>get(r,m)))):'')).padStart(15)).join(''));
  for(const o in R){const q=R[o][0].reach;if(q&&!q.homes)console.log(`${o} reached nobody in the player's town: ${q.why}`)}}

// ---------- the four rules ----------
// What each chapter shows. The words file decides; this is the table in the design, for when it is empty.
const PLAN={nora:['kidscare','worklive'],payday:['tax','kidscare'],winter:['kids','tax'],slump:['work','tax'],older:['tax','kidscare'],rent:['homerent','tax'],center:['kidsstart','tax'],elder:['care','tax'],closing:['learn','work'],years:['kids','worklive','learn','homerent','tax','care']};
async function shown(){let G={};try{G=await import('../src/goaltext.mjs')}catch(e){console.log('goaltext.mjs would not load, using the design: '+e.message)}
  const from=(x,ids)=>ids.map(g=>x.measure?.[g]||g).filter(m=>m in MEASURES);
  return id=>{const c=G.CHAPTER?.[id];if(c?.goals?.length)return from(c,c.goals);if(id==='years'&&G.PICK?.ids?.length)return from(G.PICK,G.PICK.ids);return PLAN[id]}}
// Fifteen years in 21 towns with 37 options would take an hour. 44 seasons takes in the hard winter, the new family, the slump, the price surge and the rent rise.
const SMALLER={years:{seasons:44,towns:3}};
async function check(only,towns=20){
  const goals=await shown(),t0=Date.now();let bad=0;const say=(ok,id,rule,text)=>{if(!ok)bad++;console.log(`${ok?'PASS':'FAIL'} ${id.padEnd(8)} ${rule}: ${text}`)};
  // Everything is queued at once, so no core sits waiting for the last town of a chapter.
  const plan=CHAPTERS.filter(c=>!only||only.includes(c.id)).map(c=>{const n=Math.min(c.seasons,SMALLER[c.id]?.seasons||99),k=Math.min(towns,SMALLER[c.id]?.towns||99),first=Math.min(...(c.queue||[]).filter(q=>HARD.includes(q[0])).map(q=>Math.floor(q[1]/E.MONTH)));
    return{c,n,k,first,R:rows(c,k,n),calm:first<n?all(seeds(c,k).map(seed=>({id:c.id,seed,opt:'none',seasons:n,calm:1}))):null}});
  const fewer=plan.filter(p=>p.k<20||p.n<p.c.seasons).map(p=>`${p.c.id} (${p.k} other towns, ${p.n} of ${p.c.seasons} seasons)`).join(', '),less=fewer?'SMALLER THAN THE FULL CHECK: '+fewer:'every chapter used 20 other towns and all its seasons';console.log(less);
  for(const{c,n,k,first,...job}of plan){const R=await job.R,O=Object.keys(R),G=goals(c.id),others=k?`average of ${k} other towns`:'';
    const small=Math.round(mean(R.none.map(r=>r.line.filter(l=>l.small).length)));
    const kids=start(c,own(c)).people.filter(p=>p.child&&p.hh!=='dot').length,base=mean(R.none.map(r=>r.sales)),need=m=>(CLEAR[m]||ALSO[m])(n,kids,base,small);
    const VIEW={own:(o,m)=>get(R[o][0],m),...k?{average:(o,m)=>mean(R[o].slice(1).map(r=>get(r,m)))}:{}};
    console.log(`\n${c.title} (${c.id}): ${n}${n<c.seasons?' of '+c.seasons:''} seasons, own town and ${k} others, ${O.length} options, goals ${G.join(', ')}`);
    // 1. Tax is left out of the verdict: it moves by definition when the player moves the tax rate.
    const spread=(v,m)=>{const x=O.map(o=>[o,VIEW[v](o,m)]).filter(q=>q[1]!==null).sort((a,b)=>a[1]-b[1]);return x.length?{by:x.at(-1)[1]-x[0][1],low:x[0],high:x.at(-1)}:{by:0,none:1}};
    const moved=G.map(m=>({m,s:Object.keys(VIEW).map(v=>[v,spread(v,m)])}));
    const text=({m,s})=>`${m} `+s.map(([v,x])=>x.none?`${v} not counted`:`${v} ${show(m,x.low[1])} (${x.low[0]}) to ${show(m,x.high[1])} (${x.high[0]})`).join(', ')+`, clear is ${show(m,need(m))}`;
    const clear=x=>x.s.every(([,s])=>s.by>=need(x.m)),real=moved.filter(x=>x.m!=='tax');
    say(real.some(clear),c.id,'1 a goal changes clearly',real.some(clear)?real.filter(clear).map(text).join('; '):real.map(text).join('; '));
    for(const x of moved)if(!clear(x))console.log(`     note: ${x.m} does not change clearly in every view. ${text(x)}`);
    // 2. An option is best on everything if nothing else does clearly better on any goal, on what it cost, on tax or on unpaid council wages.
    const count2=[...new Set([...G,'cost','tax','taxowed','alma','shops'])],best=[],paid=[];
    for(const v in VIEW)for(const o of O){const beats=count2.filter(m=>O.some(q=>{const a=VIEW[v](o,m),b=VIEW[v](q,m);return a!==null&&b!==null&&(LESS(m)?a-b:b-a)>=need(m)}));if(!beats.length)best.push(`${o} (${v})`);else if(beats.every(m=>m==='alma'||m==='shops'))paid.push(`${o} (${v}, ${beats.join(' and ')})`)}
    say(!best.length,c.id,'2 nothing is best at everything',best.length?`nothing clearly beats ${best.join(', ')} on ${count2.join(', ')}`:`every option is clearly beaten on something`);
    if(paid.length)console.log(`     note: would be best at everything if the owners' money did not count: ${paid.join('; ')}`);
    // 3. Compared with doing nothing, on anything the game counts except what it cost.
    const any=[...Object.keys(MEASURES),...Object.keys(ALSO)],idle=[];let does=0;
    for(const o of O){if(o==='none')continue;const lazy=[];for(const v in VIEW){const hit=any.some(m=>{const a=VIEW[v](o,m),b=VIEW[v]('none',m);return a!==null&&b!==null&&Math.abs(a-b)>=need(m)});
        const q=(v==='own'?R[o].slice(0,1):R[o].slice(1)).map(r=>r.reach),told=q.filter(x=>x&&(!x.homes&&x.why||x.small)).length>q.length/2;if(!hit&&!told)lazy.push(v)}
      if(lazy.length){const q=R[o][0].reach;idle.push(`${o} (${lazy.join(' and ')}${q?`, reached ${q.homes} homes in own town, cost ${show('cost',R[o][0].cost)}`:''})`)}else does++}
    say(!idle.length,c.id,'3 every option does something',idle.length?`nothing clear from ${idle.join('; ')}`:`${does} options change something clearly, or the game says why they reached nobody`);
    // 4. Everybody's suppers, no programs, all towns together. Rare: at most 1 in 50. Rise: at least 1 more in 100.
    // Normal times are the same towns, day for day, with the chapter's big trouble taken away. Comparing seasons instead would blame normal times for the hunger a hard year leaves behind.
    const trouble=first<n,calmRuns=trouble?await job.calm:R.none;
    const rate=(rs,from)=>{const L=rs.flatMap(r=>r.line.slice(from));return L.reduce((a,l)=>a+l.miss,0)/L.reduce((a,l)=>a+l.due,0)*100},p=v=>v.toFixed(1)+'%',calm=rate(calmRuns,0),since=trouble?[rate(calmRuns,first),rate(R.none,first)]:null;
    say(calm<=2&&(!since||since[1]>=since[0]+1),c.id,'4 suppers missed are rare, and rise in hard times',`normal times ${p(calm)} (at most 2%)`+(since?`, from the season trouble starts ${p(since[1])}, against ${p(since[0])} without it (at least 1 point more)`:', no big trouble in this chapter'))}
  console.log(`\n${bad?bad+' rules failed':'All rules hold'}, ${((Date.now()-t0)/1000).toFixed(0)} seconds\n${less}`);return bad}

// ---------- are the counts sound? ----------
function quick(id){
  const c=chapter(id),n=Math.min(c.seasons,3),end=END(n),S=start(c,own(c)),snap=E.copy(S),acts=[],bad=[],seen=new Set();let tax=0;
  const say=(ok,t)=>{if(!ok&&!seen.has(t)){seen.add(t);bad.push(t)}},do_=a=>{acts.push({t:S.t,a});E.act(S,a)};
  const sound=(X,at)=>{const g=count(X);say(Object.keys(MEASURES).every(k=>k in g),'a measure is missing');for(const k in g){if(!g[k])continue;
      for(const[w,q]of[['now',g[k]],['all',g[k].all]]){say(Number.isInteger(q.n)&&q.n>=0,`${k} ${w} is ${q.n} ${at}`);say(q.of===null||Number.isInteger(q.of)&&q.of>0&&q.n<=q.of,`${k} ${w} is ${q.n} of ${q.of} ${at}`);say(typeof q.unit==='string'&&Math.abs(q.good)===1,`${k} ${w} has no unit or direction`)}}};
  const pure=at=>{const was=JSON.stringify(S);sound(S,at);for(const k in PROGRAMS){const q=E.reach(S,k);for(const who in PROGRAMS[k].who){const w=E.wouldReach(S,k,who);say(w.of===Object.keys(S.hh).length&&w.homes.every(h=>S.hh[h])&&w.people.every(p=>S.P[p]&&w.homes.includes(S.P[p].hh)),`wouldReach ${k} ${who} is ${JSON.stringify(w)}`)}say(q.homes>=0&&q.missed>=0&&(q.homes?q.why===null:typeof q.why==='string'),`reach ${k} is ${JSON.stringify(q)}`)}say(JSON.stringify(S)===was,'counting changed the town '+at)};
  // What really left people's pay: wages that came off what was owed, less what reached the home (so the two together fall by the tax). Shops' tax is in their own books.
  const wages=()=>S.people.reduce((a,p)=>a+Object.values(p.wage).reduce((x,y)=>x+y,0),0)+Object.values(S.hh).reduce((a,h)=>a+(h.earned.wages||0),0),books=()=>Object.values(S.shops).reduce((a,b)=>a+(b.out.tax||0),0),paid=()=>Object.values(E.records(S).all.tax).reduce((a,b)=>a+b,0);
  const steps=[()=>{if(c.key)do_({prog:{k:c.key,who:'need',size:2}})},()=>do_({tax:15,shape:'step'}),()=>{do_({tax:5});do_({prog:{k:'food',who:'all',size:2}})}];pure('on day one');
  // A game saved before the records existed: it has to load, play on and still count.
  const old=JSON.parse(JSON.stringify(S));delete old.rec;const O=E.copy(old);count(O);say(!O.rec,'counting added records to an old save');let i=0;
  while(S.t<end){if((S.t-NOW)%(E.MONTH*E.DAY)===0)steps[i++]?.();
    const pay=E.mins(S)===1120&&E.dow(S)===4,shop=E.mins(S)===1295&&E.dow(S)===6,rent=E.mins(S)===1435&&E.dom(S)===E.MONTH-1&&S.shape==='step',w=pay?wages():shop?books():0,r=paid();E.step(S);
    if(pay||shop){const real=pay?w-wages():books()-w;tax+=real;say(paid()-r===real,`tax recorded ${paid()-r}, really paid ${real}`)}else if(rent)tax+=paid()-r;else say(paid()===r,'tax recorded when nobody was paid');
    if(E.mins(S)===NOW)(E.day(S)%7===0?pure:x=>sound(S,x))('on day '+E.day(S))}
  say(paid()===tax,'tax over the chapter does not add up');say(E.total(S)===S.total,'money does not balance');
  const a=measure(S),{line,...b}=finish(replay(JSON.parse(JSON.stringify(snap)),acts,end));say(JSON.stringify(a.goals)===JSON.stringify(b.goals),'a replay counts differently from live play');say(line.length===n&&line.every(l=>Object.values(l.goals).every(Number.isFinite)),'the season line is wrong');
  for(let k=0;k<20*288;k++)E.step(O);const late=JSON.parse(JSON.stringify(O));delete late.rec;const Q=E.copy(late);sound(Q,'in an old save');for(let k=0;k<16*288;k++){E.step(Q);if(k%100===0)sound(Q,'after loading an old save')}
  // The price on the program screen, next to what the program really costs in its first two seasons. Programs in WAITS spend only when trouble comes, or when somebody new wants a class, so nobody can know their price today. Those only have to stay at zero or more.
  const WAITS=['cash','jobs','rent','train'];
  for(const k of c.tools==='all'?Object.keys(PROGRAMS):Object.keys(c.tools).filter(k=>PROGRAMS[k]))for(const who of c.only?.who||Object.keys(PROGRAMS[k].who))for(const size of NOSIZE[k]?.includes(who)?[undefined]:c.only?.size||[1,2]){
    // Who runs short depends on who loses a job, so for help aimed at homes that are short one town is mostly luck. Those are compared over five towns.
    // Help at home, unless well off, is the same: only two or three people are old enough and not well off, so one form that is never sent halves the bill. Nobody can know that on the day. The limit is the same as for the rest.
    const at=`${k} ${who} ${size||''}`,towns=who==='need'&&(k==='food'||k==='fare'||k==='elder')?5:1;let says=0,real=0;
    for(let g=0;g<towns;g++){const T=begin(E,c,(c.seed||22)+g*13);while(T.t<NOW)E.step(T);for(const q of Object.keys(T.prog))E.act(T,{prog:{k:q,who:null}});T.led={};T.acct.town+=500000;T.acct.outside-=500000;E.act(T,{prog:{k,who,size}});
      const q=E.quote(T,k,who,size);say(q>=0,`${at} is quoted below zero: ${q}`);says+=q/towns;if(k==='build'||WAITS.includes(k))continue;while(T.t<2*E.MONTH*E.DAY-5)E.step(T);real+=(T.led[k]?.cost||0)/2/towns}
    if(k!=='build'&&!WAITS.includes(k))say(Math.abs(says-real)<=Math.max(real*.25,600),`${at} is quoted at ${Math.round(says)} but costs ${Math.round(real)} a season`)}
  return bad}

if(isMainThread){const[mode,a,b]=process.argv.slice(2);
  if(mode==='--quick'){const r=await all(CHAPTERS.map(c=>({quick:c.id})));r.forEach((bad,i)=>console.log(bad.length?'FAIL':'PASS',CHAPTERS[i].id,bad.length?bad.slice(0,6).join('; '):'counts are sound, replays agree, tax adds up'));process.exitCode=r.some(x=>x.length)?1:0}
  else if(mode==='--check')process.exitCode=await check(a&&a!=='all'?a.split(','):null,b===undefined?20:+b)?1:0;
  else if(mode)await table(mode,a===undefined?5:+a,+b);
  else console.log('node dev/goals.mjs <chapter> [towns] [seasons] | --quick | --check')}
