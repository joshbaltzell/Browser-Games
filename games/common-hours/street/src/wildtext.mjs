// Words for the small new things on the street: the silly laws, the dollar's walk, the pigeon, the keepsakes and the guess card. Words only. It reads the town and never changes it.
import * as E from './economy.mjs';
import {PEOPLE as FIRST,SHOPS} from './world.mjs';
import {NEIGHBORS} from './neighbors.mjs';
const PEOPLE=[...FIRST,...NEIGHBORS];
import {PROGRAMS} from './programs.mjs';
import {count} from './goals.mjs';
const info=Object.fromEntries(PEOPLE.map(p=>[p.id,p])), poss=n=>n+'’s', list=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' and '+l.at(-1), few=(l,n=3)=>l.length>n?`${l.slice(0,n).join(', ')} and ${l.length-n} more`:list(l);

// ---------- silly laws ----------
export const WILD_ASK='Something silly?';
const WILD={
 pancakes:{name:'Free pancakes at Dot’s',icon:'🥞',what:'On Saturday mornings, pancakes at Dot’s are free. The council pays Dot for every plate.',good:'A hot breakfast, with company.',bad:'The more people come, the more it costs the council.',sofar:'Free pancakes this Saturday morning, at Dot’s.'},
 nap:{name:'Town nap time',icon:'😴',what:'Every day at 2, a bell rings and the town lies down for an hour. The council pays for the bell and the blankets.',good:'People get a rest.',bad:'The shops shut from 2 to 3, and miss an hour of customers.',sofar:'Nap time at 2. Shops open again at 3.'},
 party:{name:'Friday street party',icon:'🎉',what:'Every Friday evening there is a party by the fountain. The council pays the band.',good:'Company for anyone who comes.',bad:'People get to bed later, and Saturday can feel it.',sofar:'Street party on Friday evening, by the fountain.'},
 noschool:{name:'Pajama Wednesdays',icon:'🧦',what:'No school on Wednesdays. The council pays for games in the park, and pajamas are allowed.',good:'A day of play for the children.',bad:'Parents who work have to find somebody to mind the little ones.',sofar:'No school on Wednesday. Pajamas are allowed.'},
 sing:{name:'Sing for your shopping',icon:'🎤',what:'Sing at Ray’s till, and the council pays a quarter of your shopping.',good:'Cheaper groceries for anybody with a song.',bad:'The council pays the difference, and the line moves slowly.',sofar:'Sing at Ray’s till, and pay a quarter less.'}
};
export const wildText=id=>Object.hasOwn(WILD,id)?WILD[id]:null;

// ---------- follow a dollar ----------
export const DOLLAR={title:'Follow a dollar',note:'All the dollars in the tin are mixed together, so this is a dollar like this one.',skip:'Skip',done:'That is where it went.'};
const PLACE={hotel:'the hotel',clinicCo:'the clinic',works:'the bicycle works',town:'the council',outside:'a business outside town',bank:'the bank'};
const spot=(S,id)=>PLACE[id]||(SHOPS[id]?{grocery:'Ray’s Grocery',diner:'Dot’s Diner',bakery:'the bakery',books:'the bookshop'}[id]:S.hh[id]?poss(S.hh[id].name||S.P[id]?.name||info[id]?.name||'a neighbor')+' home':'a neighbor');
const FOR={'groceries':'groceries','eating out':'a meal out','treats':'a treat','fun':'a book','something nice':'something nice'};
const PAYS={care:'the childcare room',cash:'help with the bills',jobs:'keeping hotel staff on',train:'evening classes',rent:'help with rent',build:'new homes',clinic:'cheaper clinic visits',center:'the family center',elder:'help at home',food:'affordable food',fare:'free buses',fair:'the Saturday street fair'};
// One short line for stop i of E.dollar(S).
export function dollarLine(d,i,S){
  const n=S.P[d.who]?.name||null,c=E.money(d.cents),to=spot(S,d.to),from=spot(S,d.from);
  if(d.what==='tax')return`${c} ${n?`of ${poss(n)} pay `:''}went into the council tin, as tax.`;
  if(d.what==='saved')return`It is still in the tin, with the rest of the ${c}. It has not been spent yet.`;
  if(d.what==='shop')return i?`${from} paid ${n||'its owner'} ${c}.`.replace(/^t/,'T'):`${n||'The owner'} earned ${c} from ${from}.`;
  if(d.what==='wages')return d.from==='town'?i?`The council paid ${n||'one of its staff'} ${c} in wages, with dollars like this one.`:`${n||'One of its staff'} earned ${c}, working for the council.`:`${n||'A neighbor'} earned ${c} at ${from}.`;
  if(d.what==='wild')return`The council paid ${to} ${c}, for the silly law.`;
  if(PAYS[d.what])return d.to==='outside'?`The council spent ${c} on ${PAYS[d.what]}, with dollars like this one.`:`The council paid ${S.hh[d.to]&&n?n:to} ${c} for ${PAYS[d.what]}, with dollars like this one.`;
  const what=FOR[d.what]||'shopping';
  return i===1?`No tax was taken, so it stayed in ${n?poss(n):'the same'} pocket. ${n||'Then somebody'} spent ${c} on ${what} at ${to}.`:`${n||'A neighbor'} spent ${c} on ${what} at ${to}.`}

// ---------- the pigeon ----------
export const PET={name:'Crumb',role:'A pigeon with a sash'};
const on=(S,k)=>S.now.some(e=>e.k===k), hour=S=>E.mins(S)/60, season=S=>(S.first+Math.floor(E.day(S)/28))%4, wild=(S,k)=>S.wild?.k===k;
// [id, test, line]. Only what is true now, or what a pigeon would do anyway. It has no opinion about the council.
export const TAPS=[
 ['coo',()=>1,'Coo.'],
 ['coo2',()=>1,'Coo? Coo.'],
 ['sash',()=>1,'Crumb straightens the sash. It was straight before.'],
 ['walk',()=>1,'Crumb walks three steps, to show how it is done.'],
 ['puff',()=>1,'Crumb puffs up, and is now a slightly rounder pigeon.'],
 ['spin',()=>1,'Crumb turns all the way round. Nothing has changed back there.'],
 ['head',()=>1,'Crumb tilts its head at you. You may tilt yours.'],
 ['foot',()=>1,'Crumb looks at one foot, then the other. Both present.'],
 ['wing',()=>1,'Crumb stretches a wing. It goes on for longer than you would think.'],
 ['feather',()=>1,'Crumb tidies one feather. The others will have to wait.'],
 ['nod',()=>1,'Crumb nods. Crumb nods at everything. It is the neck.'],
 ['fed',S=>{const R=E.records(S),r=R.now.weeks?R.now:R.last;return r&&r.due&&!Object.values(r.miss||{}).some(Boolean)},'Supper crumbs! Crumb eats them in order of size.'],
 ['snow',S=>on(S,'cold')||on(S,'winter'),'Crumb is wearing its feathers on the thick setting.'],
 ['shelter',S=>on(S,'winter'),'Crumb is under the ledge, out of the snow. There is room for one more pigeon.'],
 ['bakery',S=>hour(S)>=7&&hour(S)<14&&E.dow(S)!==6,'The bakery is open. Crumb is facing that way.'],
 ['early',S=>hour(S)>=5&&hour(S)<8,'Crumb is up early. Crumb would like that noticed.'],
 ['night',S=>hour(S)>=21||hour(S)<5,'Crumb is asleep with one eye open. Now two. Now one again.'],
 ['spring',S=>season(S)===0,'It is spring. Crumb is carrying a twig, and will not say why.'],
 ['summer',S=>season(S)===1,'It is summer. Crumb is standing in the only bit of shade.'],
 ['autumn',S=>season(S)===2,'It is autumn. Crumb has walked on a crunchy leaf, and gone back to do it again.'],
 ['winter',S=>season(S)===3,'It is winter. Crumb is twice as round as in summer. It is mostly air.'],
 ['film',S=>on(S,'film'),'There is a film crew in town. Crumb is showing them its good side. It is the left.'],
 ['wedding',S=>on(S,'busy'),'It is wedding season. Crumb has heard about the rice.'],
 ['bridge',S=>on(S,'bridge'),'The bridge is shut. Crumb flies over it, slowly, so everyone can see.'],
 ['nap',S=>wild(S,'nap')&&hour(S)>=14&&hour(S)<15,'Shh. It is nap time. Crumb is following the law.'],
 ['pancakes',S=>wild(S,'pancakes'),'Pancakes on Saturday. Crumb has written it down, in footprints.'],
 ['party',S=>wild(S,'party'),'There is a party on Fridays. Crumb has been practicing the walk.'],
 ['pajamas',S=>wild(S,'noschool'),'Pajama Wednesdays. Crumb is always in pajamas.'],
 ['song',S=>wild(S,'sing'),'Singing gets you a cheaper shop at Ray’s. Crumb knows one song. It is coo.']
];
// The nth tap. Lines about today come up every other tap. last: the id shown before, so the same one never comes twice running.
export function petTap(S,n=0,last=null){
  const ok=TAPS.filter(([id,t])=>id!==last&&t(S)),today=ok.filter(x=>x[1].length),always=ok.filter(x=>!x[1].length),L=n%2&&today.length?today:always,i=Math.floor(n/2),t=L[(i+E.day(S)*5)%L.length];
  return{id:t[0],text:t[2]}}

// ---------- keepsakes ----------
const names=(S,k)=>Object.keys(S.led[k]?.homes||{}).filter(h=>S.hh[h]).length;
const KEEP={
 care:()=>'Drawings from the childcare room',cash:S=>{const n=names(S,'cash');return`Envelopes that came for ${n===1?'one home':n+' homes'}`},jobs:()=>'A hotel bell, polished by the staff',
 train:S=>{const l=S.people.filter(p=>p.trained&&p.how==='class').map(p=>p.name);return l.length?`Class photo: ${few(l)}`:'A chalkboard from the evening class'},
 rent:S=>S.prog.rent?.who==='all'?'A rent book, with the same number on every page':'A rent book, with a stamp in it',build:()=>'Bunting for the new homes',clinic:()=>'A jar of clinic stickers',center:()=>'A paper rainbow from the family center',
 elder:()=>'Two teacups, from a visit',food:S=>S.prog.food?.who==='strict'?'A stack of school lunch trays':'A shopping basket, with a carrot in it',fare:()=>'A paper bus, folded from a timetable',fair:()=>'Flags from the Saturday fair'};
const ENDED={care:'Drawings from the childcare room, faded by the sun',cash:'An old envelope, kept for shopping lists',jobs:'A hotel bell, a little dusty',train:'An old class timetable',rent:'An old rent book',build:'Bunting from moving day',clinic:'One clinic sticker, still sticking',center:'A paper rainbow, gone pale',elder:'Two teacups, washed and put away',food:'An empty shopping basket',fare:'A paper bus, gone soft at the corners',fair:'One flag from the fair'};
// k: a program id, 'ended' with the program as id, 'pancakes', 'jar' or 'trophy'. Null when it would not be true.
export function keepsake(k,S,id=null){
  const reached=p=>Object.hasOwn(PROGRAMS,p)&&E.reach(S,p).homes>0;
  if(k==='ended')return reached(id)&&!S.prog[id]?ENDED[id]:null;
  if(k==='jar')return S.people.some(p=>p.log.some(l=>/^(Gave up an evening to help|Handed .+ back|Laid )/.test(l.text)))?'A thank-you jar, from one neighbor to another':null;
  if(k==='trophy')return S.P.len?'Len’s chess trophy':null;
  if(k==='pancakes'){const n=(S.wilds||[]).filter(w=>w.k==='pancakes').reduce((a,w)=>a+(w.used||0),0);return n?`A wheelbarrow for ${n===1?'one pancake plate':n+' pancake plates'}`:null}
  return KEEP[k]&&reached(k)?KEEP[k](S):null}

// ---------- the guess card ----------
const OLD=['rent','center','slump'], FLOW=['kids','kidsgap','kidscare','care'];
// Each question by what it counts. w: 'the coming season', or 'the season before we meet again'.
const ASK={
 kids:(w,g)=>`In ${w}, how many of the ${g.of} children will have supper every night?`,
 kidsgap:w=>`In ${w}, how many times will a parent need somebody to mind a child, and find nobody?`,
 kidscare:w=>`In ${w}, how many hours will neighbors spend minding each other’s children for free?`,
 kidsstart:()=>'When we meet again, how many children will be off to a strong start?',
 work:()=>'When we meet again, how many adults who want work will have it?',
 worklive:()=>'When we meet again, how many workers will take home enough to pay for the basics?',
 learn:()=>'When we meet again, how many adults will have learned a new skill?',
 homerent:(w,g)=>`When we meet again, how many of the ${g.of} renting homes will be up to date with the rent?`,
 care:(w,g)=>`In ${w}, how many of the older people who need help will get it every time?`,
 caretired:(w,g)=>`When we meet again, how many of the ${g.of} neighbors who help others will be worn out?`};
// Which count to ask about, now that the choice is made. A count the choice has as good as settled is left out: a room open to all leaves nobody stuck for a sitter, help for every older person leaves nobody without, and a center for every family gives every child a strong start.
// Tax is never asked. The tax board shows what each rate costs a home, so the answer is already on the screen. dev/guesses.mjs plays the common choices and fails if an answer could be known beforehand.
const who=(S,k)=>S.prog[k]?.who||null, sitter=S=>who(S,'care')?'worklive':'kidsgap', carer=S=>({all:'worklive',rota:'caretired'})[who(S,'elder')]||'care';
const PICKS={nora:sitter,payday:S=>['need','strict'].includes(who(S,'care'))?'kidsgap':sitter(S),winter:()=>'kids',slump:()=>'work',older:sitter,rent:()=>'homerent',center:S=>who(S,'center')==='all'?'kids':'kidsstart',elder:carer,closing:S=>who(S,'train')?'learn':'work'};
const YEARS={kids:()=>'kids',work:()=>'worklive',learn:()=>'learn',home:()=>'homerent',tax:()=>'worklive',care:S=>who(S,'elder')==='all'?'worklive':who(S,'elder')==='rota'?'caretired':'care'};
// {measure, unit, q, now, start, min, max, step}. now is null while there is no finished season to count: show no number for today.
export function guessFor(ch,S,picks,{later=false}={}){
  if(OLD.includes(ch)&&!later)return{old:true};
  const C=count(S),k=[(ch==='years'?YEARS[picks?.[0]]||YEARS.kids:PICKS[ch])?.(S),'worklive','work'].find(k=>k&&C[k]),g=k&&C[k];if(!g)return null;
  const w=S.every>1?'the season before we meet again':'the coming season',R=E.records(S),now=FLOW.includes(k)&&!R.now.weeks&&!R.last?null:g.n,of=k==='worklive'?C.work?.of??g.of:k==='care'?S.people.filter(p=>p.age>=72).length:g.of; // somebody may find work, or turn 75, before then
  const start=now===null?g.of??(k==='kidscare'?75:0):now;
  return{measure:k,unit:g.unit,q:ASK[k](w,g),now,start,min:0,max:of??Math.max(k==='kidscare'?400:20,start*3),step:1}}
