// Six residents who review the town every Sunday evening. Everything they say comes from the simulation's numbers.
import {budget,money,outlook,dow,dom,day,mins} from './economy.mjs';
import {SHOPS,PEOPLE} from './world.mjs';
import {NEIGHBORS} from './neighbors.mjs';
import {stage,trend} from './gauges.mjs';
const info=Object.fromEntries([...PEOPLE,...NEIGHBORS].map(p=>[p.id,p])), sum=a=>a.reduce((x,y)=>x+y,0), clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1), n=(k,one,many=one+'s')=>`${k} ${k===1?one:many}`;
export const WORDS=['','Struggling','Shaky','Fair','Good','Thriving'];
// Score needed for 2, 3, 4 and 5 stars.
export const CUT={homes:[.7,.8,.86,.895],work:[.55,.74,.84,.95],shops:[.5,.58,.66,.74],families:[.7,.76,.81,.86],well:[.68,.75,.79,.805],purse:[150,300,500,750]};
const adult=(S,h)=>S.people.find(p=>p.hh===h.id&&!p.child);
export function look(S,H){
  const homes=Object.values(S.hh),st=homes.map(h=>[h,stage(S,h)]),bad=st.filter(x=>x[1]===0).map(x=>x[0]).sort((a,b)=>outlook(S,a)-outlook(S,b)),tight=st.filter(x=>x[1]===1).length;
  const prev=H.mark&&dom(S)>6?H.mark:{missed:0,care:0},missed=S.stats.missed-prev.missed,care=Math.round((S.stats.care-prev.care)/60);
  const seek=S.people.filter(p=>p.seek&&!p.job&&!p.child),more=S.people.filter(p=>info[p.id].more&&p.job==='fayJ'),cut=S.people.filter(p=>p.job&&S.jobs[p.job]?.cut!==undefined),open=S.openings.filter(o=>o.at<=day(S)).length;
  const T=Object.keys(SHOPS).map(k=>[k,trend(H,k)??0,S.shops[k].owed||0]),best=[...T].sort((a,b)=>b[1]-a[1])[0],worst=[...T].sort((a,b)=>a[1]-b[1])[0],owed=T.filter(t=>t[2]>0),t=trend(H);
  const parents=S.people.filter(p=>info[p.id].kids),pw=p=>.35*p.rest+.2*p.company+.45*[0,.5,.8,1][stage(S,S.hh[p.hh])],hard=[...parents].sort((a,b)=>pw(a)-pw(b))[0];
  const low=p=>Math.min(p.rest,p.company),sad=[...S.people].sort((a,b)=>low(a)-low(b)),purse=S.acct.town/100;
  return{homes,bad,tight,missed,care,seek,more,cut,open,T,best,worst,owed,t,parents,hard,sad,low,purse,flow:S.flow,
    score:{homes:sum(st.map(x=>[0,.45,.8,1][x[1]]))/homes.length,work:clamp(1-.16*seek.length-.1*more.length-.07*missed-.07*cut.length),shops:clamp(.65+sum(T.map(x=>clamp(x[1],-.4,.4)))/T.length*1.6-.12*owed.length),families:clamp(sum(parents.map(pw))/parents.length-care*.002),well:sum(sad.map(low))/sad.length-.01*sad.filter(p=>low(p)<.45).length,purse}};
}

// who speaks, about what, and what they say at 1-2, 3 and 4-5 stars. Each returns [what they think, the facts, who to look at, a vote that would help].
const SAY={
 homes:{by:'alma',area:'Household money',job:'Owns the apartments',f:(L,S,r)=>{const b=L.bad[0],who=b&&adult(S,b);return[r<3?'I hear about it first, when the rent is late.':r===3?'Most are managing. Not all of them comfortably.':'Rent on time and flowers in the pots. Lovely.',
   L.bad.length?`${n(L.bad.length,'home')} worried or behind with the bills${L.tight?`, and ${L.tight} more only just managing`:''}. ${who.name} has it hardest.`:L.tight?`Nobody is behind, but ${n(L.tight,'home')} ${L.tight===1?'is':'are'} cutting it close.`:'Nobody is behind or even close to it.',who?.id,r<4&&!S.prog.cash&&'cash']}},
 work:{by:'walt',area:'Work',job:'Bus driver',f:(L,S,r)=>[r<3?'Too many empty seats on my morning bus.':r===3?'Some people need more than they are getting.':'Full bus, and everybody grumbling. That is a good sign.',
   [L.seek.length?`${list(L.seek.map(p=>p.name))} ${L.seek.length===1?'is':'are'} looking for work.`:'Everyone who wants a job has one.',L.cut.length?`${list(L.cut.map(p=>p.name))} lost a shift.`:'',L.more.length?`${list(L.more.map(p=>p.name))} wants more hours.`:'',L.missed?`${n(L.missed,'shift')} missed this week.`:'',L.open?`${n(L.open,'job')} on the board.`:''].filter(Boolean).join(' '),(L.seek[0]||L.cut[0]||L.more[0])?.id,r<4&&!S.prog.train&&'train']},
 shops:{by:'dot',area:'Shops',job:'Runs the diner',f:(L,S,r)=>{const p=x=>Math.round(Math.abs(x)*100)+'%',nm=k=>SHOPS[k].name;return[r<3?'It’s so quiet that I’ve been polishing the same mug since Tuesday.':r===3?'The shops are getting by. Nobody is getting rich.':'Cash registers are singing up and down the street!',
   L.t===null?'Ask me again in a week, when there is something to compare.':[L.best[1]>.03?`${nm(L.best[0])} is up ${p(L.best[1])}.`:'',L.worst[1]<-.03?`${nm(L.worst[0])} is down ${p(L.worst[1])}.`:'',L.owed.length?`${list(L.owed.map(x=>nm(x[0])))} ${L.owed.length===1?'is':'are'} behind on rent.`:'All the shops have paid their rent.'].filter(Boolean).join(' '),SHOPS[(L.owed[0]||L.worst)[0]].owner,r<4&&!S.prog.fair&&'fair']}},
 families:{by:'inez',area:'Families',job:'Teacher',f:(L,S,r)=>[r<3?'I can tell who is struggling by the lunch boxes.':r===3?'Families are managing. That is not the same as easy.':'Happy children, and parents who remember my name.',
   `Neighbors looked after children for ${n(L.care,'hour')} this week. ${L.hard.name} is stretched the most.`,L.hard.id,r<4&&!S.prog.care&&'care']},
 well:{by:'priya',area:'Wellbeing',job:'Nurse',f:(L,S,r)=>{const p=L.sad[0],t=L.sad.filter(q=>q.rest<.5).length,l=L.sad.filter(q=>q.company<.45).length;return[r<3?'I’m prescribing naps, and I’m quite serious.':r===3?'Nothing urgent, but I see a few long faces.':'The clinic is so quiet that I finished my book.',
   [t?`${n(t,'person','people')} worn out or tired.`:'Everyone is getting enough rest.',l?`${n(l,'person','people')} short of company.`:'Nobody is lonely.',`Keep an eye on ${p.name}, who needs ${p.rest<=p.company?'rest':'company'} most.`].join(' '),p.id,r<4&&(!S.prog.clinic?'clinic':!S.prog.elder&&'elder')]}},
 purse:{by:'omar',area:'Council money',job:'Town clerk',f:(L,S,r)=>{return[r<3?'I’ve turned off every other light, to save money.':r===3?'We can afford one new thing. Just one.':'There is money in the council tin. I counted it twice, for fun.',
   `The council has ${money(S.acct.town)}. At today's settings it ${budget(S).inn>=budget(S).out?'gains':'loses'} about ${money(Math.abs(budget(S).inn-budget(S).out))} a month.`,null,r<3&&S.tax<15?'tax':null]}}
};
export function review(S,H){
  const L=look(S,H),old=H.review;
  H.review={at:S.t,month:Math.floor(day(S)/28)+1,week:Math.floor(dom(S)/7)+1,first:!old,list:Object.keys(SAY).map(k=>{const c=SAY[k],v=L.score[k],stars=1+CUT[k].filter(x=>v>=x).length,[line,facts,who,vote]=c.f(L,S,stars);return{k,by:c.by,name:info[c.by].name,job:c.job,area:c.area,stars,was:old?.list.find(x=>x.k===k)?.stars??stars,line,facts,who:who&&who!==c.by?who:null,vote:vote||null}})};
  H.mark={missed:S.stats.missed,care:S.stats.care};return H.review}
export const reviewDay=S=>dow(S)===6&&mins(S)===1255;
