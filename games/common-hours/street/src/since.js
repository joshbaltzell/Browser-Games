// What a choice did. baseline() notes how the town stood when the player last chose. makeSince() sets that beside today, with Bellwick next to it.
// It only reads the town. Bellwick had the same luck and no programs, so a change that happened there too is not put down to the choice.
import * as E from './economy.mjs';
import {count} from './goals.mjs';
import {GOALS,MEASURE,SHAPE} from './goaltext.mjs';
import {PROGRAMS} from './programs.mjs';
import {wildText} from './wildtext.mjs';
import {EMPLOYERS} from './world.mjs';
const m=E.money, pl=(n,one,many=one+'s')=>`${n} ${n===1?one:many}`;
// These are counted over a whole season, so before and now are both full seasons. The others say how things stand on the day.
const SEASONAL={kids:'Kids fed all season',kidscare:'Babysat hours a season',kidsgap:'No sitter: times a season',care:'Got help all season'};
// Every home a program has touched, with how much or how often. Caps, frozen prices, fairs and new homes are kept in the records, not in the program's own book.
export function homesOf(S,k){const R=E.records(S).all,built=k==='build'&&S.homes?Object.fromEntries(Object.values(S.hh).filter(h=>h.rent&&!h.own).map(h=>[h.id,1])):{};return{...S.led[k]?.homes,...k==='rent'?R.cap:k==='food'?R.freeze:k==='fair'?R.fair:built}}
export const touched=(S,k,from)=>{const H=homesOf(S,k),was=from?.homes?.[k]||{};return Object.keys(H).filter(h=>S.hh[h]&&(k==='build'||H[h]>(was[h]||0)))};
// before: the town as the meeting opened, so that a new tax rate counts as a change. old: the baseline of the choice before this one.
export function baseline(S,before=S,old=null){const R=E.records(S).all,full=S=>{const R=E.records(S);return R.now.weeks>=4?R.now:R.last},ks=Object.keys(PROGRAMS);
  return{day:E.day(S),was:Object.fromEntries(Object.entries(count(before)).filter(([,g])=>g).map(([k,g])=>[k,g.n])),homes:Object.fromEntries(ks.map(k=>[k,homesOf(S,k)]).filter(([,h])=>Object.keys(h).length)),had:Object.fromEntries(ks.map(k=>[k,old?touched(S,k,old).length:0]).filter(([,n])=>n)),
    who:Object.fromEntries(S.people.map(p=>[p.id,{work:E.inWork(S,p)?1:0,skill:p.trained?1:0,lives:E.inWork(S,p)&&E.livesOn(S,p,full(S))?1:0,miss:R.miss?.[p.id]||0,gap:R.gap?.[p.id]||0,unmet:R.unmet?.[p.id]||0}])),late:Object.fromEntries(Object.values(S.hh).map(h=>[h.id,h.late.rent])),tax:{...R.tax}}}
// The first time something really reaches somebody. Each is one short line on a card, with the person's face.
const FIRST={
 care:(n,w)=>w==='rota'?`A neighbor from your rota looked after ${n} for the first time.`:`Your childcare room: ${n}’s first day.`,
 cash:n=>`Your help with the bills: the first envelope for ${n}’s home.`,
 jobs:(n,w,by)=>`The council paid part of ${n}’s ${by==='hotel'?'hotel wages':by?`wages at ${EMPLOYERS[by].name.replace('The','the')}`:'wages'} for the first time.`,
 train:n=>`Your evening classes: ${n}’s first class.`,
 rent:(n,w)=>w==='all'?`Your rent cap: ${n}’s first rent under it.`:`Your help with rent: the first payment for ${n}’s home.`,
 build:n=>`New housing is up. Rents ease a little for ${n}.`,
 clinic:n=>`Your cheaper clinic: a smaller bill for ${n}’s home.`,
 center:n=>`Your family center: ${n}’s first visit.`,
 elder:(n,w)=>w==='rota'?`A neighbor from your rota helped ${n} for the first time.`:`Your help at home: the first visit to ${n}.`,
 food:(n,w)=>w==='strict'?`Your free school lunches: ${n}’s first one.`:w==='need'?`Your food vouchers: the first one for ${n}’s home.`:`Frozen prices: ${n}’s first groceries.`,
 fare:n=>`Your free buses: ${n}’s first ride.`,
 fair:n=>`Your street fair: ${n} came along.`};
export function makeSince(G,{el,add,row,section,name,low,goals,path,value,wisher,names}){
  // whole: the account looks at the chapter from its first meeting to its end. A meeting looks back to the one before it.
  let whole=false,start=null,snap=null;const game=G.game,from=()=>whole?first():game.from;
  function first(){if(snap===game.snap&&start)return start;snap=game.snap;const S=E.copy(snap),B=E.copy(snap);for(const k in B.prog)E.act(B,{prog:{k,who:null}});E.act(B,{tax:game.ch.low}); // Bellwick begins as the same town with no programs and its own tax
    return start={...baseline(S),S:{goals:count(S)},B:{goals:count(B)},kids:Object.fromEntries(S.people.map(p=>[p.id,{well:p.well}]))}}
  const meetT=i=>i*game.ch.every*40320+600;
  // What really changed at meeting i, in words: [program or tax, text].
  function chosen(i){const out=[];for(const k of[...Object.keys(PROGRAMS),'tax']){const{l,was}=path(k),x=i?l.slice(1).find(x=>x.t===meetT(i)):was&&l[0],old=i?l[l.indexOf(x)-1]:was;if(!x)continue;
      out.push([k,k==='tax'?`Tax ${x.v}%${x.shape!==old.shape||x.shape==='step'?`, ${SHAPE[x.shape].short}`:''}`:x.v?`${PROGRAMS[k].name}: ${low(PROGRAMS[k].who[x.v][0])}`:`No ${low(PROGRAMS[k].name)}`])}return out}
  const changed=k=>{const p=path(k);return!!p.was||p.l.length>1},taxed=()=>changed('tax');
  // Everything the player changed in the whole chapter, one short piece for each thing: "Tax 10%, then 15%".
  function story(){const out=[];for(const k of[...Object.keys(PROGRAMS),'tax']){if(!changed(k))continue;const{l,was}=path(k),tax=k==='tax',step=l.some(x=>x.shape==='step'),w=(!was&&!tax&&!l[0].v?l.slice(1):l).map(x=>tax?`${x.v}%${step?` (${SHAPE[x.shape].short})`:''}`:x.v?low(PROGRAMS[k].who[x.v][0]):'stopped').filter((x,i,a)=>x!==a[i-1]);
      out.push(`${tax?'Tax ':PROGRAMS[k].name+': '}${w.length<4?w.join(', then '):`${w[0]}, then ${w.length-2} other changes, then ${w.at(-1)}`}`)}return out}
  // A program that was stopped, made smaller or aimed differently at the last meeting is a choice too, if it had ever helped anybody or was already running when the chapter began.
  const altered=()=>whole?Object.keys(PROGRAMS).some(k=>game.snap.prog[k]&&changed(k)):chosen(game.meet-1).some(([k])=>k!=='tax'&&(from().homes?.[k]||game.meet===1&&game.snap.prog[k]));
  const homeNames=l=>{const w=wisher(),s=[...l].sort((a,b)=>(b===w)-(a===w)).map(name);return s.length<4?names(s):`${s.slice(0,2).join(', ')} and ${s.length-2} more`};
  // How much counts as a change. The same limits as the arrows on the street.
  const slack=(k,g,b)=>g.unit==='$'?Math.max(50,(b||0)*.03):k==='kidscare'?1.5:.5;
  // Somebody it happened to, on the same side as the number. want: 1 if things got better, -1 if worse, 0 if neither.
  function person(k,want){const S=G.S,F=from(),R=E.records(S),o=p=>F.who?.[p.id],l=[],put=(p,size,good,text)=>{if(size)l.push({p,size:Math.abs(size),good,text})};if(!F.who)return''; // still: the number has not moved, so only bad days are worth telling
    for(const p of S.people){const w=o(p),n=p.name;if(!w)continue;
      if(k==='kids'){const d=(R.all.miss?.[p.id]||0)-w.miss;put(p,d,-1,`${n} missed ${pl(d,'supper')}.`)}
      if(k==='kidsgap'){const d=(R.all.gap?.[p.id]||0)-w.gap;put(p,d,-1,`${pl(d,'time')}, nobody could look after ${n}.`)}
      if(k==='care'){const d=(R.all.unmet?.[p.id]||0)-w.unmet;put(p,d,-1,`${n} had nobody to help on ${pl(d,'day')}.`)}
      if(k==='work'&&!p.child){const d=(E.inWork(S,p)?1:0)-w.work;put(p,d,d,d>0?`${n} has work now.`:`${n} has no work now.`)}
      if(k==='learn'){const d=(p.trained?1:0)-w.skill;put(p,d,d,`${n} has learned a new skill.`)}
      if(k==='worklive'&&E.inWork(S,p)&&w.work){const f=R.now.weeks>=4?R.now:R.last,d=(E.livesOn(S,p,f)?1:0)-w.lives;put(p,d,d,d>0?`${n}’s pay covers the basics now.`:`${n}’s pay no longer covers the basics.`)}
      if(k==='kidsstart'&&game.ch.id!=='center'){const b=F.kids?.[p.id];if(b){const x=Math.round(b.well*100),y=Math.round(p.well*100);put(p,Math.abs(y-x)>2?y-x:0,Math.sign(y-x),`${n}’s start in life went from ${x} to ${y} out of 100.`)}}
      if(k==='homerent'&&p.id===p.hh&&F.late){const a=F.late[p.hh]||0,b=S.hh[p.hh].late.rent;put(p,!a!==!b?b-a:0,b?-1:1,b?`${n} is behind with the rent now.`:`${n} has caught up with the rent.`)}
      if(k==='taxowed'&&R.owed[p.id]>0)put(p,R.owed[p.id],-1,`${n} is still waiting for ${m(R.owed[p.id])}.`)}
    const w=wisher();if(k==='tax'){const h=S.P[w]?.hh,d=(R.all.tax[h]||0)-(F.tax?.[h]||0);return d>=100?`${name(w)}’s home has paid ${m(d)} since then.`:''}
    return l.filter(x=>want?x.good===want:['kids','kidsgap','care','taxowed'].includes(k)).sort((a,b)=>(b.p.id===w)-(a.p.id===w)||b.size-a.size)[0]?.text||''}
  // When children have moved in or grown up, the total changes too, and then both totals are written out.
  const told=(...a)=>tell(...a).replace(/ of /g,'\u00a0of\u00a0'),tell=(g,b,of)=>b!==null&&of&&g.of&&of!==g.of?`${b} of ${of} → ${g.n} of ${g.of}`:value(g,b);
  // One row for each count: how it stood, how it stands, and the same for Bellwick.
  function goalRow(g,k){const F=from(),a=count(G.S)[k],b=count(G.B)[k];if(!a||!b)return null;const early=SEASONAL[k]&&!(F.day>=28),a0=early?null:F.was?.[k]??F.S?.goals?.[k]?.n??null,b0=early?null:F.B?.goals?.[k]?.n??null,of0=F.S?.goals?.[k]?.of,bf0=F.B?.goals?.[k]?.of,fair=(n,of,now)=>n===null?0:of&&now&&of!==now?n/of*now:n,D=a.n-fair(a0,of0,a.of),Db=b.n-fair(b0,bf0,b.of),tol=slack(k,a,a0),moved=a0===null||Math.abs(D)>tol,theirs=b0===null||Math.abs(Db)>tol,like=Math.abs(D-Db)<=tol;
    const ours=Object.keys(PROGRAMS).some(k=>touched(G.S,k,F).length),mine=ours||altered()||taxed();let say;
    if(k==='tax')say=moved?like?'Bellwick changed about as much, so it was probably not your choice.':(whole?taxed():chosen(game.meet-1).some(x=>x[0]==='tax'))?'This follows the tax you chose.':'Same rate. What people earn has changed.':'About the same.';
    else if(a0===null)say=like?'It is about the same in Bellwick, so probably not your choice.':mine?'Your choice may be part of the difference.':'No program has reached anyone since then.';
    else say=!moved?theirs?`Steady here, but not in Bellwick.${mine?' Your choice may be part of that.':''}`:'About the same.':like?'Bellwick changed about as much, so it was probably not your choice.':mine?'Bellwick changed less, so your choice may be part of it.':'No program has reached anyone since then.';
    if(a0!==null&&moved&&!like&&mine&&k!=='tax'&&Math.sign(D)===Math.sign(Db)&&Math.abs(Db)>Math.abs(D))say='Bellwick changed more, so your choice may have slowed this.';
    if(a0!==null&&moved&&!like&&mine&&k!=='tax'&&theirs&&Math.sign(D)!==Math.sign(Db))say='Bellwick went the other way, so your choice may be part of it.';
    return{k,a0,a:a.n,b0,b:b.n,label:`${GOALS[g].icon} ${SEASONAL[k]||MEASURE[k].short}`,here:told(a,a0,of0),there:told(b,b0,bf0),note:[person(k,moved&&a0!==null?Math.sign(D*a.good):0),say].filter(Boolean).join(' '),size:moved?Math.abs(D)/Math.max(1,Math.abs(a0??0)):0}}
  // The program that says most about the last choice: what was chosen then, and after that whatever reached most homes.
  function programRow(){const S=G.S,F=from(),now=whole?Object.keys(PROGRAMS).filter(changed):chosen(game.meet-1).map(x=>x[0]);if(!F.homes)return null;
    const l=Object.keys(PROGRAMS).map(k=>({k,n:touched(S,k,F),had:F.had?.[k]||0})).filter(x=>S.prog[x.k]||x.n.length||x.had).sort((a,b)=>now.includes(b.k)-now.includes(a.k)||b.n.length-a.n.length)[0];if(!l)return null;
    const{k,n,had}=l,r=E.reach(S,k),old=whole||game.meet===1&&game.snap.prog[k]||had===n.length;return{k,program:1,a0:whole||game.meet===1&&game.snap.prog[k]?null:had,a:n.length,b0:0,b:0,label:`${PROGRAMS[k].icon} ${PROGRAMS[k].name}`,here:`${old?'':had+' → '}${n.length}\u00a0home${n.length===1?'':'s'}`,there:'None',note:n.length?`It reached ${homeNames(n)}.`:!S.prog[k]?'It has stopped.':r.homes?'It has reached nobody since.':`It reached nobody. ${r.why||''}`,size:9}}
  function rows(){if(game.meet<1||!from())return[];const p=programRow(),all=goals().map(x=>goalRow(...x)).filter(Boolean),room=p?2:3,keep=all.length>room?[...all].sort((a,b)=>b.size-a.size).slice(0,room):all;return[p,...all.filter(x=>keep.includes(x))].filter(Boolean)}
    function fromStart(){whole=true;try{return since()}finally{whole=false}}
  const over=t=>whole?t.replace(/since then/g,'since the start').replace(/our choice may/g,'our choices may').replace('not your choice','not your choices'):t;
  function since(more){const i=game.meet-1;if(i<0||!from())return null;const c=[...whole?story().map(x=>[0,x]):chosen(i),...game.acts.filter(x=>x.a.wild&&(whole||x.t===meetT(i))).map(x=>['wild',wildText(x.a.wild).name])],l=rows(),t=el('table','since');t.append(add(el('tr'),el('th','',''),el('th','','Here'),el('th','','Bellwick')));
    for(const r of l){const tr=add(el('tr','nums'),el('th','',r.label),el('td','',r.here),el('td','',r.there)),n=el('td','why2',over(r.note)),nt=add(el('tr','note'),n);tr.dataset.since=PROGRAMS[r.k]&&r===l[0]&&r.program?'p:'+r.k:r.k;tr.dataset.v=[r.a0,r.a,r.b0,r.b].map(x=>x??'').join();n.colSpan=3;t.append(tr,nt)}
    const still=!l.some(r=>r.size);return section(whole?'From start to finish':'Since your last choice',el('p','chose',c.length?`You chose: ${c.slice(0,3).map(x=>x[1]).join('. ')}${c.length>3?`. And ${c.length-3} more`:''}.`:whole?'You left things as they were, all the way through.':i?'You left things as they were.':'You left it alone.'),still?el('p','',over('Nothing we count has changed since then.')):null,l.length?t:null,more?el('p','quiet',more):null)}
  // The first time since the last choice that a program reaches a home it had never reached, or that a new tax rate is paid. Only things that have happened.
  // Who may get the money for keeping staff: the hotel, and in the bigger town the firms that live on orders. Two of them in one home, or a job that has ended since, and nobody can say whose wages it was.
  const keeps=by=>by==='hotel'||!!(G.S.big&&EMPLOYERS[by]?.orders),employer=(S,L)=>{if(!S.big)return'hotel';const l=[...new Set(L.map(p=>S.jobs[p.job]?.by).filter(keeps))];return l.length===1&&!L.some(p=>p.left||p.hired)?l[0]:null};
  function firsts(){const S=G.S,F=from(),done=game.noted||(game.noted=[]);if(!F?.homes)return null;const w=wisher(),wh=S.P[w]?.hh,order=l=>[...l].sort((a,b)=>(b===wh)-(a===wh));
    for(const k in S.prog){if(done.includes(k)||game.snap.prog[k])continue; // one that was running before the chapter has had its first day
      const h=order(touched(S,k,F).filter(h=>!F.homes[k]?.[h]))[0];if(!h)continue;const d=S.prog[k].who,L=S.people.filter(p=>p.hh===h),fit={care:p=>p.small,center:p=>p.child,elder:p=>E.frail(p)>0,jobs:p=>keeps(S.jobs[p.job]?.by),train:p=>p.study||p.trained,food:p=>d==='strict'?p.child:!p.child}[k]||(p=>!p.child),p=L.filter(fit).sort((a,b)=>(b.room||0)-(a.room||0))[0]||L[0];if(p)return{k,who:p.id,icon:PROGRAMS[k].icon,text:FIRST[k](p.name,d,k==='jobs'?employer(S,L):null)}}
    if(+S.tax&&!done.includes('tax')&&chosen(game.meet).some(x=>x[0]==='tax')){const T=E.records(S).all.tax,h=order(Object.keys(T).filter(h=>S.hh[h]&&T[h]-(F.tax[h]||0)>0))[0],p=h&&(S.P[h]||S.people.find(p=>p.hh===h));if(p)return{k:'tax',who:p.id,icon:'💰',text:`Your new tax: ${m(T[h]-(F.tax[h]||0))} so far from ${p.name}’s home.`}}
    return null}
  return{since,fromStart,rows,firsts,chosen}}
