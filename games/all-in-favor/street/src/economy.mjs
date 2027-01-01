// Common Hours: the Street economy. No drawing here. State is plain data, so a month can be copied and replayed.
import {PLACES,PRICE,SHOPS,JOBS,PEOPLE,HOUSES,BUS,CROSS,EMPLOYERS,SIZE} from './world.mjs';
import {NEIGHBORS,HOMES2,JOBS2} from './neighbors.mjs';
import {PROGRAMS,EVENTS,NEED,SMALL,LOAN,WILD} from './programs.mjs';
export const DAY=1440, MONTH=28, YEAR=112, TICK=5;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), info=Object.fromEntries([...PEOPLE,...NEIGHBORS].map(p=>[p.id,p])), POSTS={...JOBS,...JOBS2}, FIRMS=Object.keys(EMPLOYERS).filter(k=>EMPLOYERS[k].orders);
// S.big: the town of 48. Everything that depends on size is in SIZE, in world.mjs.
const size=S=>SIZE[S.big?48:24], hillOf=(S,k)=>SHOPS[k].hill*size(S).hill[k], COUNCIL=['waltJ','inezJ','omarJ'], council=S=>S.big?[...COUNCIL,'yusufJ']:COUNCIL;
export const money=c=>{const n=Math.abs(c)/100;return(c<0?'-$':'$')+(n>=20||n%1===0?String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g,','):n.toFixed(2))};
export const day=S=>Math.floor(S.t/DAY), dow=S=>day(S)%7, mins=S=>S.t%DAY, dom=S=>day(S)%MONTH, season=S=>Math.floor(day(S)/MONTH);
// Every random draw is keyed by who, when and why, so one changed decision does not reshuffle everyone else.
export function rnd(S,...k){let h=2166136261^S.seed;const s=k.join('|');for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>15;h=Math.imul(h,2246822507);h^=h>>>13;h=Math.imul(h,3266489909);return((h^h>>>16)>>>0)/4294967296}

// ---------- getting around ----------
export function route(a,b){
  const la=a[1]>2.5?5.5:-1.2, lb=b[1]>2.5?5.5:-1.2, pts=[a,[a[0],la]];
  if(la!==lb){const c=CROSS.reduce((p,q)=>Math.abs(q-a[0])+Math.abs(q-b[0])<Math.abs(p-a[0])+Math.abs(p-b[0])?q:p);pts.push([c,la],[c,lb])}
  pts.push([b[0],lb],b);let len=0;for(let i=1;i<pts.length;i++)len+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);return{pts,len};
}
const xz=n=>[PLACES[n].x,PLACES[n].z], TT={};
export function travel(a,b,p){if(a===b)return 0;const k=a+b;TT[k]??=route(xz(a),xz(b)).len;return Math.max(5,Math.ceil(TT[k]*(p?.slow||1)/TICK)*TICK)}

// ---------- money ----------
const bal=(S,a)=>S.acct[a];
export function pay(S,from,to,amt,kind,who){
  amt=Math.round(amt);if(amt<=0)return 0;
  if(!(from in S.acct)||!(to in S.acct))throw Error('No account '+from+' or '+to);if(!Number.isInteger(amt))throw Error('Not a whole cent: '+amt);
  if(S.acct[from]<amt&&!S.open.includes(from))throw Error(from+' cannot pay '+amt+' for '+kind);
  S.acct[from]-=amt;S.acct[to]+=amt;const x={t:S.t,from,to,amt,kind,who};
  const hf=S.hh[from],ht=S.hh[to];if(hf){hf.spent[kind]=(hf.spent[kind]||0)+amt;hf.tx.unshift(x);hf.tx.length=Math.min(hf.tx.length,40)}
  if(ht){ht.earned[kind]=(ht.earned[kind]||0)+amt;ht.tx.unshift(x);ht.tx.length=Math.min(ht.tx.length,40)}
  const bf=S.shops[from],bt=S.shops[to];if(bf)bf.out[kind]=(bf.out[kind]||0)+amt;if(bt)bt.inn[kind]=(bt.inn[kind]||0)+amt;
  if(from==='outside')S.flow.in+=amt;if(to==='outside')S.flow.out+=amt;if(S.firms)for(const k of FIRMS){const n=EMPLOYERS[k].feeds[kind];if(n)S.firms[k].got+=amt*n/(kind==='supplies'&&S.dear||1)}
  if(who)S.ev.push({t:S.t,who,amt,kind,to});return amt;
}
// Moving money between someone's own pocket, savings and card is not income or spending.
function shift(S,h,amt){amt=Math.round(Math.min(amt,S.acct[h.id+'$']));if(amt>0){S.acct[h.id+'$']-=amt;S.acct[h.id]+=amt}}
function stash(S,h,amt){amt=Math.round(Math.min(amt,S.acct[h.id]));if(amt>0){S.acct[h.id]-=amt;S.acct[h.id+'$']+=amt}}
export const has=(S,h)=>S.acct[h.id]+S.acct[h.id+'$'], owes=h=>h.late.rent+h.late.bills+h.card+Object.values(h.friend).reduce((a,b)=>a+b,0);
// Who lives where only changes when a family moves in, so the lists are kept. Nobody may change one.
const HOMES=new WeakMap();
function family(S,h){let m=HOMES.get(S.people);if(!m||m.n!==S.people.length){m={n:S.people.length,of:new Map()};for(const p of S.people)m.of.has(p.hh)?m.of.get(p.hh).push(p):m.of.set(p.hh,[p]);HOMES.set(S.people,m)}return m.of.get(h.id)||[]}
const log=(S,p,text)=>{p.log.unshift({t:S.t,text});p.log.length=Math.min(p.log.length,14)};
function borrow(S,h,need,why){need=Math.ceil(need); // family and friends first, then the card
  const adult=family(S,h).find(p=>!p.child);
  for(const id of info[adult.id].pals){const f=S.hh[S.P[id]?.hh];if(!f||f===h||need<=0||S.P[id].child)continue;const spare=outlook(S,f)-9000,ask=Math.min(need,2500);
    if(spare>ask&&!(h.friend[f.id]>2500)&&S.acct[f.id+'$']>ask){S.acct[f.id+'$']-=ask;S.acct[h.id]+=ask;h.friend[f.id]=(h.friend[f.id]||0)+ask;need-=ask;log(S,adult,`Borrowed ${money(ask)} from ${S.P[id].name} for ${why}.`);log(S,S.P[id],`Lent ${adult.name} ${money(ask)} for ${why}.`);break}}
  const room=Math.min(need,h.limit-h.card);if(room>0){S.acct.bank-=room;S.acct[h.id]+=room;h.card+=room;log(S,adult,`Put ${money(room)} on the credit card for ${why}.`)}
}
const larderMoney=(S,h)=>Math.round(PRICE.food*S.shops.grocery.price*family(S,h).length*2);
function fund(S,h,amt){if(S.acct[h.id]<amt)shift(S,h,amt-S.acct[h.id]);return S.acct[h.id]>=amt}
function bill(S,h,to,amt,kind,why){
  if(!fund(S,h,amt))borrow(S,h,amt-S.acct[h.id],why);
  // The rent and the heating come first, and that is how cupboards end up bare. Any other bill can wait a few days sooner than supper can.
  const keep=kind==='rent'||why==='extra heating'?0:larderMoney(S,h),paid=pay(S,h.id,to,Math.max(0,Math.min(amt,S.acct[h.id]-(S.acct[h.id]>=amt+keep?0:keep))),kind);
  if(paid<amt){const slot=kind==='rent'?'rent':'bills';h.late[slot]+=amt-paid;h.lateSince??=S.t;const p=family(S,h).find(q=>!q.child);log(S,p,`Could not cover ${why}. ${money(amt-paid)} is now overdue.`)}
}
// A surge raises every price, the lights as well as the bread.
const utilNow=S=>Math.round(PRICE.util*(S.now.some(e=>e.k==='surge')?1.34:1)), healthNow=S=>Math.round(PRICE.health*(S.now.some(e=>e.k==='surge')?1.34:1));
const DEAR=.85; // snow or high prices keep some guests at home
const heating=S=>on(S,'winter')?1800:700;
const landlord=h=>h.own?'bank':h.let||'alma';
// What an extra hour is worth after tax, next to what it is worth at 10%. Families do this sum before they say yes to more work.
const worth=(S,p)=>(1-lastRate(S,p)/100)/.9;
// ---------- two shapes of tax ----------
// flat: the same rate on all pay. step: the first $15 a week is free, pay up to $50 is taxed at the chosen rate, and pay above that and rent income at a higher one.
const FREE=1500, HIGH=5000, OFFICE=1500; // step also takes more counting, so the council pays for an extra day in the tax office each season
export const topRate=r=>Math.min(2*r,50+r/2);
const weekTax=(g,shape,r)=>shape==='step'?(Math.max(0,Math.min(g,HIGH)-FREE)*r+Math.max(0,g-HIGH)*topRate(r))/100:g*r/100;
// What somebody usually earns in a week, before tax.
const weekly=(S,p)=>{const j=S.jobs[p.job];return j?earns(p,j)*daysIn(p,j):p.owns?S.shops[p.owns].draw/.9:info[p.id].gigs?gig(p)*3:0};
const lastRate=(S,p)=>{if(S.shape!=='step')return S.tax;const w=weekly(S,p);return w>HIGH?topRate(S.tax):w>FREE?S.tax:0};
const kept=(S,p)=>{if(S.shape!=='step')return 1-S.tax/100;const w=weekly(S,p);return w?1-weekTax(w,'step',S.tax)/w:1}; // the share of their pay they keep
// Tax on one payment. Late wages are taxed as if they had come week by week.
function taxDue(S,p,g,by){if(S.shape!=='step')return Math.round(g*S.tax/100);const w=by==='town'?weekly(S,p)||(POSTS[p.quit]?.pay||0)*5:0,n=w?Math.max(1,Math.round(g/w)):1,was=p.week||0;p.week=was+g/n;return Math.round(n*(weekTax(was+g/n,'step',S.tax)-weekTax(was,'step',S.tax)))}
const rentTax=(S,shape=S.shape,r=S.tax)=>shape==='step'?Math.round(Math.max(0,S.rentNet||0)*topRate(r)/100):0;
// What each home would pay in a season.
const townTax=(S,shape,r)=>homeTax(S,shape,r).reduce((n,x)=>n+x[1],0)+size(S).odd*r/100;
const homeTax=(S,shape,r)=>Object.values(S.hh).map(h=>[h,family(S,h).reduce((n,p)=>n+weekTax(weekly(S,p),shape,r)*4,0)+(h.id==='alma'?rentTax(S,shape,r):0)]);
// What a home with low, middle and top pay would pay in a season, and what the town would get. rent: what Alma would pay on her rent income. Whole cents.
export function taxOn(S,shape='flat',rate=S.tax){const L=homeTax(S,shape,rate),W=L.map(([h,t])=>[family(S,h).reduce((n,p)=>n+weekly(S,p),0),t]).filter(x=>x[0]>0).sort((a,b)=>a[0]-b[0]),at=q=>Math.round(W[Math.floor((W.length-1)*q)]?.[1]||0);return{low:at(.1),middle:at(.5),top:at(1),total:Math.round(townTax(S,shape,rate)),rent:rentTax(S,shape,rate)}}
const gig=p=>p.trained?1425:1250;
const earns=(p,j)=>Math.round(j.pay*(EMPLOYERS[j.by]||j.by==='clinicCo'?1+(p.skill||0):1)), away=j=>!!EMPLOYERS[j?.by]?.river;
const live18=S=>S.people.filter(p=>!p.child);
// ---------- programs: who is in, what it costs, and a running account ----------
const book=(S,k)=>S.led[k]??={cost:0,homes:{},missed:{},used:0,rows:[]};
function spend(S,k,to,amt,kind,h){amt=Math.round(amt);const over={need:1.12,strict:1.2}[S.prog[k].who]||1,all=Math.round(amt*over);if(bal(S,'town')<all){no(S,k,'tin');return 0}const L=book(S,k);pay(S,'town',to,amt,kind||k);gave(S,k,to,amt,h);if(all>amt)pay(S,'town','outside',all-amt,k);L.cost+=all;if(h){L.homes[h.id]=(L.homes[h.id]||0)+amt;L.used++}return amt}
// Forms put some people off. A few of them try again each year. Some never do.
const fills=(S,h)=>{for(let y=Math.floor(day(S)/YEAR);y>0;y--)if(rnd(S,'form',h.id,y)>.6)return true;return rnd(S,'form',h.id)>.3}, short=(S,h)=>outlook(S,h)<NEED;
export const LOW=12000; // "lower-paid" means less than $120 a season for each person at home
const perHead=(S,h)=>income(S,h)/Math.max(1,family(S,h).length);
function asks(S,k,h){if(fills(S,h)){const g=gone(S,'omarJ');return!g&&!lean(S,'omarJ')||rnd(S,'desk',k,h.id,Math.floor(day(S)/7))<(g?.3:.6)}const L=book(S,k);if(!L.missed[h.id]){const p=family(S,h).find(q=>!q.child);log(S,p,`Could get ${PROGRAMS[k].name.toLowerCase()}, but has not filled in the form.`)}L.missed[h.id]=(L.missed[h.id]||0)+1;return false}
export const rentOf=(S,h)=>{if(!h.rent||h.own)return h.rent;const c=S.prog.rent;return Math.round(h.rent*(h.offer?Math.min(S.rentIdx,.8):1)*(h.offer&&c?.who!=='all'?1:c?.who==='all'?Math.min(S.rentIdx,1)*(c.size===2?.88:.96)*(h.late0?S.shut?1.35:1.2:1):S.rentIdx))};
export function covers(S,kid,working){const c=S.prog.care;if(!c)return false;const h=S.hh[kid.hh];return c.who==='all'||c.who==='need'&&perHead(S,h)<LOW&&asks(S,'care',h)||c.who==='strict'&&!!working}
export function income(S,h){let n=h.support+family(S,h).reduce((s,p)=>s+(info[p.id].pension||0)+(p.benefit||0),0);for(const p of family(S,h)){const j=S.jobs[p.job];const k=kept(S,p);if(j)n+=earns(p,j)*daysIn(p,j)*4*k;if(info[p.id].gigs)n+=gig(p)*13*k;if(p.owns)n+=S.shops[p.owns].draw/.9*k*4;if(p.id==='alma')n+=S.rentNet-rentTax(S)}return n}
// What would be left just after next rent day if life carries on as expected.
export function outlook(S,h){
  const left=MONTH-dom(S),n=family(S,h).length;let due=rentOf(S,h)+PRICE.food*n*left+family(S,h).filter(p=>away(S.jobs[p.job])).length*(S.prog.fare?.who==='all'?0:34)*left*.7;
  if(on(S,'cold'))due+=heating(S)*Math.min(4,Math.ceil(left/7));if(dom(S)<8)due+=utilNow(S);if(dom(S)<15)due+=healthNow(S);if(dom(S)<20)due+=PRICE.clothes;
  return has(S,h)+income(S,h)*left/MONTH-due-h.late.rent-h.late.bills;
}
export const pressure=(S,h)=>1/(1+Math.exp((outlook(S,h)-1200)/1100));

// ---------- records for the shared goals ----------
// Only written here and read by goals.mjs and reach(). Nothing in the town ever looks at them, so they cannot change what happens.
// now: this season so far. last: the season before. all: the whole chapter. Maps are by person or by home. Saves from before these existed start counting when they are loaded.
const season0=()=>({miss:{},due:0,mind:0,tax:{},taxed:0,weeks:0,pay:{},got:{},wk:{},need:{},unmet:{},gap:{}});
const blank=S=>({from:S.t,now:season0(),last:null,all:{miss:{},due:0,mind:0,tax:{},need:{},unmet:{},gap:{},late:0,owed:0,asked:0,worn:0,work:0,live:0,cap:{},freeze:{},fair:{}},owed:{},no:{}});
const rec=S=>S.rec??=blank(S);
export const records=S=>S.rec||blank(S); // for reading: never adds anything to the town
const up=(o,k,n)=>{o[k]=(o[k]||0)+n}, total_=o=>Object.values(o).reduce((a,b)=>a+b,0);
function tally(S,k,id,n){const R=rec(S);up(R.now[k]??={},id,n);up(R.all[k]??={},id,n)}
const got=(S,k,h)=>up(rec(S).all[k],h.id,1);
// The last real payment of each kind, for following a dollar. paid: by person. gave: by program.
const wasPaid=(S,p,by,net,tax)=>{(rec(S).paid??={})[p.id]={by,net,tax,t:S.t}}, gave=(S,k,to,amt,h)=>{if(S.rec)(S.rec.gave??={})[k]={to,amt,h:h?.id||null,t:S.t}};
function suppers(S,kids,missed){const R=rec(S);R.now.due+=kids.length;R.all.due+=kids.length;if(missed)for(const p of kids)tally(S,'miss',p.id,1)}
const earned=(S,p,gross)=>up(rec(S).now.pay,p.id,Math.round(gross*kept(S,p)));
// Wages still owed once payday is over. A shift worked since then is not late yet.
function unpaid(S){const R=rec(S);R.owed={};for(const p of S.people)if(p.wage.town>0)R.owed[p.id]=p.wage.town;R.all.owed=Math.max(R.all.owed,total_(R.owed))}
export const inWork=(S,p)=>!p.child&&!!(S.jobs[p.job]||p.owns||info[p.id].gigs);
function weekDone(S){const R=rec(S).now;R.weeks++;R.taxed=total_(R.tax);for(const p of S.people)if(inWork(S,p)){up(R.got,p.id,R.pay[p.id]||0);up(R.wk,p.id,1)}R.pay={}}
function seasonDone(S){const R=rec(S);for(const id in R.now.wk){R.all.work+=R.now.wk[id];if(livesOn(S,S.P[id],R.now))R.all.live+=R.now.wk[id]}R.last=R.now;R.now=season0()}
// Everyone who gets asked to mind a child or sit with an older neighbor, busy this week or not.
// A family new in town only knows a couple of people. After a season the older neighbors know the children too.
// ---------- the neighbors' rota ----------
// A sheet on the hall door that asks the whole street, not only friends. fresh: how willing people are, 1 to start with. Every turn wears it down a little, and quiet days bring it back.
// One person runs it, and it goes badly when that person is worn out. Newcomers and people with few friends sign up less, and ask less.
const SHEET=400, FULL=.75, TURN=.02, BACK=.018, RUN=.05;
export const organizer=S=>S.people.find(p=>p.id===(S.runs||''))||['ruth','abe','mina','gus'].map(id=>S.P[id]).find(p=>p&&frail(p)<.2);
const known=(S,p)=>(p.company<.35?.55:1)*(S.hh[p.hh].late0&&day(S)-(S.hh[p.hh].from||0)<4*MONTH?.6:1);
const signs=(S,c,who)=>FULL*(c.fresh??1)*known(S,who)*((organizer(S)?.rest??0)<WORN?.5:1);
const circle=(S,k,name)=>S.people.filter(q=>!q.child&&q.age<=79&&frail(q)<.2).sort((a,b)=>rnd(S,'turn',name,a.id,day(S))-rnd(S,'turn',name,b.id,day(S)));
const took=(S,k,h)=>{const c=S.prog[k],L=book(S,k);c.fresh=Math.max(.15,(c.fresh??1)-TURN);L.homes[h.id]=(L.homes[h.id]||0)+1;L.used++};
function runRota(S,D){for(const k of['care','elder']){const c=S.prog[k];if(c?.who!=='rota')continue;const o=organizer(S);if(o){S.runs=o.id;if(D%7<5)tire(o,RUN)}if(D%28===3&&o)log(S,o,k==='care'?'Called around to fill the sign-up sheet for looking after children.':'Called around to fill the sign-up sheet for helping older neighbors.');const f=c.fresh??1;c.fresh=Math.min(1,f+BACK);if(f<.5&&!c.told){c.told=1;S.news.unshift({t:S.t,text:'There are gaps on the neighbors’ sign-up sheet. People are getting tired of it.'})}if(f>.8)c.told=0}}
const sitters=(S,kid)=>{const l=info[kid.id].help,h=S.hh[kid.hh];return h.late0&&day(S)-(h.from||0)>=MONTH?l.concat('len','abe','lena'):l};
export function helpers(S){const ids=new Set();for(const p of S.people){if(p.small)for(const id of sitters(S,p))if(S.P[id].age<=79)ids.add(id);if(frail(p))for(const id of info[p.id].pals.concat('jo','gus','omar')){const q=S.P[id];if(q&&q!==p&&!q.child&&frail(q)<.2)ids.add(id)}}return[...ids].map(id=>S.P[id])}
export const WORN=.36; // the line below which a card says "Worn out"
function evening(S){const R=rec(S).all;R.late+=Object.values(S.hh).filter(h=>h.rent&&!h.own&&h.late.rent>0).length;for(const p of helpers(S)){R.asked++;if(p.rest<WORN)R.worn++}}
// What a home needs for a season: rent, food at today's prices, bills, health and clothes, before any help and without surprises.
export const basics=(S,h)=>(h.own?h.rent:rentOf(S,h))+utilNow(S)+healthNow(S)+PRICE.clothes+PRICE.food*S.shops.grocery.price*MONTH*family(S,h).length;
// Pay after tax for a season, from what was really earned if R is a full season (a shopkeeper's good week is often the one after rent day). Otherwise from the job itself.
export function seasonPay(S,p,R){if(R?.wk[p.id]>=4)return Math.round(R.got[p.id]/R.wk[p.id]*4);const j=S.jobs[p.job],g=j?earns(p,j)*daysIn(p,j)*4:p.owns?S.shops[p.owns].draw/.9*4:info[p.id].gigs?gig(p)*13:0;return Math.round(g*kept(S,p))}
// A parent who has to pay someone to mind a child needs that much more.
const minding=(S,h,R)=>(R&&R===S.rec?.last?h.last?.spent.childcare:h.spent.childcare)||0;
export const livesOn=(S,p,R)=>seasonPay(S,p,R)>=(basics(S,S.hh[p.hh])+minding(S,S.hh[p.hh],R))/Math.max(1,family(S,S.hh[p.hh]).filter(q=>inWork(S,q)).length);
// Why a program helped nobody. On each day it could have, note what stood in the way: none (nobody of that kind lives here), who (they are here but do not qualify), form, tin (no money left), use (they qualify but did not need it).
const no=(S,k,why)=>up(rec(S).no[k]??={},S.prog[k].who+' '+why,1);
const ASKED={care:d=>d<5,cash:d=>d===0,train:(d,m)=>m===1,clinic:(d,m)=>m===15,center:d=>d===2,elder:()=>1,food:d=>d===0,fare:d=>d<5};
function barred(S,k){const c=S.prog[k],need=c.who==='need',strict=c.who==='strict',H=Object.values(S.hh),of=f=>H.filter(h=>family(S,h).some(f)),low=h=>perHead(S,h)<LOW,sh=h=>short(S,h);
  if(k==='food'&&c.who==='all')return'use';if(k==='train'){const a=live18(S).filter(p=>canTrain(S,p));return!a.length?'none':a.some(p=>fitsClass(S,c,p))?'use':'who'}
  const all={care:()=>of(p=>p.small),cash:()=>strict?of(p=>p.job||p.owns||p.seek&&!info[p.id].pension):H,clinic:()=>H,center:()=>of(p=>p.age<12),elder:()=>of(p=>frail(p)>0),food:()=>strict?of(p=>p.child&&p.age>4):H,fare:()=>of(p=>away(S.jobs[p.job]))}[k]();
  const fit=need?all.filter(k==='care'||k==='center'?low:k==='elder'?h=>perHead(S,h)<WELLOFF:k==='clinic'?h=>perHead(S,h)<PENSION:sh):!strict?all:all.filter({cash:h=>sh(h)&&(h.weeks||0)<8,center:h=>h.late.rent+h.late.bills>2000||family(S,h).some(p=>p.age<12&&p.well<.45),elder:h=>family(S,h).some(p=>frail(p)>.6||S.t/DAY-p.alone<GAP)}[k]||(()=>1));
  return!all.length?'none':!fit.length?'who':need&&k!=='center'&&!fit.some(h=>fills(S,h))?'form':'use'}
const WHY={
 care:{none:'There are no small children in town to look after.',who:'Every home with a small child earns more than the limit.',use:'No small child needed looking after while a parent was at work.'},
 cash:{who:'Every home had enough to get by, so nobody qualified.','strict who':'Nobody who works or is looking for work was short of money.'},
 jobs2:{none:'Nobody works at the hotel or for the three businesses any more.',who:'The hotel and the businesses had no quiet weeks, so they never needed the money.',wait:'None of them was quiet for long enough to ask for the money.',tried:'The money was paid, and still nobody could be promised their shifts.'},
 jobs:{none:'Nobody in town works at the hotel any more.',who:'The hotel had no quiet weeks, so it never needed the money.',wait:'The hotel was never quiet for long enough to ask for the money.',tried:'The hotel took the money and still could not promise anyone their shifts.'},
 train:{none:'Nobody was free to take a class.',who:'Nobody was paid little enough to qualify.','strict who':'Nobody who could take a class was out of work.'},
 rent:{who:'Every home that rents had enough for the rent.','strict who':'Nobody was behind on the rent.'},
 clinic:{who:'Every home had a good income, so nobody qualified.'},
 center:{none:'There are no children under twelve in town.','need shy':'The families it was for felt judged, and stayed away.','need use':'The families it was for felt judged, and stayed away.',who:'Every family with young children earns more than the limit.','strict who':'The school did not see any family in trouble.'},
 build:{who:'Rents are not high, so owners had no reason to build.',use:'Owners have not finished a home yet.'},
 elder:{none:'Nobody in town is old enough to need it yet.',who:'Everyone old enough had a good income, so nobody qualified.','strict who':'Everyone old enough could still manage at home.',use:'No older person has needed a hand so far.'},
 food:{none:'There are no children old enough for school lunches.',who:'Every home had enough for food, so nobody qualified.'},
 fare:{none:'Nobody in town takes the bus to work.',who:'Everyone who takes the bus had money to spare, so nobody qualified.','strict use':'Nobody who takes the bus was new to the job.'}
};
// Only for help that is money: the worth of a childcare room or a visit is not its price.
const LITTLE=1500;
function little(S,k,L){if(!L||!['cash','rent','clinic','food','fare'].includes(k))return null;const n=L.rows.filter((r,i)=>r.cost>(L.rows[i-1]?.cost||0)).length,H=Object.values(L.homes);if(!n||!H.length)return null;const each=total_(H)/H.length/n;
  return each<LITTLE?`It came to about $${Math.max(1,Math.round(each/100))} a season for each home it reached, so any change can be hard to see.`:null}
// Who a program would reach if it opened in the town as it stands today: a forecast, not a promise. It does not know who will skip a form, or what trouble is coming. No random draws, and it changes nothing.
// homes: household ids. people: the ones it is for (children for childcare, renters for rent). of: homes in town. k can also be 'tax', where who is ignored: the homes whose pay is taxed.
export function wouldReach(S,k,who){const H=Object.values(S.hh),need=who==='need',strict=who==='strict',low=h=>perHead(S,h)<LOW,rents=h=>h.rent&&!h.own,job=p=>S.jobs[p.job],old=p=>frail(p)>0,
    near=h=>outlook(S,h)<8000, // short now, or one bad month away from it
    grown=p=>!p.child,busy=p=>{const j=job(S.P[info[p.id].parent]);return j&&(away(j)||j.e*60>915)||S.P[info[p.id].parent].seek||info[info[p.id].parent].more};
  const pick=(f,g=()=>true)=>{const P=S.people.filter(p=>f(p)&&g(S.hh[p.hh])),on=new Set(P.map(p=>p.hh));return{homes:H.filter(h=>on.has(h.id)).map(h=>h.id),people:P.map(p=>p.id),of:H.length}};
  switch(k){
   case'care':return pick(p=>p.small&&busy(p)&&(!strict||!!job(S.P[info[p.id].parent])),h=>!need||low(h));
   case'cash':return pick(grown,h=>need?near(h):strict?near(h)&&family(S,h).some(p=>p.job||p.owns||p.seek&&!info[p.id].pension):true);
   case'jobs':return pick(p=>backed(S,job(p)));
   case'train':return pick(p=>grown(p)&&canTrain(S,p)&&fitsClass(S,{who},p));
   case'rent':return pick(grown,h=>rents(h)&&(need?outlook(S,h)-rentOf(S,h)<NEED:!strict||h.late.rent>0));
   case'build':{const all=pick(grown,rents);return{...all,people:pick(grown,h=>rents(h)&&(need?perHead(S,h)<LOW*1.3:!strict||family(S,h).some(p=>p.job&&!away(job(p))))).people}} // rents ease for every renter. people: who gets the first offers
   case'fair':return pick(p=>!p.owns); // shopkeepers are serving
   case'clinic':return pick(p=>!strict||p.child||p.age>65,h=>!need||perHead(S,h)<PENSION);
   case'center':return pick(p=>p.age<12&&(!strict||p.well<.45||owing(S.hh[p.hh])>2000),h=>!need||low(h));
   case'elder':return pick(p=>old(p)&&(!strict||frail(p)>.6||S.t/DAY-p.alone<GAP),h=>!need||perHead(S,h)<WELLOFF);
   case'food':return pick(p=>strict?p.child&&p.age>4:grown(p),h=>who==='all'?h.id!=='dot':!need||near(h));
   case'fare':return pick(p=>away(job(p))||grown(p)&&p.seek&&!p.job,h=>!need||near(h));
   case'tax':return pick(p=>inWork(S,p));
   default:return pick(()=>true)}}
// How many homes a program reached, how many could have had it but sent no form, and a plain sentence if it reached nobody.
// small: a plain sentence if it did reach homes, but what each one got in a season was so little that a change is hard to see. Otherwise null.
export function reach(S,k){const R=records(S),L=S.led[k],easier=k==='build'&&S.homes?Object.fromEntries(Object.values(S.hh).filter(h=>h.rent&&!h.own).map(h=>[h.id,1])):{},H={...L?.homes,...k==='rent'?R.all.cap:k==='food'?R.all.freeze:k==='fair'?R.all.fair:easier};
  const homes=Object.keys(H).length,missed=Object.keys(L?.missed||{}).filter(h=>!H[h]).length;if(homes)return{homes,missed,why:null,small:little(S,k,L)};
  const seen=R.no[k]||{},top=Object.keys(seen).sort((a,b)=>seen[b]-seen[a])[0]?.split(' '),why=!L&&!S.prog[k]?'The council has not tried this.':k==='build'&&(S.site||S.prog.build?.who!=='allow')?'The new homes are not finished yet.':Object.keys(seen).some(x=>x.endsWith(' tin'))?'The council did not have enough money left to pay for it.':missed?'The homes that could have had it did not send in the form.':top?.[1]==='form'?'The homes that could have had it did not send in the form.':top&&(WHY[S.big&&k==='jobs'?'jobs2':k]?.[top.join(' ')]||WHY[S.big&&k==='jobs'?'jobs2':k]?.[top[1]])||'Nobody has used it so far.';
  return{homes,missed,why,small:null}}

// ---------- setting up ----------
function person(p,S){return{id:p.id,name:p.name,age:p.age,hh:p.hh,child:p.age<18,small:p.age<8,job:p.job||null,owns:p.owns||null,seek:!!p.seek,energy:.85,company:.6,fun:.6,rest:.7,mode:'at',at:S.hh[p.hh].home,spot:null,act:null,plan:[],wage:{},log:[],guard:p.age<8?p.parent:null,rel:.8,benefit:0,skill:0,well:.55,shifts:0}}
function home(S,h){S.acct[h.id]=h.cash;S.acct[h.id+'$']=h.saved;S.hh[h.id]={id:h.id,home:h.home,rent:h.rent,own:h.own,card:h.card,support:h.support||0,limit:h.saved>20000?14000:4500,...h.let?{let:h.let}:{},late:{rent:0,bills:0},friend:{},earned:{},spent:{},tx:[],food:0,last:null,health:.5}}
const index=S=>Object.defineProperty(S,'P',{value:Object.fromEntries(S.people.map(p=>[p.id,p])),enumerable:false,configurable:true,writable:true});
// A family joins a running town. The money they bring comes from outside, so the books still balance.
export function join(S,hh){const h=HOUSES.find(x=>x.id===hh);if(S.hh[hh])return;home(S,h);S.acct.outside-=h.cash+h.saved;for(const p of PEOPLE)if(p.hh===hh)S.people.push(person(p,S));index(S);S.hh[hh].food=family(S,S.hh[hh]).length*2.2;S.hh[hh].late0=1;S.hh[hh].from=day(S)}
export function create(seed=1,big=0){
  const Z=SIZE[big?48:24],S={seed,t:-TICK,acct:{outside:0,bank:0,town:26400,hotel:0,clinicCo:0,works:0,...big?Object.fromEntries(FIRMS.map(k=>[k,0])):{}},open:['outside','bank','hotel','clinicCo','works',...big?FIRMS:[]],people:[],hh:{},shops:{},jobs:JSON.parse(JSON.stringify(big?POSTS:JOBS)),openings:[],flow:{in:0,out:0},ev:[],news:[],tax:10,prog:{},led:{},now:[],queue:[],random:true,grant:Z.grant,first:0,rentIdx:1,wear:0,cap:Z.cap,mark:{},sum:{hungry:0,behind:0,shifts:0,missed:0,care:0,sales:0,rest:0,company:0,days:0,unmet:0,oops:0,sick:0},econ:1,rentNet:9000,months:[],stats:{care:0,shifts:0,missed:0,skipped:0}};
  if(big){S.big=1;S.firms=Object.fromEntries(FIRMS.map(k=>[k,{got:0,w:[],run:1,dull:0}]))}
  for(const h of big?[...HOUSES,...HOMES2]:HOUSES)if(!h.later)home(S,h);
  for(const p of big?[...PEOPLE,...NEIGHBORS]:PEOPLE)if(!p.later)S.people.push(person(p,S));
  const card_=([by,i])=>{const{odds,...job}=EMPLOYERS[by].kinds[i];return{by,...job,days:[...job.days]}};for(const o of Z.open)S.openings.push({id:'o'+o[0],at:0,job:card_(o)});for(const id in Z.begin)S.people.find(p=>p.id===id).hired={job:card_(Z.begin[id]),at:0};
  S.acct.alma+=0;for(const k in SHOPS){S.acct[k]=SHOPS[k].cash;S.shops[k]={id:k,price:1,stock:hillOf(S,k)*1.6,inn:{},out:{},lost:0,sold:0,today:0,draw:k==='books'?3000:5200,help:0,hist:[],bad:0}}
  index(S);
  for(const h of Object.values(S.hh))h.food=family(S,h).length*2.2;
  S.total=total(S);step(S);return S;
}
export const total=S=>Object.values(S.acct).reduce((a,b)=>a+b,0);
export function copy(S){const C=JSON.parse(JSON.stringify(S));index(C);moveOut(C);return C}
// In older saves the shopkeepers lived in their shops. They move to their own homes when the save is opened.
function moveOut(S){for(const h of Object.values(S.hh))if(SHOPS[h.home]){const old=h.home,now=HOUSES.find(x=>x.id===h.id);h.home=now.home;h.own=now.own;for(const p of family(S,h))if(p.mode==='at'&&p.at===old&&['sleep','home'].includes(p.act?.k)){p.at=h.home;p.spot=null}}}

// ---------- the day's commitments ----------
const closed=(S,k)=>SHOPS[k].shut.includes(dow(S))||!!S.shops[k].rest?.includes(dow(S)); // rest: days an owner who has enough no longer opens
const isOpen=(S,k,m=mins(S))=>!closed(S,k)&&m>=SHOPS[k].open[0]*60&&m<SHOPS[k].open[1]*60&&!napping(S,m);
export const on=(S,k)=>S.now.some(e=>e.k===k)||k==='slow'&&S.now.some(e=>e.k==='slump')||k==='cold'&&S.now.some(e=>e.k==='winter')||k==='prices'&&S.now.some(e=>e.k==='surge');
// In a hard winter the bus cannot get out some mornings.
const SNOW=.25, stuck=S=>on(S,'bridge')||on(S,'winter')&&rnd(S,'snow',day(S))<SNOW;
export const buses=S=>stuck(S)||gone(S,'waltJ')?[]:dow(S)<5?BUS[0]:dow(S)===5&&!lean(S,'waltJ')?BUS[1]:[];
function hotelTrip(S,s,e,job,pay){const B=buses(S),dep=[...B].reverse().find(b=>b+30<=s),back=B.find(b=>b-30>=e);return dep===undefined||back===undefined?null:{k:'hotel',place:'stop',t0:dep-5,dep,arr:dep+30,end:e,back,job,pay}}
// Builders are at one site a day, together. Parcels go somewhere else for everybody.
const siteOf=(S,j)=>{const l=EMPLOYERS[j.by]?.sites;return l?l[rnd(S,'site',j.by,j.by==='delivery'?j.title:'',day(S))*l.length|0]:j.at};
function workdays(S){const d=dow(S),out={};for(const p of S.people){const j=S.jobs[p.job];if(j&&j.days.includes(d)&&!(j.cut===d)&&!p.out&&!(p.lean&&d===4&&!j.drive)&&!(S.shops[j.by]&&closed(S,j.by))){out[p.id]=away(j)?hotelTrip(S,j.s*60,j.e*60,p.job,j.pay):{k:'work',place:siteOf(S,j),t0:j.s*60,t1:j.e*60,job:p.job,pay:j.pay}}
  if(p.owns&&!closed(S,p.owns)){const[o,c]=SHOPS[p.owns].open;out[p.id]={k:'own',place:p.owns,t0:o*60-(p.owns==='bakery'?90:20),t1:c*60+15}}
  if(info[p.id].gigs&&d<5&&rnd(S,'gig',day(S))<.7*S.econ){const where=['grocery','bakery','hall','flats','books','school'][rnd(S,'gigat',day(S))*6|0];out[p.id]={k:'work',place:where,t0:540,t1:930,pay:gig(p),gig:1,job:'gig'}}}
  return out}
function place(S,kid){if(S.prog.care){spend(S,'care','outside',S.prog.care.size===2?70:35,'care',S.hh[kid.hh]);kid.room=day(S)}}
function findCare(S,kid,from,to,work){ // who can look after this child, and at what price
  const K=info[kid.id],par=S.P[K.parent],h=S.hh[kid.hh],tried=[];
  if(covers(S,kid,1))return{by:'school',cost:S.prog.care.size===1?100:0,pub:1};
  const c=S.prog.care;if(c?.who==='rota'&&rnd(S,'sheet',kid.id,day(S))<signs(S,c,par)){const a=circle(S,'care',kid.id).find(q=>q!==par&&q.rest>.45&&(q.minded||0)<2&&!S.people.some(k=>k.small&&info[k.id].parent===q.id)&&(!work[q.id]||(work[q.id].t1||work[q.id].back)+30<=from||work[q.id].t0-60>=to));if(a){took(S,'care',h);return{by:a.id,cost:0}}}
  for(const id of sitters(S,kid)){const a=S.P[id],w=work[id],free=!w||(w.t1||w.back)+30<=from||w.t0-60>=to;
    if(!free){tried.push(a.name+' is working');continue} if(a.rest<.42){tried.push(a.name+' is worn out');continue}
    const nearby=S.hh[a.hh].home===h.home;if(a.age>79){tried.push(a.name+' cannot manage it now');continue}if(rnd(S,'mind',id,day(S))<(nearby?.82:.45)*(dow(S)===5?.4:1)*(1-(a.minded||0)*.2))return{by:id,cost:0};tried.push(a.name+' has plans')}
  const fee=PRICE.aftercare*(schoolDay(S)?1:2);if(dow(S)<5)if(has(S,h)>=fee+200||(work[K.parent]?.pay||0)>=900)return{by:'school',cost:fee,note:'Paid after-school care'};
  tally(S,'gap',kid.id,1);return{by:null,tried};
}
function freeBus(S,p){const f=S.prog.fare,h=S.hh[p.hh];return!!f&&bal(S,'town')>0&&(f.who==='all'||f.who==='need'&&short(S,h)&&asks(S,'fare',h)||f.who==='strict'&&(p.shifts<12||!p.job))}
// Being across the river is how people hear of jobs before a card goes up.
function heard(S,p){const D=day(S),K=EMPLOYERS.hotel;if(p.hired||p.off>D||S.people.filter(q=>S.jobs[q.job]?.by==='hotel'||q.hired?.job.by==='hotel').length>=Math.min(S.cap,size(S).want.hotel)||S.econ<.93||rnd(S,'heard',p.id,D)>.12)return;const{odds,...job}=K.kinds[0];log(S,p,'Heard about a job while working across the river.');S.openings.push({id:'q'+D+p.id,at:D,pick:D+2,apps:[p.id],job:{by:'hotel',...job,days:[...job.days]}})}
function planDay(S){
  const d=dow(S),work=workdays(S),school=schoolDay(S);S.duty=work;
  if(d===5){ // Saturday hotel shifts are offered by phone the night before
    const promised={},slots=[[8*60+60,14*60,(S.econ<.9?1:3)*size(S).saturday]];
    const want=S.people.filter(p=>!p.child&&!work[p.id]&&!p.owns&&!info[p.id].pension&&!p.study&&(p.seek||outlook(S,S.hh[p.hh])<12500*worth(S,p))&&(worth(S,p)>=.88||rnd(S,'bother',p.id,day(S))<worth(S,p))),first=p=>p.rel+(S.jobs[p.job]?.by==='hotel'?.6:p.seek?.15:0)+rnd(S,'sat',p.id,day(S))*.5;want.sort((a,b)=>first(b)-first(a)); // its own staff hear about it first
    for(const[s,e,n]of slots){let k=n;for(const p of want){if(!k)break;if(work[p.id]||promised[p.id])continue;const trip=hotelTrip(S,s,e,'sat',Math.round(135*(e-s)/60));if(!trip||p.rest<.3)continue;const kid=S.people.find(c=>c.small&&info[c.id].parent===p.id);
      if(kid){const c=findCare(S,kid,s-90,e+60,work);if(!c.by){log(S,p,`Turned down a Saturday shift: nobody to watch ${kid.name} (${c.tried.join(', ')}).`);S.stats.missed++;S.sum.missed++;continue}trip.care=c;if(c.cost)bill(S,S.hh[p.hh],c.pub?'town':'outside',c.cost,'childcare','Saturday childcare');if(c.pub)place(S,kid);else promised[c.by]=1}
      work[p.id]=trip;k--;log(S,p,`Took a Saturday hotel shift for ${money(trip.pay)}.`)}}
  }
  // Out of work: ask around across the river for a day's pay. Every trip costs a fare and may come to nothing, so people who ride free go more often, and so do people who have been looking for a month.
  if(school)for(const p of live18(S)){if(!(p.seek&&!p.job||p.out)||p.owns||info[p.id].pension||p.rest<.3||rnd(S,'day',p.id,day(S))>=(p.out||freeBus(S,p)?.5:day(S)-(p.look||0)>MONTH?.3:.18)*Math.min(1,worth(S,p)*1.1)*clamp((S.econ-.6)*2.5))continue;const trip=hotelTrip(S,540,840,'sat',675);if(trip&&!work[p.id]){trip.day=1;work[p.id]=trip;log(S,p,`Found a day's work across the river for ${money(trip.pay)}.`);heard(S,p)}}
  for(const p of S.people){p.plan=[];if(p.child&&!p.small&&school)p.plan.push({k:'school',place:'school',t0:510,t1:900})}
  for(const kid of S.people.filter(p=>p.small)){const open=schoolDay(S),school=open&&(kid.age>=5||!!work[S.P[info[kid.id].parent].id]);
    const par=S.P[info[kid.id].parent];let w=work[par.id];const hand=(by,t)=>{const place=by==='school'?'school':S.hh[S.P[by].hh].home;par.plan.push({k:'drop',kid:kid.id,to:by,place,t0:t});if(by!=='school'){S.P[by].plan.push({k:'be',place,t0:t-10,t1:t+20,label:`Waiting for ${kid.name}`});S.P[by].minded=(S.P[by].minded||0)+1;log(S,S.P[by],`Said yes to looking after ${kid.name}.`)}};
    if(d<5&&!open&&w&&!w.care){const c=findCare(S,kid,w.t0-90,(w.back||w.t1)+60,work); // no school today, but there is still work
      if(!c.by){delete work[par.id];w=null;log(S,par,`Missed work: the school was closed and nobody could take ${kid.name}.`);S.stats.missed++;S.sum.missed++;par.rel=clamp(par.rel-.02)}
      else{w.care=c;if(c.cost)bill(S,S.hh[kid.hh],c.pub?'town':'outside',c.cost,'childcare','a day of childcare');if(c.pub)place(S,kid);log(S,par,`The school was closed. ${c.by==='school'?'Paid for a day of childcare':S.P[c.by].name+' had '+kid.name+' for the day'}.`)}}
    if(school){
      let after=null;const back=w?(w.back||w.t1):0;
      if(w&&back+travel(w.back?'stop':w.place,'school',par)>900+15){after=findCare(S,kid,900,back+40,work);
        if(!after.by){delete work[par.id];w=null;log(S,par,`Missed work: no after-school care for ${kid.name} (${after.tried.join(', ')}).`);S.stats.missed++;S.sum.missed++;par.rel=clamp(par.rel-.04);after=null}}
      hand('school',w?Math.min(495,w.t0-travel('school',w.place,par)-5):495);
      if(!after)par.plan.push({k:'collect',kid:kid.id,place:'school',t0:900});
      else{if(after.by!=='school'){S.P[after.by].plan.push({k:'collect',kid:kid.id,place:'school',t0:900,favor:par.id});S.P[after.by].minded=(S.P[after.by].minded||0)+1;log(S,par,`${S.P[after.by].name} is picking up ${kid.name} from school.`)}
        else{if(after.cost)bill(S,S.hh[kid.hh],after.pub?'town':'outside',after.cost,'childcare','after-school care');if(after.pub)place(S,kid);else log(S,par,`Paid ${money(after.cost)} for after-school care.`)}
        par.plan.push({k:'collect',kid:kid.id,place:'school',t0:back,first:after.by==='school'?1:0})}
    }else if(w?.care){hand(w.care.by,w.t0-travel(w.care.by==='school'?'school':S.hh[S.P[w.care.by].hh].home,w.place,par)-10);par.plan.push({k:'collect',kid:kid.id,place:'school',t0:w.back||w.t1})}
  }
  for(const id in work)if(work[id])S.P[id].plan.push(work[id]);
  for(const p of S.people)p.plan.sort((a,b)=>a.t0-b.t0||(b.first||0)-(a.first||0)); // whoever is still at the school comes before whoever is with a friend
}

// ---------- a new day ----------
const MEND=.3; // in the bigger town, of what is put aside, this much goes on mending and painting the house first. It is a good part of the building firm's work
const TREAT=.25; // of what a comfortable home puts aside each season, this much goes on something nice from the shops in town. The rest is savings
function newDay(S){
  const d=dow(S),D=day(S),m=dom(S);
  if(m===0&&D>0)closeMonth(S);
  if(m===0&&S.grant>0)pay(S,'outside','town',S.grant,'grant');
  if(m===0)repay(S);if(m===0&&S.shape==='step')pay(S,'town','outside',Math.min(OFFICE,bal(S,'town')),'tax office');
  if(D%YEAR===0&&D>0)birthdays(S);
  happen(S,D,m);programs(S,d,m,D);runRota(S,D);wildDay(S,D,d);elders(S,D);if(d===0)stretch(S,D);
  if(D%YEAR===0)for(const h of Object.values(S.hh))h.weeks=0;
  if(d===0&&on(S,'cold'))for(const h of Object.values(S.hh))bill(S,h,'outside',heating(S),'bills','extra heating');
  if(d===0){S.econ=clamp(1+(S.econ-1)*.86+(rnd(S,'econ',D)-.5)*.2,.74,1.22);if(on(S,'slow'))S.econ=Math.min(S.econ,.8);if(on(S,'winter')||on(S,'surge'))S.econ=Math.min(S.econ,DEAR);if(on(S,'busy'))S.econ=Math.max(S.econ,1.16);for(const p of S.people)p.minded=0;hotelWeek(S)}
  for(const h of Object.values(S.hh)){
    if(m===0){
      if(h.support)pay(S,'outside',h.id,h.support,'support');
      for(const p of family(S,h)){if(info[p.id].pension)pay(S,'outside',h.id,info[p.id].pension,'pension');if(p.benefit){pay(S,'outside',h.id,p.benefit,'support');if(--p.weeks<=0)p.benefit=0}}
      if(h.card){const i=Math.round(h.card*.017);h.card+=i;h.interest=(h.interest||0)+i}
      if(h.rent)rentDay(S,h)}
    if(m===8)bill(S,h,'outside',utilNow(S),'bills','the utilities');
    if(m===15){const c=S.prog.clinic,old=family(S,h).some(p=>p.age>65||p.child),yes=c&&(c.who==='all'||c.who==='need'&&perHead(S,h)<PENSION&&asks(S,'clinic',h)||c.who==='strict'&&old),help=yes?spend(S,'clinic','outside',c.size*1000,'clinic',h):0;h.health=clamp(h.health+(help?.05*c.size:-.02));bill(S,h,'outside',healthNow(S)-help,'health','health costs')}
    if(m===22&&outlook(S,h)>14000){const all=Math.min((outlook(S,h)-10000)*.3,Math.max(0,has(S,h)-6000)),a=all*(1-TREAT);h.nice=Math.round(all*TREAT);if(fund(S,h,a)){const mend=S.big?pay(S,h.id,'outside',a*MEND,'repairs'):0;h.pot=(h.pot||0)+pay(S,h.id,'outside',a-mend,'pension saving')}}
    if(D>3&&rnd(S,'oops',h.id,D)<.013*(1.6-1.2*h.health)*(h.home==='flats'||h.home==='row'?1+S.wear:1)){S.sum.oops++;const a=1500+rnd(S,'oops$',h.id,D)*3500,[why,kind]=[['a dentist visit','health'],['a broken boiler','repairs'],['a new pair of glasses','health'],['a leaking roof','repairs'],['a family emergency','emergency']][rnd(S,'oops?',h.id,D)*5|0],q=family(S,h).find(z=>!z.child);log(S,q,`Unexpected bill: ${money(a)} for ${why}.`);bill(S,h,'outside',Math.round(a),kind,why)}
    if(m===20){const c=PRICE.clothes;if(pressure(S,h)<.6&&fund(S,h,c))pay(S,h.id,'outside',c,'clothes')}
  }
  if(m===0){if(S.built)pay(S,'outside','alma',S.built*Math.round(NEWRENT*S.rentIdx),'rent');const T=Object.values(S.hh).filter(h=>h.rent&&!h.own&&!h.let),rent=T.reduce((s,h)=>s+rentOf(S,h),0)+(S.built||0)*Math.round(NEWRENT*S.rentIdx),need=Math.round(T.reduce((s,h)=>s+h.rent,0)*.85),thin=rent<need*1.1;let up=Math.min(thin?Math.round(need*.88):need,bal(S,'alma')+bal(S,'alma$'));const due=Math.max(0,Math.min(rentTax({...S,rentNet:rent-up}),bal(S,'alma')+bal(S,'alma$')-up)),skimp=Math.min(up,Math.round(due*.6));up-=skimp;S.rentNet=rent-up;S.wear=clamp(S.wear+(thin?.09:-.06)+(need?skimp/need*.5:0),0,1.2);if(due>0){fund(S,S.hh.alma,due);pay(S,'alma','town',due,'tax');tally(S,'tax','alma',due)}const cap=S.prog.rent;if(!S.shut&&cap?.who==='all'&&cap.size===2&&D-cap.since>YEAR&&S.wear>.3){S.shut=1;S.news.unshift({t:S.t,text:'One of Alma’s apartments is closed until it is repaired. New families will pay more, or wait.'});log(S,S.P.alma,'Closed one apartment. Fixing it would cost more than the rent brings in.')}else if(S.shut&&S.wear<.2){S.shut=0;S.news.unshift({t:S.t,text:'The empty apartment has been repaired, and is for rent again.'})}
    if(thin&&S.wear>.3&&S.wear<.42){log(S,S.P.alma,'Put off repairs at the apartments. The rents do not cover them.');S.news.unshift({t:S.t,text:'Alma’s apartments need repairs. Alma says the rents do not cover them.'})}fund(S,S.hh.alma,up);pay(S,'alma','bank',up,'upkeep')
    for(const k in S.shops){const b=S.shops[k];for(const[a,n]of[[SHOPS[k].rent,'rent'],[SHOPS[k].util,'bills']]){topUp(S,k,a);const paid=pay(S,k,'outside',Math.min(a,bal(S,k)),n);if(paid<a){b.owed=(b.owed||0)+a-paid;S.news.unshift({t:S.t,text:`${SHOPS[k].name} is ${money(a-paid)} behind on ${n}.`})}}}}
  if(d<5&&stuck(S))for(const p of S.people){const j=S.jobs[p.job];if(away(j)&&j.days.includes(d)){S.stats.missed++;S.sum.missed++;log(S,p,on(S,'bridge')?'No bus, so no shift and no pay.':'Snowed in. No bus, so no shift and no pay.')}}
  for(const h of Object.values(S.hh))h.shopper=null;for(const p of S.people)p.did={};for(const k in S.shops)order(S,k);
  if(d<5&&!schoolDay(S))for(const p of S.people)if(p.child)p.well=clamp(p.well-.003); // a day of lessons lost
  hire(S);planDay(S);
}
function topUp(S,k,need){const h=S.hh[S.P[SHOPS[k].owner].hh],gap=need-bal(S,k);if(gap>0&&has(S,h)>gap+3000){fund(S,h,gap);S.acct[h.id]-=gap;S.acct[k]+=gap;S.shops[k].draw=Math.max(0,S.shops[k].draw-gap/4);log(S,S.P[SHOPS[k].owner],`Put ${money(gap)} of their own money into the shop.`)}}
// Pressures are announced up to two weeks ahead, then start.
const FOODS=['grocery','diner','bakery'], frozen=S=>S.prog.food?.who==='all';
export function strike(S,k,D=day(S)){
  if(k==='family'&&S.shut&&!S.hh.rosa&&!S.waited){S.waited=1;S.queue.push({k,at:D+2*MONTH});S.news.unshift({t:S.t,text:'A family wanted to move here, but the only empty apartment is closed for repairs. They are waiting.'});return}
  const e={k,to:D+EVENTS[k].days,at:D};S.now.push(e);S.month1=k;S.news.unshift({t:S.t,text:`${EVENTS[k].name}. ${EVENTS[k].what}`});
  if(k==='prices'||k==='surge')dearer(S,k==='surge'?1.34:1.25);
  if(k==='pipe')for(const h of Object.values(S.hh))if(h.home==='flats'&&h.id!=='alma')bill(S,h,'outside',1400,'repairs','the burst pipe');
  if(k==='rents')S.rentIdx=Math.round(S.rentIdx*133)/100;if(k==='family')join(S,'rosa');if(k==='squeeze')S.grant-=9000;
  if(k==='closing'){const left=size(S).left;S.cap=left;S.works=1;const staff=S.people.filter(p=>S.jobs[p.job]?.by==='hotel').sort((a,b)=>b.rel-a.rel);for(const p of staff.slice(left)){if(S.prog.jobs){p.held=1;log(S,p,'Their department has closed. The council is paying to keep the job.')}else laidOff(S,p,'The hotel closed their department for good.')}}}
function dearer(S,f){S.dear=f;if(!frozen(S))for(const s of FOODS)S.shops[s].price*=f}
function cheaper(S){if(!S.dear)return;if(!frozen(S))for(const s of FOODS)S.shops[s].price=Math.round(S.shops[s].price/S.dear*100)/100;S.dear=0}
export const coming=S=>S.queue.filter(q=>q.at-day(S)<=14&&q.at>day(S));
function happen(S,D,m){
  if(m===0&&S.random){const keys=SMALL.filter(k=>k!==S.month1);if(rnd(S,'any',D)<.75)S.queue.push({k:keys[rnd(S,'event',D)*keys.length|0],at:D+7})}
  for(const e of[...S.now])if(D>=e.to){S.now.splice(S.now.indexOf(e),1);if(EVENTS[e.k].days>1)S.news.unshift({t:S.t,text:`It is over: ${EVENTS[e.k].name.toLowerCase()}.`});if(e.k==='prices'||e.k==='surge')cheaper(S)}
  for(const q of[...S.queue])if(D>=q.at){S.queue.splice(S.queue.indexOf(q),1);if((q.k==='prices'||q.k==='surge')&&S.dear)continue;strike(S,q.k,D)}}
// ---------- what the council's programs do each day ----------
// Aimed programs run a smaller room with fewer staff.
const fixed=(S,k,c)=>c.who==='rota'?SHEET:Math.round(PROGRAMS[k].fix[(c.size||1)-1]*size(S).fix*(k==='build'||k==='elder'?1:{need:.8,strict:.65}[c.who]||1));
// ---------- silly laws ----------
// One at a time, never needed for a goal. The council pays for each as it happens, and each does some good and some harm. S.wild: the one running. S.wilds: every one so far.
const law=(S,k)=>S.wild?.k===k, NAP=.13, PLATE=.007, SLOW=.82, LATE=60, DANCED=.05; // what an hour's nap gives back, what each plate takes out of Dot, how fast a line of singers moves, how much later people go to bed after a party, and how much each hour of one takes out of them
const napping=(S,m)=>law(S,'nap')&&m>=840&&m<900, partying=S=>law(S,'party')&&dow(S)===4&&!on(S,'cold'), song=S=>law(S,'sing')?{dur:30,sing:1,fun:.12}:{};
function silly(S,to,amt,kind,h){const w=S.wilds.at(-1);if(bal(S,'town')<amt){if(!w.short){w.short=1;S.news.unshift({t:S.t,text:`The council could not pay for this: ${WILD[w.k].name.toLowerCase()}.`})}return 0}
  pay(S,'town',to,amt,kind);gave(S,'wild',to,amt,h);w.cost+=amt;w.used++;if(h)w.homes[h.id]=(w.homes[h.id]||0)+1;return amt}
const WEEKLY={nap:1,noschool:2,party:4}; // the day of the week each is paid for
function wildDay(S,D,d){if(!S.wild)return;const k=S.wild.k;if(D>=S.wild.to){delete S.wild;S.news.unshift({t:S.t,text:`It is over: ${WILD[k].name.toLowerCase()}.`});return}
  if(WEEKLY[k]===d){const ok=silly(S,'outside',WILD[k].each,'wild');if(k==='noschool'&&ok)for(const p of S.people)if(p.child){p.fun=clamp(p.fun+.3);p.company=clamp(p.company+.3)}}}
const meets=S=>(S.every||1)*MONTH, until=S=>Math.min(day(S)+MONTH,day(S)-day(S)%meets(S)+meets(S));
// The one on offer at this meeting. Every law that fits the town comes round once before any comes back: nothing outdoors in a cold snap, and no pajama days once the children have grown.
export function wild(S){const D=day(S),n=D/meets(S)-1;if(!S.every||!D||n%1)return null;
  const wet=on(S,'cold')||coming(S).some(e=>e.k==='cold'||e.k==='winter'),last=(S.wilds||[]).filter(w=>w.at<D).at(-1)?.k,all=Object.keys(WILD).filter(k=>!WILD[k].kids||S.people.some(p=>p.small)),
    mix=c=>[...all].sort((a,b)=>rnd(S,'wild',c,a)-rnd(S,'wild',c,b)),turn=n=>{const c=Math.floor(n/all.length),l=mix(c);if(c&&mix(c-1).at(-1)===l[0])l.push(...l.splice(0,1));return l[n%all.length]};
  // In the cold, an indoor law stands in: the one that has waited longest.
  let k=turn(n);if(wet&&WILD[k].out||k===last){const ago=q=>{let i=1;while(i<=n&&turn(n-i)!==q)i++;return i};k=all.filter(q=>!(wet&&WILD[q].out)&&q!==last).sort((a,b)=>ago(b)-ago(a)||rnd(S,'wild',n,a)-rnd(S,'wild',n,b))[0]}
  return{id:k,cost:wildCost(S,k),until:until(S)}}
export function wildCost(S,k){const n=S.people.length,w=WILD[k];return Math.round(k==='pancakes'?S.people.filter(p=>p.hh!=='dot'&&S.jobs[p.job]?.by!=='diner').length*PLATES*4*w.each*S.shops.diner.price:k==='sing'?n*PRICE.food*S.shops.grocery.price*MONTH*w.each:w.each*4)}
const PLATES=.8; // of the people who could come on a Saturday, how many do
export const wildSpent=S=>(S.wilds||[]).reduce((n,w)=>n+w.cost,0);
function setWild(S,k){if(k&&!WILD[k])throw Error('No silly law called '+k);const D=day(S),w=S.wilds?.at(-1);delete S.wild;if(w&&w.at===D&&!w.cost){S.wilds.pop();if(!S.wilds.length)delete S.wilds}else if(w&&w.to>D)w.to=D;
  if(k){const to=until(S);S.wild={k,at:D,to};(S.wilds??=[]).push({k,at:D,to,cost:0,used:0,homes:{},short:0})}}
// ---------- follow a dollar ----------
// Real payments in the order they were made: somebody's pay, the tax on it, what the council paid next, and where that person spent it. No random draws that anything else shares, and it changes nothing.
const SPOT={care:'school',train:'school',center:'school',clinic:'clinic',fare:'stop',fair:'park',build:'hall',jobs:'stop',food:'school',wild:'park'}, WORKAT={hotel:'stop',works:'stop',clinicCo:'clinic',workshop:'stop',building:'hall',delivery:'grocery'};
export function dollar(S){const R=records(S),P=S.people.filter(p=>R.paid?.[p.id]?.t>S.t-14*DAY),pick=(l,k)=>l[rnd(S,'dollar',k,Math.floor(day(S)/7))*l.length|0],own=P.filter(p=>R.paid[p.id].by!=='town'),taxed=S.tax>0?own.filter(p=>R.paid[p.id].tax>0):[];
  const spot_=(p,by)=>S.shops[by]?by:by==='town'?S.jobs[p.job]?.at||'hall':WORKAT[by]||S.hh[p.hh].home;
  const wage=p=>{const x=R.paid[p.id];return{from:x.by,to:p.hh,what:p.owns===x.by?'shop':'wages',cents:x.net,place:spot_(p,x.by),who:p.id,t:x.t}};
  const spent=(h,t)=>{const x=h.tx.filter(x=>x.from===h.id&&S.shops[x.to]&&x.t>=t).sort((a,b)=>b.amt-a.amt||a.t-b.t)[0];return x?[{from:h.id,to:x.to,what:x.kind,cents:x.amt,place:x.to,who:x.who||null,t:x.t}]:[]};
  if(!own.length)return[];if(!taxed.length){const l=own.filter(p=>spent(S.hh[p.hh],R.paid[p.id].t).length),p=pick(l.length?l:own,'who');return[wage(p),...spent(S.hh[p.hh],R.paid[p.id].t)]}
  const after=p=>{const x=R.paid[p.id];return[...P.filter(q=>R.paid[q.id].by==='town'&&q.hh!==p.hh&&R.paid[q.id].t>=x.t).map(q=>()=>[{...wage(q),what:'wages'},...spent(S.hh[q.hh],R.paid[q.id].t)]),
    ...Object.entries(R.gave||{}).filter(([k,g])=>g.t>=x.t&&(k==='wild'||S.prog[k])).map(([k,g])=>()=>{const h=S.hh[g.to],at=S.hh[g.h];return[{from:'town',to:g.to,what:k,cents:g.amt,place:S.shops[g.to]?g.to:h?h.home:k==='elder'&&at?at.home:SPOT[k]||'hall',who:h||at?family(S,h||at).find(q=>!q.child)?.id||null:null,t:g.t},...h?spent(h,g.t):[]]})]};
  const went=taxed.filter(p=>after(p).length),p=pick(went.length?went:taxed,'who'),x=R.paid[p.id],next=after(p),out=[wage(p),{from:x.by,to:'town',what:'tax',cents:x.tax,place:'hall',who:p.id,t:x.t}];
  return next.length?[...out,...pick(next,'next')()]:[...out,{from:'town',to:'town',what:'saved',cents:bal(S,'town'),place:'hall',who:null,t:S.t}]}
// ---------- the council's loan, and homes ----------
// The council borrows the whole cost of its homes on the first day, then pays it back with interest in equal parts at the start of each season. It has to, whatever happens to the program.
const payment=n=>Math.ceil(n*LOAN.rate/(1-Math.pow(1+LOAN.rate,-LOAN.seasons)));
export const loan=S=>S.loan?{left:S.loan.left,each:S.loan.each,seasons:Math.ceil(-Math.log(1-Math.min(.99,S.loan.left*LOAN.rate/S.loan.each))/Math.log(1+LOAN.rate)-.02)}:null;
function borrowToBuild(S,c){const n=LOAN.home*c.size*3;pay(S,'bank','town',n,'loan');pay(S,'town','outside',n,'build');S.loan={left:(S.loan?.left||0)+n,each:(S.loan?.each||0)+payment(n)};S.site={who:c.who,size:c.size,at:day(S)};S.news.unshift({t:S.t,text:`The council borrowed ${money(n)} to build ${c.size*3} homes.`})}
function repay(S){const l=S.loan;if(!l)return;const i=Math.round(l.left*LOAN.rate);l.left+=i;const a=Math.min(l.each,l.left,bal(S,'town'));if(a>0){const part=Math.min(a,i);pay(S,'town','bank',part,'interest');if(a>part)pay(S,'town','bank',a-part,'loan');l.left-=a;book(S,'build').cost+=a}if(l.left<=0){S.loan=null;S.news.unshift({t:S.t,text:'The council has paid off what it borrowed to build.'})}}
const EASE=.05, NEWRENT=2000; // how much each new home eases every rent, and what one brings its owner each season after costs
function homesDone(S,s){S.site=null;S.homes=(S.homes||0)+s.size*3;S.rentIdx=Math.max(.8,Math.round((S.rentIdx-(s.who==='all'?EASE:EASE*.8)*s.size*3)*100)/100);S.news.unshift({t:S.t,text:'The new homes are finished. Rents ease across town.'});
  // Homes set aside go to a few families. Nobody has to move: with an offer in hand, their own landlord charges less to keep them.
  if(s.who!=='all'){const ok=Object.values(S.hh).filter(h=>h.rent&&!h.own&&(s.who==='need'?perHead(S,h)<LOW*1.3:family(S,h).some(p=>p.job&&!away(S.jobs[p.job])))).sort((x,y)=>perHead(S,x)-perHead(S,y)).slice(0,s.size*3);for(const h of ok){h.offer=1;log(S,family(S,h).find(q=>!q.child),'Was offered one of the new homes. The landlord lowered the rent to keep them.')}}}
// Owners build while rents are high enough to be worth it, and stop when they are not. Alma pays for a home herself if she can. If not, an owner from over the river does.
function owners(S,c,D){if(S.rentIdx<1.05){no(S,'build','who');return}c.high=(c.high||0)+1;no(S,'build','use');if(c.high<4||c.high>4&&rnd(S,'owner',D)>.6)return;
  const own=bal(S,'alma')+bal(S,'alma$')>LOAN.home+20000;if(own){fund(S,S.hh.alma,LOAN.home);pay(S,'alma','outside',LOAN.home,'building');S.built=(S.built||0)+1;log(S,S.P.alma,'Paid for a new home above the row house, and rented it out.')}
  S.homes=(S.homes||0)+1;S.rentIdx=Math.max(1,Math.round((S.rentIdx-EASE)*100)/100);S.news.unshift({t:S.t,text:`${own?'Alma':'An owner from across the river'} has finished a new home. Rents ease a little.`})}
const canTrain=(S,p)=>!p.trained&&!p.study&&!p.owns&&!info[p.id].pension&&!S.people.some(k=>k.small&&k.age<5&&info[k.id].parent===p.id);
const fitsClass=(S,t,p)=>(p.seek&&!p.job||info[p.id].gigs||S.jobs[p.job]?.pay<500||t.who!=='strict'&&earns(p,S.jobs[p.job]||{pay:0})<1000)&&(t.who!=='need'||p.seek||info[p.id].gigs||stageOf(S,S.hh[p.hh])<2);
function programs(S,d,m,D){
  for(const k in S.prog)if(ASKED[k]?.(d,m)&&!Object.keys(S.led[k]?.homes||{}).length)no(S,k,barred(S,k));
  for(const k in S.prog){const c=S.prog[k],P=PROGRAMS[k],L=book(S,k);c.days=(c.days||0)+1;
    if(m===0||c.days===1){const f=fixed(S,k,c);if(f){if(bal(S,'town')<f){delete S.prog[k];S.news.unshift({t:S.t,text:`The council ran out of money. ${P.name} has stopped.`});S.broke=k;continue}pay(S,'town','outside',f,k);gave(S,k,'outside',f);L.cost+=f}}}
  const c=S.prog.cash;if(c&&d===0)for(const h of Object.values(S.hh)){const F=family(S,h),work=F.some(p=>p.job||p.owns||p.seek&&!info[p.id].pension),yes=c.who==='all'||c.who==='need'&&short(S,h)&&asks(S,'cash',h)||c.who==='strict'&&short(S,h)&&work&&(h.weeks||0)<8;if(yes&&spend(S,'cash',h.id,c.size*300,'council grant',h))h.weeks=(h.weeks||0)+1}
  // Rent that has been late for a week is paid off to the landlord, up to the limit, once a season for each home.
  const r=S.prog.rent;if(r?.who==='strict'&&d===0){let n=0;for(const h of Object.values(S.hh)){if(h.own||!h.rent||!(h.late.rent>0)||h.rentHelp===season(S))continue;n++;if(h.lateSince>S.t-7*DAY)continue;const a=spend(S,'rent',landlord(h),Math.min(h.late.rent,r.size*1200),'rent help',h);if(a){h.late.rent-=a;h.rentHelp=season(S);log(S,family(S,h).find(q=>!q.child),`The council paid ${money(a)} of the late rent.`)}}if(!n)no(S,'rent','who')}
  const f=S.prog.food;if(f?.who==='need'&&d===0)for(const h of Object.values(S.hh))if(short(S,h)&&asks(S,'food',h)&&spend(S,'food',h.id,family(S,h).length*f.size*140,'food voucher',h))for(const p of family(S,h))if(p.child)p.well=clamp(p.well+.0015*f.size);
  if(f?.who==='strict'&&schoolDay(S))for(const p of S.people)if(p.child&&p.age>4){if(spend(S,'food','outside',f.size*16,'food',S.hh[p.hh])){S.hh[p.hh].food+=.22*f.size;p.well=clamp(p.well+.00025*f.size)}} // a child who has eaten can listen
  const t=S.prog.train;if(t&&m===1){let n=size(S).places[t.size===2?1:0];const want=live18(S).filter(p=>canTrain(S,p)&&fitsClass(S,t,p)).sort((a,b)=>(b.seek&&!b.job)-(a.seek&&!a.job)||rnd(S,'class',a.id,D)-rnd(S,'class',b.id,D));for(const p of want){if(!n--)break;if(spend(S,'train','outside',1500,'train',S.hh[p.hh])){p.study=1;log(S,p,'Started evening classes.')}}}
  // About one in four drops out or does not pass, more if they are worn out or have a child to look after. They can sign up again. The better pay comes over the next two seasons.
  if(m===27)for(const p of S.people)if(p.study){p.study=0;if(rnd(S,'pass',p.id,D)<.18+.3*clamp((.55-p.rest)/.25)+(S.people.some(k=>k.small&&info[k.id].parent===p.id)?.12:0)){p.flunk=(p.flunk||0)+1;log(S,p,p.rest<.42?'Too tired to finish the evening classes. Can try again.':'Did not pass the evening classes this time. Can try again.');continue}p.trained=1;p.how='class';p.grow=2;log(S,p,'Passed evening classes. Better pay will come bit by bit.')}
  // Families the school sends get a worker to themselves, so it helps sooner than a playgroup does.
  // Two days a week is thin: too few staff to get to know a child well, so nothing lasts, and some seasons the groups hardly run.
  const g=S.prog.center,quiet=g?.size===1&&rnd(S,'thin',season(S))<.35;if(g&&quiet&&m===2)S.news.unshift({t:S.t,text:'The family center did not have enough staff. Most groups did not run this season.'});if(g)for(const h of Object.values(S.hh)){const kids=family(S,h).filter(p=>p.age<12);if(!kids.length)continue;if(g.who==='need'&&d===2&&!h.came&&perHead(S,h)<LOW){if(rnd(S,'door',h.id,D)<.08){h.came=1;log(S,family(S,h).find(q=>!q.child),'Went to the family center at last. Nobody judged them for it.')}else no(S,'center','shy')}if(g.who==='strict'&&(h.late.rent+h.late.bills>2000||kids.some(q=>q.well<.45)))h.sent=D+MONTH*3;const yes=g.who==='all'||g.who==='need'&&h.came&&perHead(S,h)<LOW*1.2||g.who==='strict'&&h.sent>D;if(!yes)continue;if(d===2)book(S,'center').homes[h.id]=(book(S,'center').homes[h.id]||0)+1;for(const p of family(S,h)){if(p.child){p.door=(p.door||0)+1;const got=Math.min(1,p.door/(g.who==='strict'?112:448));if(g.size===2)p.firm=Math.max(p.firm||0,got);if(!quiet)p.well=clamp(p.well+.0018*got*g.size*(g.who==='need'?.8:1))}else{p.company=clamp(p.company+.012*g.size);p.energy=clamp(p.energy+.006*g.size)}}}
  const b=S.prog.build;if(b?.who==='allow'){b.was=1;b.begun=0;b.done=S.rentIdx<1.05?1:0;if(m===0)owners(S,b,D)}else if(b&&!b.begun&&!(b.done&&!b.was)){b.begun=1;b.done=0;if(S.site);else if(b.days>1&&!b.was)S.site={who:b.who,size:b.size,at:D-b.days};else borrowToBuild(S,b)}
  if(S.site&&D-S.site.at>=YEAR){homesDone(S,S.site);if(b&&b.who!=='allow')b.done=1}
  if(d===6)for(const k in S.prog)if(book(S,k).homes)S.sum.days+=0}
export const stageOf=(S,h)=>{const w=moneyWord(S,h)[0];return w==='Comfortable'?3:w==='Steady'?2:w==='Tight'?1:0};
function rentDay(S,h){const r=rentOf(S,h),c=S.prog.rent;let help=0;if(c&&!h.own&&c.who==='need'&&outlook(S,h)-r<NEED&&asks(S,'rent',h))help=spend(S,'rent',h.id,Math.min(r,c.size*1200),'rent help',h);else if(c&&!h.own&&c.who==='need')no(S,'rent',outlook(S,h)-r<NEED?'form':'who');if(c?.who==='all'&&!h.own&&r<h.rent*S.rentIdx)got(S,'cap',h);bill(S,h,landlord(h),r,'rent','the rent')}
// Older people need a hand. If no program sends one, friends do it, and get tired. If nobody can, it shows.
const ASKMORE=.15, PENSION=16000, WELLOFF=22000, GAP=28; // a small income is less than $160 a season for each person at home, well off is $220 or more. After a day with nobody, help comes for a season
export const frail=p=>clamp((p.age-74)/9);
function elders(S,D){const c=S.prog.elder;for(const p of S.people){const f=frail(p);if(!f)continue;if(rnd(S,'help',p.id,D)>.25+f*.6){ // a good day. When help is free for everyone, people also ask on days they could have managed
      if(c?.who==='all'&&rnd(S,'extra',p.id,D)<ASKMORE/(.75-f*.6)&&spend(S,'elder','outside',c.size*70,'elder',S.hh[p.hh])){p.company=clamp(p.company+.05*c.size);p.helped=D}continue}tally(S,'need',p.id,1);const h=S.hh[p.hh],yes=c&&(c.who==='all'||c.who==='need'&&perHead(S,h)<WELLOFF&&asks(S,'elder',h)||c.who==='strict'&&(f>.6||D-p.alone<GAP));
    if(yes&&spend(S,'elder','outside',c.size*70,'elder',h)){p.company=clamp(p.company+.05*c.size);p.energy=clamp(p.energy+.05*c.size);p.helped=D;continue}
    if(c?.who==='rota'&&rnd(S,'sheet',p.id,D)<signs(S,c,p)){const q=circle(S,'elder',p.id).find(q=>q!==p&&q.rest>.45);if(q){took(S,'elder',h);tire(q,LEND);q.energy=clamp(q.energy-.13);q.company=clamp(q.company+.04);p.company=clamp(p.company+.05);S.sum.care+=90;S.stats.care+=90;if(D%5===0)log(S,q,`Took a turn on the sign-up sheet to help ${p.name}.`);continue}}
    const q=info[p.id].pals.concat('jo','gus','omar').map(id=>S.P[id]).find(q=>q&&q!==p&&!q.child&&frail(q)<.2&&q.rest>.45&&rnd(S,'lend',q.id,p.id,D)<.4);
    if(q){tire(q,LEND);q.energy=clamp(q.energy-.13);q.company=clamp(q.company+.04);p.company=clamp(p.company+.05);S.sum.care+=90;S.stats.care+=90;if(D%5===0)log(S,q,`Gave up an evening to help ${p.name}.`)}
    else{p.alone=D;p.energy=clamp(p.energy-.22);p.company=clamp(p.company-.05);S.sum.unmet++;tally(S,'unmet',p.id,1);h.health=clamp(h.health-.012);if(D%6===0)log(S,p,'Nobody could come to help today. Had to manage alone.')}}}
// Is a longer job worth it once childcare is paid for? Parents do this sum every week.
// A comfortable home that keeps little of the last day's pay may ask for a four-day week, and goes back to five when the day is worth it again.
// What a home has to lean on: its own money, and what the council gives it in a season, whatever the program.
const owing=h=>h.late.rent+h.late.bills, backing=(S,h)=>owing(h)>0?-1:outlook(S,h)+(h.aid||0);
// Steady help comes whether or not anybody works the extra day. So when tax takes a big part of that day's pay, homes that get a lot of help let it go, even some that are short, and those can fall behind.
// How many days a week a home will let go for that.
const LEAN_ON=2500, letGo=(h,k)=>k<.8?clamp((.8-k)/.24)*Math.min(2.5,(h.aid||0)/LEAN_ON):0;
// An owner who has enough does the same sum, and opens one or two fewer days. The grocery always stays open: the town has to eat.
function hours(S,D){for(const n of['diner','bakery','books']){const p=S.P[SHOPS[n].owner],b=S.shops[n],r=b.rest||[],k=worth(S,p),have=backing(S,h_(S,p));
    if(k<.8&&r.length<2&&have>6000+6000*r.length&&rnd(S,'hours',n,D)<(.8-k)*.4){const d=[1,2,0].find(x=>!SHOPS[n].shut.includes(x)&&!r.includes(x));b.rest=[...r,d];log(S,p,'Opens one day less now. After tax, it was not worth the hours.');S.news.unshift({t:S.t,text:`${SHOPS[n].name} opens one day less each week.`})}
    else if(r.length&&(k>=.88||have<2000)&&rnd(S,'hours',n,D)<.3){b.rest=r.slice(0,-1);S.news.unshift({t:S.t,text:`${SHOPS[n].name} opens one more day each week.`})}}}
function week(S,D){hours(S,D);for(const p of S.people){const j=S.jobs[p.job],k=worth(S,p);
    if(p.easy&&(k>=.88||backing(S,h_(S,p))<0)){p.easy=0;if(!p.job)p.seek=true}else if(k<.8&&!p.child&&p.seek&&!p.job&&!p.owns&&backing(S,h_(S,p))>5000&&rnd(S,'easy',p.id,D)<(.8-k)){p.seek=false;p.easy=1;log(S,p,'Stopped looking for work. There is enough money at home, and tax would take a big part of any pay.')}if(!j||j.by==='town')continue;
    const off=j.off===undefined?[]:[].concat(j.off);
    if(k<.8&&off.length<3&&j.days.length>2&&(backing(S,h_(S,p))>2500+2500*off.length||off.length+.3<letGo(h_(S,p),k))&&rnd(S,'four',p.id,D)<(.8-k)*.6){j.off=[...off,j.days.at(-1)];j.days=j.days.slice(0,-1);log(S,p,off.length?'Cut down to a short week. Extra pay mostly goes in tax.':'Asked for a shorter week. After tax, the last day was not worth it.')}
    else if(off.length&&(k>=.88||backing(S,h_(S,p))<0&&off.length>=letGo(h_(S,p),k)+.8)&&rnd(S,'five',p.id,D)<(k>=.88?.3:.15)){j.days=[...j.days,off.at(-1)].sort((a,b)=>a-b);if(off.length>1)j.off=off.slice(0,-1);else delete j.off;log(S,p,off.length>1?'Took a day of work back on.':'Back to a full week.')}}}
function stretch(S,D){week(S,D);for(const p of live18(S)){const k=worth(S,p),more=450*k,I=info[p.id],kids=S.people.filter(k=>k.small&&info[k.id].parent===p.id),baby=kids.some(k=>k.age<5),j=S.jobs[p.job];if(!I.kids)continue;
    const fee=kids.reduce((n,k)=>n+(covers(S,k,S.prog.care?.who!=='strict'||p.job&&!p.half||rnd(S,'wait',p.id,D)<.12)?(S.prog.care.size===1?100:0):PRICE.aftercare),0);
    if(baby){const broke=stageOf(S,S.hh[p.hh])<2,ok=fee<=(broke||p.job?640:250)*k;if(!ok&&!p.job&&p.seek){p.seek=false;p.stuck=1;log(S,p,`Cannot look for work: childcare would cost ${money(fee)} a day.`)}else if(ok&&!p.job&&!p.seek){p.seek=true;p.stuck=0;log(S,p,fee<=250*k?'Found someone to watch the little ones. Looking for work.':`Looking for work. Childcare would cost ${money(fee)} a day, but money is short.`)}else if(!ok&&p.job){leave(S,p,fee<=640?'Gave up work: after tax and childcare there was too little left.':'Gave up work: nobody to look after the little ones.');p.seek=false;p.stuck=1}continue}
    if(p.stuck&&!p.job){p.seek=true;p.stuck=0}
    if(I.more&&j?.by==='grocery'&&more-fee>=250&&S.econ>.9&&S.cap>4&&rnd(S,'full',p.id,D)<.4){const old={...j};delete S.jobs[p.job];S.openings.push({id:'r'+D,at:D,job:old});p.job='f'+D;S.jobs[p.job]={by:'hotel',title:'Hotel laundry',pay:900,days:[0,1,2,3,4],s:9,e:17};p.half=0;log(S,p,kids.length?`Moved to full days: ${money(more-fee)} a day better off after childcare.`:'Moved to full days, now that nobody needs picking up from school.');S.news.unshift({t:S.t,text:`${p.name} moves up to full days.`})}
    else if(I.more&&j?.by==='grocery'&&D%28===0&&fee>200)log(S,p,`Did the math again: full days pay $4.50 more, childcare costs ${money(fee)}. Not worth it.`);
    else if(I.more&&away(j)&&kids.length&&more-fee<150&&rnd(S,'back',p.id,D)<.5){delete S.jobs[p.job];p.job='b'+D;S.jobs[p.job]={by:'grocery',title:'Helper at Ray\'s',pay:450,days:[0,1,2,3,4],s:9.5,e:13.5,at:'grocery'};for(const o of[...S.openings])if(o.job.by==='grocery')S.openings.splice(S.openings.indexOf(o),1);const x=S.people.find(q=>q!==p&&S.jobs[q.job]?.by==='grocery');if(x&&!S.big)leave(S,x,'Ray gave the job back to '+p.name+'.');log(S,p,'Back to half days. Childcare cost too much of the extra pay.');S.news.unshift({t:S.t,text:`${p.name} goes back to half days.`})}}}
// Once a year everyone is a year older.
function birthdays(S){for(const p of S.people){p.age++;const h=S.hh[p.hh];
    if(p.small&&p.age>=8){p.small=false;p.guard=null;p.mode='at';p.at=h.home;p.spot=p.walk=p.act=null;log(S,p,'Old enough to walk home alone.');S.news.unshift({t:S.t,text:`${p.name} is ${p.age}, and walks home from school alone now.`})}
    if(p.child&&p.age>=18){p.child=false;p.seek=true;p.look=day(S);p.skill=Math.round((p.well-.5)*60)/100;p.act=null;log(S,p,'Finished school. Looking for a first job.');S.news.unshift({t:S.t,text:`${p.name} has finished school.`})}}}
function order(S,k){const c=SHOPS[k],b=S.shops[k];if(closed(S,k))return;const avg=b.hist.length?b.hist.reduce((a,q)=>a+q,0)/b.hist.length:hillOf(S,k)*1.25,want=Math.max(0,Math.max(avg,hillOf(S,k)*.85)*c.day[dow(S)]*1.75-b.stock)*(frozen(S)&&FOODS.includes(k)?S.dear?(S.prog.food.size===2?.42:.6):S.prog.food.size===2?.77:.88:1),each=c.cost*(S.dear&&k!=='books'?S.dear:1),need=want*each;
  // A till too thin to fill the shelves is a trap: nothing to sell, so nothing to buy with. The owner puts in savings, and failing that the supplier lets them have a few days' stock and waits for the money.
  if(bal(S,k)-500<need*.5)topUp(S,k,Math.round(need*.5)+500);const cost=Math.min(need,Math.max(0,bal(S,k)-500));if(cost>0){pay(S,k,'outside',cost,'supplies');b.stock+=cost/each}
  const slip=Math.round(Math.min(need*.5-cost,20000-(b.owed||0)));if(slip>0){b.owed=(b.owed||0)+slip;b.stock+=slip/each}}
// How busy an employer is, about 1 in an ordinary week. The hotel lives off its guests. A firm lives off its orders: see EMPLOYERS.
const trade=(S,by)=>by==='hotel'?S.econ:S.firms?.[by]?.run??1, dullOf=(S,by)=>by==='hotel'?S:S.firms[by], backers=S=>S.big?['hotel',...FIRMS]:['hotel'], backed=(S,j)=>!!j&&backers(S).includes(j.by); // backed: the council's money for keeping staff can go to this employer
// When half the hotel closes, half its orders go too. The bicycle works brings some of its own as it takes people on.
const USED=.015; // a firm gets used to its trade, over about a year, and counts a week as quiet against that. Dearer goods are not more parcels
function orders(S){const away_=S.now.some(e=>e.k==='surge')?DEAR:1, /* a surge is everywhere, so customers from further off hold back too */want=size(S).want.hotel,big=S.econ*Math.min(1,S.cap/want)+(S.works?S.people.filter(p=>S.jobs[p.job]?.by==='works').length/want:0);for(const by of FIRMS){const f=S.firms[by],K=EMPLOYERS[by],o=K.orders;f.w.unshift(Math.round(f.got));f.w.length=Math.min(4,f.w.length);f.got=0;const sold=f.w.reduce((a,b)=>a+b,0),town=f.w.length<4?1:sold/(f.usual||=K.usual);if(f.w.length>3)f.usual+=(sold-f.usual)*USED; // the first four weeks count as ordinary, until there is something to go by
    f.run+=(o.hotel*big+o.town*town+(1-o.hotel-o.town)*away_-f.run)*.5}}
function hotelWeek(S){
  for(const j of Object.values(S.jobs))delete j.cut;if(S.firms&&day(S))orders(S);const D=day(S),k=S.prog.jobs,Z=size(S),over=k?.who==='strict'&&(k.weeks||0)>=12,calm={},safe={};let paid=0,some=0,asks_=0,slow=0;
  for(const by of backers(S)){const K=EMPLOYERS[by],hotel=by==='hotel',The=K.name,the='t'+The.slice(1),key=x=>hotel?x:x+by,lvl=trade(S,by),own=dullOf(S,by),staff=S.people.filter(p=>S.jobs[p.job]?.by===by).sort((a,b)=>a.rel-b.rel),quiet=calm[by]=lvl<.93,held=staff.filter(p=>p.held);own.dull=quiet?(own.dull||0)+1:0;
    // Aimed money has to wait for proof: an employer can only ask once it has been quiet for two weeks.
    let asked=false;safe[by]=false;if(k&&staff.length&&(k.who==='all'||own.dull>2||held.length)&&!over){const wages=(k.who==='all'||quiet?staff:held).reduce((n,p)=>n+S.jobs[p.job].pay*S.jobs[p.job].days.length,0);if(!paid++)k.weeks=(k.weeks||0)+1;asked=!!spend(S,'jobs',by,wages*(k.size===2?.5:.25),'jobs');safe[by]=asked&&rnd(S,key('safe'),D)<(k.size===2?.94:.68);if(safe[by])for(const p of staff)book(S,'jobs').homes[p.hh]=(book(S,'jobs').homes[p.hh]||0)+1}
    some+=staff.length;asks_+=asked;slow+=quiet;
    if(held.length&&!safe[by]){for(const p of held){laidOff(S,p,'The hotel closed their department for good.');staff.splice(staff.indexOf(p),1)}S.news.unshift({t:S.t,text:'The council’s money stopped, and so did the jobs it was keeping at the hotel.'})}
    if(quiet&&!safe[by]&&staff.length){for(let i=0;i<(lvl<.82?2:1)*(hotel?Z.cuts:.5);i++){const p=staff[rnd(S,key('cut'),D,i)*staff.length|0],j=S.jobs[p.job];if(j.cut!==undefined)continue;j.cut=j.days.at(-1);log(S,p,`${The} is quiet. One shift cut this week.`);S.news.unshift({t:S.t,text:`Quiet week at ${the}. ${p.name} loses a shift.`})}}
    for(let i=0;i<(hotel&&lvl<.82?Z.lets:1);i++){const can=staff.filter(p=>!S.jobs[p.job]?.boss),least=hotel?Z.keep[S.now.some(e=>e.k==='slump')?1:0]:1;
      if(lvl<.87&&!safe[by]&&rnd(S,key('off'),D,...i?[i]:[])<.38&&staff.length>least&&can.length){const p=can.sort((a,b)=>a.rel+rnd(S,'whose',a.id,D)*.3-b.rel-rnd(S,'whose',b.id,D)*.3)[0];staff.splice(staff.indexOf(p),1);leave(S,p,`${The} let them go in a slow season.`);p.benefit=5000;p.weeks=2;S.news.unshift({t:S.t,text:`${The} let ${p.name} go.`})}}}
  if(k&&!Object.values(safe).some(Boolean))no(S,'jobs',!some?'none':asks_?'tried':slow?'wait':'who');
  calm.works=calm.hotel;safe.works=safe.hotel;churn(S,D,calm,safe);
  for(const by of backers(S)){const lvl=trade(S,by),[a,b]=by==='hotel'?Z.dip:[1,2],n=Z.want[by]+(lvl>1.08?1:lvl<.87?-b:lvl<.93?-a:0);for(let i=0;i<(by==='hotel'?Z.posts:1);i++)post(S,by,by==='hotel'?Math.min(S.cap,n):n,D,i)}if(S.works)for(let i=0;i<Z.posts;i++)post(S,'works',Z.want.works,D,i);
}
// ---------- finding and losing work ----------
// An employer who is short of people puts up a card about every other week. It stays up until somebody suitable applies, or for six weeks. Then the employer thinks again about what to ask for.
const POST=.45, CARD=42, PICK=11, NOTICE=5, TRIAL=28;
function post(S,by,want,D,turn=0){for(const o of[...S.openings])if(o.job.by===by&&D-o.at>CARD&&!o.apps?.length)S.openings.splice(S.openings.indexOf(o),1);
  const up=S.openings.filter(o=>o.job.by===by).length,n=S.people.filter(p=>S.jobs[p.job]?.by===by||p.hired?.job.by===by).length;if(n+up>=want||up>=size(S).cards||rnd(S,'post',by,D,...turn?[turn]:[])>=POST)return;
  const K=EMPLOYERS[by].kinds;let x=rnd(S,'kind',by,D,...turn?[turn]:[])*K.reduce((a,k)=>a+k.odds,0);const{odds,...job}=K.find(k=>(x-=k.odds)<0)||K[0];S.openings.push({id:(S.big?by:by[0])+D+(turn||''),at:D+1,job:{by,...job,days:[...job.days]}})}
// A shop that loses its helper looks for another.
const vacate=(S,p)=>{const j=S.jobs[p.job];if(S.shops[j?.by])S.openings.push({id:'r'+day(S)+p.id,at:day(S)+1,job:{...j,days:[...j.days]}})};
const boss=(S,j)=>EMPLOYERS[j.by]?.name||S.P[SHOPS[j.by]?.owner]?.name||'The boss';
// Why people lose or leave a job in an ordinary week. The council's own staff and the nurse are settled.
// calm: which employers are having a quiet week. safe: whose staff the council is paying to keep.
const MOVES=.075, WEARY=.5, SHAKY=.62;
function churn(S,D,calm,safe){const idle=S.people.filter(p=>!p.child&&!inWork(S,p)&&(p.seek||p.stuck)).length,brave=clamp(1.25-5*idle/Math.max(1,idle+S.people.filter(p=>inWork(S,p)).length)); // nobody gives up a job lightly when a lot of neighbors are looking for one
  for(const p of[...S.people]){const j=S.jobs[p.job],by=boss(S,j||{});if(!j||j.by==='town'||j.by==='clinicCo'||j.boss||p.held)continue;const river=!!EMPLOYERS[j.by],kept=river&&safe[j.by],quiet=calm[j.by];
    if(j.ends&&D>=j.ends){if(kept||river&&!quiet&&p.rel>.8&&rnd(S,'stay',p.id,D)<.35){delete j.ends;log(S,p,`${by} kept them on after the season.`)}else{laidOff(S,p,'The job was only for the season, and the season is over.')}continue}
    if(p.began!==undefined&&D-p.began>=TRIAL){const tired=.6*clamp((WEARY-p.rest)/.2),missed=1.5*clamp(.85-p.rel),slow=river&&quiet&&!kept?.15:0;p.began=undefined;delete p.began;
      if(rnd(S,'trial',p.id,D)<.14+tired+missed+slow){if(river)laidOff(S,p,missed>=Math.max(tired,.1)?`${by} did not keep them after the trial month. Too many missed days.`:tired>.1?`${by} did not keep them after the trial month. Too tired to keep up.`:slow?`${by} did not keep them after the trial month. It was too quiet.`:`${by} did not keep them after the trial month. It was not the right fit.`);else{vacate(S,p);laidOff(S,p,`${by} did not keep them after the trial month. It was not the right fit.`)}continue}log(S,p,'The trial month is over, and the job is theirs.')}
    if(p.rel<SHAKY&&rnd(S,'shaky',p.id,D)<(SHAKY-p.rel)*1.5){vacate(S,p);laidOff(S,p,`${by} let them go. Too many missed days.`);continue}
    if(p.rest<WEARY&&rnd(S,'weary',p.id,D)<(WEARY-p.rest)*.5){vacate(S,p);laidOff(S,p,'Worn out, so gave up the job. Will look for one with kinder hours.');p.off=D+14;continue}
    // Now and then the rota changes, and the new hours do not fit everybody's home.
    if(j.by==='hotel'&&!j.trained&&rnd(S,'rota',p.id,D)<MOVES/2){const h=j.s<8.9?[9,17]:rnd(S,'early',p.id,D)<.6?[8,16]:[10,18];if(!canDo(S,p,{...j,s:h[0],e:h[1]})){const kid=S.people.find(c=>c.small&&info[c.id].parent===p.id);if(kid)tally(S,'gap',kid.id,1);laidOff(S,p,`Left the job. The new hours, ${clock(h[0]*60)} to ${clock(h[1]*60)}, do not fit around the school day.`);continue}
      if(h[0]!==9&&rnd(S,'hours_',p.id,D)<.25+clamp(.7-p.rest)){laidOff(S,p,`Left the job. The new hours, ${clock(h[0]*60)} to ${clock(h[1]*60)}, were too hard.`);continue}j.s=h[0];j.e=h[1];log(S,p,`New hours at the hotel: ${clock(h[0]*60)} to ${clock(h[1]*60)}.`)}
    // Young people with a little put by try for something better. What they would keep of better pay counts.
    if(p.age<36&&!S.people.some(k=>k.small&&info[k.id].parent===p.id)&&!p.trained&&!info[p.id].trade&&outlook(S,S.hh[p.hh])>6000&&rnd(S,'restless',p.id,D)<MOVES/2*brave*Math.min(1,worth(S,p))){vacate(S,p);leave(S,p,'Left to look for something better, while there is a little money saved.')}}}
// Family support from outside the town for two seasons, or until there is a new job. It is the same whoever ended the job, as long as there was a reason.
function laidOff(S,p,why){leave(S,p,why);p.benefit=6000;p.weeks=2;pay(S,'outside',p.hh,p.benefit*(MONTH-dom(S))/MONTH,'support')} // the first part comes at once, for the days left in this season
function leave(S,p,why){p.look=day(S);p.left={at:S.t,why};p.held=0;delete p.began;delete S.jobs[p.job];p.job=null;p.seek=true;log(S,p,why)}
// Someone in a short job that does not cover the bills keeps an eye on the board too.
// After a high tax a better job is worth less, so fewer people go after one.
const keen=(S,p)=>worth(S,p)>=.88||rnd(S,'keen',p.id,season(S))<worth(S,p);
const wants=(S,p)=>keen(S,p)&&(info[p.id].more||S.jobs[p.job]?.pay<700&&stageOf(S,S.hh[p.hh])<2);
// Reliable people come first, but a new boss only knows half of that. A trade helps.
const suits=(S,o,p)=>p.rel*.5+(p.trained?.12:0)+rnd(S,'pick',o.id,p.id)*.4;
// For the screens: null if this person is not looking, or {weeks, why}, one true sentence about what stands in the way today. It changes nothing.
const GONE=[[/moved the shift|new hours.*school/,'The new hours did not fit around the school day.'],[/new hours/,'The new hours were too hard.'],[/only for the season/,'The last job was only for the season.'],[/slow season/,'The hotel had too little work and let people go.'],[/closed their department/,'The hotel closed that department for good.'],[/Too many missed days/,'The last job was lost after too many missed days.'],[/not the right fit|too quiet|keep up/,'The last job ended after the trial month.'],[/something better/,'The last job was not the right one, so the search is on for something better.'],[/Worn out/,'The last job was too tiring. Now for one with kinder hours.'],[/could not afford/,'The shop could not afford to keep a helper.'],[/council job/,'The council could not pay, so it was time to find other work.'],[/gave the job back/,'The job went back to the person who had it before.']];
export function looking(S,p){if(p.child||inWork(S,p)||!(p.seek||p.stuck))return null;const D=day(S),weeks=Math.max(0,Math.floor((D-(p.look??S.hh[p.hh].from??0))/7)),kid=S.people.find(c=>c.small&&info[c.id].parent===p.id),up=S.openings.filter(o=>o.at<=D),mine=up.filter(o=>o.apps?.includes(p.id)),skill=up.filter(o=>o.job.trained&&!p.trained),clash=kid?up.filter(o=>(!o.job.trained||p.trained)&&!(o.job.s>=8.9&&o.job.e<=17)&&!(S.prog.care&&o.job.s>=8)):[];
  const why=p.hired?`Starts a new job in ${p.hired.at-D<2?'a day':p.hired.at-D+' days'}: ${p.hired.job.title.toLowerCase()}.`:p.stuck?'Paying for childcare would cost too much of the pay.':mine.length?`Waiting to hear about a job: ${mine[0].job.title.toLowerCase()}.`:up.length&&skill.length===up.length?`${up.length>1?'The jobs':'The only job'} on the job board ${up.length>1?'need':'needs'} a trade ${p.name} has not learned.`:up.length&&clash.length&&skill.length+clash.length>=up.length?`The jobs on the job board do not fit around ${kid.name}’s school day.`:!up.length&&weeks>=3?'There are no jobs on the job board right now.':GONE.find(([r])=>r.test(p.left?.why||''))?.[1].replace('The hotel',/^The (building company|parcel company|workshop)/.exec(p.left.why)?.[0]||'The hotel')||(S.hh[p.hh].from!==undefined||!p.shifts&&!p.left&&!p.log.some(l=>/Finished school/.test(l.text))?'New in town, and still looking.':p.age<23?'Looking for a first job.':up.length?'There are jobs on the job board to ask about.':'There are no jobs on the job board right now.');
  return{weeks,why}}
function hire(S){const D=day(S);
  for(const o of[...S.openings]){if(!o.apps?.length||D<o.pick)continue;const best=o.apps.map(id=>S.P[id]).filter(p=>!p.hired&&!p.stuck&&canDo(S,p,o.job)&&(!p.job||wants(S,p))).sort((a,b)=>suits(S,o,b)-suits(S,o,a))[0];if(!best){o.apps=[];delete o.pick;continue}S.openings.splice(S.openings.indexOf(o),1);
    const at=D+NOTICE+(7-(D+NOTICE)%7)%7;best.hired={job:o.job,at};log(S,best,`Got the job: ${o.job.title.toLowerCase()}, ${money(o.job.pay)} a day. It starts on Monday.`);for(const a of o.apps)if(a!==best.id)log(S,S.P[a],`Did not get the ${o.job.title.toLowerCase()} job. ${best.name} did.`)}
  for(const p of S.people){const h=p.hired;if(!h||D<h.at)continue;delete p.hired;const by=h.job.by;
    if(p.stuck||!canDo(S,p,h.job)){log(S,p,'Had to turn the new job down. The hours do not fit.');if(S.shops[by])S.openings.push({id:'t'+D+p.id,at:D+1,job:h.job});continue}
    if(by==='hotel'&&S.people.filter(q=>S.jobs[q.job]?.by===by).length>=S.cap){log(S,p,'The hotel took the offer back. It has no work to give.');continue}
    if(p.job){vacate(S,p);delete S.jobs[p.job]}
    const id='j'+D+p.id,{weeks,...job}=h.job;S.jobs[id]=weeks?{...job,ends:D+weeks*7}:job;p.job=id;p.began=D;p.seek=false;p.half=0;p.benefit=0;p.rel=Math.max(p.rel,.75);S.news.unshift({t:S.t,text:`${p.name} starts a new job: ${job.title.toLowerCase()}.`})}
  while(S.news.length>30&&S.news.at(-1).t<S.t-YEAR*DAY-DAY)S.news.pop() /* the paper looks back as far as the last meeting, a year at most */}
const h_=(S,p)=>S.hh[p.hh];
// What a home has over from a season's pay and pensions once tax and the basics are paid.
const spare=(S,h)=>h.support+family(S,h).reduce((n,p)=>n+(info[p.id].pension||0)+(p.child?0:seasonPay(S,p)),0)-basics(S,h);
// Learning at work, with no class: somebody shows them, or a manual comes home in the bag. It takes a steady job, a clear head and a little money for books and tools, and most seasons nothing comes of it.
const ONJOB=.035;
function pickUp(S,p){if(p.trained||p.study||p.owns||info[p.id].pension||!inWork(S,p)||p.shifts<10)return;const odds=ONJOB*Math.min(1,worth(S,p)*1.1)*(p.shifts<15?.5:1)*(.3+.7*clamp((p.rest-WORN)/.2))*(.15+.85*clamp(spare(S,h_(S,p))/12000));
  if(rnd(S,'onjob',p.id,day(S))<odds){p.trained=1;p.how='job';p.skill+=.07;log(S,p,'Learned a new trade at work, bit by bit. Better pay from now on.');S.news.unshift({t:S.t,text:`${p.name} has learned a new trade at work.`})}}
const KEPT=.1; // up to 10 points of a child's wellbeing stay for good once they are too old for the family center, about three-tenths of a usual gain. The rest fades
function closeMonth(S){
  seasonDone(S);for(const h of Object.values(S.hh)){const all=Object.values(S.led).reduce((n,l)=>n+(l.homes[h.id]||0),0);h.aid=Math.max(0,all-(h.aided||0));h.aided=all}
  const row={prog:JSON.parse(JSON.stringify(S.prog)),tax:S.tax,event:S.month1,hh:{},stats:S.stats,flow:S.flow,town:S.acct.town};for(const h of Object.values(S.hh)){row.hh[h.id]=h.last={earned:h.earned,spent:h.spent,has:has(S,h)+(h.pot||0),owes:owes(h),late:h.late.rent+h.late.bills};h.earned={};h.spent={}}
  S.months.push(row);if(S.months.length>8)S.months.shift();for(const k in S.led)S.led[k].rows.push({s:season(S),cost:S.led[k].cost});for(const p of S.people){if(p.child){const par=S.P[info[p.id].parent]||S.people.find(q=>info[q.id].kids?.includes(p.id))||p,used=p.room>day(S)-28,target=.24+.12*stageOf(S,h_(S,p))+.26*par.rest+(used?S.prog.care?.size===2?.08:-.07:0)+(p.age>=12?KEPT*(p.firm||0):0);p.well=clamp(p.well+(target-p.well)*.07)}else{pickUp(S,p);if(p.grow){p.grow--;p.skill+=.07}if(p.shifts>=15)p.skill=Math.min(.35,p.skill+.018);else if(!p.shifts&&!info[p.id].pension&&!p.owns)p.skill=Math.max(-.15,p.skill-.012);p.shifts=0}}S.stats={care:0,shifts:0,missed:0,skipped:0};S.flow={in:0,out:0};S.met=false;for(const b of Object.values(S.shops)){b.last={inn:b.inn,out:b.out};b.inn={};b.out={}}
}
// When the council cannot pay its own staff in full, they do less for it until it can. The money stays owed.
const UNPAID=25, LEAN={inezJ:['The school will be closed on Fridays for now.','The school is open on Fridays again.','Neighbors keep the school open three days a week.'],omarJ:['The town hall will be closed on Fridays, so forms take longer.','The town hall is open on Fridays again.','The town hall is closed, and forms pile up.'],waltJ:['There will be no Saturday bus for now.','The Saturday bus is running again.','There is no bus at all.'],yusufJ:['Nobody will sweep the park on Fridays for now.','The park is swept on Fridays again.','Nobody is looking after the park.']};
function services(S){const off=[],back=[];for(const p of S.people){const j=S.jobs[p.job],say=LEAN[p.job],late=p.wage.town||0;if(!say)continue;
    if(!p.lean&&late>j.pay*2.5){p.lean=1;log(S,p,`The council is ${money(late)} late with their pay.`);off.push([p.name,say[0]])}
    else if(p.lean&&!late){p.lean=0;log(S,p,'Paid at last, every cent.');back.push([p.name,say[1]])}}
  // Nobody works for nothing for ever. Five weeks' pay behind, they stay at home until some of it comes. Three weeks later they give up the job. What they are owed stays owed.
  // The post stays empty until the council has cleared that debt and has six weeks' pay in the tin. Then it asks them back.
  for(const k of council(S)){const p=S.people.find(q=>q.quit===k);if(!p||p.wage.town||bal(S,'town')<POSTS[k].pay*30)continue;const old=S.jobs[p.job];if(old?.by==='grocery')S.openings.push({id:'r'+day(S),at:day(S),job:{...old}});if(old)delete S.jobs[p.job];p.quit=0;p.held=0;p.half=0;p.seek=false;p.benefit=0;p.job=k;S.jobs[k]=JSON.parse(JSON.stringify(POSTS[k]));log(S,p,'The council paid what it owed and asked them back.');S.news.unshift({t:S.t,text:`${p.name} is back in the old job: ${POSTS[k].title.toLowerCase()}. The council can pay again.`});break}
  for(const p of S.people){const j=S.jobs[p.job],say=LEAN[p.job];if(!say)continue;const was=p.out;p.out=(p.wage.town||0)>j.pay*(was?UNPAID-5:UNPAID)?1:0;if(p.out&&!was){log(S,p,'Five weeks of pay owed. Staying at home until the council pays.');S.news.unshift({t:S.t,text:`${p.name} is owed five weeks of pay, and has stopped coming in. ${say[2]}`})}else if(was&&!p.out){log(S,p,'Some of the pay came. Back to work.');S.news.unshift({t:S.t,text:`${p.name} is back at work.`})}
    p.idle=p.out?(p.idle||0)+1:0;if(p.idle>3){const k=p.job;p.out=p.lean=p.idle=0;p.quit=k;leave(S,p,`Gave up the council job, still owed ${money(p.wage.town)}. Looking for work that pays.`);S.news.unshift({t:S.t,text:`${p.name} has left the council’s job, still owed ${money(p.wage.town)}. ${say[2]}`})}}
  const names=l=>l.map(x=>x[0]).join(', ').replace(/, ([^,]*)$/,' and $1');
  if(back.length)S.news.unshift({t:S.t,text:`The council has paid ${names(back)} what it owed. ${back.map(x=>x[1]).join(' ')}`});if(off.length)S.news.unshift({t:S.t,text:`The council could not pay ${names(off)} in full. ${off.map(x=>x[1]).join(' ')}`})}
const gone=(S,job)=>!S.people.some(p=>p.job===job&&!p.out);
const lean=(S,job)=>S.people.some(p=>p.job===job&&p.lean), schoolDay=S=>dow(S)<5&&!(dow(S)===2&&law(S,'noschool'))&&!(dow(S)===4&&lean(S,'inezJ'))&&(dow(S)<3||!gone(S,'inezJ')); // with no teacher, neighbors keep the school open three days a week
const daysIn=(p,j)=>p.out?0:j.days.length-(p.lean&&!j.drive?1:0);
function payday(S){
  for(const p of S.people)p.week=0;for(const p of S.people)for(const by in p.wage){let g=p.wage[by];if(S.shops[by]){topUp(S,by,g);g=Math.min(g,bal(S,by))}else if(by==='town')g=Math.min(g,bal(S,'town'));if(g<=0)continue;const tax=taxDue(S,p,g,by);pay(S,by,p.hh,g-tax,'wages',p.id);pay(S,by,'town',tax,'tax');tally(S,'tax',p.hh,tax);wasPaid(S,p,by,g-tax,tax);p.wage[by]-=g;if(!p.wage[by])delete p.wage[by]}
  unpaid(S);services(S);
  for(const h of Object.values(S.hh)){const keep=PRICE.food*family(S,h).length*7+500;
    for(const slot of['rent','bills']){const a=Math.min(h.late[slot],Math.max(0,has(S,h)-keep));if(a>0){fund(S,h,a);pay(S,h.id,slot==='rent'?landlord(h):'outside',a,slot);h.late[slot]-=a}}if(!h.late.rent&&!h.late.bills)delete h.lateSince;
    const spare=()=>Math.min(has(S,h)-keep,outlook(S,h)-1500);for(const f in h.friend){const a=Math.round(Math.min(h.friend[f],Math.max(0,spare())));if(a>0){fund(S,h,a);S.acct[h.id]-=a;S.acct[f]+=a;h.friend[f]-=a;if(!h.friend[f])delete h.friend[f]}}
    if(h.card){const a=Math.round(Math.min(h.card,Math.max(Math.min(h.card*.03,has(S,h)-keep),spare()*.5)));if(a>0){fund(S,h,a);const i=Math.min(h.interest||0,a);if(i)pay(S,h.id,'bank',i,'interest');h.interest=(h.interest||0)-i;S.acct[h.id]-=a-i;S.acct.bank+=a-i;h.card-=a}}
    if(S.acct[h.id]>4500)stash(S,h,S.acct[h.id]-4500)}
}
function shopWeek(S){for(const k in S.shops){const b=S.shops[k],c=SHOPS[k],o=S.P[c.owner],staff=S.people.filter(p=>S.jobs[p.job]?.by===k),payroll=staff.reduce((s,p)=>s+S.jobs[p.job].pay*S.jobs[p.job].days.length,0);
  if(b.owed){const a=pay(S,k,'outside',Math.min(b.owed,Math.max(0,bal(S,k)-2000)),'rent');b.owed-=a}
  const float=(c.rent+c.util)*(dom(S)%28+1)/28+payroll+hillOf(S,k)*c.cost*1.6,take=Math.round(Math.max(0,Math.min(bal(S,k)-float,9000)));if(take){o.week=0;const tax=taxDue(S,o,take,k);pay(S,k,o.hh,take-tax,'shop',o.id);pay(S,k,'town',tax,'tax');tally(S,'tax',o.hh,tax);wasPaid(S,o,k,take-tax,tax);earned(S,o,take)}b.draw=Math.round(b.draw*.6+take*.9*.4);
  const tight=b.lost/Math.max(1,b.sold),move=tight>.08?1.03:b.stock>b.sold/6*1.6?.975:1;b.price=clamp(b.price*(frozen(S)&&FOODS.includes(k)?Math.min(1,move):move),.88,S.dear&&FOODS.includes(k)&&!frozen(S)?1.18*S.dear:1.18);
  b.bad=take<1500?b.bad+1:0;const post=S.openings.some(q=>q.job.by===k);
  if(b.bad>=3&&staff.length){const p=staff.at(-1),j=S.jobs[p.job];if(j.days.length>3){j.days=j.days.slice(0,-1);log(S,p,`${o.name} cut a day: the shop is short of money.`);S.news.unshift({t:S.t,text:`${c.name} cut ${p.name}'s hours.`})}else{leave(S,p,`${o.name} could not afford to keep them on.`);p.benefit=5000;p.weeks=3;S.news.unshift({t:S.t,text:`${c.name} let ${p.name} go.`})}b.bad=1}
  else if(tight>.05&&take>4200&&!post&&c.extra){const st=staff.find(p=>S.jobs[p.job].e-S.jobs[p.job].s<6);if(st&&info[st.id].more){const j=S.jobs[st.job];j.e+=1;j.pay+=112;log(S,st,`${o.name} gave them an extra hour a day.`)}else if(!staff.length)S.openings.push({id:k+day(S),at:day(S),job:{by:k,title:'Helper at '+PLACES[k].name.replace('the ','The '),pay:680,days:[0,1,2,3,4],s:c.open[0],e:c.open[0]+6,at:k}})}
  b.lost=0;b.week=b.sold;b.sold=0}}

// ---------- shops through the day ----------
function sell(S,k,amt){const b=S.shops[k],got=Math.min(amt,b.stock);b.stock-=got/b.price;b.stock=Math.max(0,b.stock);b.sold+=got;b.today+=got;return Math.round(got)}
function shopTick(S,k){const c=SHOPS[k],b=S.shops[k];if(!isOpen(S,k)){if(mins(S)===1260&&b.today){b.hist.push(b.today/(c.day[dow(S)]||1));if(b.hist.length>7)b.hist.shift();b.today=0}return}
  const len=(c.open[1]-c.open[0])*12,noise=.8+.4*rnd(S,k,day(S)),want=hillOf(S,k)*c.day[dow(S)]*S.econ*(on(S,'film')?1.45:1)*(S.prog.fair&&dow(S)===5?1+.2*S.prog.fair.size:1)*noise*Math.pow(b.price,-1.3)*b.price/len*(b.crowd>S.t?1.12:1);
  const staff=S.people.some(p=>S.jobs[p.job]?.by===k&&p.act?.k==='work'&&p.at===k),cap=(c.solo+(staff?c.extra:0))*size(S).hill[k]/len*(on(S,'film')||S.prog.fair&&dow(S)===5?1.4:1)*(k==='grocery'&&law(S,'sing')?SLOW:1);const keep=k==='grocery'?2200:0,got=sell(S,k,Math.min(want,cap,Math.max(0,b.stock*b.price-keep)));if(got){pay(S,'outside',k,got,'hill');S.sum.sales+=got}b.lost+=Math.max(0,want-got)}
function buy(S,p,k,cost,kind){const h=S.hh[p.hh];cost=Math.round(cost*S.shops[k].price);if(!isOpen(S,k)||S.shops[k].stock<cost||!fund(S,h,cost))return 0;sell(S,k,cost);S.sum.sales+=cost;if(kind==='groceries'&&law(S,'sing'))cost-=silly(S,k,Math.round(cost*WILD.sing.each),'song money',h);if(k==='grocery'&&frozen(S))got(S,'freeze',h);return pay(S,p.hh,k,cost,kind,p.id)}

// ---------- people through the day ----------
const visible=(S,p)=>p.mode==='at';
const went=(S,p)=>{const w=S.duty?.[p.id];if(w)w.went=1};
// Is this person walking to or from work right now? 'to' on the way to a job, their own shop or the hotel bus. 'home' on the first walk home after today's work. Otherwise null.
export function commute(S,p){if(p.mode!=='walk'||p.small)return null;if(['work','own','hotel'].includes(p.then?.k))return'to';const w=S.duty?.[p.id];return w?.went&&!w.home&&p.walk.to===S.hh[p.hh].home?'home':null}
function spot(S,p,place,role){const P=PLACES[place],list=role==='work'?P.work:role==='yard'?P.yard:P.visit;if(!list)return null;const used=S.people.filter(q=>q!==p&&((q.at===place&&q.mode==='at')||q.walk?.to===place)&&q.spot).map(q=>q.spot+'');return list.find(s=>!used.includes(s+''))||list[list.length-1]}
function go(S,p,place,then,label,why,alt,role){
  p.then=then;if(p.at===place&&p.mode==='at'){p.spot=spot(S,p,place,role)||p.spot;if(!PLACES[place].visit&&role!=='work')p.spot=null;return arrive(S,p)}
  const a=p.spot||xz(p.at),s=spot(S,p,place,role),b=s||xz(place),dur=travel(p.at,place,p.slowP||(p.slowP={slow:info[p.id].slow||1}));
  p.mode='walk';p.walk={a,b,to:place,t0:S.t,t1:S.t+dur};p.spot=s;p.act={k:'walk',label:label||{work:'Off to work',own:'Off to open up',hotel:'Off to catch the bus'}[then?.k]||(PLACES[place].name?'Walking to '+PLACES[place].name:place===S.hh[p.hh].home?'Walking home':'Out for a walk'),why,alt,until:p.walk.t1};
}
function arrive(S,p){const x=p.then;if(p.walk){p.at=p.walk.to;p.walk=null}p.mode='at';p.then=null;if(p.at===S.hh[p.hh].home){p.bag=false;const w=S.duty?.[p.id];if(w?.went)w.home=1}if(x)begin(S,p,x);else p.act=null}
const does=(p,k,label,until,why,alt,o={})=>{p.act={k,label,until,why,alt,...o}};
function begin(S,p,x){const m=mins(S),D=S.t-m,h=S.hh[p.hh];
  switch(x.k){
   case'work':case'own':{const late=m-x.t0;if(late>20&&x.k==='work'){p.rel=clamp(p.rel-.03);log(S,p,`Got to work ${late} minutes late.`)}p.shiftStart=m;went(S,p);does(p,'work',x.gig?'Repair job':S.jobs[p.job]?.title||'Running '+PLACES[x.place].name,D+x.t1,x.k==='own'?'It is their shop. No work, no income.':`Earns ${money(x.pay)} for the day.`,null,{x});break}
   case'hotel':does(p,'wait','Waiting for the bus',D+x.dep,`The ${clock(x.dep)} bus gets them to ${EMPLOYERS[S.jobs[x.job]?.by]?.to||'the hotel'} on time.`,null,{x});break;
   case'school':does(p,'school','At school',D+x.t1,'It is a school day.');break;
   case'be':does(p,'home',x.label,D+x.t1,'They promised.');break;
   case'drop':{const c=S.P[x.kid];if(c.guard===p.id){c.guard=x.to;if(x.to==='school'){c.at='school';c.mode='at';c.spot=null}}does(p,'pause',`Dropping ${c.name} off`,S.t+5,`${c.name} needs looking after.`);break}
   case'collect':{const c=S.P[x.kid];if(c.guard===p.id){p.act=null;break}if(c.guard==='school'){if(m<900&&schoolDay(S)){does(p,'pause',`Waiting at the school gate`,D+900,`School finishes at 3.`,null,{again:x});break}c.guard=p.id;c.mode='at';does(p,'pause',`Picking up ${c.name}`,S.t+5,x.favor?`${S.P[x.favor].name} is still at work.`:`School is out.`);break}
     const g=S.P[c.guard];if(g.mode==='at'&&g.at===p.at){c.guard=p.id;does(p,'pause',`Picking up ${c.name} from ${g.name}`,S.t+5,'Home time.');log(S,g,`Handed ${c.name} back to ${p.name}.`)}else{const to=g.mode==='walk'?g.walk.to:g.at;if(to===p.at)does(p,'pause',`Waiting for ${g.name} and ${c.name}`,S.t+5,'They are on their way.',null,{again:x});else go(S,p,to,x,`Going to fetch ${c.name}`,`${g.name} has been looking after ${c.name}.`)}break}
   case'free':{const o=x.o;if(o.shop&&!isOpen(S,o.shop)){if(o.k==='groceries')h.shopper=null;does(p,'pause','Found the door closed',S.t+5,'Closed for the day.');break}
     if(o.k==='groceries'){const n=family(S,h).length,per=PRICE.food*S.shops.grocery.price;let q=Math.floor(Math.min(n*4.5-h.food,Math.max(0,has(S,h)-200)/per));if(q<n){borrow(S,h,n*2*per-has(S,h)+200,'groceries');q=Math.floor(Math.min(n*2,Math.max(0,has(S,h))/per))}if(q>0){const c=buy(S,p,'grocery',q*PRICE.food,'groceries');if(c){h.food+=q;p.bag=true}else log(S,p,'Ray had sold out.')}h.shopper=null}
     else if(o.k==='pancakes'){let n=0;for(const id of[p.id,...o.kids]){const b=S.shops.diner,q=S.P[id],c=Math.round(WILD.pancakes.each*b.price);if(b.stock<c||!silly(S,'diner',c,'free pancakes',h))break;sell(S,'diner',c);S.sum.sales+=c;n++;h.food+=.4;if(q!==p){q.fun=clamp(q.fun+.25);q.company=clamp(q.company+.15)}const dot=S.P.dot;if(dot){tire(dot,PLATE);dot.energy=clamp(dot.energy-PLATE)}}if(!n){(p.did??={}).pancakes=1;does(p,'pause','No pancakes left',S.t+5,'The pan was empty.');break}}
     else if(o.cost){const c=buy(S,p,o.shop,o.cost,o.kind);if(!c&&o.shop){does(p,'pause','Changed their mind',S.t+5,'Sold out, or too expensive today.');break}if(o.k==='meal'){h.food+=.4;}if(o.k==='nice')h.nice=Math.max(0,h.nice-c);if(o.kids)for(const c2 of o.kids){if(buy(S,p,o.shop,o.cost,o.kind)&&o.k==='meal')h.food+=.4;S.P[c2].fun=clamp(S.P[c2].fun+.2)}}
     p.did[o.k]=(p.did[o.k]||0)+1;if(o.k==='fair'&&h.fair!==day(S)){h.fair=day(S);got(S,'fair',h)}if(o.k==='meal')h.meals=(h.meals||0)*.9+1;does(p,o.k,o.label,S.t+o.dur,o.why,x.alt,o.sing?{o,sing:1}:{o});break}
  }}
function finish(S,p){const a=p.act;p.act=null;if(!a)return;
  if(a.again)return begin(S,p,a.again);
  if(a.k==='wait'&&a.x)return; // the bus code takes over
  if(a.k==='work'&&a.x.pay){const part=clamp((mins(S)-p.shiftStart)/(a.x.t1-a.x.t0)),j=S.jobs[a.x.job],by=a.x.gig?'outside':j?.by;if(by)p.wage[by]=(p.wage[by]||0)+Math.round((j?earns(p,j):a.x.pay)*part);if(by)earned(S,p,(j?earns(p,j):a.x.pay)*part);p.rel=clamp(p.rel+.004);S.stats.shifts++;S.sum.shifts++;p.shifts++}
  if(a.o?.k==='jobs')for(const o of S.openings)if(o.at<=day(S)&&!canDo(S,p,o.job)){const kid=S.people.find(c=>c.small&&info[c.id].parent===p.id);
    // A job somebody could do, if only the childcare room were open to them. Noted once for each card.
    if(kid&&!p.job&&o.job.s>=8&&(!o.job.trained||p.trained)&&!o.passed?.includes(p.id)){(o.passed??=[]).push(p.id);tally(S,'gap',kid.id,1);log(S,p,`Could not apply for ${o.job.title.toLowerCase()}, ${clock(o.job.s*60)} to ${clock(o.job.e*60)}: nobody to watch ${kid.name} at those hours.`)}}
  else if(o.at<=day(S)&&!o.apps?.includes(p.id)){(o.apps??=[]).push(p.id);o.pick??=day(S)+PICK;log(S,p,`Applied for ${o.job.title.toLowerCase()}.`)}
  if(a.k==='party')tire(p,DANCED);if(a.o)for(const n of['fun','company','energy'])if(a.o[n])p[n]=clamp(p[n]+a.o[n]);
}
function canDo(S,p,j){if(j.trained&&!p.trained&&!(info[p.id].trade&&[j.by,EMPLOYERS[j.by]?.like].includes(info[p.id].trade)))return false;const kid=S.people.find(c=>c.small&&info[c.id].parent===p.id);return!kid||j.s>=8.9&&j.e<=17||j.s>=8&&!!S.prog.care&&covers(S,kid,1)}
export const clock=m=>{m=(m+DAY)%DAY;const h=Math.floor(m/60);return((h+11)%12+1)+':'+String(Math.floor(m%60)).padStart(2,'0')+(h<12?' am':' pm')};
// The cupboard is bare: stop at the shop first, even if a child is waiting to be fetched.
function larder(S,p,m){const h=S.hh[p.hh];if(p.child||h.shopper||h.id==='dot'||h.food>=family(S,h).length*1.05||has(S,h)+Math.max(0,h.limit-h.card)<family(S,h).length*PRICE.food*S.shops.grocery.price||!isOpen(S,'grocery',m+travel(p.at,'grocery',p.slowP||={slow:info[p.id].slow||1})))return false;
  h.shopper=p.id;go(S,p,'grocery',{k:'free',o:{k:'groceries',place:'grocery',dur:10,...song(S),cost:0,shop:'grocery',label:'Buying groceries',why:'The cupboard is nearly bare.'}},'Stopping for groceries','There is nothing at home for supper.');return true}
function choose(S,p){
  const m=mins(S),I=info[p.id],h=S.hh[p.hh],home=h.home,next=p.plan[0],kids=S.people.filter(c=>c.guard===p.id),bed=p.child?1260:kids.length?1315:1335+rnd(S,'bed',p.id,day(S))*30+(partying(S)?LATE:0),me=p.slowP||={slow:I.slow||1};
  if(m<300||m>=bed-20-(p.at===home?0:travel(p.at,home,me))){if(p.at!==home)return go(S,p,home,null,'Heading home','It is getting late.');const wake=firstUp(S,p);does(p,'sleep','Asleep',S.t+Math.max(5,(wake-m+DAY)%DAY),'Everybody needs sleep.');return}
  if(!next||next.k==='collect'||next.t0-m>90)if(larder(S,p,m))return;
  if(napping(S,m)&&p.act?.k!=='nap'&&(!next||next.t0-900>travel(p.at,next.place,me)))return does(p,'nap',p.at===home?'Having a nap':'Having a nap right here',S.t-m+900,'It is the law, until 3.');
  const waiting=kids.find(c=>S.P[info[c.id].parent]!==p&&S.P[info[c.id].parent].plan[0]?.k==='collect'&&S.P[info[c.id].parent].mode!=='hotel'&&m>=S.P[info[c.id].parent].plan[0].t0);
  if(kids.length&&m>=1185&&p.at===home)return does(p,'home',kids.some(c=>info[c.id].parent!==p.id)?`Watching ${kids[0].name}`:m<1230?`Putting ${kids[0].name} to bed`:'A quiet evening at home',S.t+30,`${kids[0].name} is asleep, or should be.`);
  if(kids.length&&m>=1185)return go(S,p,home,null,'Heading home',`Past ${kids[0].name}'s bedtime.`);
  if(waiting)return does(p,'pause',`Waiting with ${waiting.name}`,S.t+5,`${S.P[info[waiting.id].parent].name} is on the way.`);
  const room=next?next.t0-m:bed-m,pr=pressure(S,h),here=p.at,O=[],T=I.taste,behind=h.late.rent+h.late.bills>0; // nobody buys buns with the rent overdue
  const add=(k,place,dur,cost,gain,label,why,o={})=>{const a=travel(here,place,me),b=next?travel(place,next.place,me):travel(place,home,me);if(o.shop&&(!isOpen(S,o.shop,m+a)||m+a+dur>SHOPS[o.shop].open[1]*60+15))return;if(a+dur+b+5>room)return;const n=1+(o.kids?.length||0);if(cost&&(has(S,h)<cost*n+100||behind))return;
    O.push({k,place,dur,cost,label,why,...o,s:gain*(T[k]||1)-cost*n/100*(.25+pr*1.5)-(a/60)*.3-(p.did?.[k]||0)*(k==='home'?.03:.4)+rnd(S,p.id,k,S.t)*.16})};
  const tired=1-p.energy,lonely=1-p.company,bored=1-p.fun,n=family(S,h).length,wet=0,kid=kids[0],w=kid?` with ${kid.name}`:'';
  if(!p.child&&!h.shopper&&h.id!=='dot'&&h.food<n*2.1&&isOpen(S,'grocery',m))add('groceries','grocery',10,0,1.5-h.food/n*.35,'Buying groceries',h.food<n?'The cupboard is nearly bare.':`About ${Math.max(1,Math.round(h.food/n))} day${h.food/n>=1.5?'s':''} of food left at home.`,{shop:'grocery',...song(S)});
  if(!p.hired&&!(p.off>day(S))&&(p.seek||wants(S,p)&&S.openings.some(o=>o.at<=day(S)&&!o.apps?.includes(p.id))))if(dow(S)<5&&m>540&&m<990&&p.hunted!==day(S))add('jobs','hall',30,0,p.seek?1.6:.95,'Reading the job board',p.seek?'Needs work before the savings run out.':'Would like more hours.');
  const meal=m>=420&&m<540||m>=705&&m<810||m>=1050&&m<1170,treat=kids.map(c=>c.id);
  if(meal)add('meal','diner',35,PRICE.meal,.95+lonely*.3+(T.diner||1)*.1-Math.min(.9,(h.meals||0)*.16),m<600?'Breakfast at Dot\'s'+w:m<900?'Lunch at Dot\'s'+w:'Supper at Dot\'s'+w,'A hot meal, and company.',{shop:'diner',kind:'eating out',company:.14,fun:.16,energy:.03,kids:treat});
  add('coffee','diner',20,PRICE.coffee,.36+lonely*.25+tired*.3,'Coffee at Dot\'s','Running out of energy, and Dot is good company.',{shop:'diner',kind:'eating out',company:.08,energy:.05,fun:.05});
  add('pastry','bakery',10,PRICE.pastry,.3+bored*.25,'Buying a bun','It smells too good to walk past.',{shop:'bakery',kind:'treats',fun:.1,kids:treat});
  add('book','books',25,PRICE.book,.3+bored*.8*(T.book?1:.6),'Choosing a book','Something new to read.',{shop:'books',kind:'fun',fun:.3});
  if(!p.child&&h.nice>=300&&!h.late.rent){const c=Math.min(h.nice,600),[at,what]=[['books','A new lamp and a book for the house'],['bakery','A cake with everybody\'s names on it'],['grocery','Flowers and the good cheese'],['books','Paying for a shelf of new books']][rnd(S,'nice',h.id,Math.floor(day(S)/3))*4|0];add('nice',at,15,c,.9+c/100*(.25+pr*1.5),what,'There is a little money saved, and the shop is right here.',{shop:at,kind:'something nice',fun:.2})}
  if(S.prog.fair&&dow(S)===5&&m>=600&&m<1020&&!on(S,'cold'))add('fair','park',60,0,.6+.15*S.prog.fair.size+bored*.5+lonely*.4,'Enjoying the street fair'+w,'Music, neighbors, and it is free.',{fun:.4,company:.35});
  if(law(S,'pancakes')&&dow(S)===5&&m>=450&&m<720&&h.id!=='dot'&&!p.did?.pancakes&&bal(S,'town')>=200)add('pancakes','diner',30,0,1.1+lonely*.3+bored*.3,'Free pancakes at Dot\'s'+w,'The council is paying, and they smell wonderful.',{shop:'diner',company:.22,fun:.25,energy:.03,kids:treat});
  if(partying(S)&&m>=1080&&m<1330)add('party','park',60,0,1+lonely*.5+bored*.5,'At the street party'+w,'There is a band, and everybody is there.',{fun:.3,company:.3,energy:-.05});
  if(law(S,'noschool')&&dow(S)===2&&(p.child||kid)&&m>=540&&m<1020&&!on(S,'cold'))add('pajama','park',60,0,.8+bored*.4,p.child?'Playing in pajamas':'At the pajama games'+w,'No school today. The whole park is in pajamas.',{fun:.25,company:.2});
  const light=m>450&&m<1200&&!on(S,'cold');if(light){
    add('park','park',45,0,.2+bored*.4+tired*.12+(kid?.22:0),kid?`At the park${w}`:'Sitting in the park',kid?`${kid.name} needs to run around.`:'Fresh air costs nothing.',{fun:.16,energy:.04,company:.03});
    if(T.read)add('read','park',50,0,.15+bored*.4,'Reading in the park','A good book, and it is free.',{fun:.2,energy:.03});
    if(T.dance&&m>720)add('dance','park',35,0,.1+bored*.42,'Dancing by the fountain','Free, and better than sitting at home.',{fun:.28,company:.08,energy:-.04});
    if(T.sing&&m>720)add('sing','park',30,0,.1+bored*.38,'Singing by the fountain','Practice. People stop to listen.',{fun:.24,company:.08});
    if(T.sky||p.child)add('sky','park',45,0,.25+bored*.4,p.id==='sol'?'Watching the clouds':'Playing in the park','Homework can wait.',{fun:.25,company:.1});
    if(T.garden)add('garden','flats',40,0,.42,'Watering the window boxes','She owns the building and likes it to look cared for.',{fun:.1,out:1})}
  if(!p.child)for(const id of I.pals){const f=S.P[id];if(f.child||f.mode!=='at'||!f.act||!['home','park','read','rest','coffee'].includes(f.act.k)||f.plan[0]&&f.plan[0].t0-m<150||!light||S.big&&m+travel(f.at,'park')+90+travel('park',S.hh[f.hh].home,{slow:info[id].slow||1})>1310)continue; // nobody is kept out when home is a long walk away
     const ch=T.chess&&info[id].taste.chess&&!kid&&!S.people.some(q=>q.at==='chess'||q.walk?.to==='chess');add(ch?'chess':'visit',ch?'chess':'park',ch?70:45,0,.2+lonely*.7,ch?`Chess with ${f.name}`:`Catching up with ${f.name}`,p.company<.45?'Has not talked to a friend in a while.':`${f.name} is free too.`,{friend:id,company:.3,fun:.18});break}
  add('home',home,40,0,.3+tired*.55+(h.food<.3?0:.05)+(m>1140?.28:0)+(kid&&m>1140?.3:0),kid?`At home${w}`:p.child?'Doing homework at home':m>1080?'A quiet evening at home':'Housework and laundry',tired>.5?'Worn out.':'There are things to do at home, and it is free.',{energy:.05,company:n>1?.07:0});
  O.sort((a,b)=>b.s-a.s);const o=O[0],alt=O.find(q=>q.k!==o?.k);
  if(!o){if(next&&here!==next.place&&room<=travel(here,next.place,me)+10)return go(S,p,next.place,p.plan.shift(),null,null);return does(p,here===home?'home':'pause',here===home?'Getting ready':'Killing time',S.t+5,next?'Not enough time to start anything else.':'')}
  if(o.k==='groceries')h.shopper=p.id;if(o.k==='jobs')p.hunted=day(S);
  const no=alt&&{label:alt.label,why:alt.cost&&pr>.45?'money is tight':alt.cost?'did not feel worth the money':'the other mattered more'};
  if(o.friend){const f=S.P[o.friend];if(f.act)finish(S,f);f.act=null;go(S,f,o.place,{k:'free',o:{...o,label:o.label.replace(f.name,p.name),friend:null}},null,`${p.name} asked.`)}
  if(p.bag&&here===home)p.bag=false;if(p.bag&&o.place!==home&&o.k!=='groceries')return go(S,p,home,null,'Carrying the groceries home','The milk has to go in the fridge.');
  go(S,p,o.place,{k:'free',o,alt:no},null,o.why,no);if(p.mode==='walk')p.act.goal=o.label;
}
function firstUp(S,p){const w=S.t%DAY<300?p.plan[0]:null;return w?Math.min(405,Math.max(270,w.t0-travel(S.hh[p.hh].home,w.place,{slow:info[p.id].slow||1})-40)):400}
function live(S,p){
  const m=mins(S),x=p.trip;
  if(p.mode==='bus'||p.mode==='hotel'){
    if(p.mode==='bus'&&x.leg===1&&m>=x.arr){p.mode='hotel';p.act={k:'work',label:x.drive?'Driving the bus':(away(S.jobs[p.job])&&x.job!=='sat'?S.jobs[p.job].title:x.day?'A day\'s work across the river':'Saturday hotel shift'),why:`Earns ${money(x.pay)}, and ${money(x.pay*S.tax/100)} of it goes in tax.`,until:S.t-m+x.end}}
    if(p.mode==='hotel'&&m>=x.back-30){p.mode='bus';x.leg=2;p.act={k:'bus',label:'Riding the bus home',why:'The shift is over.',until:S.t+30}}
    if(p.mode==='bus'&&x.leg===2&&m>=x.back){p.mode='at';p.at='stop';p.spot=spot(S,p,'stop');p.act=null;p.trip=null;const j=S.jobs[p.job],by=x.drive?'town':x.job==='sat'?'hotel':j?.by||'hotel';p.wage[by]=(p.wage[by]||0)+(j&&x.job!=='sat'?earns(p,j):x.pay);earned(S,p,j&&x.job!=='sat'?earns(p,j):x.pay);p.rel=clamp(p.rel+.006);S.stats.shifts++;S.sum.shifts++;p.shifts++}
    return}
  if(p.mode==='walk'){if(S.t<p.walk.t1)return;arrive(S,p);return}
  if(p.act?.k==='wait'&&p.act.x){const w=p.act.x;if(m>=w.dep){if(buses(S).includes(w.dep)&&m<=w.dep+5){const h=S.hh[p.hh];const f=S.prog.fare,free=freeBus(S,p);if(free){if(spend(S,'fare','outside',f.size===2?14:9,'fare',h),f.size===1&&fund(S,h,17)&&bal(S,h.id)>=17)pay(S,h.id,'town',17,'bus')}else if(fund(S,h,34)&&bal(S,h.id)>=34)pay(S,h.id,'town',34,'bus');p.mode='bus';went(S,p);p.trip={...w,leg:1};p.act={k:'bus',label:'Riding the bus to '+(EMPLOYERS[S.jobs[w.job]?.by]?.to||'the hotel'),why:'Work is across the river.',until:S.t+30}}else{log(S,p,'Missed the bus, and the day\'s pay with it.');S.stats.missed++;S.sum.missed++;p.rel=clamp(p.rel-.05);p.act=null}}return}
  const next=p.plan[0];
  if(next){const need=next.t0-travel(p.at,next.place,p.slowP||={slow:info[p.id].slow||1})-(next.k==='hotel'?5:0);
    if(m>=need&&(!p.act||p.act.until<=S.t||!['work','school','wait'].includes(p.act.k))){
      if(p.act){const a=p.act;finish(S,p);if(p.act&&p.act!==a)return}if(next.k==='collect'&&m>900&&larder(S,p,m))return;p.plan.shift();if(next.k==='hotel'&&next.dep<m){log(S,p,'Missed the bus, and the day\'s pay with it.');S.stats.missed++;S.sum.missed++;p.rel=clamp(p.rel-.05);return}
      if(S.jobs[next.job]?.drive){p.driveX=next}
      const L={work:'Off to work',own:'Off to open up',hotel:'Off to catch the bus',school:'Off to school',drop:`Taking ${S.P[next.kid]?.name} to ${next.to==='school'?'school':S.P[next.to]?.name}`,collect:`Going to fetch ${S.P[next.kid]?.name}`,be:'Heading home'}[next.k];
      return go(S,p,next.place,next,L,next.k==='hotel'?`The ${clock(next.dep)} bus will not wait.`:next.k==='collect'?'Someone has to be there.':'It starts soon.',null,next.k==='work'||next.k==='own'?'work':undefined)}}
  if(p.act&&S.t<p.act.until){task(S,p);return}
  finish(S,p);if(!p.act&&p.mode==='at')choose(S,p);
}
// What working actually looks like, half an hour at a time.
function task(S,p){const a=p.act;if(a.k!=='work'||S.t%30)return;const m=mins(S),k=p.owns||S.jobs[p.job]?.by,b=S.shops[k];if(S.jobs[p.job]?.drive){a.label='Driving the bus';return}if(napping(S,m)){a.label='Having a nap at work';a.do='nap';return}if(!b||p.at!==k){if(a.x?.gig)a.label=['Fixing a gutter','Mending a door','Painting a window frame','Checking the wiring'][rnd(S,'fix',day(S))*4|0];const l=EMPLOYERS[k]?.does;if(l)a.label=l[rnd(S,p.id,'task',S.t)*l.length|0];return}
  const[o,c]=SHOPS[k].open.map(v=>v*60),near=S.people.filter(q=>q!==p&&q.at===k&&q.mode==='at'&&q.act?.o).length,r=rnd(S,p.id,'task',S.t);a.do=null;
  if(m<o)a.label={grocery:'Carrying out the crates',diner:'Heating the griddle',bakery:'Baking the morning bread',books:'Unpacking new books'}[k];
  else if(m>=c-10)a.label='Counting the register: '+money(b.today)+' today';
  else if(near)a.label=k==='diner'?(p.id==='dot'?'Cooking for '+near+' at the tables':'Plating orders'):'Serving '+(near>1?near+' customers':'a customer');
  else if(k==='grocery'&&p.id==='ray'&&r<.16){a.label='Juggling to draw people in';a.do='juggle';b.crowd=S.t+30}
  else a.label=r<.4?{grocery:'Restocking the shelves',diner:'Prepping vegetables',bakery:'Shaping tomorrow\'s dough',books:'Pricing second-hand books'}[k]:r<.7?'Serving people from up the hill':{grocery:'Sweeping up',diner:'Wiping down the tables',bakery:'Cleaning the oven',books:'Doing the accounts'}[k]}

export function replan(S){for(const p of S.people){p.plan=[];p.log=[];if(p.child&&!p.small)p.guard=null}planDay(S)}
export function step(S){
  S.t+=TICK;const m=mins(S);if(m===0)newDay(S);if(S.ev.length>60)S.ev.splice(0,S.ev.length-60);
  for(const p of S.people)if(!p.small)live(S,p);
  for(const c of S.people)if(c.small)follow(S,c);
  // Home is indoors.
  for(const p of S.people)if(p.mode==='at'&&p.at===S.hh[p.hh].home&&(p.act?.k==='sleep'||p.act?.k==='home'))p.spot=null;
  for(const k in S.shops)shopTick(S,k);
  const minders=new Set();for(const c of S.people)if(c.guard&&info[c.id].parent!==c.guard)minders.add(c.guard);for(const p of S.people)needs(S,p,m,minders);
  // Shopkeepers take their own groceries home at closing time, and pay the till like anyone else.
  if(m===1130&&isOpen(S,'grocery'))for(const p of S.people)if(p.owns==='grocery'){const h=S.hh[p.hh],n=family(S,h).length;if(h.food<n*2.1&&has(S,h)>300){const c=buy(S,p,'grocery',Math.floor(n*4)*PRICE.food,'groceries');if(c){h.food+=Math.floor(n*4);p.bag=true}}}
  if(m===1125&&dow(S)===4)payday(S);if(m===1300&&dow(S)===6){shopWeek(S);weekDone(S)}
  if(m===1200){for(const h of Object.values(S.hh)){const n=h.id==='dot'?0:family(S,h).length;h.food-=n;if(h.food<-.01&&guests(S,h,n))h.food=0;const kids=n?family(S,h).filter(p=>p.child):[];suppers(S,kids,h.food<-.01);if(h.food<-.01){h.food=0;S.stats.skipped++;S.sum.hungry+=n;for(const p of family(S,h)){p.energy=clamp(p.energy-.15);if(!p.child)log(S,p,'Skipped supper. Nothing left to eat.')}}}for(const p of S.people){p.rest=Math.max(0,p.rest*.8+p.energy*.2+.008-(p.strain||0)*.1);if(p.strain)p.strain*=.94}let a=0,b=0;for(const p of S.people){a+=p.rest;b+=p.company}S.sum.rest+=a/S.people.length;S.sum.company+=b/S.people.length;S.sum.days++;S.sum.behind+=Object.values(S.hh).filter(h=>h.late.rent+h.late.bills>0).length;evening(S)}
}
// Nothing in the cupboard: a friend with enough on the stove lays extra places. It is harder to ask again the same week, and in hard times the friends are short too.
function guests(S,h,n){const p=family(S,h).find(q=>!q.child),D=day(S),wk=Math.floor(D/7);if(h.askWk!==wk){h.askWk=wk;h.asked=0}
  for(const id of info[p.id].pals){const q=S.P[id],f=S.hh[q?.hh];if(!f||f===h||f.id==='dot'||q.child||f.food<n||stageOf(S,f)<2||rnd(S,'table',f.id,D)>.8-.25*h.asked)continue;
    f.food-=n;h.asked++;p.company=clamp(p.company+.05);q.company=clamp(q.company+.05);log(S,p,`Nothing at home for supper. Ate at ${q.name}'s.`);log(S,q,`Set ${n>1?n+' extra places':'an extra place'} at supper for ${p.name}${n>1?'\'s family':''}.`);return true}
  return false}
function follow(S,c){const g=c.guard;if(g==='school'){c.mode='at';c.at='school';c.act={k:'school',label:c.age<5?'In the childcare room':dow(S)===5?'At Saturday childcare':!schoolDay(S)?'In the childcare room':mins(S)<900?'At school':'At after-school care',why:'Everyone else is at work.'};return}
  const a=S.P[g],par=info[c.id].parent;c.mode=a.mode;c.at=a.at;c.walk=a.walk;c.spot=a.spot;const home=S.hh[a.hh].home,ak=a.act?.k;c.act={k:ak==='sleep'?'sleep':a.mode==='walk'?'walk':a.at==='park'?'play':ak||'home',label:ak==='sleep'||mins(S)>1215&&a.at===home?'Asleep':a.mode==='walk'?`Tagging along with ${a.name}`:a.at==='park'?'Playing in the park':a.at===home?(g===par?'At home':`At ${a.name}'s`):`With ${a.name}`,why:`${a.name} is looking after ${c.name}.`};if(g!==par){S.stats.care+=TICK;S.sum.care+=TICK;const R=rec(S);R.now.mind+=TICK;R.all.mind+=TICK}}
// One favor is nothing. Favors every week add up, and a night's sleep does not clear them. Older helpers feel it more.
const tire=(p,n)=>{p.strain=Math.min(1,(p.strain||0)+n*(p.age>60?1.5:1))}, MIND=.04, LEND=.14;
function needs(S,p,m,minders){const h=TICK/60,k=p.act?.k,awake=k!=='sleep';if(!awake){if(!partying(S)||m<1080||m>=1380)p.energy=clamp(p.energy+.115*h);return} // a band by the fountain keeps the street awake until 11
  if(napping(S,m)&&p.mode==='at'){p.energy=clamp(p.energy+NAP*h);return}
  const mind=minders.has(p.id);p.energy=clamp(p.energy-(p.study?.008*h:0)-(on(S,'flu')?.03*h:0)-(k==='work'||k==='school'?.047:.024)*h-(mind?.03:0)*h);if(mind){tire(p,MIND*h);if((p.strain||0)<.35)p.company=clamp(p.company+.04*h)}else if(p.child&&p.guard&&p.guard!=='school'&&info[p.id].parent!==p.guard)p.company=clamp(p.company+.03*h); // a little minding is company for both. A lot of it is just tiring
  p.company=clamp(p.company-(k==='work'||k==='school'?.003:.016)*h);p.fun=clamp(p.fun-.014*h)}

// ---------- what the cards say ----------
export function moneyWord(S,h){const o=outlook(S,h);return h.late.rent+h.late.bills>0?['Behind','bad']:o<0?['Worried','bad']:o<2500?['Tight','mid']:o<12000?['Steady','ok']:['Comfortable','ok']}
export function card(S,id){
  const p=S.P[id],h=S.hh[p.hh],sum=o=>Object.values(o).reduce((a,b)=>a+b,0),e=sum(h.earned),s=sum(h.spent),debts=[];
  if(h.late.rent)debts.push(['Rent overdue',h.late.rent]);if(h.late.bills)debts.push(['Bills overdue',h.late.bills]);if(h.card)debts.push(['Credit card',h.card]);for(const f in h.friend)debts.push(['Borrowed from '+S.hh[f].id.replace(/^./,c=>c.toUpperCase()),h.friend[f]]);
  const word=(v,a,b,l)=>v<a?[l[0],'bad']:v<b?[l[1],'mid']:[l[2],'ok'],mw=moneyWord(S,h),rest=word(p.rest,.36,.5,['Worn out','Tired','Rested']),comp=word(p.company,.25,.45,['Lonely','Could use a chat','Among friends']);
  const inc=income(S,h),spendDay=Math.max(1,(h.rent+PRICE.util+PRICE.health)/28+PRICE.food*family(S,h).length),days=Math.floor(has(S,h)/spendDay);
  const line=p.child?(p.small?`Looked after by ${p.guard==='school'?'the school':S.P[p.guard].name} right now.`:'Money worries belong to the grown-ups, mostly.'):mw[0]==='Behind'?`Behind by ${money(h.late.rent+h.late.bills)}, and worried about it.`:p.hired&&!p.job?`Has a new job: ${p.hired.job.title.toLowerCase()}. It starts on Monday.`:p.seek&&!p.job?`Looking for work. Savings would last about ${days} days.`:mw[0]==='Worried'?'Not sure how to pay the next rent.':mw[0]==='Tight'?'Getting by, but one missed shift would hurt.':rest[1]==='bad'?'There is enough money, but the hours are too long.':comp[1]==='bad'?'Doing fine for money, but a bit lonely.':mw[0]==='Steady'?'Bills covered, with a little left for treats.':'Comfortable, with some money saved.';
  const j=S.jobs[p.job],role=j?j.title:p.owns?'Owns '+SHOPS[p.owns].name:info[p.id].gigs?'Handyman':p.child?(p.small?'Small person':'At school'):info[p.id].pension?'Retired'+(id==='alma'?', landlord':''):'Looking for work',kids=(info[id].kids||[]).map(k=>S.P[k].name);
  return{name:p.name,role:role+(kids.length?` · looks after ${kids.join(' and ')}`:''),line,cash:S.acct[h.id],saved:S.acct[h.id+'$'],owes:owes(h),debts,late:h.lateSince!==undefined?Math.max(1,Math.floor((S.t-h.lateSince)/DAY)):0,earned:e,spent:s,from:Object.entries(h.earned).sort((a,b)=>b[1]-a[1]),goes:Object.entries(h.spent).sort((a,b)=>b[1]-a[1]),income:inc,rentShare:h.rent&&inc?h.rent/inc:0,days,life:[['Money',...mw,`${outlook(S,h)>=0?'About '+money(outlook(S,h))+' to spare':money(-outlook(S,h))+' short'} by next rent day.`],['Rest',...rest,p.rest<.5?'Not getting enough sleep.':'Sleeping well enough.'],['Company',...comp,p.company<.45?'Has not seen much of friends lately.':'Sees people they like.']],
    now:p.act?.label||'Thinking',goal:p.act?.goal,because:p.act?.why,alt:p.act?.alt,log:p.log,tx:h.tx,shared:family(S,h).length>1,last:h.last,wage:p.wage,bio:info[id].bio}}
export function shopCard(S,k){const b=S.shops[k],c=SHOPS[k],z=o=>Object.entries(o).sort((a,q)=>q[1]-a[1]);return{name:c.name,owner:S.P[c.owner].name,cash:S.acct[k],price:b.price,today:b.today,inn:z(b.inn),out:z(b.out),stock:b.stock,open:isOpen(S,k),staff:S.people.filter(p=>S.jobs[p.job]?.by===k).map(p=>p.name),draw:b.draw,owed:b.owed||0}}
export function townCard(S){const H=Object.values(S.hh),A=S.people.filter(p=>!p.child&&!info[p.id].pension),inc=H.map(h=>income(S,h)).sort((a,b)=>a-b),r=H.filter(h=>h.rent).map(h=>h.rent/Math.max(1,income(S,h))).sort((a,b)=>a-b);return{workers:A.length,seeking:A.filter(p=>p.seek&&!p.job).map(p=>p.name),median:inc[inc.length>>1],rent:r[r.length>>1],behind:H.filter(h=>h.late.rent+h.late.bills>0).length,debt:H.filter(h=>owes(h)>0).length,homes:H.length,town:S.acct.town,openings:S.openings.filter(o=>o.at<=day(S)).map(o=>o.job.title),econ:S.econ,stats:S.stats,flow:S.flow,news:S.news}}
export function act(S,a){
  if('wild'in a)setWild(S,a.wild);  if(a.tax!=null&&a.tax!=='')S.tax=+a.tax;if(a.shape)S.shape=a.shape;if(a.ask)S.queue.push({k:a.ask,at:day(S)+1});
  if(a.prog){const{k,who,size}=a.prog,old=S.prog[k],was=frozen(S);if(!who)delete S.prog[k];else S.prog[k]={...old,who,size,since:old?.since??day(S)};
    if(S.dear&&was!==frozen(S))for(const s of FOODS)S.shops[s].price=was?S.shops[s].price*S.dear:S.shops[s].price/S.dear;if(k==='cash'&&!who)for(const h of Object.values(S.hh))h.weeks=0}}
// How many weeks of the next season a home is likely to be short, as a share, from what it has to spare today and any trouble already announced.
function shorts(S,h){const o=outlook(S,h)-(on(S,'cold')||coming(S).some(e=>/cold|winter/.test(e.k))?4000:0);return o<NEED?.85:o<6000?.5:o<11000?.15:0}
const FORM=.75, SOME=.5; // about how many homes send a form in. Money for homes that are short reaches fewer: some never send it, and some are only short for part of the season
// Small children who will use the room on an ordinary school day, by design. Parents who want more hours take them once there is somewhere safe for the child.
const minded=(S,who)=>S.people.filter(p=>{const q=S.P[info[p.id].parent];if(!p.small||!q)return false;const j=S.jobs[q.job],h=S.hh[p.hh];return j&&!j.drive&&(away(j)||j.e*60>915||info[q.id].more)&&(who!=='need'||perHead(S,h)<LOW)}).length*(who==='need'?FORM:1);
const CAREDAYS=21, FEE=78; // days a season each of them uses the room, and how much of each $1 day reaches the tin: a home that is short pays part of it late, with its other bills
// A fair guess at what one program would cost the council for a season, given who lives here now. It is what led[k].cost counts. Fees that parents pay come in separately: see budget().
export function quote(S,k,who='all',sz=1){
  const H=Object.values(S.hh),n=H.length,sum=f=>H.reduce((a,h)=>a+f(h),0),over={need:1.12,strict:1.2}[who]||1,ft=fixed(S,k,{who,size:sz}),crew=S.people.filter(p=>backed(S,S.jobs[p.job])),pays=l=>l.reduce((a,p)=>a+S.jobs[p.job].pay*S.jobs[p.job].days.length*4,0),old=S.people.filter(p=>p.age>74);
  // Jobs the hotel means to end are paid for every week, busy or quiet. A quiet spell has to last two weeks before aimed money starts.
  const kept=coming(S).some(e=>e.k==='closing')?crew.filter(p=>S.jobs[p.job].by==='hotel').sort((a,b)=>b.rel-a.rel).slice(size(S).left):crew.filter(p=>p.held),quiet=by=>trade(S,by)<.93&&dullOf(S,by).dull>2?1:trade(S,by)<.93||on(S,'slow')||coming(S).some(e=>/slow|slump/.test(e.k))?.35:0;
  const v={care:()=>minded(S,who)*CAREDAYS*(sz===2?70:35),
   cash:()=>sz*1200*(who==='all'?n:who==='need'?sum(h=>shorts(S,h))*SOME:sum(h=>family(S,h).some(p=>p.job||p.owns||p.seek&&!info[p.id].pension)?shorts(S,h):0)),
   jobs:()=>(who==='all'?pays(crew):Math.max(crew.reduce((n,p)=>n+pays([p])*quiet(S.jobs[p.job].by),0),pays(kept)))*sz*.25,
   train:()=>1500*Math.min(SIZE[S.big?48:24].places[sz===2?1:0],live18(S).filter(p=>canTrain(S,p)&&fitsClass(S,{who},p)).length),
   rent:()=>who==='all'?0:who==='need'?sum(h=>h.rent&&!h.own?Math.min(rentOf(S,h),sz*1200)*shorts(S,h):0)*SOME:sum(h=>h.rent&&!h.own&&h.late.rent>0?Math.min(h.late.rent,sz*1200):0),
   build:()=>who==='allow'?S.loan?.each||0:(S.loan?.each||0)+(S.site||S.prog.build&&S.prog.build.who!=='allow'&&(S.prog.build.begun||S.prog.build.done)?0:payment(LOAN.home*sz*3)),
   clinic:()=>sz*1000*(who==='all'?n:who==='need'?H.filter(h=>perHead(S,h)<PENSION).length*.6:H.filter(h=>family(S,h).some(p=>p.child||p.age>65)).length),
   elder:()=>old.filter(p=>who!=='need'||perHead(S,S.hh[p.hh])<WELLOFF).reduce((a,p)=>a+(who==='strict'&&frail(p)<=.6&&!(S.t/DAY-p.alone<GAP)?.5:1)*(.25+frail(p)*.6+(who==='all'?ASKMORE:0))*28*70*sz,0)*(who==='need'?FORM:1),
   food:()=>who==='all'?0:who==='need'?sum(h=>shorts(S,h)*family(S,h).length)*sz*140*4*.65:S.people.filter(p=>p.child&&p.age>4).length*20*16*sz,
   fare:()=>S.people.reduce((a,p)=>a+(p.seek&&!p.job&&!p.child?.4*(who==='need'?FORM:1):away(S.jobs[p.job])?who==='need'?shorts(S,S.hh[p.hh])*FORM:who==='strict'?.65:1:0),0)*20*(sz===2?14:9)}[k]?.()||0;
  if(who==='rota')return ft;return Math.round(v*(who==='all'||k==='build'?1:over)+ft)}
// The tin, day by day, until the town meets again: grants and tax come in, programs go out, and the staff are paid on Fridays if the money is there.
// low is the least there will be once every wage and bill that has come due is counted, below zero when the council is short. late is who would be waiting for pay.
function tin(S,prog,tax,cost,hotel,shape,fees,wild){
  const every=(S.every||1)*MONTH,D0=day(S),end=D0-D0%every+every,run={...prog},owed={},off={},late=new Set(),adult=S.people.filter(p=>!p.child),town=p=>S.jobs[p.job]?.by==='town',part=p=>{const w=weekly(S,p);return w?weekTax(w,shape,tax)/w:tax/100},owe=cost.build||0,extra=(S.econ<.9?700:2000)*size(S).saturday+S.openings.reduce((n,o)=>n+(o.job.trained?0:o.job.pay*o.job.days.length*.6),0);let has=S.acct.town,low=has; // extra: Saturday shifts across the river, and jobs on the board that will soon be filled
  for(const p of S.people)if(p.wage.town||town(p)){owed[p.id]=p.wage.town||0;off[p.id]=p.lean}
  const use=(k,n,some)=>{if(n<=0||!run[k])return true;if(has<n){low=Math.min(low,has-n);if(some)has=Math.max(0,has%2000);return false}has-=n;return true};
  for(let D=D0;D<end;D++){const d=D%7,m=D%MONTH,now=D===D0?mins(S):-1;
    if(now<0){if(m===0)has+=S.grant+rentTax(S,shape,tax)-(shape==='step'?OFFICE:0);if(owe&&m===0){low=Math.min(low,has-owe);has=Math.max(0,has-owe)}
      for(const k in run){if(k==='build')continue;const c=run[k],f=fixed(S,k,c),v=cost[k]-f;if((m===0||!(prog[k]===S.prog[k]&&c.days)&&D===D0+1)&&!use(k,f)){delete run[k];continue}
        use(k,k==='cash'||k==='jobs'||k==='food'&&c.who==='need'||k==='rent'&&c.who==='strict'?d===0?v/4:0:k==='rent'?m===0?v:0:k==='train'?m===1?v:0:k==='clinic'?m===15?v:0:k==='elder'?v/28:d<5?v/20:0,1)}}
    if(wild&&D<wild.to){const n=wild.k==='sing'?wild.cost/MONTH:d===(WEEKLY[wild.k]??5)&&now<0?wild.cost/4:0;if(has<n)low=Math.min(low,has-n);else has-=n}
    if(d<5&&now<900)has+=(run.fare?.who==='all'?0:hotel*34)+(run.care&&now<0?fees/20:0);
    for(const p of adult)if(town(p)){const j=S.jobs[p.job];if(d===4&&off[p.id]&&!j.drive||owed[p.id]>j.pay*UNPAID)continue;if(j.days.includes(d)&&!j.drive&&now<j.e*60)owed[p.id]+=j.pay}
    if(d===4&&now<1125){
      for(const p of S.people){if(owed[p.id]!==undefined){const g=Math.min(owed[p.id],Math.max(0,has));has-=g*(1-part(p));owed[p.id]-=g}else if(!p.owns)has+=weekTax(weekly(S,p),shape,tax)*(info[p.id].gigs?1.13:1)}has+=extra*tax/100;
      let due=0;for(const id in owed)if(owed[id]>=1){due+=owed[id];late.add(id);if(owed[id]>S.jobs[S.P[id].job]?.pay*2.5)off[id]=1}else off[id]=0;low=Math.min(low,has-due)}
    for(const p of adult)if(town(p)){const j=S.jobs[p.job];if(j.drive&&owed[p.id]<=j.pay*UNPAID&&j.days.includes(d)&&now<j.e*60)owed[p.id]+=j.pay}
    if(d===6&&now<1300)has+=S.people.reduce((n,p)=>n+(p.owns?weekTax(weekly(S,p),shape,tax):0),0);
    low=Math.min(low,has)}
  return{low:Math.round(low),late:[...late]}}
// What the council can expect to take in and spend over a season, at today's settings.
export function budget(S,prog=S.prog,tax=S.tax,shape=S.shape||'flat',silly=S.wild?.k){
  const same=silly&&S.wild?.k===silly,to=same?S.wild.to:until(S),law_=silly?{k:silly,to,cost:wildCost(S,silly)}:null,wild=law_?Math.round(law_.cost*Math.max(0,to-day(S))/MONTH):0;
  const hotel=S.people.filter(p=>away(S.jobs[p.job])).length;
  const staff=council(S).reduce((n,k)=>n+(S.jobs[k]?S.jobs[k].pay*(lean(S,k)&&!S.jobs[k].drive?16:20):0),0),cost={};for(const k in prog)cost[k]=quote(S,k,prog[k].who,prog[k].size);if(S.loan&&!prog.build)cost.build=S.loan.each;
  const taxes=townTax(S,shape,tax),run=shape==='step'?OFFICE:0,c=prog.care,fees=c&&c.who!=='rota'&&c.size===1?Math.round(minded(S,c.who)*CAREDAYS*FEE):0,inn=S.grant+taxes+fees+(prog.fare?.who==='all'?0:hotel*34*20),out=staff+run+wild+Object.values(cost).reduce((a,b)=>a+b,0);return{inn,out,taxes,fees,staff,run,wild,cost,has:S.acct.town,end:S.acct.town+inn-out,perHome:taxes/Object.keys(S.hh).length,perLeft:(taxes-rentTax(S,shape,tax))/Object.keys(S.hh).length,...tin(S,prog,tax,cost,hotel,shape,fees,law_)}}
export const net=(S,h)=>has(S,h)+(h.pot||0)-owes(h);
