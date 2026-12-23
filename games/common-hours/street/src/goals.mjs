// Counts the shared goals. It reads the town and never changes it.
// count(S) returns {measure id: {n, of, unit, good, all}} or null for a measure the town cannot count yet (the screen never shows null).
//   n, of   how things stand this season. of is null when there is no total. unit is '$' (n is in cents) or a plain plural word.
//   good    1 if more is better, -1 if less is.
//   all     {n, of, unit, good} for the whole chapter so far. The closing account and every comparison use this one.
import * as E from './economy.mjs';
import {PEOPLE} from './world.mjs';
const parent=Object.fromEntries(PEOPLE.map(p=>[p.id,p.parent]));
export const GOAL_IDS=['kids','work','school','learn','home','safe','tax','care'];
// A goal can be counted in more than one way. CHAPTER[id].measure in goaltext.mjs says which one a chapter shows. The default is the goal's own id.
export const MEASURES={kids:'kids',kidscare:'kids',kidsgap:'kids',kidsstart:'kids',work:'work',worklive:'work',school:'school',learn:'learn',home:'home',homerent:'home',safe:'safe',tax:'tax',taxowed:'tax',care:'care',caretired:'care'};
const sum=o=>Object.values(o).reduce((a,b)=>a+b,0), hours=m=>Math.round(m/60);
const N=(n,of,unit,good,all)=>({n,of,unit,good,all}), T=(n,of,unit,good)=>({n,of,unit,good});
// "This season" is the season so far. For its first week there is next to nothing to count, and that is also when the town meets, so until Sunday night it means the season just finished.
export function count(S){
  const R=E.records(S),A=R.all,s=!R.now.weeks&&R.last||R.now,P=S.people,H=Object.values(S.hh),out={},old=R.from>E.DAY&&!A.due; // old: a save from before the records, just loaded
  const put=(k,yes,f)=>{out[k]=yes?f():null};
  const f=R.now.weeks>=4?R.now:R.last; // the last full season, for pay
  const kids=P.filter(p=>p.child&&p.hh!=='dot'),young=P.filter(p=>p.age<22),grown=P.filter(p=>p.age<65&&!p.child),work=P.filter(p=>E.inWork(S,p));
  put('kids',kids.length&&!old,()=>N(kids.filter(p=>!s.miss[p.id]).length,kids.length,'children',1,T(sum(A.miss),A.due||null,'suppers missed',-1)));
  put('kidscare',P.some(p=>p.child)&&!old,()=>N(hours(s.mind),null,'hours',-1,T(hours(A.mind),null,'hours',-1)));
  // Times a parent needed someone to mind a child and nobody could. null in a save from before this was noted.
  put('kidsgap',P.some(p=>p.child)&&!old&&(A.gap||!S.rec),()=>N(sum(s.gap||{}),null,'times',-1,T(sum(A.gap||{}),null,'times',-1)));
  // Above .6 is where a child's card says "Strong" or better.
  put('kidsstart',young.length,()=>N(young.filter(p=>p.well>.6).length,young.length,'children',1,T(Math.round(young.reduce((a,p)=>a+p.well,0)/young.length*100),100,'points',1)));
  // Wanting work: looking for it, stuck without childcare, or a parent at home who would work if they could.
  const want=P.filter(p=>!p.child&&!work.includes(p)&&(p.seek||p.stuck||P.some(c=>c.small&&parent[c.id]===p.id)));
  put('work',work.length+want.length,()=>N(work.length,work.length+want.length,'adults',1,T(S.sum.shifts,null,'shifts',1)));
  // Over a chapter, every week somebody was in work counts once: could they live on that season's pay?
  put('worklive',work.length,()=>{const n=work.filter(p=>E.livesOn(S,p,f)).length;return N(n,work.length,'workers',1,A.work?T(A.live,A.work,'weeks of work',1):T(n,work.length,'workers',1))});
  // Learned in a class or at work. job: how many of them learned at work. earn: what the people who trained take home in a season now, on average. null until somebody has trained.
  put('learn',grown.length,()=>{const t=grown.filter(p=>p.trained),earn=t.length?Math.round(t.reduce((a,p)=>a+(E.inWork(S,p)?E.seasonPay(S,p,f):0),0)/t.length):null;return{...N(t.length,grown.length,'adults',1,T(t.length,grown.length,'adults',1)),job:t.filter(p=>p.how==='job').length,earn}});
  const rent=H.filter(h=>h.rent&&!h.own);
  put('homerent',rent.length,()=>N(rent.filter(h=>!h.late.rent).length,rent.length,'homes',1,T(Math.round(A.late/7),null,'weeks',-1)));
  // Tax for this whole season: what has been paid so far, plus what the council expects for the weeks that are left. So a new rate shows at once, and the season ends on the real figure.
  put('tax',H.length,()=>N(Math.round(R.now.taxed/H.length+E.budget(S).perHome*Math.max(0,4-R.now.weeks)/4),null,'$',-1,T(Math.round(sum(A.tax)/H.length),null,'$',-1)));
  // The chapter figure is the most that was ever owed after a payday. The total time unpaid would hide how deep the hole got, and a debt cleared on the last day would vanish from the closing sum.
  put('taxowed',true,()=>N(sum(R.owed),null,'$',-1,T(A.owed,null,'$',-1)));
  const old75=P.filter(p=>E.frail(p)>0),help=E.helpers(S);
  put('care',old75.length&&!old,()=>N(old75.filter(p=>!s.unmet[p.id]).length,old75.length,'older people',1,T(sum(A.unmet),sum(A.need)||null,'days',-1)));
  // People who help: everyone who gets asked, so the count means the same with a program and without one.
  put('caretired',help.length,()=>{const n=help.filter(p=>p.rest<E.WORN).length;return N(n,help.length,'helpers',-1,A.asked?T(Math.round(A.worn/7),Math.round(A.asked/7)||null,'weeks',-1):T(n,help.length,'helpers',-1))});
  for(const k in MEASURES)out[k]??=null; // school, home and safe wait for stage 3
  return out}

