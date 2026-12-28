// The Alderbank Gazette: is every line true, whole, and fresh?
// nice -n 19 node dev/gazette.mjs [towns]   all ten chapters in 5 towns, each with different choices, a front page at every meeting and at the end
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import * as E from '../src/economy.mjs';
import {CHAPTERS,begin} from '../src/chapters.mjs';
import {PROGRAMS} from '../src/programs.mjs';
import {PEOPLE} from '../src/world.mjs';
import {count} from '../src/goals.mjs';
import {voices} from '../src/voices.mjs';
import {CHAPTER,PICK} from '../src/goaltext.mjs';
import {front,letters,issue,GAGS,WANTS,guessed,look,HEADS,STORIES,RIVER} from '../src/gazette.mjs';
import * as W from '../src/wildtext.mjs';
// since.js needs a page to load, so this is its baseline() again, with only what the Gazette reads.
const goals=s=>({goals:count(s),...s.sum,cost:Object.fromEntries(Object.entries(s.led).map(([k,l])=>[k,l.cost]))});
const ranOn=(S,k)=>({...S.led[k]?.homes,...{fair:E.records(S).all.fair,rent:E.records(S).all.cap,food:E.records(S).all.freeze}[k]});
const note=(S,B,before,old)=>({had:old?Object.fromEntries(Object.keys(PROGRAMS).map(k=>[k,Object.keys(ranOn(S,k)).filter(h=>S.hh[h]&&ranOn(S,k)[h]>(old.homes[k]?.[h]||0)).length]).filter(x=>x[1])):{},tax:{...E.records(S).all.tax},day:E.day(S),was:Object.fromEntries(Object.entries(count(before)).filter(x=>x[1]).map(([k,g])=>[k,g.n])),homes:Object.fromEntries(Object.keys(PROGRAMS).map(k=>[k,{...S.led[k]?.homes,...{fair:E.records(S).all.fair,rent:E.records(S).all.cap,food:E.records(S).all.freeze}[k]}])),who:Object.fromEntries(S.people.map(p=>[p.id,{work:E.inWork(S,p)?1:0,skill:p.trained?1:0,miss:E.records(S).all.miss?.[p.id]||0,gap:E.records(S).all.gap?.[p.id]||0,unmet:E.records(S).all.unmet?.[p.id]||0}])),S:structuredClone(goals(S)),B:structuredClone(goals(B))});
const stops={ended:0,dry:0},extras={n:0,none:0};const post={n:0,first:0,again:0,forms:{},old:0,jokes:{}},who_={},sided={},tally={help:0,cost:0,runs:0},could={},groups={},born={};const TOWNS=+process.argv[2]||5,bad=[],said=(why,where,text)=>bad.push(`${why} | ${where} | ${text}`),seen={},pages=[],firsts={};const why={},bodies={},rowsSeen={},wantsSeen={},dueSeen={},promised=[];let gagsOut=0,gagsSeen=new Set,gagAgain=0,fixes=0;let n=0,sadPages=0,alsoPages=0,leads=0,again=0,tapsSeen=new Set,dollars={},wilds=0;
const ODD=/undefined|\.\.|NaN|null|\[object|\$\{|—|Infinity|  |\bof 0\b|handout|welfare|should have voted|\bwrong\b|to blame the|thanks to the council|because of the council/i;
const sum=o=>Object.values(o||{}).reduce((a,b)=>a+b,0);
const TASTE=/hungry|starv|skipped supper|unpaid|behind with/i;
// Two halves run side by side, each in its own thread, and their notes are put together at the end.
if(!isMainThread)for(const c of CHAPTERS)for(let town=0;town<TOWNS;town++){if((CHAPTERS.indexOf(c)+town)%2!==workerData)continue;
  const S=begin(E,c,town?100+town*37:c.seed||22),B=E.copy(S),tools=c.tools==='all'?Object.keys(PROGRAMS):Object.keys(c.tools).filter(k=>PROGRAMS[k]);
  while(S.t<600){E.step(S);E.step(B)}for(const k in B.prog)E.act(B,{prog:{k,who:null}});E.act(B,{tax:c.low});
  const tin0=S.acct.town,told={help:0,cost:0,live:0};let used=[],from,ended=[],guess=null;const every=c.every,meets=c.seasons/every,where=i=>`${c.id} town ${town} meeting ${i}`;
  for(let i=0;i<=meets;i++){
    if(i){
      const F={ch:c.id,from,used,end:i===meets},a=JSON.stringify(S),b=JSON.stringify(B),P=front(S,B,F),again_=front(S,B,F),at=where(i);n++;
      if(JSON.stringify(P)!==JSON.stringify(again_))said('not the same twice',at,P.head.text);if(JSON.stringify(S)!==a||JSON.stringify(B)!==b)said('changed the town',at,'');
      for(const[k,t,max]of[['headline',P.head.text,60],['story',P.story.text,160],['river',P.river.text,110],['title',P.story.title,60]]){if(typeof t!=='string'||!t.trim()||ODD.test(t))said('broken '+k,at,t);if(t.length>max)said('too long '+k,at,t)}
      // Every line that could have been printed today, not only the ones that were.
      const X=look(S,B,F);groups[P.head.group]=(groups[P.head.group]||0)+1;
      const every_=(kind,g,L,ds,max)=>{for(const d of ds){const T=L.map(f=>f(d));T.forEach((t,j)=>{could[`${kind}.${g}.${j}`]=t;if(typeof t!=='string'||ODD.test(t)||/\.\.$/.test(t))said(`broken ${kind}.${g}`,at,t)});if(T.every(t=>t.length>max))said(`no line of ${g} fits`,at,T[0])}};
      for(const L of HEADS){const d=L[2](X);if(d)every_('h',L[0],L[3],[d],60)}for(const L of STORIES)every_('s',L[0],L[3],L[2](X)||[],160);for(const L of RIVER){const d=L[1](X);if(d)every_('r',L[0],L[2],[d],110)}
      if(X.told(/./)===undefined)said('no news to read',at,'');if(Math.floor(E.day(S)/112)>Math.floor(from.day/112))for(const p of S.people)if(born[p.id]>=p.age)said(p.name+' did not have a birthday',at,p.age);
      // Bad news first, and plainly.
      const miss=(count(S).kids?.all.n||0)-(from.S.goals.kids?.all.n||0),owed=sum(E.records(S).owed);
      // Missed suppers and late pay are on every page that has them: in the headline, or in the fixed plain line.
      const bad1=miss>0,bad2=owed>=100,light=P.head.tone!=='plain',g=P.head.group,sorry=P.also||'';if(!light&&g!=='plainly')sadPages++;if(P.also)alsoPages++;if(g==='supper'||g==='owed'){leads++;const Y=look(S,B,F),w=g+(i===1?' first page':'')+(Y.long(g)?' severe':' new or worse');why[w]=(why[w]||0)+1}
      if(bad1&&g!=='supper'){const each=[...sorry.matchAll(/missed (\d+) supper/g)].reduce((a,x)=>a+ +x[1],0);if(each!==miss)said('missed suppers not told: '+miss,at,P.head.text+' / '+sorry)}if(bad2&&g!=='owed'&&!/owes its staff \$/.test(sorry))said('late pay not told',at,P.head.text+' / '+sorry);
      if(!bad1&&!bad2&&P.also)said('an also line with nothing wrong',at,sorry);if(P.also&&ODD.test(P.also))said('broken also line',at,sorry);
      if((bad1||bad2)&&light&&/^(fed|cared|quiet|rentok)$/.test(g))said('says all is well when it is not',at,P.head.text);if(bad1&&light&&/cake|hungry|soup|pancake|carrot|biscuit|lunch/i.test(P.head.text))said('a food joke over missed suppers',at,P.head.text);
      const X0=look(S,B,F);if(bad1&&bad2===false&&X0.long('supper')&&light)said('severe, but not the headline',at,P.head.text);if(bad2&&!bad1&&X0.long('owed')&&light)said('severe, but not the headline',at,P.head.text);
      if((miss>0||owed>=100)&&P.story.who&&!P.story.side){const h=S.P[P.story.who].hh;if(S.people.some(p=>p.hh===h&&((E.records(S).owed[p.id]||0)>=100||p.log.some(l=>/^Skipped supper/.test(l.text)))))said('a joke about somebody who is short',at,P.story.text)}
      if(!P.story.side&&TASTE.test(P.story.text))said('a joke about going without',at,P.story.text);
      // Numbers and names, checked again from the town's own books, not from the paper.
      if(P.head.group==='supper'&&!P.head.text.includes(String(miss))&&!(miss===1&&/\bonce\b/.test(P.head.text)))said('wrong number of suppers',at,P.head.text);
      if(P.head.group==='fed'&&(miss!==0||!E.records(S).all.due))said('says all were fed',at,P.head.text);
      if(P.head.group==='owed'&&owed<100)said('nothing is owed',at,P.head.text);
      if(P.head.group==='quiet'&&S.news.some(x=>x.t>from.day*E.DAY+600))said('says nothing happened',at,P.head.text);
      if(['job','passed','trade','letgo','lostjob'].includes(P.head.group))for(const p of S.people)if(new RegExp(`\\b${p.name}\\b`).test(P.head.text)){const w=E.inWork(S,p);if(P.head.group==='job'&&!w||/letgo|lostjob/.test(P.head.group)&&w||/passed|trade/.test(P.head.group)&&!p.trained)said('not true of '+p.name,at,P.head.text)}
      for(const p of PEOPLE)if(!S.P[p.id]&&new RegExp(`\\b${p.name}\\b`).test(P.head.text+P.story.text))said(p.name+' does not live here',at,P.head.text+' / '+P.story.text);
      const about=P.story.who&&S.P[P.story.who];if(about&&/^At ten|ten this morning|as we went to print/.test(P.story.text)&&!about.act&&!P.story.group.match(/^(tin)$/))said('was doing nothing',at,P.story.text);
      if(Object.keys(S.prog).length||S.tax>B.tax)told.live++;if(P.story.side){told[P.story.side]++;sided[P.story.id.split('.').slice(1,3).join(' ')]??=P.story.text;
        const paid=P.story.text.match(/home paid (\$[\d.,]+) in tax/);if(paid){const h=P.story.who,n=(E.records(S).all.tax[h]||0)-(from.tax[h]||0),v=+paid[1].replace(/[$,]/g,'')*100;if(Math.abs(v-n)>60)said('wrong tax',at,P.story.text)}}
      for(const t of[P.story.text])for(const x of t.matchAll(/(\d+) (?:time|week|envelope)s?/g))if(+x[1]>40*(E.day(S)-from.day)/7)said('too many times',at,t);
      // Two letters, two sides, two people, and the numbers checked against the books.
      {const quiet=c.id==='slump'?i-1:0,G={...F,quiet,start:tin0},Q=letters(S,B,G),txt=JSON.stringify(Q);if(JSON.stringify(letters(S,B,G))!==txt)said('letters differ the second time',at,'');if(JSON.stringify(S)!==a||JSON.stringify(B)!==b)said('letters changed the town',at,'');
        if(Q.length!==2||Q[0].side===Q[1].side||Q[0].who===Q[1].who)said('not two sides',at,txt);
        for(const q of Q){if(!S.P[q.who]||S.P[q.who].child)said('who wrote this?',at,q.who);if(!q.text||ODD.test(q.text)||q.text.length>110||/^We (had|went).* (\d{3,}) (times|weeks)/.test(q.text))said('broken letter',at,q.text);if(used.includes(q.id)){post.again++;said('letter told before',at,q.text)}
          const paid=q.text.match(/(?:paid|put in|bill:|^) ?(\$[\d.,]+?)(?= in tax|\. That| since last time)/);if(paid){const h=S.P[q.who].hh,t=(E.records(S).all.tax[h]||0)-(from.tax[h]||0);if(Math.abs(+paid[1].replace(/[$,]/g,'')*100-t)>60)said('wrong tax in a letter',at,q.text)}
          if(/hotel kept me|still at the hotel/.test(q.text)&&S.jobs[S.P[q.who].job]?.by!=='hotel')said('does not work at the hotel',at,q.who);
          const f=q.id.replace(/^l\./,'').split('.').slice(0,-1).join('.');post.forms[f]??=`${S.P[q.who].name}: ${q.text}`;if(f.includes('v:'))post.old++;const o=who_[c.id+town]??={};(o[q.who]??=new Set).add(q.side)}
        // The old jokes, whenever the old meeting would have told them and they are not worn out.
        const past={};for(const u of used){const v=u.match(/^l\.\w+\.v:(.+)~\d+\.\w+$/);if(v)past[v[1]]=(past[v[1]]||0)+1}
        const old=voices(S,B,from,{past,quiet,start:tin0}).filter(v=>/All \$|doorknob report|very well behaved|run out of quiet/.test(v.text)&&!past[v.key]);if(old.length&&!Q.some(q=>old.some(v=>q.text.startsWith(v.text))))said('an old joke went untold',at,old[0].text);for(const v of old)post.jokes[v.text.slice(0,60)]=1;
        post.n++;if(Q[0].side==='for')post.first++;P.letters=Q;
        // The whole paper: every part, checked against the books and not against the paper.
        const H={...G,guess:guess?{measure:guess.measure,guess:guess.start}:null},N=issue(S,B,H),R=E.records(S),all=JSON.stringify(N);if(JSON.stringify(issue(S,B,H))!==all)said('paper differs the second time',at,'');if(JSON.stringify(S)!==a||JSON.stringify(B)!==b)said('the paper changed the town',at,'');
        if(N.lead.id!==P.head.id||N.brief.id!==P.story.id||N.river.id!==P.river.id||N.lead.also!==P.also||JSON.stringify(N.letters.list)!==txt)said('the paper and its parts disagree',at,N.lead.text);
        const read=(o,path='')=>{if(typeof o==='string'){if(!/(^|\.)(id|ids|k|kind|icon|who|side|tone|group)(\.|$)/.test(path)&&(ODD.test(o)||!o.trim()))said('broken '+path,at,o)}else if(o&&typeof o==='object')for(const k in o)if(k!=='ids')read(o[k],path+'.'+k)};read(N);
        if(N.lead.body.length<2||N.lead.body.length>3||N.lead.body.some(t=>t.length>170)||/Bellwick/.test(N.lead.body[0].split(/(?<=\.) /)[0]))said('story under the headline',at,JSON.stringify(N.lead.body));if(miss>0&&/hungry|cake|pancake|lunch/i.test(N.lead.body.join(' ')))said('food talk over missed suppers',at,N.lead.body.join(' '));if(/\b1 (people|homes|children|times)\b/.test(all))said('one, not many',at,all.match(/.{30}\b1 (people|homes|children|times)\b/)?.[0]);bodies[N.lead.group]??=N.lead.text+' // '+N.lead.body.join(' ');
        for(const w of N.doing.rows){for(const k of['meant','did','cost'])if(!w[k]||w[k].length>90)said('row '+k,at,`${w.name}: ${w[k]}`);rowsSeen[w.k+(S.prog[w.k]?' '+S.prog[w.k].who:'')]??=`${w.name} | ${w.meant} | ${w.did} | ${w.cost}`;
          if(w.kind==='program'){const n=+(w.did.match(/^(\d+) homes?\./)||[0,0])[1],L=k=>({...S.led[k]?.homes,...{rent:R.all.cap,food:R.all.freeze,fair:R.all.fair}[k]}),real=Object.keys(L(w.k)).filter(h=>S.hh[h]&&L(w.k)[h]>(from.homes[w.k]?.[h]||0)).length;if(w.k!=='build'&&n!==real)said('wrong number of homes',at,`${w.name}: ${w.did} really ${real}`);
            const c=w.cost.match(/^\$([\d.,]+) since/);if(c&&Math.abs(+c[1].replace(/,/g,'')*100-((S.led[w.k]?.cost||0)-(from.S.cost[w.k]||0)))>60)said('wrong cost',at,`${w.name}: ${w.cost}`)}}
        const should=Object.keys(S.prog).length;if(N.doing.rows.filter(w=>w.kind==='program').length!==should||N.doing.rows.at(-1).k!=='tax'||!!N.doing.none!==(N.doing.rows.length===1))said('rows missing',at,JSON.stringify(N.doing.rows.map(w=>w.k)));
        // What the council ended at the last meeting is still in the paper: noted here as it happened, apart from the paper's own memory.
        for(const{k,was}of ended){const w=N.doing.rows.find(w=>w.k===k&&w.kind==='stopped');stops.ended++;if(!w)said('ended, and no row',at,k);else{if(k!=='build'&&(+(w.did.match(/^(\d+) homes?, then the council/)||[0,0])[1])!==was)said('wrong homes before it ended',at,w.did+' really '+was);if(k!=='build'&&!/^Nothing/.test(w.cost))said('spent after it ended',at,w.cost);rowsSeen['ended '+k+(was?'':' 0')]??=`${w.name} | ${w.did} | ${w.cost}`}}
        for(const w of N.doing.rows)if(w.kind==='stopped'&&!ended.some(x=>x.k===w.k)){stops.dry++;if(!/money ran out/.test(w.did)||!S.news.some(x=>x.t>from.day*E.DAY&&/ran out of money/.test(x.text)))said('stopped, but was it?',at,w.k+' '+w.did);rowsSeen['dry '+w.k]??=`${w.name} | ${w.did} | ${w.cost}`}
        for(const t of[...N.doing.rows.map(w=>w.did),...N.lead.body])if(/: [^.]*,[^.]* in Bellwick\./.test(t)&&!/ here, /.test(t))said('a pair without here',at,t);
        const Z=N.extra;for(const x of[Z.joke,Z.ad])if(!x)extras.none++;else{extras.n++;if(x.id===N.joke?.id||N.small.ads.some(y=>y.id===x.id)||x.text===Z[x===Z.joke?'ad':'joke']?.text)said('extra printed twice',at,x.text)}
        if(!N.joke||N.joke.title.length>50||N.joke.text.length>170)said('no joke article',at,JSON.stringify(N.joke));if(N.small.ads.length<2||N.small.ads.length>3)said('small ads',at,N.small.ads.length);
        for(const x of[N.joke,...N.small.ads,Z.joke,Z.ad]){if(!x)continue;gagsSeen.add(x.id);if(used.includes(x.id)){gagAgain++;const w=`again ${c.id} ${x.title?'joke':'ad'}`;extras[w]=(extras[w]||0)+1}gagsOut++;for(const q of PEOPLE)if(q.id===x.who||new RegExp(`\\b${q.name}\\b`).test(x.text)){const z=S.P[q.id],h=z&&S.hh[z.hh];if(!z||h.late.rent+h.late.bills>0||(R.owed[q.id]||0)>=100||S.people.some(y=>y.hh===z.hh&&(R.all.miss[y.id]||0)>(from.who[y.id]?.miss||0)))said('a gag about somebody having a hard time',at,q.name+': '+x.text)}}
        const W4=N.wanted.ads;if(W4.length>4||new Set(W4.map(w=>S.P[w.who]?.hh)).size!==W4.length||!!N.wanted.none===!!W4.length)said('wanted',at,JSON.stringify(W4));
        for(const w of W4){wantsSeen[w.id.split('.').slice(1,3).join(' ')]??=`${w.text} ${w.sign}`;const z=S.P[w.who],h=S.hh[z.hh],kin=S.people.filter(y=>y.hh===z.hh),up=k=>kin.reduce((t,y)=>t+(R.all[k][y.id]||0)-(from.who[y.id]?.[k]||0),0),true_={supper:()=>up('miss')>0,pay:()=>R.owed[z.id]>=100,rent:()=>h.late.rent>=100,work:()=>!E.inWork(S,z)&&z.seek,stuck:()=>!E.inWork(S,z)&&z.stuck,sitter:()=>up('gap')>0,stairs:()=>up('unmet')>0,bills:()=>h.late.bills>=500,rest:()=>z.rest<E.WORN,company:()=>z.company<.35}[w.kind]();if(!true_||z.child||w.text.length>110)said('not wanted after all',at,w.text+' '+w.sign)}
        if(!W4.some(w=>w.kind==='supper')&&miss>0&&S.people.some(y=>y.child&&(R.all.miss[y.id]||0)>(from.who[y.id]?.miss||0)&&S.P[S.P[S.hh[y.hh].id]?.id]))said('missed suppers and no ad',at,'');
        if((i===meets)!==(N.coming===null)||(i===meets)!==!!N.farewell)said('the last issue',at,'');if(N.coming){const I=N.coming.items;if(!I.length||I.length>5||I.some((x,j)=>x.days<1||x.days>28*every||j&&x.days<I[j-1].days))said('coming up',at,JSON.stringify(I));for(const x of I)dueSeen[x.k]??=`${x.when}: ${x.text}`;for(const e of E.coming(S))if(I.length<5&&!I.some(x=>x.k===e.k))said('not told what is coming',at,e.k)
          for(const x of I)if(!/-over$|^(homes|class|rent|birthday|meeting)$/.test(x.k))promised.push({at,k:x.k,day:E.day(S)+x.days,S});}
        if(N.small.correction)fixes++;P.paper=N;P.ids=N.ids}
      // Fresh when there is something fresh to print. Ask again with every line so far marked as used, one repeat at a time.
      for(const id of P.ids){if('hsrl'.includes(id[0])&&used.includes(id)){again++;const kind=id[0];
        if(kind==='h'){const plain=P.head.tone==='plain',left=HEADS.filter(L=>{if(plain&&L[1]!=='plain')return;const d=L[2](X);return d&&L[3].some((f,j)=>!used.includes(`h.${L[0]}.${j}${d.k?'-'+d.k:''}`)&&f(d).length<=60)});if(left.length)said('headline told before, with '+left[0][0]+' still fresh',at,P.head.text)}
        else if(!'lngwkc'.includes(kind))said('told before',at,kind==='s'?P.story.text:P.river.text)}
        seen[id]=(seen[id]||0)+1}
      if(guess){const t=guessed(guess.measure,guess.start,S,B);if(t&&ODD.test(t))said('broken guess',at,t);if(!t)said('no answer to the guess',at,guess.measure);guess.said=t}
      pages.push({at,P,guess:guess?.said});used=[...used,...P.ids]}
    if(i===meets){if(told.live>=3){if(!told.help||!told.cost)said('only one side heard',where(i),JSON.stringify(told));if(Math.abs(told.help-told.cost)>2)said('sides out of balance',where(i),JSON.stringify(told));tally.help+=told.help;tally.cost+=told.cost;tally.runs++}break}
    // Choices: town 0 does nothing, 1 everything for everyone, the others a changing mixture.
    for(const p of S.people)born[p.id]=p.age;for(const id in born)if(!S.P[id])delete born[id];
    if(c.tools==='all'&&town>2&&i%2){const L=['film','busy','cold','flu','prices','bridge','pipe'],k=L[(i>>1)*(town-1)%L.length];E.strike(S,k);E.strike(B,k)} // some weather and visitors, so that those lines get their turn
    const before=E.copy(S);if(town)for(const k of tools){const r=E.rnd(S,'try',k),ws=Object.keys(PROGRAMS[k].who),on=town===1?1:r<.5&&!(town>2&&i&&E.rnd(S,'end',k,i)<.25);const who=on?town===1?'all':ws[Math.floor(E.rnd(S,'who',k)*ws.length)]:null;if(who||S.prog[k])E.act(S,{prog:{k,who,size:town===1||r<.25?2:1}})}
    if(c.tools==='all'||c.tools.tax)if(town)E.act(S,{tax:[0,15,0,5,20][town]??10});
    const w=E.wild?.(S);if(w&&town){E.act(S,{wild:w.id});wilds++;const t=W.wildText(w.id);if(!t||ODD.test(Object.values(t).join(' ')))said('no words for the law',where(i),w.id)}
    ended=Object.keys(before.prog).filter(k=>!S.prog[k]).map(k=>({k,was:from?note(before,B,before,from).had[k]||0:0}));from=note(S,B,before,from);const picks=PICK.ids.slice(town%6);guess=W.guessFor(c.id,S,picks,{later:i>0});
    if(!guess||!guess.old&&(ODD.test(guess.q)||!(guess.start>=guess.min&&guess.start<=guess.max)))said('broken guess card',where(i),JSON.stringify(guess));if(guess?.old)guess=null;
    if(guess&&i<2&&town<2)firsts['g.'+c.id+i]=guess.q+' '+JSON.stringify([guess.now,guess.start,guess.max]);
    const end=(i+1)*every*28*E.DAY+600;let tap=0,last=null;
    while(S.t<end){E.step(S);E.step(B);
      if(promised.length&&E.mins(S)===720){for(const x of promised.splice(0))if(x.day>E.day(S)||x.day===undefined)promised.push(x);else if(x.day===E.day(S)&&!S.now.some(e=>e.k===x.k)&&!S.news.some(n=>n.t>S.t-1440&&n.text.length&&!/^It is over/.test(n.text)))said('it never came',x.at,x.k)}
      if(S.t%1700===0){const t=W.petTap(S,tap++,last);if(t.id===last||ODD.test(t.text))said('pigeon',where(i),t.text);last=t.id;tapsSeen.add(t.id)}
      if(S.t%20160===0&&E.dollar)E.dollar(S).forEach((d,j)=>{const t=W.dollarLine(d,j,S);if(!t||ODD.test(t))said('dollar',where(i),t);dollars[d.what+j]??=t})}
    for(const k of[...Object.keys(PROGRAMS),'pancakes','jar','trophy']){const t=W.keepsake(k,S);if(t&&ODD.test(t))said('keepsake',where(i),t);if(PROGRAMS[k]&&t&&!E.reach(S,k).homes)said('keepsake for nobody',where(i),t);firsts['k.'+k]??=t}}}
const notes={stops,extras,bad,seen,pages,firsts,could,groups,sided,tally,post,who_,dollars,why,bodies,rowsSeen,wantsSeen,dueSeen,count:{n,again,wilds,sadPages,alsoPages,leads,gagAgain,gagsOut,fixes}};
if(!isMainThread)parentPort.postMessage({notes,taps:tapsSeen,gags:gagsSeen});
else{
const join=(a,b)=>{for(const k in b)if(Array.isArray(b[k]))(a[k]??=[]).push(...b[k]);else if(typeof b[k]==='number')a[k]=(a[k]||0)+b[k];else if(b[k]&&typeof b[k]==='object'&&!(b[k] instanceof Set))join(a[k]??={},b[k]);else a[k]??=b[k]};
await Promise.all([0,1].map(h=>new Promise((ok,no)=>{const w=new Worker(new URL(import.meta.url),{workerData:h,argv:process.argv.slice(2)});w.on('message',x=>{join(notes,x.notes);for(const t of x.taps)tapsSeen.add(t);for(const t of x.gags)gagsSeen.add(t);ok()});w.on('error',no)})));
({n,again,wilds,sadPages,alsoPages,leads,gagAgain,gagsOut,fixes}=notes.count);
const lines=(L,at)=>L.reduce((a,x)=>a+x[at].length,0);console.log(`${n} front pages. Written: ${lines(HEADS,3)} headlines, ${lines(STORIES,3)} stories, ${RIVER.length*2} river lines, ${W.TAPS.length} taps.`);
const used=k=>Object.keys(seen).filter(x=>x[0]===k).length;console.log(`Printed at least once: ${used('h')} headlines, ${used('s')} stories, ${used('r')} river lines. Lines told twice in one chapter: ${again}. Pigeon lines seen: ${tapsSeen.size}. Silly laws played: ${wilds}${E.wild?'':' (E.wild is not there yet)'}. Dollar: ${E.dollar?JSON.stringify(dollars,null,1):'E.dollar is not there yet'}`);
// The silly laws and the dollar, by hand, so that their words are checked before anybody plays them.
const ALL=process.argv.includes('--all');
for(const k of['pancakes','nap','party','noschool','sing'])for(const[L,max]of[[HEADS.find(h=>h[0]==='wild'),60],[STORIES.find(h=>h[0]==='silly'),160]])for(const u of[1,38])L[3].forEach((f,j)=>{const t=f({k,n:u,c:'$41'});could[`${L[0]==='wild'?'h':'s'}.${L[0]}.${j}`]=t;if(!t||ODD.test(t)||t.length>max)said('law '+k,'by hand',t);if(ALL)console.log(k+': '+t)});
{const S=begin(E,CHAPTERS[0],5);while(S.t<3000)E.step(S);const D=(from,to,what,cents,who)=>({from,to,what,cents,who});
for(const L of[[D('hotel','nora','wages',810,'nora'),D('hotel','town','tax',90,'nora'),D('town','inez','wages',1000,'inez'),D('inez','grocery','groceries',412,'inez')],[D('grocery','ray','shop',3800,'ray'),D('grocery','town','tax',400,'ray'),D('town','outside','care',2600,null)],[D('town','omar','wages',1000,'omar'),D('town','town','tax',100,'omar'),D('town','town','saved',24000,null)],[D('town','omar','wages',1000,'omar'),D('omar','bakery','treats',109,'omar')],[D('works','jo','wages',1100,'jo'),D('works','town','tax',90,'jo'),D('town','diner','wild',300,'dot'),D('diner','dot','shop',900,'dot')],[D('hotel','jo','wages',900,'jo'),D('hotel','town','tax',90,'jo'),D('town','fay','cash',300,'fay'),D('fay','diner','eating out',300,'fay')]]){const T=L.map((d,i)=>W.dollarLine(d,i,S));for(const t of T)if(ODD.test(t))said('dollar','by hand',t);if(ALL)console.log('$ '+T.join(' / '))}}
{const share=post.first/post.n,both=Object.values(who_).flatMap(o=>Object.values(o)),flip=both.filter(x=>x.size>1).length;if(share>.6||share<.4)said('one side has the first word too often','letters',share.toFixed(2));console.log(`Letters: ${post.n} pairs, the glad side first ${(share*100).toFixed(0)}%, told twice ${post.again}, ${Object.keys(post.forms).length} kinds, ${post.old} from the old voices. Writers on both sides within one chapter: ${flip} of ${both.length}. Old jokes: ${Object.keys(post.jokes).join(' | ')}`);if(ALL)console.log(Object.entries(post.forms).map(([k,t])=>`  ${k}: ${t}`).join('\n'))}
console.log(`Both sides: ${tally.runs} chapters with a program or raised tax and three later meetings, ${tally.help} stories of help, ${tally.cost} of cost\n`+Object.entries(sided).map(([k,t])=>`  ${k}: ${t}`).join('\n'));
const sadShare=sadPages/n;console.log(`Sad headlines: ${sadPages} of ${n} pages (${(sadShare*100).toFixed(0)}%), ${leads} of them missed suppers or late pay. Pages with an also line: ${alsoPages}. Different headlines: ${used('h')} lines. Why they led: ${JSON.stringify(why)}`);
if(sadShare>.35)said('too many sad headlines','all',sadShare.toFixed(2));if(TOWNS>=5&&used('h')<80)said('too few different headlines','all',used('h'));
console.log('Headlines by subject:',Object.entries(groups).sort((a,b)=>b[1]-a[1]).map(x=>x.join(' ')).join(', '));
const all=[...HEADS.flatMap(h=>h[3].map((_,i)=>`h.${h[0]}.${i}`)),...STORIES.flatMap(h=>h[3].map((_,i)=>`s.${h[0]}.${i}`))];console.log('Never true in these towns:',all.filter(x=>!could[x]).join(' ')||'none');
if(process.argv.includes('--all'))console.log(Object.entries({...firsts,...could}).map(([k,v])=>k+': '+v).join('\n'));
{const looks=[];for(const p of PEOPLE)looks.push(...({kit:[['kit',6],['kit',10],['kit',18]],pip:[['pip',5],['pip',12]],sol:[['sol',7],['sol',15]]}[p.id]||[[p.id,p.age]]));for(const[id,age]of looks){const k=GAGS.filter(g=>g[0]===id&&age>=(g[3]||0)&&age<=(g[4]??99)).length;if(k<2)said('too few gags','for '+id,age)}
const twice=GAGS.length-new Set(GAGS.map(g=>g[2])).size;if(GAGS.length<90||twice||looks.length!==31)said('gags','all',GAGS.length+' '+twice+' '+looks.length);for(const g of GAGS)if(ODD.test(g[2])||/hungry|starv|debt|broke\b|\bill\b|sick|\bfat\b|\bthin\b|poor\b/i.test(g[2]))said('gag','words',g[2]);
console.log(`The paper: ${GAGS.length} gags for ${looks.length} looks, ${gagsSeen.size} printed, ${gagAgain} of ${gagsOut} pieces printed twice in one chapter, ${fixes} corrections. Wants: ${Object.keys(wantsSeen).length} of ${WANTS.reduce((a,w)=>a+w[3].length,0)} lines.`);console.log('Ended by the council, with a row:',JSON.stringify(notes.stops),'Extra pieces:',JSON.stringify(notes.extras));if(!notes.stops.ended)said('nothing was ever ended','all','');if(gagAgain>gagsOut*.014)said('gags told twice','all',gagAgain);
if(ALL)for(const[t,o]of Object.entries({bodies,rowsSeen,wantsSeen,dueSeen}))console.log(t+'\n'+Object.entries(o).map(([k,v])=>`  ${k}: ${v}`).join('\n'))}
const show=N=>[`${N.line.vol} | ${N.line.date} | ${N.line.weather} | ${N.line.price}`,N.lead.text+(N.lead.tone==='plain'?'  (plain)':''),`  [picture: ${N.lead.caption}] ${N.lead.body.join(' ')}`,N.lead.also,...N.doing.rows.map(w=>`  * ${w.name}. ${w.meant} ${w.did} ${w.cost}`),N.doing.none,`  ${N.brief.title}: ${N.brief.text}`,N.guess,`JOKE ${N.joke.title}: ${N.joke.text}`,N.extra.joke&&`EXTRA ${N.extra.joke.title}: ${N.extra.joke.text}`,N.extra.ad&&`EXTRA ${N.extra.ad.tag}: ${N.extra.ad.text}`,...N.wanted.ads.map(w=>`WANTED: ${w.text} ${w.sign}`),N.wanted.none,...(N.coming?.items||[]).map(x=>`${x.when}: ${x.text}`),...N.small.ads.map(x=>`${x.tag}: ${x.text}${x.sign?' '+x.sign:''}`),`Weather: ${N.small.weather.text}`,N.small.correction&&`Correction: ${N.small.correction.text}`,`River: ${N.river.text}`,N.farewell].filter(Boolean).join('\n');
const S_NAME=id=>PEOPLE.find(p=>p.id===id).name;const rank=p=>E.rnd({seed:11},p.at);console.log('\n25 samples');for(const{at,P,guess}of[...pages].sort((a,b)=>rank(a)-rank(b)).slice(0,25))console.log(`\n[${at}] ${P.date}\n  ${P.head.text}${P.head.tone==='plain'?'  (plain)':''}${P.also?'\n  '+P.also:''}\n  ${P.story.title}: ${P.story.text}\n  Across the river: ${P.river.text}${P.letters.map(q=>`\n  Letter, ${S_NAME(q.who)} (${q.side}): ${q.text}`).join('')}${guess?'\n  '+guess:''}`);
console.log('\n8 whole papers');for(const{at,P}of[...pages].sort((a,b)=>rank(b)-rank(a)).slice(0,8))console.log(`\n=== ${at}\n${show(P.paper)}`);
console.log(bad.length?`\nFAIL ${bad.length}\n`+[...new Set(bad)].slice(0,30).join('\n'):'\nALL OK');process.exit(bad.length?1:0)}
