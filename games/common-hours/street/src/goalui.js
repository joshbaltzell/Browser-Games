// The shared goals on screen: the wish, the two neighbors, the counts at the top, the labels at the meeting, the closing account and "pick three".
// It only reads the town. The words come from goaltext.mjs and the counts from goals.mjs. A count that is null is never shown.
import * as E from './economy.mjs';
import {count} from './goals.mjs';
import {GOALS,MEASURE,CHAPTER,HELPS,PICK} from './goaltext.mjs';
import {PROGRAMS,TAXES} from './programs.mjs';
const m=E.money, about=c=>m(Math.round(c/100)*100), pl=(n,one,many=one+'s')=>`${n} ${n===1?one:many}`, sum=o=>Object.values(o||{}).reduce((a,b)=>a+b,0);
const START=p=>p.well>.72?'is flying':p.well>.6?'is off to a strong start':p.well>.48?'is off to a shaky start':'is off to a rough start';
// These add up through a season, so the fair comparison is the same day last season. The others say how things stand today.
const FLOW=['kids','kidscare','care'];
const COUNTED={
 kids:'The children who have not missed one supper this season. For the whole chapter, we count every supper missed.',
 kidscare:'The hours that friends and neighbors spend minding small children for free. Fewer hours means more rest for them.',
 kidsstart:'Children and young people who are strong or better. Supper, rest, company and calm at home all add up, slowly.',
 work:'Adults who have work, out of everyone who has it or wants it.',
 worklive:'People in work whose pay covers their share of rent, food and bills, before any help.',
 learn:'Adults who have finished evening classes.',
 homerent:'Homes that rent and owe nothing on it today. For the whole chapter, we count the weeks that homes were late.',
 tax:'What an average home pays the council in a season.',
 taxowed:'Pay that council staff have earned and not been given. It happens when the tin is empty. For the whole chapter, we count the most that was ever owed.',
 care:'Older people who had someone there each time they needed a hand this season. For the whole chapter, we count the days with nobody.'
};
// Short names for the routes, so five of them fit side by side on a phone.
const ROUTE={care:['Every child','Lower-paid families','Only while at work'],cash:['Every home','Homes short of money','Workers, 8 weeks'],jobs:['Every week','Quiet weeks','Quiet, for 12 weeks'],train:['Any adult','Low paid or no work','Out of work only'],rent:['Cap every rent','Pay part of it','Only when late'],center:['All families','Lower-paid families','Sent by school'],elder:['All over 75','Short of money','Cannot manage']};
export function goalUI(G,{el,add,row,pic,name,section,btn,redraw}){
  const game=G.game,Z=G.sound,text=()=>CHAPTER[game.ch.id];
  // The goals this chapter is about, as [goal, measure]. In the last chapter they are the player's own three.
  const picked=()=>(game.picks||[]).filter(g=>PICK.ids.includes(g));
  const goals=()=>game.ch.id==='years'?picked().slice(0,3).map(g=>[g,PICK.measure[g]]):text().goals.map(g=>[g,text().measure[g]]);
  const sentence=g=>text().say[g]||GOALS[g].sentence;
  let from=null,first=null;const atStart=()=>{if(from!==game.snap){from=game.snap;first=count(E.copy(from))}return first};
  const chip=g=>add(el('span','goal'),el('i','',GOALS[g].icon),' '+GOALS[g].name);
  const chips=l=>add(el('div','goals'),...l.map(chip));

  // ---------- numbers ----------
  const value=g=>g.unit==='$'?about(g.n):g.of===null?String(g.n):`${g.n} of ${g.of}`;
  const total=(k,g)=>k==='worklive'?Math.round(g.n/(g.of||1)*100):g.n; // one plain number for the whole chapter
  const totalText=(k,g)=>g.unit==='$'?m(g.n):k==='worklive'?total(k,g)+'%':k==='kidsstart'?g.n+' of 100':String(g.n);
  // What to compare with today: [number, what it is], or null when there is nothing fair to compare with yet.
  function before(k){const S=G.S,line=game.line,R=E.records(S),start=atStart()[k]?.n,fresh=start===undefined||k==='kidscare'?null:[start,'at the start'];
    if(!FLOW.includes(k)){const b=line.at(-1)?.a.goals?.[k];return b===undefined?fresh:[b,'last season']}
    if(!R.now.weeks){const b=R.last&&line.at(-2)?.a.goals?.[k];return typeof b==='number'?[b,'the season before']:fresh}
    const d=Math.max(7,E.dom(S)-(E.mins(S)<1200?1:0)),b=game.trail?.prev?.[k]?.[d];return typeof b==='number'?[b,'this time last season']:line.length?null:fresh}
  function change(k,g){const b=before(k);if(!b)return{d:0,none:1,cls:'flat',say:'Nothing to compare it with yet'};
    const d=g.n-b[0],small=g.unit==='$'?Math.max(50,b[0]*.03):k==='kidscare'?1.5:.5;if(Math.abs(d)<=small)return{d:0,cls:'flat',say:`About the same as ${b[1]}`};
    return{d,cls:d*g.good>0?'up':'down',say:`${g.unit==='$'?m(Math.abs(d)):Math.abs(d)} ${d>0?'more':g.unit==='$'?'less':'fewer'} than ${b[1]}`}}
  const arrow=c=>{const a=el('em',c.cls,c.none?'':c.d>0?'▲':c.d<0?'▼':'▸');a.setAttribute('aria-hidden','true');return a};
  const shown=(S,list=goals())=>{const c=count(S);return list.filter(([,k])=>c[k]).map(([g,k])=>[g,k,c[k]])};

  // ---------- the top of the screen, and the card behind each count ----------
  const meterKey=()=>shown(G.S).map(([g,k,c])=>k+value(c)+change(k,c).say).join('|');
  const meters=open=>shown(G.S).map(([g,k,c])=>{const w=change(k,c),x=add(el('button','meter'),add(el('span','num'),el('i','',GOALS[g].icon),el('b','',value(c)),arrow(w)),el('span','lab',MEASURE[k].short));
    x.dataset.goal=g;x.title=GOALS[g].name;x.setAttribute('aria-label',`${GOALS[g].name}. ${MEASURE[k].short}: ${value(c)}. ${w.say}.`);x.onclick=()=>open(g);return x});
  function card(g,town){const f=document.createDocumentFragment(),x=shown(G.S).find(l=>l[0]===g);add(f,el('h2','',`${GOALS[g].icon} ${GOALS[g].name}`),el('p','line',sentence(g)));
    if(x){const[,k,c]=x,b=count(G.B)[k],w=change(k,c);f.append(section('Right now',row(MEASURE[k].short,value(c)),add(el('p','trend'),arrow(w),' '+w.say+'.')),section('The chapter so far',row(MEASURE[k].long,totalText(k,c.all)),b?row('In Bellwick, with no programs',totalText(k,b.all)):null),section('What is counted',el('p','',COUNTED[k])))}
    f.append(btn('more','See the whole town',town));return f}

  // ---------- the wish ----------
  const NOW={
   kids:(S,c)=>c.n===c.of?`All ${c.of} children had supper last night.`:`${c.n} of ${c.of} children have had supper every night.`,
   kidscare:S=>{const n=S.people.filter(p=>p.small).length;return!n?'No small children live here just now.':S.prog.care?`The childcare room looks after ${pl(n,'small child','small children')} while parents work.`:`${pl(n,'small child needs','small children need')} someone while parents work. Friends mind them for free.`},
   kidsstart:(S,c)=>c.n?`${c.n} of ${c.of} children are off to a strong start.`:`None of the ${c.of} children is off to a strong start yet.`,
   work:(S,c)=>`${c.n} of the ${c.of} people who want work have it.`,
   worklive:(S,c)=>{const p=S.P[text().wish.who],h=p&&S.hh[p.hh],gap=p&&E.inWork(S,p)?E.basics(S,h)/Math.max(1,S.people.filter(q=>q.hh===p.hh&&E.inWork(S,q)).length)-E.seasonPay(S,p):0;return(gap>50?`${p.name}’s pay is about ${about(gap)} a season short of the basics. `:'')+`${c.n} of ${c.of} workers earn enough to live on.`},
   learn:(S,c)=>c.n?`${c.n} of ${c.of} adults have finished evening classes.`:'Nobody has taken an evening class yet.',
   homerent:(S,c)=>c.n===c.of?`All ${c.of} homes that rent are up to date.`:`${c.n} of ${c.of} homes that rent are up to date.`,
   tax:(S,c)=>`An average home pays about ${about(c.n)} in tax each season.`,
   taxowed:(S,c)=>`An average home pays about ${about(count(S).tax.n)} in tax each season. ${c.n?`Council staff are owed ${m(c.n)}.`:'Council staff are paid on time.'}`,
   care:(S,c)=>`${pl(c.of,'older person needs','older people need')} a hand. ${c.n===c.of?'Friends are managing so far.':`${c.of-c.n} went without this season.`}`};
  const wisher=()=>text().wish.who;
  function wish(){const S=G.S,years=game.ch.id==='years',list=years?['kids','work','tax'].map(g=>[g,PICK.measure[g]]):goals(),d=el('div','now');
    for(const[g,k,c]of shown(S,list))d.append(add(el('p','fact'),el('i','',GOALS[g].icon),el('span','',NOW[k](S,c))));
    return[add(el('div','who big'),pic(wisher()),add(el('div'),el('h1','',game.ch.title),el('p','lead',name(wisher())))),el('p','story wish',`“${text().wish.text}”`),
      section('What everyone wants',chips(years?PICK.ids:goals().map(g=>g[0]))),add(section('Right now',d),el('p','quiet',game.ch.intro.at(-1)))]}
  function pair(){const P=text().pair,g=text().goals[0],d=el('div','pair');for(const v of P)d.append(add(el('div','voice'),pic(v.who),add(el('span'),el('b','',name(v.who)),el('span','',`“${v.text}”`))));
    return section('Two neighbors, one wish',el('p','quiet',g?`Both want this: ${GOALS[g].icon} ${GOALS[g].name}. They disagree about how to get there.`:'Both want a good life for Kit. They disagree about how to get there.'),d)}

  // ---------- the meeting ----------
  let told=false;const meeting=()=>{told=game.meet>0};
  // The line under a choice. The first one on the first day also says what "meant to" means.
  function helps(list){const h=add(el('span','helps'),el('span','','Meant to help'),...list.map(chip));if(!told){told=true;h.append(el('span','hint','Meant to. Finding out is the game.'))}return h}
  const perHome=c=>{const n=c/Object.keys(G.S.hh).length;return n<100?'under $1 a home':`about ${about(n)} a home`};
  const price=(c,free)=>c<50?[free?'$0 a season':'$0 for now','']:[`about ${about(c)} a season`,perHome(c)];
  function choice(label,sub,on,fn,cost,list){const b=btn('opt',null,fn),c=add(el('em'),el('span','',cost[0]));if(cost[1])c.append(el('span','small',cost[1]));b.setAttribute('aria-pressed',String(on));if(sub)b.append(add(el('span','olabel'),el('b','',label),c),el('span','sub2',sub));else b.append(add(el('span','olabel'),el('b','',label),c));b.append(helps(list));return b}
  const helpsOf=(k,who)=>HELPS[k]?.[who||'none']||[];
  function taxes(set){const S=G.S,o=el('div','opts');o.setAttribute('role','group');for(const x of TAXES){const b=E.budget(S,S.prog,x);o.append(choice(x+'%','',S.tax===x,()=>set(x),[`about ${about(b.perHome)} a home`,`brings in ${about(b.taxes)}`],HELPS.tax[x]))}
    return add(el('section','program'),add(el('div','ptop'),el('span','icon','💰'),add(el('div'),el('b','','Tax on wages and shop profits'),el('span','','What an average home would pay each season.'))),o)}
  function owed(){const S=G.S,l=Object.entries(E.records(S).owed).filter(([id,c])=>c>0&&S.P[id]);return l.length?add(el('div','notice trouble'),el('span','icon','✉️'),add(el('div'),el('b','','The council owes its own staff'),el('span','',l.map(([id,c])=>`${S.P[id].name} is owed ${m(c)}`).join(', ')+'. The tin was empty on payday.'))):null}

  // ---------- picking three ----------
  function pick(done){const f=document.createDocumentFragment(),mine=game.picks=picked(),n=mine.length;add(f,el('p','kicker','Before the first meeting'),el('h1','',PICK.title),el('p','quiet',PICK.lead));const d=el('div','opts');d.setAttribute('role','group');
    for(const g of PICK.ids){const on=mine.includes(g),b=btn('opt pick',null,()=>{if(on)game.picks=mine.filter(x=>x!==g);else if(n<3)game.picks=[...mine,g];else return;Z.play('stamp');G.save();redraw()});b.setAttribute('aria-pressed',String(on));if(!on&&n>2)b.setAttribute('aria-disabled','true');b.dataset.goal=g;d.append(add(b,el('i','icon',GOALS[g].icon),add(el('span'),el('b','',GOALS[g].name),el('span','sub2',GOALS[g].sentence))))}
    const s=el('p','quiet center',n<3?`${n} of 3 picked`:'3 of 3 picked. Tap one again to swap it.');s.setAttribute('role','status');const go=btn('primary','These are my three',done);go.disabled=n<3;return add(f,d,s,go)}

  // ---------- the account ----------
  // Somebody first, then the number. Bellwick is the same people with the same luck and no programs.
  const most=(l,f)=>l.map(p=>[Math.abs(f(p)),p]).sort((a,b)=>b[0]-a[0])[0]?.[1];
  const PERSON={
   kids:(S,B,A,Z)=>{const kids=S.people.filter(p=>p.child),n=(R,p)=>R.all.miss[p.id]||0,p=most(kids,p=>n(A,p)-n(Z,p)+n(A,p)*.01);if(!p)return null;const a=n(A,p),b=n(Z,p);return[p.id,`${p.name} ${a?`missed ${pl(a,'supper')}`:'had supper every night'}.${B.P[p.id]?` In Bellwick, ${a===b?'it was the same':b?`${p.name} missed ${b}`:`${p.name} never missed one`}.`:''}`]},
   kidscare:(S,B)=>{const p=S.P.len||S.P.alma;if(!p)return null;const w=T=>E.card(T,p.id).life[1][1].toLowerCase(),a=w(S),b=w(B),h=S.sum.care>=60;return[p.id,`${p.name} ${h?'still gives time to neighbors, and is':'has had the days free, and is'} ${a} now. In Bellwick, ${p.name} is ${b===a?a+' too':b}.`]},
   kidsstart:(S,B)=>{const p=most(S.people.filter(p=>p.age<22&&B.P[p.id]),p=>p.well-B.P[p.id].well);return p&&[p.id,`${p.name} ${START(p)}. In Bellwick, ${p.name} ${START(B.P[p.id])}${START(p)===START(B.P[p.id])?' too':''}.`]},
   work:(S,B)=>{const l=S.people.filter(p=>!p.child&&B.P[p.id]),p=l.find(p=>E.inWork(S,p)!==E.inWork(B,B.P[p.id]))||(w=>w&&!w.child&&B.P[w.id]?w:l.find(p=>E.inWork(S,p)))(S.P[wisher()]);if(!p)return null;const a=E.inWork(S,p),b=E.inWork(B,B.P[p.id]);
     return[p.id,a!==b?`${p.name} ${a?'has work':'has no work right now'}. In Bellwick, ${p.name} ${b?'has work':'has none'}.`:`${p.name} ${a?'has work, here and in Bellwick':'has no work right now, here or in Bellwick'}.`]},
   worklive:(S,B)=>{const w=S.P[wisher()],q=p=>E.seasonPay(S,p,E.records(S).last)-(B.P[p.id]?E.seasonPay(B,B.P[p.id],E.records(B).last):0),p=w&&E.inWork(S,w)?w:most(S.people.filter(p=>E.inWork(S,p)&&B.P[p.id]),q);if(!p)return null;const d=q(p),live=E.livesOn(S,p,E.records(S).last);
     return[p.id,`${p.name} takes home ${about(E.seasonPay(S,p,E.records(S).last))} a season, which ${live?'covers':'does not cover'} the basics. That is ${Math.abs(d)<100?'about the same as':`${about(Math.abs(d))} ${d>0?'more':'less'} than`} in Bellwick.`]},
   learn:S=>{const p=S.people.filter(p=>p.trained&&!p.child).sort((a,b)=>E.seasonPay(S,b)*E.inWork(S,b)-E.seasonPay(S,a)*E.inWork(S,a))[0];return p?[p.id,`${p.name} finished evening classes${E.inWork(S,p)?`, and now takes home about ${about(E.seasonPay(S,p))} a season`:', and is still looking for work'}.`]:[wisher(),'Nobody finished an evening class.']},
   homerent:(S,B)=>{const l=T=>p=>T.hh[p.hh]?.late.rent||0,w=S.P[wisher()],p=most(S.people.filter(p=>!p.child&&S.hh[p.hh].rent&&!S.hh[p.hh].own),p=>l(S)(p)-l(B)(p)+l(S)(p)*.01+(p===w?.001:0));if(!p)return null;const a=l(S)(p),b=l(B)(p);return[p.id,`${p.name} ${a?`is ${m(a)} behind with the rent`:'is up to date with the rent'}. In Bellwick, ${p.name} is ${b?`${m(b)} behind`:a?'up to date':'up to date too'}.`]},
   tax:(S,B,A,Z)=>{const w=S.P[wisher()],p=w&&A.all.tax[w.hh]?w:S.people.find(p=>!p.child&&A.all.tax[p.hh]);if(!p)return null;const a=A.all.tax[p.hh]||0,b=Z.all.tax[p.hh]||0,d=a-b;return[p.id,`${p.name}’s home paid ${m(a)} in tax. In Bellwick, it paid ${Math.abs(d)<100?'about the same':m(b)}.`]},
   taxowed:(S,B,A)=>{const o=Object.entries(A.owed).sort((a,b)=>b[1]-a[1])[0];return o?[o[0],`${name(o[0])} works for the council, and is still waiting for ${m(o[1])} in wages.`]:['walt',A.all.owed?'Walt drives the bus for the council. The wages came late, but they are all paid now.':'Walt drives the bus for the council, and was always paid on time.']},
   care:(S,B,A,Z)=>{const n=(R,p)=>R.all.unmet[p.id]||0,p=most(S.people.filter(p=>E.frail(p)>0),p=>n(A,p)-n(Z,p)+n(A,p)*.01);if(!p)return null;const a=n(A,p),b=n(Z,p);return[p.id,`${p.name} ${a?`needed help on ${pl(a,'day')} and had nobody`:'had someone there every time'}. In Bellwick, ${a===b?'it was the same':b?`it was ${pl(b,'day')} with nobody`:'there was always someone'}.`]}};
  function outcome(g,k){const S=G.S,B=G.B,a=count(S)[k]?.all,b=count(B)[k]?.all,d=el('div','outcome');if(!a)return null;const who=PERSON[k](S,B,E.records(S),E.records(B)),line=add(el('span','sum'),`${MEASURE[k].long}: `,el('b','',totalText(k,a)));
    if(b){const x=total(k,a),y=total(k,b),D=x-y,same=Math.abs(D)<=Math.max(Math.max(x,y)*.05,a.unit==='$'?100:0);line.append('. Bellwick: ',el('b','',totalText(k,b)),'. ',el('em',same?'flat':D*a.good>0?'up':'down',same?'About the same':D*a.good>0?'Better here':'Better in Bellwick'))}
    if(k==='taxowed')line.append(`. Tax an average home paid: ${m(count(S).tax.all.n)}. Bellwick: ${m(count(B).tax.all.n)}`);
    return add(d,who?pic(who[0],'mini'):el('i','icon',GOALS[g].icon),add(el('div'),el('b','',`${GOALS[g].icon} ${GOALS[g].name}`),who?el('span','',who[1]):null,line))}
  const cost=(S,k)=>(S.led[k]?.cost||0)-(game.snap.led[k]?.cost||0);
  function tried(){const S=G.S,asked=game.acts.filter(x=>x.a.prog?.who),ks=[...new Set([...Object.keys(game.snap.prog),...asked.map(x=>x.a.prog.k)])].filter(k=>S.prog[k]||cost(S,k)>0||S.led[k]),d=el('div'),tax=game.acts.filter(x=>x.a.tax);
    for(const k of ks){const c=S.prog[k]||asked.filter(x=>x.a.prog.k===k).at(-1)?.a.prog||game.snap.prog[k],r=E.reach(S,k),P=PROGRAMS[k];add(d,row(`${P.icon} ${P.name}`,m(cost(S,k))+(S.prog[k]?'':', ended')),el('p','quiet',`${P.who[c.who][0]}. ${r.homes?`It reached ${pl(r.homes,'home')}${r.missed?`, and ${r.missed} missed out because of the form`:''}.`:`It reached nobody. ${r.why||''}`}`))}
    if(tax.length)d.append(row('💰 Tax',tax.at(-1).a.tax===game.snap.tax&&S.tax===game.snap.tax?`${S.tax}%`:`${game.snap.tax}% to ${S.tax}%`));
    if(!d.children.length)d.append(el('p','','You left it alone, and let people find their own way.'));return d}
  function paid(){const S=G.S,B=G.B,c=count(S).tax.all.n,b=count(B).tax.all.n,ks=new Set([...Object.keys(S.led),...Object.keys(game.snap.led)]),spent=[...ks].reduce((n,k)=>n+cost(S,k),0),h=Math.round(S.sum.care/60),hb=Math.round(B.sum.care/60),D=(id)=>S.hh[id]&&B.hh[id]?E.net(S,S.hh[id])-E.net(B,B.hh[id]):0,own=[...new Set(S.people.filter(p=>p.owns).map(p=>p.hh))].reduce((n,id)=>n+D(id),0),alma=D('alma'),late=sum(E.records(S).owed);
    const less=d=>Math.abs(d)<1000?'about even with Bellwick':`${about(Math.abs(d))} ${d>0?'better':'worse'} off than in Bellwick`;
    return add(el('div'),row('The council',spent?`${m(spent)} on programs`:'Nothing on programs'),row('An average home',`${m(c)} in tax${Math.abs(c-b)<=Math.max(100,b*.03)?', as in Bellwick':`, ${m(Math.abs(c-b))} ${c>b?'more':'less'} than in Bellwick`}`),row('Friends and neighbors',`${pl(h,'hour')} of care, Bellwick ${hb}`),
      own<-1000?row('Shop owners',less(own)):null,game.ch.id==='rent'||alma<-1000?row('Alma, who owns the flats',less(alma)):null,late?row('Council staff',`still waiting for ${m(late)}`):null)}
  // One row a goal, one column a route.
  function routes(){const A=game.alts,k=game.ch.key,[all,need,strict]=ROUTE[k],names={none:'No program',low:'No program, 5% tax',all,need,strict},cols=Object.keys(names).filter(c=>A[c]?.goals),mine=cols.some(c=>A[c].mine),R=[...(mine?[]:[['What you did',game.mine,1]]),...cols.map(c=>[names[c]+(A[c].mine?' (you)':''),A[c],A[c].mine])],before=sum(Object.fromEntries(Object.entries(game.snap.led).map(([k,l])=>[k,l.cost]))),t=el('table','alts routes');
    t.append(add(el('tr'),...R.map(r=>{const h=el('th',r[2]?'me':'',r[0]);h.scope='col';return h})));const line=(label,f,show,good)=>{const v=R.map(r=>f(r[1])),ok=v.every(x=>typeof x==='number'),best=ok&&new Set(v).size>1?(good>0?Math.max(...v):Math.min(...v)):null;if(!ok)return;const h=el('th','of',label);h.colSpan=R.length;t.append(add(el('tr'),h),add(el('tr'),...v.map((x,i)=>el('td',(x===best?'best':'')+(R[i][2]?' me':''),show(R[i][1])))))};
    const tax=()=>line('Tax an average home paid',r=>r.goals.tax?.all.n,r=>m(r.goals.tax.all.n),-1);for(const[g,k]of goals()){const a=game.mine.goals[k]?.all;if(a)line(`${GOALS[g].icon} ${MEASURE[k].long}`,r=>r.goals[k]?.all?total(k,r.goals[k].all):undefined,r=>totalText(k,r.goals[k].all),a.good)}
    if(!goals().some(x=>x[1]==='tax'))tax();line('It cost the council',r=>r.spend-before,r=>m(r.spend-before),-1);return add(el('div','scroll'),t)}
  function account(){const years=game.ch.id==='years',list=years&&!goals().length?PICK.ids.slice(0,3).map(g=>[g,PICK.measure[g]]):goals(),rest=years?PICK.ids.filter(g=>!list.some(x=>x[0]===g)).map(g=>[g,PICK.measure[g]]):[];
    return[add(el('div','wanted'),el('span','',years?'The three you picked:':'What we wanted:'),...list.map(x=>chip(x[0]))),section('What you tried',tried()),section(years?'What happened to your three':'What changed',...list.map(x=>outcome(...x))),rest.length?section('And the rest of what everyone wants',...rest.map(x=>outcome(...x))):null,section('Who paid',paid())]}
  // Us and Bellwick at a meeting, one row a goal.
  function versus(){const a=count(G.S),b=count(G.B),t=el('table');t.append(add(el('tr'),el('th','','So far'),el('th','','Us'),el('th','','Bellwick')));const line=(k,l)=>{if(!a[k]||!b[k])return;const x=total(k,a[k].all),y=total(k,b[k].all),same=Math.abs(x-y)<=Math.max(x,y)*.05;t.append(add(el('tr'),el('th','',l+MEASURE[k].long),el('td',same?'':(x-y)*a[k].good>0?'ok':'bad',totalText(k,a[k].all)),el('td','',totalText(k,b[k].all))))};
    for(const[g,k]of goals())line(k,GOALS[g].icon+' ');if(!goals().some(x=>x[1]==='tax'))line('tax','');t.append(add(el('tr'),el('th','','In the council tin'),el('td','',m(G.S.acct.town)),el('td','',m(G.B.acct.town))));return t}
  return{goals,picked,wisher,wish,pair,meters,meterKey,card,meeting,choice,price,helpsOf,taxes,owed,pick,account,routes,versus}}
// Once an evening: how the counts that add up through a season stood that day, so tomorrow's can be compared with last season's.
export function keepTrail(game,S){const t=game.trail??={prev:null,cur:{}},d=E.dom(S),c=count(S);if(d===0){t.prev=t.cur;t.cur={}}for(const k of FLOW)(t.cur[k]??=[])[d]=c[k]?c[k].n:null}
