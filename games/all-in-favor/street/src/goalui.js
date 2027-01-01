// The shared goals on screen: the wish, the two neighbors, the counts at the top, the labels at the meeting, the closing account and "pick three".
// It only reads the town. The words come from goaltext.mjs and the counts from goals.mjs. A count that is null is never shown.
import {coinPic} from './dollar.js';
import {settings} from './settings.js';
import * as E from './economy.mjs';
import {count} from './goals.mjs';
import {GUESS,GOALS,MEASURE,CHAPTER,HELPS,TAXWHY,WORKWHY,SHAPE,JOKES,PICK} from './goaltext.mjs';
import {PROGRAMS,TAXES,NOSIZE} from './programs.mjs';
import {SEASONS} from './chapters.mjs';
import * as W from './handoff.mjs';
import {makeSince} from './since.js';
import {guessFor,wildText} from './wildtext.mjs';
import {guessed as told} from './gazette.mjs';
const m=E.money, about=c=>m(Math.round(c/100)*100), pl=(n,one,many=one+'s')=>`${n>999?String(n).replace(/\B(?=(\d{3})+$)/g,','):n} ${n===1?one:many}`, sum=o=>Object.values(o||{}).reduce((a,b)=>a+b,0);
const shapeOf=S=>S.shape==='step'?'step':'flat', sized=(k,w)=>!NOSIZE[k]?.includes(w);
const START=p=>p.well>.72?'is flying':p.well>.6?'is off to a strong start':p.well>.48?'is off to a shaky start':'is off to a rough start';
// These add up through a season, so the fair comparison is the same day last season. The others say how things stand today.
const FLOW=['kids','kidscare','kidsgap','care'];
// The last season that is complete. Every line about pay uses this one, the same as the count does.
const full=S=>{const R=E.records(S);return R.now.weeks>=4?R.now:R.last},payOf=(S,p)=>E.seasonPay(S,p,full(S)),lives=(S,p)=>E.livesOn(S,p,full(S));
const cap=s=>s[0].toUpperCase()+s.slice(1);
const names=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' and '+l.at(-1);
// Friends looking after each other is neither a win nor a loss, so its hours are never marked better or worse.
const PLAIN=['kidscare'];
const taxOwed=S=>E.records(S).all.owed>0;
const COUNTED={
 kids:'The children who have not missed one supper this season. For the whole chapter, we count every supper missed.',
 kidscare:'The hours that friends and neighbors spend looking after small children for free. It can be tiring, and nice company, at the same time.',
 kidsgap:'The times a parent needed someone to look after a small child, and nobody could. A job that did not fit around the school day counts too.',
 kidsstart:'Children and young people who are off to a strong or a flying start. Supper, rest, company and calm at home all add up, slowly.',
 work:'Adults who have a job, out of everyone who has one or wants one.',
 worklive:'Workers whose pay covers their share of rent, food and bills, before any help.',
 learn:'Adults who have learned a new skill, in a class or at work.',
 homerent:'Homes that rent, and have paid all of it so far. For the whole chapter, we count the weeks that homes were late.',
 tax:'What an average home pays the council in a season.',
 taxowed:'Pay that council staff have earned but haven’t been given. It happens when the council tin is empty. For the whole chapter, we count the most that was ever owed.',
 care:'Older people who had someone there each time they needed a hand this season. For the whole chapter, we count the days with nobody.'
};
const YEARS='Make Alderbank a good place for Kit to grow up in.';
// Short names for the routes, so five of them fit side by side on a phone.
const ROUTE={care:['Every child','Lower-paid families','Only while at work'],cash:['Every home','Homes short of money','Workers, 8 weeks'],jobs:['Every week','Quiet weeks','Quiet, for 12 weeks'],train:['Any adult','Low paid or no work','No steady job'],rent:['Cap every rent','Pay part of it','Only when late'],center:['All families','Lower-paid families','Sent by school'],elder:['All over 75','Unless well off','Cannot manage']};
const WITHOUT={care:'No childcare room',cash:'No help with bills',jobs:'No staff money',train:'No classes',rent:'No rent help',center:'No family center',elder:'No help at home'};
// Which lines in people's diaries belong to which count.
const JOB=/shift|Got the job|Did not get|let them go|closed their department|Missed work|No bus|day's work|extra hour|day week|cut a day|job back|full days|half days|Looking for/i,MIND=/sheet for looking after|nobody (to watch|could take)|after-school care|is picking up|school was closed|childcare|looking after|picking up from school/i,PAY=/council (is|job|paid)|Paid at last|weeks of pay|Some of the pay|After tax/i;
const BEARS={kids:/supper|groceries/i,kidsgap:MIND,kidscare:MIND,kidsstart:/supper|family center|is picking up|Finished school/i,work:JOB,worklive:JOB,learn:/evening classes|new trade|Got the job|Did not get/i,homerent:/\brent\b/i,tax:PAY,taxowed:PAY,care:/Nobody could come|evening to help|Took a turn on the sign-up sheet|sheet for helping/i};
export function goalUI(G,{el,add,row,pic,name,section,btn,redraw,low}){
  const game=G.game,Z=G.sound,text=()=>CHAPTER[game.ch.id];
  // The goals this chapter is about, as [goal, measure]. In the last chapter they are the player's own three.
  const picked=()=>(game.picks||[]).filter(g=>PICK.ids.includes(g));
  const goals=()=>game.ch.id==='years'?picked().slice(0,3).map(g=>[g,PICK.measure[g]]):text().goals.map(g=>[g,text().measure[g]]).map(([g,k])=>[g,k==='kidsgap'&&!count(G.S).kidsgap?'kidscare':k]);
  const sentence=g=>text().say[g]||GOALS[g].sentence;
  let from=null,first=null;const atStart=()=>{if(from!==game.snap){from=game.snap;first=count(E.copy(from))}return first};
  const chip=(g,small)=>{const c=add(el('span','goal'),el('i','',GOALS[g].icon));if(small===true){c.setAttribute('role','img');c.setAttribute('aria-label',GOALS[g].name);c.title=GOALS[g].name}else c.append(' '+GOALS[g].name);return c};
  const chips=l=>add(el('div','goals'),...l.map(g=>chip(g)));

  // ---------- numbers ----------
  const value=g=>g.unit==='$'?about(g.n):g.of===null?String(g.n):`${g.n} of ${g.of}`;
  const total=(k,g)=>k==='worklive'?Math.round(g.n/(g.of||1)*100):g.n; // one plain number for the whole chapter
  const totalText=(k,g)=>g.unit==='$'?m(g.n):k==='worklive'?total(k,g)+'%':k==='kidsstart'?g.n+' of 100':String(g.n);
  // What to compare with today: [number, what it is], or null when there is nothing fair to compare with yet.
  function before(k){const S=G.S,line=game.line,R=E.records(S),start=atStart()[k]?.n,fresh=start===undefined||k==='kidscare'?null:[start,'at the start'];
    if(!FLOW.includes(k)){const c=game.from?.was?.[k],b=line.at(-1)?.a.goals?.[k];return c!==undefined&&game.phase!=='intro'?[c,'when you last chose']:b===undefined?fresh:[b,'last season']}
    if(!R.now.weeks){const b=R.last&&line.at(-2)?.a.goals?.[k];return typeof b==='number'?[b,'the season before']:fresh}
    const d=Math.max(7,E.dom(S)-(E.mins(S)<1200?1:0)),b=game.trail?.prev?.[k]?.[d];return typeof b==='number'?[b,'this time last season']:line.length?null:fresh}
  function change(k,g){const b=before(k);if(!b)return{d:0,none:1,cls:'flat',say:'Nothing to compare it with yet'};
    const d=g.n-b[0],small=g.unit==='$'?Math.max(50,b[0]*.03):k==='kidscare'?1.5:.5;if(Math.abs(d)<=small)return{d:0,cls:'flat',say:`About the same as ${b[1]}`};
    return{d,cls:PLAIN.includes(k)?'flat':d*g.good>0?'up':'down',say:`${g.unit==='$'?m(Math.abs(d)):Math.abs(d)} ${d>0?'more':g.unit==='$'?'less':'fewer'} than ${b[1]}`}}
  const arrow=c=>{const a=el('em',c.cls,c.none?'':c.d>0?'▲':c.d<0?'▼':'▸');a.setAttribute('aria-hidden','true');return a};
  // A count with what it was before it: "2 → 3 of 5". The same number twice is written once.
  const num=(g,n)=>g.unit==='$'?about(n):String(n),moved=(g,b)=>typeof b!=='number'||num(g,b)===num(g,g.n)?value(g):`${num(g,b)} → ${value(g)}`;
  const shown=(S,list=goals())=>{const c=count(S);return list.filter(([,k])=>c[k]).map(([g,k])=>[g,k,c[k]])};

  // ---------- the top of the screen, and the card behind each count ----------
  const meterKey=()=>shown(G.S).map(([g,k,c])=>k+value(c)+change(k,c).say).join('|');
  const meters=open=>shown(G.S).map(([g,k,c])=>{const w=change(k,c),b=w.none?null:before(k)[0],x=add(el('button','meter'),add(el('span','num'),el('i','',GOALS[g].icon),add(el('b','',c.of===null?moved(c,b):moved({...c,of:null},b)),c.of===null?null:el('span','of',` of ${c.of}`)),arrow(w)),el('span','lab',MEASURE[k].short));
    x.dataset.goal=g;if(w.d)x.classList.add('moved');x.title=GOALS[g].name;x.setAttribute('aria-label',`${GOALS[g].name}. ${MEASURE[k].short}: ${value(c)}. ${w.say}.`);x.onclick=()=>{if(k==='work'){why=!settings.why;if(why)settings.set('why',true)}open(g)};return x});
  // Why somebody is always looking for work. Open the first time the work number is opened, and behind "Why?" after that. It stays as the player left it while the card counts on.
  let why=false;function workWhy(){const box=add(el('div'),el('b','',WORKWHY.title),...WORKWHY.lines.map(t=>el('p','',t))),b=btn('more','Why?',()=>{why=!why;set()}),set=()=>{box.hidden=!why;b.setAttribute('aria-expanded',String(why))};box.id='workwhy';b.setAttribute('aria-controls','workwhy');set();return add(el('section'),b,box)}
  function card(g,town){const f=document.createDocumentFragment(),x=shown(G.S).find(l=>l[0]===g);add(f,el('h2','',`${GOALS[g].icon} ${GOALS[g].name}`),el('p','line',sentence(g)));
    if(x){const[,k,c]=x,b=count(G.B)[k],w=change(k,c);f.append(section('Right now',row(MEASURE[k].short,value(c)),add(el('p','trend'),arrow(w),' '+w.say+'.')),section('The chapter so far',row(MEASURE[k].long,totalText(k,c.all)),b?row('In Bellwick, with no programs',totalText(k,b.all)):null),section('What is counted',el('p','',COUNTED[k])),k==='work'?workWhy():'')}
    f.append(btn('more','See the whole town',town));return f}

  // ---------- the wish ----------
  const NOW={
   kids:(S,c)=>c.n===c.of?`All ${c.of} children had supper last night.`:`${c.n} of ${c.of} children have had supper every night.`,
   kidscare:S=>{const n=S.people.filter(p=>p.small).length;return!n?'No small children live here just now.':S.prog.care?.who==='rota'?`${pl(n,'small child needs','small children need')} someone while parents work. Neighbors sign up to take turns.`:S.prog.care?`The childcare room looks after ${pl(n,'small child','small children')} while parents work.`:`${pl(n,'small child needs','small children need')} someone while parents work. Friends look after them for free.`},
   kidsgap:S=>{const n=S.people.filter(p=>p.small).length;return!n?'No small children live here just now.':S.prog.care?.who==='rota'?`${pl(n,'small child needs','small children need')} someone while parents work. Neighbors sign up to take turns, and some days nobody can come.`:S.prog.care?`The childcare room looks after ${pl(n,'small child','small children')} while parents work.`:`${pl(n,'small child needs','small children need')} someone while parents work. Some days nobody is free.`},
   kidsstart:(S,c)=>c.n?`${c.n} of ${c.of} children are off to a strong start.`:`None of the ${c.of} children is off to a strong start yet.`,
   work:(S,c)=>`${c.n} of the ${c.of} people who want work have it.`,
   worklive:(S,c)=>{const p=S.P[text().wish.who],h=p&&S.hh[p.hh],gap=p&&E.inWork(S,p)&&!lives(S,p)?E.basics(S,h)/Math.max(1,S.people.filter(q=>q.hh===p.hh&&E.inWork(S,q)).length)-payOf(S,p):0;return(gap>50?`${p.name}’s pay is about ${about(gap)} a season too little for rent, food and bills. `:'')+`${c.n} of ${c.of} workers earn enough to live on.`},
   learn:(S,c)=>c.n?`${c.n} of ${c.of} adults have learned a new skill.`:'Nobody has had the chance to learn a new skill yet.',
   homerent:(S,c)=>c.n===c.of?`All ${c.of} homes that rent are paid up.`:`${c.n} of ${c.of} homes that rent are paid up.`,
   tax:(S,c)=>`An average home pays about ${about(c.n)} in tax each season.`,
   taxowed:(S,c)=>`An average home pays about ${about(count(S).tax.n)} in tax each season. ${c.n?`Council staff are owed ${m(c.n)}.`:'Council staff are paid on time.'}`,
   care:(S,c)=>`${pl(c.of,'older person needs','older people need')} a hand. ${c.n===c.of?'Friends are managing so far.':`${c.of-c.n} went without this season.`}`};
  const wisher=()=>text().wish.who;
  // How long the chapter is and when the town meets, worked out from the chapter itself.
  const meets=()=>game.ch.seasons/game.ch.every,seasonAt=i=>SEASONS[(G.S.first+i)%4].toLowerCase();
  const span=()=>{const n=game.ch.seasons,y=n/4;return n<5?`${pl(n,'season')}: ${names(Array.from({length:n},(_,i)=>seasonAt(i)))}.`:n%4?`${n} seasons, from ${seasonAt(0)} to ${seasonAt(n-1)}${y<2?' of the next year':` of year ${Math.ceil(y)}`}.`:`${y} years.`};
  const plan=()=>{const n=meets(),e=game.ch.every;return`You decide now${n===1?'':n===2?`, and once more in ${seasonAt(e)}`:n===3?`, and again in ${seasonAt(e)} and in ${seasonAt(2*e)}`:`, and ${n-1} more times, ${e===1?'once a season':e===2?'twice a year':'once a year'}`}. Then you see how it turned out.`};
  // Every meeting by its name, never by a number. at(0) is the first, and at(meets()) is the end. The year is said only once that season has come round before.
  const at=i=>{const q=i*game.ch.every,again=q>=4,season=seasonAt(q),year=1+Math.floor(q/4);return{season,year,when:season+(again?`, year ${year}`:''),place:i>=meets()?W.RESULTS:`the ${season} meeting${again?`, year ${year}`:''}`}};
  // The heading of a meeting: "Winter meeting", and how many come after it.
  const heading=(i=game.meet)=>[`${cap(at(i).season)} meeting${game.ch.seasons>4?`, year ${at(i).year}`:''}`,W.left(meets()-1-i)];
  // What this meeting really changed: {k, now, old} for each.
  const changes=()=>[...Object.keys(PROGRAMS),'tax'].flatMap(k=>{const{l,was}=path(k),i=game.meet?l.findIndex((x,j)=>j&&x.t===G.S.t):was?0:-1;return i<0?[]:[{k,now:l[i],old:i?l[i-1]:was}]});
  // Who each count is about, so that a line can name somebody it could happen to.
  const ABOUT={kidsgap:p=>p.small,kidscare:p=>p.small,kids:p=>p.child,kidsstart:p=>p.child,work:(p,S)=>!p.child&&(E.inWork(S,p)||p.seek),worklive:(p,S)=>E.inWork(S,p),learn:p=>!p.child&&!p.trained,homerent:(p,S)=>p.id===p.hh&&S.hh[p.hh].rent&&!S.hh[p.hh].own,tax:(p,S)=>E.inWork(S,p),taxowed:(p,S)=>S.jobs[p.job]?.by==='town',care:p=>E.frail(p)>0};
  function lookFor(c){const S=G.S,[g,k]=goals()[0],hh=S.P[wisher()]?.hh,all=S.people.filter(p=>ABOUT[k](p,S)),mine=c.find(x=>x.k!=='tax'&&x.now.v&&(HELPS[x.k][x.now.v]||[]).includes(g)),r=mine&&wouldReach(mine.k,mine.now.v);let l=all;
    if(r){if(!r.homes.length)return W.NOBODY;const own=all.filter(p=>r.people.includes(p.id)),near=all.filter(p=>r.homes.includes(p.hh));l=own.length?own:near.length?near:all}
    l=[...l].sort((a,b)=>(b.hh===hh)-(a.hh===hh)).slice(0,2).map(p=>p.name);return l.length?W.LOOK[k](l):null}
  // The card between the meeting and the street. After the first meeting it is shorter.
  function handoff(){const c=changes(),S=G.S,days=28*game.ch.every,i=game.meet+1,wild=game.acts.find(x=>x.t===S.t&&x.a.wild),say=c.map(x=>W.decided(x,low)),line=(icon,t)=>add(el('p','step'),add(el('i','icon',icon)),el('span','',t)),d=el('div','handoff');d.dataset.changed=c.length;
    const extra=[...say.slice(1,3),say.length>3?`And ${pl(say.length-3,'more change')}.`:'',wild?`And yes to: ${low(wildText(wild.a.wild).name)}.`:''].filter(Boolean).join(' '),look=lookFor(c),kind=c.length===1&&c[0].now.v&&c[0].k!=='tax'?'one':c.length||Object.keys(S.prog).length?'many':'none';
    add(d,extra?el('p','also',extra):null,game.meet?null:line('🏡',c.length||wild?W.NOW.first:W.NOW.same),look?line('👀',look):null,line(i>=meets()?'🏁':'🔔',i>=meets()?W.ending(days):W.next(at(i).place,days,kind)));d.querySelectorAll('.icon').forEach(x=>x.setAttribute('aria-hidden','true'));
    return[say[0]||W.SAME,d]}
  // Behind the bar at the top: how long the chapter is, and every meeting in plain words.
  function plans(clock=G.S.t){const f=document.createDocumentFragment(),n=meets(),l=el('ol','plans'),per=28*game.ch.every,togo=i=>Math.max(1,Math.ceil((i*per*1440+600-clock)/1440)),far=i=>{const d=togo(i);return`In ${pl(d,'day')}`};
    add(f,el('h2','','How this chapter goes'),el('p','line',span()),el('p','',`The council meets ${n===1?'once':n===2?'twice':`${n} times`}. Between meetings you watch, and the town tries out what you chose.`));
    for(let i=0;i<=n;i++){const a=at(i),past=i<=game.meet,end=i===n,name=end?`Results, ${a.when}`:`${cap(a.season)} meeting${game.ch.seasons>4?`, year ${a.year}`:''}`;l.append(add(el('li',past?'past':i===game.meet+1?'soon':''),el('i','',past?'✓':end?'🏁':'🔔'),add(el('div'),el('b','',name),el('span','',past?/^Left/.test(chose(i))?W.SAME:chose(i)+'.':end?`${far(i)}. You see how it turned out, here and in Bellwick.`:i===game.meet+1?`${far(i)}. You can keep, change or stop what you chose.`:`${far(i)}.`))))}
    return add(f,l)}
  function mission(){const years=game.ch.id==='years',l=goals().map(g=>g[0]),f=el('section','mission');
    return add(f,el('h3','','Your mission'),years?el('p','',YEARS):add(el('p',''),el('b','',`${GOALS[l[0]].icon} ${GOALS[l[0]].name}. `),sentence(l[0])),years?chips(PICK.ids):l[1]?add(el('p',''),'And: ',chip(l[1])):null,add(el('p','plan'),el('b','',span()),' '+plan()))}
  // The whole of a chapter's introduction.
  const opening=()=>game.ch.intro.join(' ');
  function wish(){const S=G.S,years=game.ch.id==='years',list=(years?['kids']:goals().slice(0,1).map(g=>g[0])).map(g=>[g,years?PICK.measure[g]:goals()[0][1]]),d=el('div','now');
    for(const[g,k,c]of shown(S,list))d.append(add(el('p','fact'),el('i','',GOALS[g].icon),el('span','',NOW[k](S,c))));
    return[add(el('div','who big'),pic(wisher()),add(el('div'),el('h1','',game.ch.title),el('p','lead',name(wisher())))),el('p','scene',opening()),el('p','story wish',`“${text().wish.text}”`),
      mission(),add(section('Right now',d))]}
  function pair(){const P=text().pair,g=text().goals[0],d=el('div','pair');for(const v of P)d.append(add(el('div','voice'),pic(v.who),add(el('span'),el('b','',name(v.who)),el('span','',`“${v.text}”`))));
    return add(el('div'),el('p','quiet',g?`Both want this: ${GOALS[g].icon} ${GOALS[g].name}. They disagree about how to get there.`:'Both want a good life for Kit. They disagree about how to get there.'),d)}

  // ---------- the meeting ----------
  // What supporters hope for. Every choice names at most three goals, this chapter's first, so no choice looks better just by having a longer list.
  function helps(all){const mine=goals().map(x=>x[0]),list=[...mine.filter(g=>all.includes(g)),...all.filter(g=>!mine.includes(g))].slice(0,3);return add(el('div'),add(el('p','helps'),el('span','','Meant to help'),...list.map(g=>chip(g))),el('p','quiet','This is what people hope it will do. The ending shows what really happened.'))}
  const perHome=c=>{const n=c/Object.keys(G.S.hh).length;return n<100?'under $1 a home':`about ${about(n)} a home`};
  // What the tin looks like between now and the next grant.
  const tin=(tax=G.S.tax,shape=shapeOf(G.S))=>{const S=G.S,b=E.budget(S,S.prog,tax,shape);return{...b,rate:tax,shape,low:b.low??Math.min(b.has,b.end),late:(b.late||[]).filter(id=>S.P[id])}};
  // What the tin holds at the next meeting. Programs go on all that time. A silly law lasts one season at most, so it is counted once.
  const ahead=b=>b.has+(b.inn-b.out+(b.wild||0))*game.ch.every-(b.wild||0);
  const lateLine=b=>b.late.length?`${names(b.late.map(id=>G.S.P[id].name))} would be paid late.`:'';
  // How many weeks until the tin is short, or 0. It asks the same forecast, for a shorter time each go.
  const dryIn=b=>{if(!(b.low<0||b.late.length))return 0;const S=G.S,D=E.day(S),n=game.ch.every*4,short=w=>{const x=E.budget({...S,P:S.P,every:(D+w*7-.5)/28},S.prog,b.rate,b.shape);return x.low<0||x.late.length>0};let a=1,z=n;while(a<z){const w=a+z>>1;if(short(w))z=w;else a=w+1}return a};
  // It can run dry and still have money by the next meeting, so this says when, and what fills it again.
  const dryLine=(b,end)=>{const w=dryIn(b);return`The council tin runs out ${w<2?'within a week':`about ${w} weeks from now`}. ${lateLine(b)}${end>0?`${b.late.length?' ':''}Taxes and the next grant fill it up again.`:''}`};
  // The same news in a few words, for the narrow box on a phone. The tax panel has the whole of it.
  const dryShort=b=>{const w=dryIn(b);return b.late.length?`It runs out. Paid late: ${b.late.map(id=>G.S.P[id].name).join(', ')}.`:`It runs out ${w<2?'within a week':`in about ${w} weeks`}.`};
  const price=(c,free,reach)=>c<50?[free?'$0 a season':'$0 for now','']:[`about ${about(c)} a season`,reach?'':perHome(c)];
  // Who a design would reach if it began today, from the town itself. null if the town cannot say.
  const wouldReach=(k,who,S=G.S)=>{const r=E.wouldReach?.(S,k,who);return r&&Array.isArray(r.homes)?r:null};
  const faces={},face=id=>{const p=G.S.P[id],key=id+(p?.age??''),i=el('img','face');i.src=faces[key]??=G.face(id).toDataURL();i.alt='';return i};
  const FEW='Not many homes. Is that fair? People here disagree.';
  // The price of an aimed design depends on who asks for it. With only a home or two in line, it can be far off, so the card says that it is a guess.
  const unsure=(who,n,cost)=>(who==='need'||who==='strict')&&n<3&&cost>=50;
  // A closed card holds four things: the name, the price, some faces and how many homes. The button beside it opens the rest over the page, so nothing on the page moves.
  const aim=(k,who)=>who||(game.ch.only?.who||Object.keys(PROGRAMS[k].who))[0];
  function reaches(k,who,cost=0){const r=wouldReach(k,aim(k,who)),S=G.S,d=el('span','reach');d.dataset.k=k;d.dataset.who=who||'none';if(!r)return d;const n=r.homes.length,f=el('span','faces');
    for(const h of r.homes.slice(0,5)){const id=(r.people||[]).find(id=>S.P[id]?.hh===h)||S.people.find(p=>p.hh===h)?.id;if(id)f.append(face(id))}
    if(n>5&&r.of>20)f.append(el('span','plus','+'+(n-5)));
    d.dataset.homes=r.homes.join();return add(d,n?f:null,el('b','says',!who?n?`${pl(n,'home')} would go without.`:'No one would get it.':(n?`Helps about ${n} of ${r.of} homes.`:'It would reach nobody today.')+(unsure(who,n,cost)?' Price is a guess.':'')))}
  // sub: a line of its own in place of the faces. open: what More does, when there is more to say.
  function choice(k,who,label,on,fn,cost,open,sub,from){const b=btn('opt',null,fn),t=add(btn('tell',null,open),el('span','pill','More'));b.setAttribute('aria-pressed',String(on));add(b,add(el('span','olabel'),el('b','',label),el('em','',(from&&cost>=50?'from ':'')+price(cost,!who||who==='all'||who==='allow',true)[0])),sub===undefined?reaches(k,who,cost):el('span','reach so'+(open?'':' whole'),sub));if(!open)return add(el('div','optcard'),b);t.setAttribute('aria-label','More about: '+label);t.dataset.more=who||'none';return add(el('div','optcard'),b,t)}
  function tellMore(k,who,cost,extra){const r=wouldReach(k,aim(k,who)),n=r?r.homes.length:0,P=PROGRAMS[k],names2=l=>l.length<6?names(l.map(name)):`${l.slice(0,4).map(name).join(', ')} and ${l.length-4} more`;
    return[el('h2','',who?P.who[who][0]:'No program'),el('p','line',who?P.who[who][1]:'Families, friends and shops work it out on their own. The council keeps the money.'),n?el('p','',who?`Homes it would reach today: ${names2(r.homes)}.`:`Homes that would go without: ${names2(r.homes)}.`):null,
      who&&n&&cost>=50?el('p','each',`That is about ${m(Math.max(100,Math.round(cost/n/100)*100))} a season for each home it helps. Shared by the whole town, it is ${perHome(cost).replace(/ a home$/,'')} from every home.`):null,unsure(who,n,cost)?el('p','unsure',`The price is a rough guess. ${n?`Only ${pl(n,'home')} could have this today`:'No home could have this today'}, so it depends a lot on who asks for it.`):null,who&&n>0&&n<4?el('p','few',FEW):null,helps(HELPS[k]?.[who||'none']||[]),extra?el('p','quiet account',extra):null]}
  // Two ways to share the tax, seven rates side by side, and one short panel for the pair that is chosen. Every pair's panel is laid out in the same spot, so its height never changes.
  function taxes(set,open,follow){const S=G.S,now=+S.tax,shape=shapeOf(S),o=el('div','rates'),d=el('div','ratebox'),two=el('div','shapes');two.setAttribute('role','group');two.setAttribute('aria-label','How the tax is shared');for(const s in SHAPE){const b=btn('shape',SHAPE[s].name,()=>set({tax:now,shape:s}));b.dataset.shape=s;b.setAttribute('aria-pressed',String(s===shape));two.append(b)}o.setAttribute('role','group');o.setAttribute('aria-label','Tax on wages and shop profits');let any=0;
    for(const s in SHAPE)for(const x of TAXES.includes(now)?TAXES:[...TAXES,now]){const b=tin(x,s),t=E.taxOn(S,s,x),end=ahead(b),late=b.late.length,on=now===x&&s===shape,show=c=>c>=50?about(c):c>0?'under $1':'$0',home=show(t.middle);if(late&&s===shape)any=1;
      if(s===shape&&TAXES.includes(x)){const r=btn('rate',null,()=>set({tax:x,shape}));r.dataset.rate=x;r.setAttribute('aria-pressed',String(on));r.setAttribute('aria-label',`${x}%, ${x?'about ':''}${home} a season for a middle home.${late?' Some council staff would be paid late.':''}`);add(r,el('b','',x+'%'),el('span','',home),late?el('i','','!'):null);o.append(r)}
      const dry=b.low<0||late,p=add(el('div',on?'on':''),add(el('div','pays'),...[['Lower-paid home',t.low],['Middle home',t.middle],['Higher-paid home',t.top],['Alma, the landlord',t.rent]].map(([a,c])=>add(el('span'),a,el('b','',show(c))))),row('The town gets',`${x?'about ':''}${about(t.total)} a season`),el('p','dry'+(dry?' bad':''),dry?dryLine(b,end):'The council tin should last until the next meeting.'));if(on)p.setAttribute('role','status');else p.setAttribute('aria-hidden','true');d.append(p)}
    const key=add(el('div','ratekey'),el('p','quiet',any?'! means some staff would be paid late.':'Under each rate: what a middle home pays a season.')),t=add(btn('tell',null,open),el('span','pill','More'));t.setAttribute('aria-label','More about this tax');t.dataset.more='tax';if(follow){const c=add(btn('follow',null,follow),coinPic(),'Follow a dollar');key.append(c)}key.append(t);
    return add(el('div','program taxes'),two,o,key,d)}
  function tellTax(){const S=G.S,x=+S.tax,s=shapeOf(S),b=tin(x,s);return[el('h2','',`Tax: ${x}%, ${SHAPE[s].short}`),el('p','line',`${SHAPE[s].why} ${TAXWHY[x]||TAXWHY[10]}`),el('p','',s==='flat'?'It is taken from wages and shop profits. Rent and pensions are not taxed.':`It is taken from wages, shop profits and rent. The first $15 of pay a week is free. Pay above $50 a week, and rent, are taxed at ${E.topRate(x)}%. Pensions are not taxed.${b.run?` Working it out costs the council ${m(b.run)} a season.`:''}`),helps(HELPS.tax[x]||HELPS.tax[10])]}

  // ---------- one guess before the days go by, and what came of it ----------
  // guessFor (wildtext.mjs) picks the count and the words. A chapter whose own question is the point of it asks that one first.
  const ask=()=>guessFor(game.ch.id,G.S,game.picks,{later:game.meet>0}),special=()=>!!ask()?.old,bet=i=>(game.bets||[]).find(x=>x.m===i),say1=(c,n)=>c.unit==='$'?about(n):String(n);
  function guess(){const f=el('div','guessing'),a=ask();if(!a)return null;if(a.old){const q=game.ch.guess,d=el('div','sizes guess');q.o.forEach(([t,v])=>{const b=btn('',t,()=>{Z.play('pop');game.guess=v;redraw()});b.setAttribute('aria-pressed',String(game.guess===v));d.append(b)});return add(f,el('p','line',GUESS[game.ch.id]||q.q),d,el('p','quiet center','The answer comes at the end of the chapter.'))}
    // Money moves five dollars at a time, and big counts five at a time, so nobody has to tap forty times.
    const k=a.measure,by=a.unit==='$'?500:a.max>60?5:a.step,old=bet(game.meet),fit=n=>Math.max(a.min,Math.min(a.max,n)),put=d=>{const n=fit(old?old.n+d*by:Math.round(a.start/by)*by);game.bets=[...(game.bets||[]).filter(x=>x.m<game.meet),{m:game.meet,k,n}];Z.play('pop');G.save();redraw()},g=Object.keys(PICK.measure).find(g=>goals().some(x=>x[0]===g&&x[1]===k));
    const less=btn('nudge','−',()=>put(-1)),more=btn('nudge','+',()=>put(1)),n=el('b','bet',old?say1(a,old.n):'?');less.setAttribute('aria-label','Fewer');more.setAttribute('aria-label','More');n.setAttribute('role','status');n.setAttribute('aria-label',old?`Your guess: ${say1(a,old.n)}`:'No guess yet');
    return add(f,el('p','line',`${GOALS[g]?.icon||'🔮'} ${a.q}`),add(el('div','bets'),less,n,more),el('p','quiet center',`${a.now===null?'':`${FLOW.includes(k)?'Last season':'Today'}: ${value(count(G.S)[k])}. `}You can skip this.`))}
  // Said at the next meeting: the guess, what it was, and the same count in Bellwick.
  function guessed(){const b=bet(game.meet-1),t=b&&told(b.k,b.n,G.S,G.B);if(!t)return null;const e=el('p','guessed',`${MEASURE[b.k].short}: ${low(t.replace(/ In Bellwick.*/,''))}`);e.dataset.told=t;e.dataset.guess=[b.n,count(G.S)[b.k].n,count(G.B)[b.k]?.n??''].join();return e}
  function owed(){const S=G.S,l=Object.entries(E.records(S).owed).filter(([id,c])=>c>0&&S.P[id]);return l.length?{icon:'✉️',bad:1,line:`The council owes ${l.map(([id])=>S.P[id].name).join(', ').replace(/, ([^,]*)$/,' and $1')} ${m(sum(E.records(S).owed))}`,text:l.map(([id,c])=>`${S.P[id].name} is owed ${m(c)}`).join(', ')+(S.acct.town>sum(E.records(S).owed)?'. The tin ran dry before payday. New money has come in since.':S.acct.town>=100?`. The tin has ${m(S.acct.town)}, and that does not cover everyone’s pay.`:'. The tin is empty.')}:null}

  // ---------- picking three ----------
  function pick(done){const f=document.createDocumentFragment(),mine=game.picks=picked(),n=mine.length;add(f,el('p','kicker','Before the first meeting'),el('h1','',PICK.title),el('p','quiet',PICK.lead));const d=el('div','opts');d.setAttribute('role','group');
    for(const g of PICK.ids){const on=mine.includes(g),b=btn('opt pick',null,()=>{if(on)game.picks=mine.filter(x=>x!==g);else if(n<3)game.picks=[...mine,g];else return;Z.play('stamp');G.save();redraw()});b.setAttribute('aria-pressed',String(on));if(!on&&n>2)b.setAttribute('aria-disabled','true');b.dataset.goal=g;d.append(add(b,el('i','icon',GOALS[g].icon),add(el('span'),el('b','',GOALS[g].name),el('span','sub2',GOALS[g].sentence))))}
    const s=el('p','quiet center',n<3?`${n} of 3 picked`:'3 of 3 picked. Tap one again to swap it.');s.setAttribute('role','status');const go=btn('primary','These are my three',done);go.disabled=n<3;return add(f,d,s,go)}

  // ---------- the account ----------
  // Somebody first, then the number. Bellwick is the same people with the same luck and no programs.
  // Each measure has: list, who could be shown. d, how that person differs from Bellwick, with the same sign as the total. say, the sentence.
  const twin=(T,p)=>T.P[p.id], here=(S,B,f)=>S.people.filter(p=>twin(B,p)&&f(p)), REST=['worn out','tired','rested'],rest=p=>p.rest<.36?0:p.rest<.5?1:2;
  const tally=(k,yes,no,times)=>({list:(S,B)=>here(S,B,p=>k==='unmet'?E.frail(p)>0:k==='gap'?p.child&&(p.small||E.records(S).all.gap?.[p.id]||E.records(B).all.gap?.[p.id]):p.child),d:(S,B,p)=>(E.records(S).all[k]?.[p.id]||0)-(E.records(B).all[k]?.[p.id]||0),say:(S,B,p)=>{const a=E.records(S).all[k]?.[p.id]||0,b=E.records(B).all[k]?.[p.id]||0;return`${a?yes(p,a):no(p)}. In Bellwick, ${a===b?'it was the same':b?times(b):k==='miss'?`${p.name} never missed one`:'there was always someone'}.`}});
  const PERSON={
   kids:tally('miss',(p,n)=>`${p.name} missed ${pl(n,'supper')}`,p=>`${p.name} had supper every night`,n=>`it was ${pl(n,'supper')}`),
   kidsgap:tally('gap',(p,n)=>`Nobody could look after ${p.name} when it was needed, ${pl(n,'time')}`,p=>`There was always someone to look after ${p.name}`,n=>`nobody could, ${pl(n,'time')}`),
   care:tally('unmet',(p,n)=>`${p.name} needed help on ${pl(n,'day')} and had nobody`,p=>`${p.name} had someone there every time`,n=>`it was ${pl(n,'day')} with nobody`),
   kidscare:{list:(S,B)=>{const l=E.helpers(S).filter(p=>twin(B,p));return l.length?l:[S.P.len,S.P.alma].filter(p=>p&&twin(B,p))},d:(S,B,p)=>rest(twin(B,p))-rest(p),say:(S,B,p)=>{const a=REST[rest(p)],b=REST[rest(twin(B,p))];return a===b?`${p.name} is ${a}, here and in Bellwick.`:`${p.name} is ${a} now. In Bellwick, ${p.name} is ${b}.`}},
   kidsstart:{list:(S,B)=>here(S,B,p=>p.age<22),d:(S,B,p)=>Math.round(p.well*100)-Math.round(twin(B,p).well*100),say:(S,B,p)=>`${p.name} ${START(p)}: ${Math.round(p.well*100)} out of 100. In Bellwick, it is ${Math.round(twin(B,p).well*100)}.`},
   work:{list:(S,B)=>here(S,B,p=>!p.child&&(E.inWork(S,p)||E.inWork(B,twin(B,p))||p.seek)),d:(S,B,p)=>E.inWork(S,p)-E.inWork(B,twin(B,p)),say:(S,B,p)=>{const a=E.inWork(S,p),b=E.inWork(B,twin(B,p));return a===b?`${p.name} ${a?'has work, here and in Bellwick':'has no work right now, here or in Bellwick'}.`:`${p.name} ${a?'has work':'has no work right now'}. In Bellwick, ${p.name} ${b?'has work':'has none'}.`}},
   worklive:{list:(S,B)=>here(S,B,p=>E.inWork(S,p)),d:(S,B,p)=>{const q=twin(B,p),x=(lives(S,p)-(E.inWork(B,q)&&lives(B,q)))*1e6,y=payOf(S,p)-payOf(B,q);return x||(Math.abs(y)<100?0:y)},say:(S,B,p)=>{const q=twin(B,p),a=payOf(S,p),b=payOf(B,q),A=lives(S,p),Z=lives(B,q);return`${p.name} takes home ${about(a)} a season, which ${A?'covers':'does not cover'} the basics. In Bellwick, ${!E.inWork(B,q)?`${p.name} has no work`:`it is ${Math.abs(a-b)<100?'about the same':about(b)}${Z===A?'':Z?', which covers them':', which does not'}`}.`}},
   learn:{list:(S,B)=>here(S,B,p=>!p.child&&(p.trained||twin(B,p).trained)),d:(S,B,p)=>!!p.trained-!!twin(B,p).trained,say:(S,B,p)=>{const how=q=>q.how==='job'?'learned a new skill at work':'finished evening classes',q=twin(B,p);return`${p.name} ${p.trained?how(p)+(E.inWork(S,p)?payOf(S,p)<50?', and is in work':`, and now takes home ${about(payOf(S,p))} a season`:', and is still looking for work'):p.flunk?'tried the evening classes and did not pass':'has not learned a new skill yet'}. In Bellwick, ${p.name} ${q.trained?how(q):'has not'}.`},none:'Nobody learned a new skill, here or in Bellwick.'},
   homerent:{list:(S,B)=>here(S,B,p=>!p.child&&S.hh[p.hh].rent&&!S.hh[p.hh].own),d:(S,B,p)=>S.hh[p.hh].late.rent-B.hh[p.hh].late.rent,say:(S,B,p)=>{const a=S.hh[p.hh].late.rent,b=B.hh[p.hh].late.rent;return`${p.name} ${a?`is ${m(a)} behind with the rent`:'is up to date with the rent'}. In Bellwick, ${p.name} is ${b?`${m(b)} behind`:a?'up to date':'up to date too'}.`}},
   tax:{list:(S,B)=>here(S,B,p=>!p.child&&(E.records(S).all.tax[p.hh]||E.records(B).all.tax[p.hh])),d:(S,B,p)=>{const d=(E.records(S).all.tax[p.hh]||0)-(E.records(B).all.tax[p.hh]||0);return Math.abs(d)<100?0:d},say:(S,B,p)=>{const a=E.records(S).all.tax[p.hh]||0,b=E.records(B).all.tax[p.hh]||0;return`${p.name}’s home paid ${m(a)} in tax. In Bellwick, it paid ${Math.abs(a-b)<100?'about the same':m(b)}.`}},
   taxowed:{list:(S,B)=>['inez','walt','omar'].map(id=>S.P[id]).filter(p=>p&&twin(B,p)),d:(S,B,p)=>(E.records(S).owed[p.id]||0)-(E.records(B).owed[p.id]||0),say:(S,B,p)=>{const o=E.records(S).owed[p.id];return o?`${p.name} works for the council, and is still waiting for ${m(o)} in wages.`:taxOwed(S)?`Council staff were paid late at one point. ${p.name} is all paid up now.`:`${p.name} works for the council, and was always paid on time.`}}};
  // The person shown moved the same way as the total. If nobody did, the sentence says so.
  function person(k,dir){const S=G.S,B=G.B,P=PERSON[k],l=P.list(S,B);if(!l.length)return P.none?[wisher(),P.none,dir]:null;const w=wisher(),d=p=>P.d(S,B,p),big=(a,f)=>[...a].sort((x,y)=>f(y)-f(x)||(y.id===w)-(x.id===w))[0],fit=l.filter(p=>Math.sign(d(p))===dir);
    const p=fit.find(p=>p.id===w)||(fit.length?big(fit,p=>Math.abs(d(p))):big(l,p=>-Math.abs(d(p)))),ok=fit.length||k==='taxowed'; // late wages are said for all the staff at once
    return[p.id,(ok?'':'Not for everyone: ')+P.say(S,B,p),k==='taxowed'?dir:Math.sign(d(p))]}
  // Low tax is not a win while the people who work for the council wait for their pay.
  const verdict=(k,D,good,same)=>{if(same)return['flat','About the same'];if(PLAIN.includes(k))return['flat',D>0?'More hours here':'More hours in Bellwick'];const us=D*good>0;if(k==='tax'&&taxOwed(us?G.S:G.B))return['flat',us?'Lower, but council staff were paid late':'Lower in Bellwick, but council staff there were paid late'];return us?['up','Better here']:['down','Better in Bellwick']};
  function outcome(g,k){const S=G.S,B=G.B,a=count(S)[k]?.all,b=count(B)[k]?.all,d=el('div','outcome');if(!a)return null;const line=add(el('span','sum'),`${MEASURE[k].long}: `,el('b','',totalText(k,a)));let dir=0;
    if(b){const x=total(k,a),y=total(k,b),D=x-y,same=Math.abs(D)<=Math.max(Math.max(x,y)*.05,a.unit==='$'?100:0),v=verdict(k,D,a.good,same);dir=same?0:Math.sign(D);line.append('. Bellwick: ',el('b','',totalText(k,b)),'. ',el('em',...v))}
    if(k==='taxowed')line.append(`. Tax an average home paid: ${m(count(S).tax.all.n)}. Bellwick: ${m(count(B).tax.all.n)}`);
    const who=person(k,dir);d.dataset.measure=k;d.dataset.dir=dir;if(who)d.dataset.who=who[2];return add(d,who?pic(who[0],'mini'):el('i','icon',GOALS[g].icon),add(el('div'),el('b','',`${GOALS[g].icon} ${GOALS[g].name}`),who?el('span','said1',who[1]):null,line))}
  const cost=(S,k)=>(S.led[k]?.cost||0)-(game.snap.led[k]?.cost||0);
  // The path of one setting through the chapter: a step for every meeting that really changed it. was: how it stood before the first meeting, if that was different.
  function path(k){const snap=game.snap,tax=k==='tax',c=snap.prog[k],old=tax?{v:+snap.tax,shape:shapeOf(snap)}:{v:c?.who||null,size:c?.size||0},same=(a,b)=>a.v===b.v&&(tax?a.shape===b.shape:!a.v||!sized(k,a.v)||a.size===b.size),l=[{t:snap.t,...old}];
    for(const{t,a}of game.acts){const x=tax?'tax'in a?{t,v:+a.tax,shape:a.shape||l.at(-1).shape}:null:a.prog?.k===k?{t,v:a.prog.who||null,size:a.prog.who?a.prog.size:0}:null;if(!x)continue;if(t<=snap.t)l[0]=x;else if(!same(l.at(-1),x))l.push(x)}
    return{l,was:same(l[0],old)?null:old}}
  const switched=()=>['tax',...Object.keys(PROGRAMS)].some(k=>path(k).l.length>1);
  function steps(k){const{l,was}=path(k),P=PROGRAMS[k],sizes=new Set([...l,...(was?[was]:[])].filter(x=>x.v&&x.size&&sized(k,x.v)).map(x=>x.size)).size>1,shaped=k==='tax'&&[...l,...(was?[was]:[])].some(x=>x.shape==='step'),season=t=>Math.floor(t/40320),say=x=>k==='tax'?x.v+'%'+(shaped?` (${SHAPE[x.shape].short})`:''):!x.v?'No program':P.who[x.v][0]+(sizes&&sized(k,x.v)?` (${low(P.size[x.size-1])})`:''),n=l.length-1;
    const when=(x,i)=>{const s=season(x.t);return`${l[i+1]&&season(l[i+1].t)===s+1?'in':'from'} ${SEASONS[(G.S.first+s)%4].toLowerCase()}${game.ch.seasons>4?` of year ${1+Math.floor(s/4)}`:''}`};
    // A long chapter: the first, the one furthest from it, and the last.
    const far=x=>k==='tax'?Math.abs(x.v-l[0].v)+(x.shape!==l[0].shape?5:0):Math.abs(rank(x)-rank(l[0])),mid=l.slice(1,-1).sort((a,b)=>far(b)-far(a))[0],show=n>3?[l[0],mid,l[n]]:l;
    const text=n?show.map((x,i)=>(i?low(say(x)):say(x))+' '+when(x,l.indexOf(x))).join(', then ')+'.'+(n>3?` It changed ${n} times.`:''):k!=='tax'&&!l[0].v?'Ended at the first meeting.':say(l[0])+'.';
    return{l,was,text:text+(was?k==='tax'?` It was ${say(was)} before.`:was.v?` Before that: ${low(say(was))}.`:'':'')}}
  const rank=x=>({all:3,need:2,strict:1,rota:1,allow:1}[x.v]||0)*(x.size||1);
  function tried(){const S=G.S,d=el('div'),tax=steps('tax');
    for(const k of Object.keys(PROGRAMS)){const s=steps(k);if(!s.was?.v&&!s.l.some(x=>x.v))continue;const r=E.reach(S,k),P=PROGRAMS[k],on=s.l.at(-1).v;
      add(d,row(`${P.icon} ${P.name}`,m(cost(S,k))),el('p','quiet path',s.text+(on&&!S.prog[k]?' It stopped when the tin ran out.':'')),el('p','quiet',r.homes?`It reached ${r.homes} of ${Object.keys(S.hh).length} homes${r.missed?`, and ${r.missed} missed out because of the form`:''}.${r.small?' '+r.small:r.homes<4?' '+FEW:''}`:`It reached nobody. ${r.why||''}`));if(k==='build'&&E.loan(S))d.append(row('Still owed on the new homes',m(E.loan(S).left)))}
    const taxed=tax.l.length>1||tax.was;if(taxed||d.children.length||game.acts.some(x=>'tax'in x.a))add(d,row('💰 Tax',+S.tax+'%'+(shapeOf(S)==='step'?`, ${SHAPE.step.short}`:'')),taxed?el('p','quiet path',tax.text):null);
    // Silly laws, one row for each kind, with what was really paid.
    const laws={};for(const w of S.wilds||[]){const l=laws[w.k]??={n:0,cost:0,short:0,t:w.at};l.n++;l.cost+=w.cost;l.short||=w.short}
    for(const k in laws){const l=laws[k],T=wildText(k),s=Math.floor(l.t/28);if(T)add(d,row(`${T.icon} ${T.name}`,m(l.cost)),el('p','quiet path',(l.n>1?`You said yes to this ${l.n} times.`:`In ${SEASONS[(S.first+s)%4].toLowerCase()}${game.ch.seasons>4?` of year ${1+Math.floor(s/4)}`:''}.`)+(l.short?' The tin ran out partway.':'')))}
    if(!d.children.length)d.append(el('p','','You left it alone, and let people find their own way.'));return d}
  function paid(){const S=G.S,B=G.B,c=count(S).tax.all.n,b=count(B).tax.all.n,ks=new Set([...Object.keys(S.led),...Object.keys(game.snap.led)]),spent=[...ks].reduce((n,k)=>n+cost(S,k),0),silly=E.wildSpent(S),h=Math.round(S.sum.care/60),hb=Math.round(B.sum.care/60),D=(id)=>S.hh[id]&&B.hh[id]?E.net(S,S.hh[id])-E.net(B,B.hh[id]):0,own=[...new Set(S.people.filter(p=>p.owns).map(p=>p.hh))].reduce((n,id)=>n+D(id),0),alma=D('alma'),late=sum(E.records(S).owed),kept=B.acct.town-game.snap.acct.town,extra=Math.min(S.acct.town-B.acct.town,(c-b)*Object.keys(S.hh).length);
    const less=d=>Math.abs(d)<1000?'about even with Bellwick':`${about(Math.abs(d))} ${d>0?'better':'worse'} off than in Bellwick`;
    return add(el('div'),row('The council',spent+silly?`${m(spent+silly)} on ${!silly?'programs':spent?'programs and silly laws':'silly laws'}`:'Nothing on programs'),row('An average home',`${m(c)} in tax${Math.abs(c-b)<=Math.max(100,b*.03)?', as in Bellwick':`, ${m(Math.abs(c-b))} ${c>b?'more':'less'} than in Bellwick`}`),row('Friends and neighbors',`${pl(h,'hour')} of care, Bellwick ${hb}`),
      own<-1000?row('Shop owners, all together',less(own)):null,game.ch.id==='rent'||alma<-1000?row('Alma, who owns the apartments',less(alma)):null,late?row('Council staff',`still waiting for ${m(late)}`):null,extra>2000&&c>b*1.05?row('Extra tax not spent',`${m(extra)} is still in the council tin`):null,kept>20000?row('Bellwick’s council',`${m(kept)} not spent, still in its tin`):null)}
  // Did any program ever reach anybody? A line that explains a difference must not credit spending that never happened.
  const helped=()=>[...new Set([...Object.keys(G.S.led),...Object.keys(G.S.prog)])].some(k=>E.reach(G.S,k).homes>0);
  // One column a route. The player's own is named after its program only if that program was all they did.
  // Six columns are all that a phone has room for. Past that, the choice that says least that is new makes way, never the player's own, and a line says so.
  let left=[];
  function columns(){const A=game.alts,k=game.ch.key,[all,need,strict]=ROUTE[k],you=A.you||{},L={none:you.rest?WITHOUT[k]:'No program',low:`No program, ${A.lowtax}% tax`,all,need,strict,rota:'Sign-up sheet',allow:'Owners build',build:'Council builds'},l=Object.keys(L).filter(c=>A[c]?.goals&&!A.same?.includes(c)),mine=l.find(c=>A[c].mine),own=!mine||you.rest;if(A.lowIsNone)L.none=L.low;left=[];for(const c of['strict','low','need'])if(l.length+(own&&!mine||0)>6&&l.includes(c)&&!A[c].mine){l.splice(l.indexOf(c),1);left.push(L[c])}
    return[...(own?[['What you did',A[mine]||game.mine,1]]:[]),...l.filter(c=>!(own&&c===mine)).map(c=>[L[c]+(A[c].mine?' (you)':''),A[c],A[c].mine])]}
  // lines: [label, how to read a route, how to show it, 1 if more is better, -1 if less is, 0 if neither]. The best is judged by the numbers as they are shown.
  function grid(lines){const R=columns(),t=el('table','alts routes');t.style.setProperty('--n',R.length);t.append(add(el('tr'),...R.map(r=>{const h=el('th',r[2]?'me':'',r[0]);h.scope='col';return h})));
    for(const[label,f,show,good]of lines){const v=R.map(r=>f(r[1]));if(!v.every(x=>typeof x==='number'&&!isNaN(x)))continue;const shown=R.map((r,i)=>show(v[i],r[1])),top=good&&new Set(shown).size>1?shown[v.indexOf(good>0?Math.max(...v):Math.min(...v))]:null,h=el('th','of',label);h.colSpan=R.length;t.append(add(el('tr'),h),add(el('tr'),...shown.map((x,i)=>el('td',(x===top?'best':'')+(R[i][2]?' me':''),x))))}
    return add(el('div','scroll'),t,R.length>6?el('p','quiet swipe','Swipe the table to see every choice.'):null,left.length?el('p','quiet',`There was no room for ${names(left.map(x=>`“${x}”`))}.`):null)}
  // The last design the player had for a program, or null if it never ran.
  const lastWho=k=>path(k).l.filter(x=>x.v).at(-1)?.v||path(k).was?.v||null;
  // Another choice beat the player's own on a goal that their choice was meant to help. It asks the same of every choice, a program or none.
  const WOULD={kids:n=>`children would have missed ${pl(n,'supper')}`,kidsgap:n=>`nobody would have been free to look after a child ${pl(n,'time')}`,kidsstart:n=>`children’s start in life would be ${n} out of 100`,work:n=>`people would have worked ${pl(n,'shift')}`,worklive:n=>`${n}% of the weeks people worked would have paid enough for the basics`,learn:n=>`${pl(n,'adult')} would have learned a new skill`,homerent:n=>`homes would have been late with the rent for ${pl(n,'week')}`,tax:n=>`an average home would have paid ${m(n)} in tax`,care:n=>`older people would have gone ${pl(n,'day')} without help`};
  function odd(){const A=game.alts,k=game.ch.key;if(!A||!k)return null;const mine=path(k).l.at(-1).v||'none',my=game.mine,[all,need,strict]=ROUTE[k],W={none:`${low(WITHOUT[k])} at all`,low:`no program and a ${A.lowtax}% tax`,all:`“${all}”`,need:`“${need}”`,strict:`“${strict}”`,rota:'a neighbors’ sign-up sheet',allow:'owners building new homes',build:'new homes built by the council'};columns();for(const c in W)if(left.length&&left.includes({low:`No program, ${A.lowtax}% tax`,need,strict}[c]))delete W[c]; // only choices that the table shows
    for(const[g,q]of goals()){const a=my.goals[q]?.all;if(!a||!WOULD[q]||!HELPS[k][mine]?.includes(g))continue;const x=total(q,a),l=Object.keys(W).filter(c=>c!==mine&&A[c]?.goals?.[q]&&!A[c].mine&&!A.same?.includes(c)&&!(q==='tax'&&A[c].goals.taxowed?.all.n>0)).map(c=>[c,total(q,A[c].goals[q].all)]).filter(r=>(r[1]-x)*a.good>Math.max(Math.max(x,r[1])*.05,a.unit==='$'?100:0)).sort((p,r)=>(r[1]-p[1])*a.good),b=l.find(r=>r[0]==='none')||l[0]; // a program beaten by no program is the odder news
      if(!b)continue;const p=el('p','odd',`Well, that’s odd. With ${b[0]==='none'&&A.lowIsNone?W.low:W[b[0]]}, ${WOULD[q](b[1])}, not ${a.unit==='$'?m(x):q==='worklive'?x+'%':x}.`);p.dataset.measure=q;p.dataset.route=b[0];return p}return null}
  function routes(){const before=sum(Object.fromEntries(Object.entries(game.snap.led).map(([k,l])=>[k,l.cost]))),R=columns().map(c=>c[1]),l=[],of=k=>r=>r.goals[k]?.all?total(k,r.goals[k].all):undefined;
    for(const[g,k]of goals()){const a=game.mine.goals[k]?.all;if(a)l.push([`${GOALS[g].icon} ${MEASURE[k].long}`,of(k),(x,r)=>totalText(k,r.goals[k].all),a.good])}
    if(!goals().some(x=>x[1]==='tax'))l.push(['Tax an average home paid',of('tax'),x=>m(x),-1]);if(!goals().some(x=>x[1]==='taxowed')&&R.some(r=>r.goals.taxowed?.all.n>0))l.push(['Late wages: the most council staff were owed',of('taxowed'),x=>m(x),-1]);
    if(game.ch.id==='rent')l.push(['Alma’s money',r=>r.homes.alma,x=>m(x),1],['Repairs put off',r=>r.wear,x=>x>.4?'Many':x>.1?'Some':'None',-1]);l.push(['It cost the council',r=>r.spend-before,x=>m(x),-1]);return grid(l)}
  function account(){const years=game.ch.id==='years',list=years&&!goals().length?PICK.ids.slice(0,3).map(g=>[g,PICK.measure[g]]):goals(),rest=years?PICK.ids.filter(g=>!list.some(x=>x[0]===g)).map(g=>[g,PICK.measure[g]]):[];
    const bell=el('p','quiet','Bellwick is the town across the river. Same luck, no programs.');
    return[sinceUI.fromStart(),section('What you decided',tried()),section('Who paid',paid()),again(),section(years?'Did it work? Your three goals':'Did it work?',el('p','quiet','Here is what changed. You be the judge.'),bell,...list.map(x=>outcome(...x))),rest.length?section('And the rest of what everyone wants',...rest.map(x=>outcome(...x))):null]}
  // Does something in a person's diary bear on this chapter's goals? Gives the goal it belongs to.
  const bears=t=>goals().find(([,k])=>BEARS[k]?.test(t))?.[0];
  // Good days leave no line in a diary, so these three are read from the town itself: a supper eaten, a child in the childcare room, a council payday. [who, goal, text, kind]
  function calm(){const S=G.S,h=E.mins(S),d=E.day(S),l=[],turn=a=>a[d%a.length];
    for(const[g,k]of goals()){
      if(['kids','kidsstart'].includes(k)&&h>=1200&&h<1290){const p=turn(S.people.filter(p=>p.child&&p.hh!=='dot'&&!S.people.some(q=>q.hh===p.hh&&q.log.some(x=>x.t>=S.t-h+1200&&x.text.startsWith('Skipped supper')))));if(p)l.push([p.id,g,'Had supper tonight.','ate'])}
      if(['kidsgap','kidscare','kidsstart'].includes(k)&&S.prog.care&&S.prog.care.who!=='rota'){const p=turn(S.people.filter(p=>p.small&&p.guard==='school'&&p.act?.k==='school'&&/childcare|after-school/i.test(p.act.label)));if(p)l.push([p.id,g,'In the childcare room, while the grown-ups work.','room'])}
      if(['tax','taxowed'].includes(k)&&E.dow(S)===4&&h>=1130&&h<1320){const p=turn(S.people.filter(p=>S.jobs[p.job]?.by==='town'&&!p.wage.town));if(p)l.push([p.id,g,'The council paid this week’s wages in full.','paid'])}}
    return l}
  // How this try ended, kept so that the next one can be set beside it.
  const result=()=>Object.fromEntries(shown(G.S).map(([,k,c])=>[k,totalText(k,c.all)]));
  function again(){const l=game.last,now=result(),d=el('div','again');if(l)for(const[g,k]of goals())if(l[k]!==undefined&&now[k]!==undefined)d.append(add(el('p'),`${GOALS[g].icon} ${MEASURE[k].long}. Last time: `,el('b','',l[k]),'. This time: ',el('b','',now[k]),'.'));return d.children.length?section('This time and last time',d):null}
  // ---------- the rainbow door: the same children, here and in Bellwick ----------
  // One thing that really changed for one child since the last meeting, from the town's own numbers, or a plain word that nothing did.
  const LV=['a rough start','a shaky start','a strong start','a flying start'],lv=w=>w>.72?3:w>.6?2:w>.48?1:0;
  function grew(){const S=G.S,B=G.B,was=game.from?.kids;if(!was)return null;const l=[];
    for(const id in was){const p=S.P[id],q=B.P[id],o=was[id];if(!p||!q)continue;const n=p.name,job=S.jobs[p.job],put=(score,text)=>l.push({id,score,text}),d=Math.round(p.well*100)-Math.round(o.well*100);
      if(job&&!o.job)put(9,`${n} has a job now: ${low(job.title)}.`);
      if(o.small&&!p.small)put(8,`${n} is ${p.age} now, and walks home from school without a grown-up.`);
      if(lv(p.well)!==lv(o.well))put(6+Math.abs(d)/100,`At the last meeting, ${n} was off to ${LV[lv(o.well)]}. Now it is ${LV[lv(p.well)]}.`);
      const miss=(E.records(S).all.miss?.[id]||0)-o.miss;if(miss>2)put(5+Math.min(miss,90)/100,`${n} missed ${pl(miss,'supper')} since the last meeting.`);
      if(Math.abs(p.company-o.company)>.2)put(3,`${n} has ${p.company>o.company?'more':'less'} company than at the last meeting.`);
      if(Math.abs(d)>=4)put(2+Math.abs(d)/100,`${n}’s start in life went from ${Math.round(o.well*100)} to ${Math.round(p.well*100)} out of 100.`)}
    l.sort((a,b)=>b.score-a.score);return l[0]||{none:1}}
  function children(){const S=G.S,B=G.B,g=grew(),d=el('div','twins');
    for(const id of['kit','pip']){const p=S.P[id],q=B.P[id];if(!p||!q)continue;const one=(x,where)=>{const c=pic(id,'grow',lv(x.well));c.style.setProperty('--h',Math.round(Math.min(96,64+x.age*2)*c.height/200)+'px');c.setAttribute('aria-hidden','true');return add(el('div'),add(el('span','frame'),c),el('b','',where),el('span','',`${LV[lv(x.well)].replace(/^a | start$/g,'')}, ${Math.round(x.well*100)}`))};
      d.append(add(el('div','twin'),el('p','',`${p.name}, ${p.age}`),one(p,'Here'),one(q,'In Bellwick')))}
    const t=add(el('div'),d);if(g?.none)t.append(el('p','','Nothing you could see has changed for the children since the last meeting. Growing up is slow.'));
    else if(g){const p=S.P[g.id],q=B.P[g.id],a=Math.round(p.well*100),b=Math.round(q.well*100);t.append(el('p','changed',g.text),el('p','',`In Bellwick, ${q.name} ${START(q)}: ${b} out of 100${a===b?', the same as here':`. Here, it is ${a}`}.`))}
    const joke=JOKES[game.meet-1];if(joke)t.append(el('p','quiet',joke));return section('The same children, here and in Bellwick',t)}
  // ---------- going back ----------
  function chose(i){const shapes=game.acts.some(x=>x.a.shape==='step'),at=(i*game.ch.every*28)*1440+600,l=game.acts.filter(x=>x.t===at).map(({a})=>a.prog?a.prog.who?`${PROGRAMS[a.prog.k].name}: ${low(PROGRAMS[a.prog.k].who[a.prog.who][0])}`:`No ${low(PROGRAMS[a.prog.k].name)}`:a.wild?wildText(a.wild).name:`Tax ${a.tax}%${shapes?`, ${SHAPE[a.shape||'flat'].short}`:''}`);return l.length?l.slice(0,2).join('. ')+(l.length>2?`. And ${l.length-2} more`:''):i?'Left things as they were':'Left it alone'}
  function back(){const d=el('div','back'),n=game.meet+(game.phase==='play'?1:0),S=G.S;d.append(el('p','quiet','The town goes back to that day, with the same luck. Choices made from then on are open again.'));for(let i=n-1;i>=0;i--){const s=S.first+i*game.ch.every,b=btn('opt',null,()=>{Z.play('flip');G.rewind(i)});b.dataset.meet=i;d.append(add(b,el('b','',`${SEASONS[s%4]}, year ${1+Math.floor(i*game.ch.every/4)}`),el('span','sub2',chose(i))))}return d}
  // Us and Bellwick at a meeting, one row a goal.
  function versus(){const a=count(G.S),b=count(G.B),t=el('table');t.append(add(el('tr'),el('th','','So far'),el('th','','Us'),el('th','','Bellwick')));const line=(k,l)=>{if(!a[k]||!b[k])return;const x=total(k,a[k].all),y=total(k,b[k].all),v=verdict(k,x-y,a[k].all.good,Math.abs(x-y)<=Math.max(x,y)*.05)[0],r=add(el('tr'),el('th','',l+MEASURE[k].long),el('td',{up:'ok',down:'bad'}[v]||'',totalText(k,a[k].all)),el('td','',totalText(k,b[k].all)));r.dataset.measure=k;t.append(r)};
    for(const[g,k]of goals())line(k,GOALS[g].icon+' ');if(!goals().some(x=>x[1]==='tax'))line('tax','');t.append(add(el('tr'),el('th','','In the council tin'),el('td','',m(G.S.acct.town)),el('td','',m(G.B.acct.town))));return t}
  const sinceUI=makeSince(G,{el,add,row,section,name,low,goals,path,wisher,names,value:moved});
  // One table for the page of numbers: what moved since the last choice, each with its total so far under it, and then everything else since the chapter began.
  function numbers(){const s=sinceUI.since()||section('So far'),[,...rows]=[...versus().rows];let t=s.querySelector('table');if(!t){t=el('table','since');t.append(add(el('tr'),el('th','',''),el('th','','Here'),el('th','','Bellwick')));s.append(t)}
    const rest=rows.filter(r=>{const k=r.dataset.measure,x=k&&t.querySelector(`tr[data-since="${k}"]`);if(!x)return true;r.classList.add('total');r.cells[0].textContent=r.cells[0].textContent.replace(/^[^\w]+/,'')+', so far';x.nextSibling.after(r);return false});
    if(rest.length){const h=el('th','','Since the chapter began');h.colSpan=3;t.append(add(el('tr','group'),h),...rest)}
    return add(s,el('p','quiet','Bellwick, across the river, has the same luck and no programs.'+(game.meet===1?` Its ${+G.B.tax}% tax pays its teacher, its bus driver and its town clerk.`:'')))}
  const speakers=()=>(text().pair||[]).map(v=>v.who);
  // Has this program had the same size and the same kind of design for as long as it has run? Only then can its cost be turned back into times used.
  const steady=k=>{const{l,was}=path(k);return new Set([was,...l].filter(x=>x?.v).map(x=>[x.size,k==='food'?x.v:x.v==='rota'].join())).size<2};
  return{steady,speakers,wouldReach,at,heading,handoff,plans,ahead,numbers,since:sinceUI.since,rows:sinceUI.rows,chosen:sinceUI.chosen,firsts:sinceUI.firsts,meets,reaches,goals,picked,wisher,wish,pair,meters,meterKey,card,choice,tellMore,tellTax,guess,guessed,special,taxes,owed,pick,account,routes,grid,versus,tin,dryLine,dryShort,children,helped,result,back,switched,bears,calm,odd,lastWho}}
// Once an evening: how the counts that add up through a season stood that day, so tomorrow's can be compared with last season's.
export function keepTrail(game,S){const t=game.trail??={prev:null,cur:{}},d=E.dom(S),c=count(S);if(d===0){t.prev=t.cur;t.cur={}}for(const k of FLOW)(t.cur[k]??=[])[d]=c[k]?c[k].n:null}
