// The words between a meeting and the street: what was decided, what happens now, what to look for and what comes next.
// All of them are here, so that they are easy to change. goalui.js picks which to show, and whose names go in.
import {PROGRAMS,NOSIZE} from './programs.mjs';
const and=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' and '+l.at(-1), cap=s=>s[0].toUpperCase()+s.slice(1);

// ---------- what you decided ----------
// START[program][who], or .any for every design. One sentence that is true on the day of the meeting.
export const START={
 care:{any:'The childcare room opens today.',rota:'The neighbors’ sign-up sheet for childcare starts today.'},
 cash:{any:'Help with the bills starts now.'},
 jobs:{any:'Keep-your-staff money starts now.'},
 train:{any:'Evening classes start this season.'},
 rent:{all:'Every rent has a limit now.',need:'Help with rent starts now.',strict:'Help with late rent starts now.'},
 build:{any:'The council starts building new homes.',allow:'Owners can build new homes now.'},
 clinic:{any:'The clinic costs less from today.'},
 center:{any:'The family center opens today.'},
 elder:{any:'Help at home starts now.',rota:'The neighbors’ sign-up sheet for helping older people starts now.'},
 food:{all:'Shop prices are frozen from today.',need:'Food vouchers start now.',strict:'Free school lunches start now.'},
 fare:{any:'Free buses start now.'},
 fair:{any:'The Saturday street fair starts this week.'}
};
export const STOP={care:'The childcare room closes today.',cash:'Help with the bills ends today.',jobs:'Keep-your-staff money ends today.',train:'Evening classes end today.',rent:'Help with rent ends today.',build:'The council stops building new homes.',clinic:'The clinic goes back to its old price.',center:'The family center closes today.',elder:'Help at home ends today.',food:'Help with food ends today.',fare:'Buses are no longer free.',fair:'The street fair ends today.'};
export const SAME='You left things as they are.';
// c: {k, now, old}, from goalui.js. now and old are {v: who gets it, or the tax rate, size, shape}.
export function decided(c,low){const{k,now,old}=c;
  if(k==='tax')return`The tax is ${now.v}% now${now.shape===old.shape?'':now.shape==='step'?', with more from higher pay':', the same rate for all'}.`;
  if(!now.v)return STOP[k];if(!old.v)return START[k][now.v]||START[k].any;
  const P=PROGRAMS[k];return`${P.name}: now ${low(now.v===old.v&&!NOSIZE[k]?.includes(now.v)?P.size[now.size-1]:P.who[now.v][0])}.`}

// ---------- what happens now ----------
export const NOW={first:'Now watch the town live with it. There is nothing you have to do.',same:'Now watch how the town gets on. There is nothing you have to do.'};

// ---------- what to look for ----------
// One line for each count in goals.mjs. l: the names of one or two people. It says where to look, and never what will happen.
const v=(l,one,many)=>l.length===1?one:many;
export const LOOK={
 kidsgap:l=>`Watch who looks after ${and(l)} while the grown-ups work.`,
 kidscare:l=>`Watch who looks after ${and(l)} while the grown-ups work.`,
 kids:l=>`See whether ${and(l)} ${v(l,'has','have')} supper every night.`,
 kidsstart:l=>`Watch how ${and(l)} ${v(l,'is','are')} getting on. Children change slowly, so it can take years.`,
 work:l=>`See whether ${and(l)} ${v(l,'has','have')} work, week by week.`,
 worklive:l=>`See whether ${and(l)} ${v(l,'earns','earn')} enough for the bills.`,
 learn:l=>`See whether ${and(l)} ${v(l,'learns','learn')} something new.`,
 homerent:l=>`See whether ${and(l)} can pay the rent on time.`,
 tax:l=>`See what ${and(l)} ${v(l,'pays','pay')} in tax, and what it does for the town.`,
 taxowed:l=>`See whether ${and(l)} ${v(l,'is','are')} paid on time.`,
 care:l=>`See whether someone is there when ${and(l)} ${v(l,'needs','need')} a hand.`
};
export const NOBODY='It would reach nobody today. See whether that changes.';

// ---------- what comes next ----------
// place: "the winter meeting". days: until then. kind: one program was chosen, more than that is going on, or nothing is.
export const NEXT={one:'you can keep it, change it or close it',many:'you can keep things this way or change them',none:'you can choose again'};
export const next=(place,days,kind)=>`In ${days} days, at ${place}, ${NEXT[kind]}.`;
export const ending=days=>`In ${days} days the chapter ends, and you see how it turned out.`;
export const WATCH='Watch the town', skipTo=place=>`Skip to ${place}`, RESULTS='the results';
// The note after "Keep everything as it is", where there is no card.
export const KEPT={title:'Everything stays as it is.',text:(place,days,end)=>`${end?'The chapter ends':cap(place)} ${end?`in ${days} days.`:`is in ${days} days.`}`};

// ---------- choosing again, from the second meeting on ----------
// The question names how things stand as the meeting opens. The answers are the same words for every program in every chapter.
const RUNS={
 care:{any:'The childcare room is open.',rota:'The sign-up sheet for childcare is running.'},cash:{any:'Help with the bills is running.'},jobs:{any:'Keep-your-staff money is running.'},train:{any:'Evening classes are running.'},
 rent:{all:'Every rent has a limit.',any:'Help with rent is running.'},build:{any:'The council is building new homes.',allow:'Owners can build new homes.'},clinic:{any:'The cheaper clinic is running.'},center:{any:'The family center is open.'},
 elder:{any:'Help at home is running.',rota:'The sign-up sheet for helping older people is running.'},food:{all:'Shop prices are frozen.',need:'Food vouchers are running.',strict:'Free school lunches are running.'},fare:{any:'Free buses are running.'},fair:{any:'The Saturday street fair is running.'}
},OFF={care:'There is no childcare room.',cash:'There is no help with the bills.',jobs:'There is no keep-your-staff money.',train:'There are no evening classes.',rent:'There is no help with rent.',build:'Nobody is building new homes.',clinic:'The clinic has its usual price.',center:'There is no family center.',elder:'There is no help at home.',food:'There is no help with the cost of food.',fare:'Buses are not free.',fair:'There is no street fair.'};
export const asking=(k,who)=>`${who?RUNS[k][who]||RUNS[k].any:OFF[k]} What now?`;
export const DO={keep:'Keep it as it is',change:'Change it',close:'Close it',leave:'Leave it',start:'Start it'};
export const DONE=(cost,homes)=>cost?`So far it has cost ${cost}${homes?` and reached ${homes} home${homes===1?'':'s'}`:''}.`:homes?`So far it has reached ${homes} home${homes===1?'':'s'}, at no cost.`:'It has cost nothing so far.';
export const LOSE=n=>n?`${n} home${n===1?'':'s'} would go without it.`:'No home gets it today.', OTHERS=(n,sizes)=>n?`${n} other way${n===1?'':'s'} to run it${sizes?', and another size':''}.`:'Another size.', WAYS=n=>n>1?`${n} ways to run it.`:'', PICKED=x=>`Your new choice: ${x}.`;
// The silly law. It has a place of its own after the real decisions, and is never an answer to a question.
export const FUN={title:'One more thing, just for fun',no:'No thanks',yes:cost=>`Yes, for ${cost}`};

// ---------- what a home got, on a person's card ----------
// n: how many times. Without a number, only the kind of help is said: what it cost the council is never what it was worth to the home.
const x=(n,one,many)=>`${n} ${n===1?one:many}`;
export const GOT={care:n=>n?`looked after the children ${x(n,'time','times')}`:'someone to look after the children',elder:n=>n?x(n,'visit','visits')+' so far':'visits at home',fare:n=>n?x(n,'free ride','free rides')+' so far':'free bus rides',food:n=>n?x(n,'school lunch','school lunches')+' so far':'help with food',train:()=>'a place in class',build:()=>'more homes to choose from',fair:()=>'came along'};
// The help that is real money for the home, or paid a bill it had.
export const CASH=['cash','rent','clinic'];

// ---------- how a life is going, on a card ----------
// d: how far it moved in a week, from 0 to 1. Nothing is said when it hardly moved.
export const moved=d=>Math.abs(d)<=.04?'':`${Math.abs(d)>.15?'a lot':'a little'} ${d>0?'more':'less'} than last week`;
export const MARK={ok:['✓','good'],mid:['–','okay'],bad:['!','low']};

// ---------- the bar at the top ----------
export const BAR={last:'You decided',next:'Next meeting',end:'Results'};
// after: how many meetings come later.
export const left=after=>after?`${after} more after this`:'last one';

// ---------- the first time a choice reaches somebody ----------
// n: the person and what they do, from since.js: "Kit, who is 6,". X takes off the last comma. jobs gets the name alone. w: who gets it. by: whose wages, for staff money. Shown only when it has really happened.
const X=n=>n.replace(/,$/,'');
export const FIRST={
 care:(n,w)=>w==='rota'?`Because of the sign-up sheet: a neighbor looked after ${X(n)}.`:`Because of the childcare room: ${n} had a first day there.`,
 cash:n=>`Because of the help with the bills: the first money came for ${X(n)}.`,
 jobs:(n,w,by)=>`Because of the keep-your-staff money: the council paid part of ${n}’s ${by||'wages'}.`,
 train:n=>`Because of the evening classes: ${n} went to a first class.`,
 rent:(n,w)=>w==='all'?`Because of the limit on rents: ${n} had a first rent day under it.`:`Because of the help with rent: the first payment came for ${X(n)}.`,
 build:n=>`Because of the new homes: rent gets a little easier for ${X(n)}.`,
 clinic:n=>`Because of the cheaper clinic: a smaller clinic bill for the home of ${X(n)}.`,
 center:n=>`Because of the family center: ${n} went for the first time.`,
 elder:(n,w)=>w==='rota'?`Because of the sign-up sheet: a neighbor helped ${X(n)}.`:`Because of the help at home: ${n} had a first visit.`,
 food:(n,w)=>w==='strict'?`Because of the free school lunches: ${n} had one for the first time.`:w==='need'?`Because of the food vouchers: the first one came for ${X(n)}.`:`Because of the frozen prices: ${n} bought groceries at a frozen price.`,
 fare:n=>`Because of the free buses: ${n} had a first free ride.`,
 fair:n=>`Because of the street fair: ${n} came along.`,
 tax:(n,sum)=>`Because of the new tax: ${sum} so far from the home of ${X(n)}.`
};
