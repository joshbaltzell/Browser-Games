// The Alderbank Gazette: the front page that opens each later meeting and the ending. Words only. It reads the two towns and never changes them.
// Every line has a test, and is only printed when the test holds for this town since the last choice. Bad news is told plainly. Jokes are about the pigeons, never about somebody who is short.
import * as E from './economy.mjs';
import {PEOPLE as FIRST,PRICE} from './world.mjs';
import {NEIGHBORS} from './neighbors.mjs';
import {PROGRAMS,EVENTS} from './programs.mjs';
import {count} from './goals.mjs';
import {CHAPTER} from './goaltext.mjs';
import {voices,STAFFED} from './voices.mjs';
import {wildText} from './wildtext.mjs';
export const NAME='The Alderbank Gazette', SEE='See the numbers', RIVER_TITLE='From across the river', MAX={head:60,story:160,river:110};
// Everybody there is to write about. Who lives in this town is S.P, and nothing is printed about anybody else.
const PEOPLE=[...FIRST,...NEIGHBORS];
const SEASONS=['Spring','Summer','Autumn','Winter'], info=Object.fromEntries(PEOPLE.map(p=>[p.id,p])), idOf=Object.fromEntries(PEOPLE.map(p=>[p.name,p.id]));
const m=c=>E.money(Math.round(c/(Math.abs(c)<1000?1:100))*(Math.abs(c)<1000?1:100)), cap1=t=>t.charAt(0).toUpperCase()+t.slice(1), pl=(n,one,many=one+'s')=>n===1&&one==='time'?'once':`${n>999?String(n).replace(/\B(?=(\d{3})+$)/g,','):n} ${n===1?one:many}`, is=n=>n===1?'is':'are', sum=o=>Object.values(o||{}).reduce((a,b)=>a+b,0), low=s=>/^(Saturday|Friday|Pajama|Ray|Dot)/.test(s)?s:s.charAt(0).toLowerCase()+s.slice(1);
const tidy=t=>t.replace(/^once/,'Once').replace(/'/g,'’').replace(/\bray(?=’s\b)/g,'Ray');
const list=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' and '+l.at(-1);
// In the bigger town, ten names do not fit in a headline.
const crowd=(X,l)=>X.S.people.length>30&&list(l).length>38?[`${l.length} neighbors`]:l;

// Who somebody is, for a reader who has never met them: "Bex, welder" under an ad. Only what is true today. Somebody out of work is just a name.
const AT_WORK=[[/^Hotel kitchen/,'hotel cook'],[/^Hotel garden/,'hotel gardener'],[/^Hotel laundry/,'hotel laundry worker'],[/^Hotel rooms/,'hotel housekeeper'],[/^Hotel breakfasts/,'hotel breakfast cook'],[/^Bicycle parcels/,'bicycle courier'],[/^Bakery counter/,'bakery helper'],[/^Parcel sorting/,'parcel sorter'],[/^Clock and chair/,'clock and chair mender'],[/^Bicycle works/,'bicycle maker'],[/^(Hotel|Clinic) front desk/,'$1 front desk']];
const OWNS={grocery:'grocer',diner:'runs the diner',bakery:'baker',books:'bookseller'};
export const signed=(S,id)=>{const p=S.P[id],t=E.inWork(S,p)&&S.jobs[p.job]?.title,hit=t&&AT_WORK.find(x=>x[0].test(t)),as=p.child?`age ${p.age}`:p.owns?OWNS[p.owns]:hit?t.replace(new RegExp(hit[0].source+'.*'),hit[1]):t||(id==='gus'?'handyman':id==='alma'?'landlady':p.pension?'retired':'');return tidy(p.name+(as?`, ${/^age/.test(as)?as:low(as)}`:''))};

// ---------- what happened since the last choice ----------
// Every line of the news and the diaries that the paper looks for. dev/gazette.mjs fails if one of these no longer matches anything the town writes.
export const LOOKS_FOR=[/^Skipped supper/,/^Could not cover/,/^Borrowed/,/^Put \$/,/^Gave up an evening to help/,/^Set (?:an|\d+) extra /,/^Said yes to looking/,/^It is over: /];
export function look(S,B,F){
  const from=F.from||{},day0=from.day||0,t0=day0*E.DAY+600,D=E.day(S),X={S,B,F,D,seasons:Math.max(1,Math.round((D-day0)/28)),C:count(S),b:count(B)};
  X.news=S.news.filter(n=>n.t>t0);
  X.told=re=>{for(const n of X.news){const f=n.text.match(re);if(f)return f}return null};
  X.all=re=>X.news.map(n=>n.text.match(re)).filter(Boolean);
  // The people who have a matching line in their own diary since then, newest first.
  X.logs=re=>S.people.flatMap(p=>p.log.filter(l=>l.t>t0).map(l=>({p,t:l.t,f:l.text.match(re)}))).filter(x=>x.f).sort((a,b)=>b.t-a.t);
  // How much a whole-chapter count has grown since the last choice, in the player's town or in Bellwick.
  X.since=(k,s='S')=>{const now=(s==='S'?X.C:X.b)[k]?.all,was=from[s]?.goals?.[k]?.all;return now&&was?now.n-was.n:null};
  X.was=k=>from.was?.[k]??null;
  X.add=k=>from.S&&S.sum[k]!==undefined&&from.S[k]!==undefined?S.sum[k]-from.S[k]:0;
  X.miss=Math.max(0,X.since('kids')||0);X.owed=sum(E.records(S).owed);X.unmet=Math.max(0,X.since('care')||0);X.gap=Math.max(0,X.since('kidsgap')||0);
  X.behind=Object.values(S.hh).filter(h=>h.late.rent+h.late.bills>0).length;X.kids=S.people.filter(p=>p.child&&p.hh!=='dot').length;
  X.hungry=h=>S.people.some(p=>p.hh===h&&p.log.some(l=>/^Skipped supper/.test(l.text)));
  X.sore=id=>{const h=S.P[id]?.hh;return!h||X.hungry(h)||S.people.some(p=>p.hh===h&&(E.records(S).owed[p.id]||0)>=100)}; // no jokes about a home that is short of supper or waiting for pay
  X.ev=k=>S.now.some(e=>e.k===k)||X.news.some(n=>n.text.startsWith(EVENTS[k].name+'.'));
  X.over=k=>!S.now.some(e=>e.k===k)&&!!X.told(new RegExp('^It is over: '+EVENTS[k].name.toLowerCase()+'\\.$'));
  // Homes a program has reached since the last choice.
  X.reached=k=>{const L=S.led[k]?.homes||{},was=from.homes?.[k]||{};return Object.keys(L).filter(h=>S.hh[h]&&L[h]>(was[h]||0))};
  X.law=()=>{const w=(S.wilds||[]).at(-1);return w&&w.used>0&&w.at>=day0?w:null}; // the silly law since the last meeting, if anybody used it
  X.homes=Object.keys(S.hh).length;X.season=SEASONS[(S.first+Math.floor(D/28))%4];X.year=1+Math.floor(D/112);
  X.trouble=X.miss>0||X.owed>=100;
  // How big the town is beside the smaller one. In a town of 48, twice as much goes wrong in an ordinary week, so it takes twice as much to be big news.
  X.size=S.big?2:1;
  // Who had work at the last choice, and is looking now. One person is ordinary news. Several at once, or anybody while the hotel is in trouble, is a lead.
  X.lost=S.people.filter(p=>from.who?.[p.id]?.work&&!works(S,p)&&!info[p.id].pension&&!p.child&&p.seek);X.shock=X.ev('slump')||X.ev('closing');X.lead=X.lost.length>X.size||X.shock&&X.lost.length>=X.size;
  // An open job and somebody looking, at the same time, and what keeps them apart. A missing skill or the hours first, then somebody waiting to hear.
  X.open=S.openings.filter(o=>o.at<=D);
  X.gapjob=()=>{const L=[];for(const p of S.people)if(!p.child&&p.seek&&!works(S,p))for(const o of X.open){const kid=S.people.find(c=>c.small&&info[c.id].parent===p.id);L.push({p,o,kid,why:o.job.trained&&!p.trained&&info[p.id].trade!==o.job.by?'skill':kid&&(o.passed?.includes(p.id)||(o.job.s<8.9||o.job.e>17)&&!(o.job.s>=8&&S.prog.care))?'hours':o.apps?.includes(p.id)?'applied':'time'})}
    const rank=['skill','hours','applied','time'];return L.sort((a,b)=>rank.indexOf(a.why)-rank.indexOf(b.why))[0]||null};
  // Missed suppers and late pay lead the page when they are new and more than a little (five suppers a season, or $100), clearly worse than on the last two pages, or severe. Otherwise they are always told in the "also" line. Each page leaves its figures in an id: n.<suppers a season>.<cents owed>.
  const last=(F.used||[]).filter(u=>u.startsWith('n.')).slice(-2).map(u=>u.split('.')),m0=Math.max(0,...last.map(l=>+l[1])),o0=Math.max(0,...last.map(l=>+l[2])),rate=X.miss/X.seasons,Z=X.size,owes=E.records(S).owed;
  X.missed=S.people.map(p=>({p,n:(E.records(S).all.miss?.[p.id]||0)-(from.who?.[p.id]?.miss||0)})).filter(x=>x.n>0).sort((a,b)=>b.n-a.n);
  X.severe={supper:X.missed.filter(x=>x.p.child&&x.n>28*X.seasons/4).length,owed:S.people.filter(p=>{const j=S.jobs[p.job];return j&&(owes[p.id]||0)>3*j.pay*j.days.length}).length};
  // After a sad headline the next two pages lead with something else, unless a second thing turns severe. So trouble that goes on and on leads every fourth page, and is told in the "also" line on the others.
  const heads=(F.used||[]).filter(u=>u.startsWith('h.')).slice(-3).map(u=>u.split('.')[1]);const lately=heads.slice(-2).some(g=>HEADS.find(h=>h[0]===g)?.[1]==='plain'&&g!=='plainly');X.sad=lately;X.long=g=>X.severe[g]>0&&!heads.includes(g)&&(Z<2||X.severe[g]>=4||!lately&&(X.severe[g]>1||!(F.used||[]).some(u=>u.startsWith(`h.${g}.`)))); // in the bigger town one bad case leads the first time, after that it takes two, and it takes four to lead straight after other sad news
  X.leads={supper:X.miss>0&&(!lately&&rate>=5*Z&&rate>=m0*1.5&&rate-m0>=3*Z||X.long('supper')),owed:!lately&&X.owed>=10000*Z&&X.owed>=o0*1.5&&X.owed-o0>=5000*Z||X.long('owed')};
  X.mark=`n.${X.miss?Math.max(1,Math.round(rate)):0}.${Math.round(X.owed)}`;
  return X}
const works=(S,p)=>!!p&&E.inWork(S,p), name=(S,id)=>S.P[id]?.name;

// ---------- headlines ----------
// [group, tone, test, lines]. The test gives null, or what the lines need plus a score: how much this matters. who: whose picture.
const program=k=>PROGRAMS[k].name;
export const HEADS=[
 ['supper','plain',X=>X.leads.supper&&{n:X.miss,s:66+Math.min(34,X.miss/Math.max(1,X.kids*X.seasons)*17)},[d=>`Children missed ${pl(d.n,'supper')} since the last meeting`,d=>`${pl(d.n,'supper')} missed by children since we last met`,d=>`Some cupboards were bare: children missed ${pl(d.n,'supper')}`,d=>`Not every child had supper every night: ${d.n} missed`,d=>`Suppers missed by children: ${d.n} since last time`,d=>`Supper wasn’t on every table: children missed ${d.n}`,d=>`For some children, no supper: it happened ${pl(d.n,'time')}`,d=>`Some homes ran short: ${pl(d.n,'child’s supper','children’s suppers')} missed`]],
 ['owed','plain',X=>{if(!X.leads.owed)return null;const o=Object.entries(E.records(X.S).owed).filter(([id,c])=>c>=100&&X.S.P[id]).sort((a,b)=>b[1]-a[1]);return o.length&&{n:m(sum(E.records(X.S).owed)),a:name(X.S,o[0][0]),who:o[0][0],s:88}},[d=>`The council owes its own staff ${d.n}`,d=>`${d.a} works for the council and is waiting to be paid`,d=>`Council staff are waiting for ${d.n} in late pay`,d=>`The council is ${d.n} behind with its own staff’s pay`,d=>`Late pay at the town hall: ${d.n} still owed`,()=>'The council still hasn’t paid its staff in full']],
 ['broke','plain',X=>{const f=X.told(/^The council ran out of money\. (.+) has stopped\.$/);return f&&{n:low(f[1]),s:82}},[d=>`Council runs out of money. Stopped: ${d.n}`,d=>`The council tin is empty. Stopped: ${d.n}`]],
 ['letgo','plain',X=>{const l=[...new Set(X.all(/^The hotel let (.+) go\.$/).map(f=>f[1]))].filter(n=>X.S.P[idOf[n]]&&!works(X.S,X.S.P[idOf[n]]));return l.length&&(l.length>X.size||X.lead&&l.length>=X.size)&&{l,n:l.length,who:idOf[l[0]],s:72+l.length*3/X.size}},[d=>d.n===1?`${d.l[0]}’s job at the hotel has ended`:`${d.n} people have lost their hotel jobs`,d=>`${list(d.l)} ${d.n===1?'has lost a job':'have lost their jobs'} at the hotel`,d=>`${list(d.l)} ${d.n===1?'needs a new job':'need new jobs'} after the hotel cuts`]],
 ['lostjob','plain',X=>{const l=X.lost;return l.length&&X.lead&&{l:l.map(p=>p.name),n:l.length,who:l[0].id,s:60+l.length*3/X.size}},[d=>`${list(d.l)} ${d.n===1?'is':'are'} out of work and looking`,d=>d.n===1?`One more neighbor is looking for work: ${d.l[0]}`:`${d.n} more neighbors are looking for work`,d=>`Do you know of a job for ${list(d.l)}?`]],
 ['alone','plain',X=>X.unmet>0&&{n:X.unmet,s:52+Math.min(26,X.unmet/X.seasons/X.size)},[d=>`On ${pl(d.n,'day')}, an older neighbor needed help and had none`,d=>`Nobody could come: ${pl(d.n,'day')} without help for older people`,d=>`Days when an older neighbor had no help: ${d.n}`,d=>`On ${pl(d.n,'day')}, nobody could help an older neighbor`]],
 ['late','plain',X=>{const h=X.C.homerent;if(!h)return null;const n=h.of-h.n,was=X.was('homerent'),w=was===null?0:h.of-was;return n>0&&{n,of:h.of,s:46+(n*3+Math.max(0,n-w)*6)/X.size}},[d=>`${pl(d.n,'home')} ${is(d.n)} behind with the rent`,d=>`Rent is late at ${d.n} of ${d.of} homes`,d=>`${d.n} of ${d.of} homes could not pay all the rent`,d=>`Behind with the rent: ${pl(d.n,'home')}`]],
 ['gap','plain',X=>X.gap>0&&{n:X.gap,s:44+Math.min(24,X.gap/X.seasons*2/X.size)},[d=>`Nobody was free to watch a child: it happened ${pl(d.n,'time')}`,d=>`${pl(d.n,'time')}, a parent could not find a babysitter`,d=>`Babysitters were hard to find: ${pl(d.n,'time')}, nobody came`,d=>`No babysitter to be found: it happened ${pl(d.n,'time')}`]],
 ['shut','plain',X=>X.S.shut&&{s:58},[()=>'One apartment is closed until it is repaired',()=>'An apartment stands empty, waiting for repairs']],
 ['wear','plain',X=>X.S.wear>.35&&!X.S.shut&&{who:'alma',s:49},[()=>'The apartments need repairs that haven’t been done',()=>'Repairs at the apartments have been put off']],
 ['shift','plain',X=>{const l=[...new Set(X.all(/^Quiet week at the .+?\. (.+) loses a shift\.$/).map(f=>f[1]))],only=!X.told(/^Quiet week at the (?!hotel)/);return l.length&&{n:l.length,only,s:50+l.length/X.size}},[d=>d.only?'The hotel is quiet, so some staff lost shifts':'Business is quiet, so some people lost shifts',d=>`Quiet weeks ${d.only?'at the hotel ':''}cost ${pl(d.n,'person','people')} a shift`]],
 ['slump','plain',X=>X.S.now.some(e=>e.k==='slump')&&{s:57},[()=>'The hotel is still waiting for its guests',()=>'A long, quiet year at the hotel goes on',()=>'Few guests at the hotel, and nobody knows for how long']],
 ['closing','plain',X=>X.ev('closing')&&{s:76},[()=>'The hotel closes half its floors for good',()=>'Half the hotel’s jobs are gone, and not coming back']],
 ['rents','plain',X=>X.ev('rents')&&{who:'mina',s:70},[()=>'Rents go up by a third',()=>'The rent letters are here, and the rents have gone up']],
 ['surge','plain',X=>X.S.now.some(e=>e.k==='surge')&&{s:56},[()=>'Food and bills cost a third more',()=>'Prices are up all over, and staying up for now']],
 ['squeeze','plain',X=>X.ev('squeeze')&&{who:'omar',s:62},[()=>'The council will get $90 less every season',()=>'$90 a season less for the council from now on']],
 ['cold','plain',X=>X.S.now.some(e=>e.k==='winter')&&{s:58},[()=>'Snow all season, and heating costs more',()=>'A hard winter: heating costs more in every home']],
 // Good or ordinary news from here on.
 ['winterover','light',X=>X.over('winter')&&{who:'abe',s:62},[()=>'The hard winter is over! The mittens may take a nap',()=>'The snow has melted, and the lost mittens turn up',()=>'The hard winter is over! Abe takes off three sweaters']],
 ['slumpover','light',X=>X.over('slump')&&{who:'cal',s:74},[()=>'Guests are back! The hotel has polished its doorbell',()=>'The long quiet is over: the hotel is busy again',()=>'The hotel is busy again! Ding, ding, ding goes the bell']],
 ['surgeover','light',X=>X.over('surge')&&{who:'ray',s:62},[()=>'Food and bills cost less again at last',()=>'Groceries cost less again. Hello again, carrots!']],
 ['paidback','light',X=>X.owed<100&&!!X.told(/^The council has paid .+ what it owed/)&&{who:'omar',s:68},[()=>'The council has paid its staff all it owed',()=>'Council staff get their late pay, every cent of it']],
 ['fed','light',X=>!X.trouble&&(X.since('kids')!==null)&&X.kids>0&&(E.records(X.S).all.due>0)&&{n:X.kids,s:(X.F.from?.S?.goals?.kids?.all?.n>0?60:['winter','years'].includes(X.F.ch)?55:46)},[()=>'Every child had supper, every single night',()=>'No child has missed a supper since the last meeting',d=>`Supper every night for all ${d.n} children, peas and all`,()=>'Every child had supper. The peas went last',()=>'Supper for every child! Even the broccoli got eaten',()=>'Full plates for every child in town']],
 ['job','light',X=>{const l=[...new Map(X.all(/^(.+) starts a new job: (.+)\.$/).map(f=>[f[1],f[2]])).entries()].filter(([n,j])=>X.S.jobs[X.S.P[idOf[n]]?.job]?.title.toLowerCase()===j);return l.length&&{a:l[0][0],j:l[0][1],n:l.length,l:l.map(x=>x[0]),who:idOf[l[0][0]],s:50+l.length*3/X.size}},[d=>d.n===1?`New job for ${d.a}: ${d.j}`:`New jobs for ${list(d.l)}`,d=>d.n===1?`${d.a} starts a new job, and sets three alarm clocks`:`${d.n} neighbors start new jobs`,d=>`${d.a} has a new job, and a very well ironed shirt`,d=>`“You start Monday!” New jobs for ${list(d.l)}`,d=>`Hired! Hooray for ${list(d.l)}!`]],
 ['backwork','light',X=>{const c=X.C.work,w=X.was('work');return c&&w!==null&&c.n===c.of&&w<c.n&&{n:c.n,s:57}},[()=>'Rare sight: everyone who wants a job has one',d=>`All ${d.n} people who want work have it. Quick, a photo!`,()=>'Everyone who wants a job has one. We counted twice']],
 // The same news on a day when there is no open job either.
 ['bareboard','light',X=>{const c=X.C.work,w=X.was('work');return c&&w!==null&&c.n===c.of&&w<c.n&&!X.open.length&&{n:c.n,s:58}},[d=>`${d.n} jobs for ${d.n} people, and one very bored job board`,()=>'The job board is empty. A pigeon has moved in']],
 ['between','light',X=>X.lost.length>0&&!X.lead&&{a:X.lost[0].name,who:X.lost[0].id,s:54},[d=>`${d.a} is looking for a new job`,d=>`${d.a} needs a new job. Do you know of one?`,d=>`Know of a good job? ${d.a} would like to hear`]],
 ['match','light',X=>{const g=X.gapjob();return g&&{a:g.p.name,who:g.p.id,s:(g.why==='skill'||g.why==='hours'?56:48)-(X.size-1)*8}},[d=>`One job is open, and ${d.a} needs one. Why the wait?`,d=>`A job is open, but ${d.a} is still looking`,d=>`A job looks for somebody. ${d.a} looks for a job`]],
 ['passed','light',X=>{const l=X.S.people.filter(p=>p.trained&&p.how==='class'&&X.F.from?.who?.[p.id]&&!X.F.from.who[p.id].skill);return l.length&&{l:crowd(X,l.map(p=>p.name)),n:l.length,who:l[0].id,s:52+l.length}},[d=>`${list(d.l)} ${d.n===1?'passes':'pass'} the evening class`,d=>`Pencils down! ${list(d.l)} passed the evening class`,d=>`Homework done, class passed: ${list(d.l)}`]],
 ['trade','light',X=>{const l=X.S.people.filter(p=>p.trained&&p.how==='job'&&X.F.from?.who?.[p.id]&&!X.F.from.who[p.id].skill);return l.length&&{l:crowd(X,l.map(p=>p.name)),n:l.length,who:l[0].id,s:47+l.length}},[d=>`${list(d.l)} learned a new trade`,d=>`${list(d.l)} learned a whole new skill at work`,d=>`A brand new skill, learned at work: ${list(d.l)}`]],
 ['grown','light',X=>{const f=X.told(/^(.+) has finished school\.$/);return f&&{a:f[1],who:idOf[f[1]],s:56}},[d=>`${d.a} finishes school. School pretends not to cry`,d=>`School’s out for ${d.a}, and this time for good`]],
 ['walks','light',X=>{const l=X.all(/^(.+) is (\d+), and walks home from school alone now\.$/);return l.length&&{a:l[0][1],n:l[0][2],who:idOf[l[0][1]],s:51}},[d=>`${d.a} is ${d.n} and walks home from school alone now`,d=>`${d.a}, ${d.n}, now walks home without a grown-up`,d=>`Big news on small feet: ${d.a} walks home alone`]],
 ['family','light',X=>X.S.hh.rosa&&X.ev('family')&&{who:'rosa',s:64},[()=>'New family in town! Ivy has a rabbit. Bo is a dinosaur',()=>'Rosa, Ivy and Bo move in. Bo says rawr']],
 ['homes','light',X=>X.told(/^The new homes are finished/)&&{s:63},[()=>'The new homes are finished, and every key fits',()=>'New homes are ready. Rents ease across town']],
 ['owner','light',X=>X.told(/ has finished a new home\./)&&{who:X.told(/^Alma has finished/)?'alma':null,s:58},[()=>'A new home is finished. It smells of paint',()=>'One more home in town, with a brand new doorbell']],
 ['loan','light',X=>X.told(/has paid off what it borrowed/)&&{who:'omar',s:61},[()=>'The council has paid back its loan for the new homes']],
 ['repaired','light',X=>!X.S.shut&&X.told(/^The empty (?:flat|apartment) has been repaired/)&&{who:'alma',s:55},[()=>'The empty apartment is fixed, and ready for somebody']],
 ['rentok','light',X=>{if(X.trouble)return null;const h=X.C.homerent,w=X.was('homerent');return h&&w!==null&&h.n===h.of&&w<h.n&&{n:h.of,s:53}},[()=>'Every home in town is up to date with the rent',d=>`Rent paid at all ${d.n} renting homes. High fives, everybody`]],
 ['cared','light',X=>!X.trouble&&X.C.care&&X.unmet===0&&X.since('care')!==null&&{s:X.F.from?.S?.goals?.care?.all?.n>0?51:34},[()=>'Older neighbors had help every day they needed it',()=>'Not a day without help for older neighbors',()=>'Older neighbors had a helping hand every single time']],
 ['film','light',X=>X.ev('film')&&{s:48},[()=>'Film crew comes to town, and everybody waves at it',()=>'Lights, camera, Alderbank! A film crew comes to town',()=>'Film crew comes to town, and eats all the sandwiches']],
 ['busy','light',X=>X.ev('busy')&&{s:45},[()=>'Wedding season fills the hotel, and rice fills the shoes',()=>'The hotel is full of weddings, and very full of cake',()=>'Here come the brides! The hotel is full']],
 ['flu','light',X=>X.ev('flu')&&{who:'priya',s:41},[()=>'The flu goes around town, and tires everybody out',()=>'Flu in town: lots of blankets, and lots of soup']],
 ['bridge','light',X=>X.ev('bridge')&&{who:'walt',s:42},[()=>'Bridge closed for repairs. Only the pigeons got across',()=>'Four days with no bridge, and no bus to the hotel']],
 ['snap','light',X=>X.ev('cold')&&!X.ev('winter')&&{who:'abe',s:43},[()=>'Brrr! A cold snap brings snow to town',()=>'Snow! The whole town runs to the window']],
 ['pipe','plain',X=>X.ev('pipe')&&{s:44},[()=>'Burst pipes at the apartments',()=>'A pipe burst, and every apartment got a repair bill']],
 ['prices','plain',X=>X.ev('prices')&&{who:'ray',s:43},[()=>'Food prices jumped for a while',()=>'Groceries cost more for a couple of weeks']],
 ['reach','light',X=>{const l=Object.keys(X.S.prog).filter(k=>!['rent','build','food','fair'].includes(k)).map(k=>[k,X.reached(k).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1])[0];return l&&{p:program(l[0]),n:l[1],of:X.homes,s:42}},[d=>`${d.p} reached ${pl(d.n,'home')} since we last met`,d=>`${d.p} reached ${d.n} of ${d.of} homes this time`]],
 ['nobody','plain',X=>{const k=Object.keys(X.S.prog).find(k=>!['rent','build','food','fair'].includes(k)&&!X.reached(k).length&&X.S.prog[k].who!=='rota');return k&&{p:program(k),s:45}},[d=>`${d.p}: no homes reached since last time`]],
 ['fair','light',X=>X.S.prog.fair&&sum(E.records(X.S).all.fair)>sum(X.F.from?.homes?.fair)&&{s:46},[()=>'A street fair every Saturday! The fountain joins in',()=>'The band plays on Saturdays. Pigeons keep the beat',()=>'The Saturday fair is on, and the pigeons are dancing']],
 ['tax','light',X=>{const n=X.since('tax');return n>=100&&{n:m(n),s:37}},[d=>`An average home paid ${d.n} in tax since the last meeting`,d=>`Tax since last time: ${d.n} for an average home`,d=>`We did the math: an average home paid ${d.n} in tax`]],
 ['notax','light',X=>X.owed<100&&X.S.tax===0&&X.since('tax')===0&&{s:39},[()=>'No tax at all since the last meeting',()=>'The tax rate is zero. That was quick to add up']],
 ['sitters','light',X=>{const n=X.since('kidscare');return n>=30&&X.gap===0&&{n,s:38}},[d=>`Neighbors babysat for ${d.n} hours, all for free`,d=>`${d.n} hours of babysitting, paid for in thank-yous`]],
 ['shifts','light',X=>{const n=X.add('shifts');return n>50&&{n:Math.round(n),s:32}},[d=>`The town worked ${d.n} shifts. Everybody, sit down!`,d=>`${d.n} shifts worked since we last met. Phew!`,d=>`After ${d.n} shifts of work, the town would like a cookie`]],
 ['wild','light',X=>{const w=X.law();return w&&{k:w.k,n:w.used,s:46}},[d=>({pancakes:`Free pancakes at Dot’s: ${pl(d.n,'plate')} eaten`,nap:'A bell rings at 2, and the whole town takes a nap',party:`Friday street parties: ${d.n} so far, all with dancing`,noschool:'No school on Wednesdays! Pajamas spotted in the park',sing:`${pl(d.n,'song')} sung at Ray’s, for cheaper groceries`})[d.k],d=>({pancakes:'Free pancakes on Saturdays! Dot’s smelled wonderful',nap:'Town nap time is over. Everybody has pillow hair',party:'The Friday parties are over. The band is still humming',noschool:'Pajama Wednesdays: a whole park full of slippers',sing:'Ray’s shoppers sang for their groceries, very loudly'})[d.k]]],
 ['season','light',X=>({x:X.season,s:26}),[d=>`${d.x} is here, right on time`,d=>`Hello, ${low(d.x)}! The town was expecting you`,d=>`It’s ${low(d.x)} again! The pigeons knew all along`,d=>`${d.x} starts today, and it’s a Monday. Of course`]],
 ['quiet','light',X=>!X.trouble&&!X.news.length&&{s:35},[()=>'Nothing much happened, says everybody in town',()=>'No big news! We sharpened all our pencils instead',()=>'No news today. We even asked the pigeons']],
 ['plainly','plain',()=>({s:1}),[()=>'What has changed since the last meeting',()=>'The town, since we last met',()=>'A look around town since the last meeting',()=>'Here is how the town is doing']]
];

// ---------- small stories ----------
// [group, title, test, lines, topic]. topic: the headline groups it must not sit beside. The test may give several people; one is picked.
const at=(X,k,re)=>X.S.people.filter(p=>p.act?.k===k&&(!re||re.test(p.act.label||''))).map(p=>({a:p.name,who:p.id,l:p.act.label}));
const diary=(re,f=()=>true)=>X=>X.logs(re).filter(x=>f(X,x)).map(x=>({a:x.p.name,who:x.p.id,f:x.f}));
const fine=(X,x)=>!X.S.people.some(p=>p.hh===x.p.hh&&p.log.some(l=>/^(Could not cover|Borrowed|Put \$|Skipped supper)/.test(l.text))); // no joke about a bill that hurt
const tx=(X,kind,min)=>Object.values(X.S.hh).flatMap(h=>{if(!h.tx.length||h.tx.at(-1).t>X.S.t-14*E.DAY)return[];const by={};for(const x of h.tx)if(x.kind===kind&&x.who&&x.t>X.S.t-14*E.DAY&&x.from===h.id){(by[x.who]??=[0,0])[0]++;by[x.who][1]+=x.amt}return Object.entries(by).filter(([id,v])=>v[0]>=min&&X.S.P[id]&&!X.S.P[id].owns).map(([id,v])=>({a:X.S.P[id].name,who:id,n:v[0],c:m(v[1])}))});
const one=(X,id)=>X.S.P[id];
export const STORIES=[
 ['late','A few minutes late',diary(/^Got to work (\d+) minutes late\.$/),[d=>`${d.a} got to work ${pl(+d.f[1],'minute')} late. The clock noticed. The clock always notices.`,d=>`${d.a} was ${pl(+d.f[1],'minute')} late for work, and tiptoed in. The squeaky door told everybody.`,d=>`${d.a} hurried to work, and was still ${pl(+d.f[1],'minute')} late. The shoes did their best.`]],
 ['back','Home again',diary(/^Handed (.+) back to (.+)\.$/),[d=>`${d.a} looked after ${d.f[1]}, then handed ${d.f[1]} back to ${d.f[2]}. Everybody involved would like a nap.`,d=>`${d.a} babysat ${d.f[1]}, and has now returned ${d.f[1]} to ${d.f[2]}, in one piece and still talking.`,d=>`${d.a} watched ${d.f[1]} for ${d.f[2]}. They played games. ${d.a} lost all of them.`,d=>`${d.a} brought ${d.f[1]} back to ${d.f[2]} after babysitting. They both had a lot to tell.`],['gap']],
 ['yes','“Yes,” says neighbor',diary(/^Said yes to looking after (.+)\.$/),[d=>`${d.a} said yes to looking after ${d.f[1]}. It’s a small word with a lot of running around in it.`,d=>`Somebody was needed to look after ${d.f[1]}, and ${d.a} said yes. Hooray for ${d.a}!`],['gap']],
 ['table','Room at the table',diary(/^Set (an extra place|\d+ extra places) at supper for (.+)\.$/),[d=>`${d.a} set ${d.f[1]} at supper for ${d.f[2]}. There’s always room if everybody scoots over.`,d=>`Supper at ${d.a}’s had ${d.f[1]}, for ${d.f[2]}. It was good to have company.`],['supper']],
 ['evening','An evening well spent',diary(/^Gave up an evening to help (.+)\.$/),[d=>`${d.a} spent a whole evening helping ${d.f[1]}. They had a good chat as well.`,d=>`${d.a} gave up an evening to help ${d.f[1]}. That’s what we call a good neighbor.`,d=>`One evening, ${d.a} went over to help ${d.f[1]}. Thank you, ${d.a}!`],['alone']],
 ['saturday','Working on a Saturday',diary(/^Took a Saturday hotel shift for (\$\d+(?:,\d{3})*(?:\.\d+)?)\.$/),[d=>`${d.a} worked a Saturday shift at the hotel, for ${d.f[1]}. Sunday will be for slippers.`,d=>`${d.a} took an extra Saturday shift at the hotel, for ${d.f[1]}. This week, the weekend starts on Sunday.`]],
 ['glasses','New glasses',diary(/^Unexpected bill: (\$\d+(?:,\d{3})*(?:\.\d+)?) for a new pair of glasses/,fine),[d=>`${d.a} has new glasses, for ${d.f[1]}. The trees have leaves! The clouds have edges!`,d=>`${d.a} has new glasses, and has stopped saying hello to mailboxes.`]],
 ['boiler','Warm again',diary(/^Unexpected bill: (\$\d+(?:,\d{3})*(?:\.\d+)?) for a broken boiler/,fine),[d=>`It’s warm at ${d.a}’s again! The heating broke, and was fixed for ${d.f[1]}.`]],
 ['roof','No more drips',diary(/^Unexpected bill: (\$\d+(?:,\d{3})*(?:\.\d+)?) for a leaking roof/,fine),[d=>`${d.a}’s roof leaked, and was fixed for ${d.f[1]}. The bucket under the drip has the day off.`]],
 ['dentist','Open wide',diary(/^Unexpected bill: (\$\d+(?:,\d{3})*(?:\.\d+)?) for a dentist visit/,fine),[d=>`${d.a} went to the dentist, for ${d.f[1]}, and was very brave. There may have been a sticker.`,d=>`${d.a} has been to the dentist, and has never brushed so carefully since.`]],
 ['hired','First day',diary(/^Got the job: (.+), \$/,(X,x)=>works(X.S,x.p)&&X.S.jobs[x.p.job]?.title.toLowerCase()===x.f[1]),[d=>`${d.a} got the job: ${d.f[1]}. The first day is mostly for finding out where the bathroom is.`,d=>`${d.a} has a new job: ${d.f[1]}. The lucky shirt worked.`],['job']],
 ['alone8','The long way home',diary(/^Old enough to walk home alone\.$/),[d=>`${d.a} walks home from school alone now. It takes longer, because there are good sticks to look at.`,d=>`${d.a} is old enough to walk home alone now, and walks along the top of every wall.`,d=>`${d.a} walks home from school alone now, and has the whole sidewalk for skipping.`],['walks']],
 ['classes','Homework for grown-ups',X=>X.S.people.filter(p=>p.study).map(p=>({a:p.name,who:p.id})),[d=>`${d.a} is taking evening classes. The kitchen table is covered in homework and crumbs.`,d=>`${d.a} is taking evening classes, and has homework. No dog has eaten it so far.`,d=>`${d.a} goes back to school in the evenings. The chairs are still made for seven-year-olds.`]],
 ['skill','A new trade',diary(/^Learned a new trade at work/),[d=>`${d.a} learned a whole new skill at work, one little bit at a time, and may now be proud of it.`],['trade']],
 ['rota','Taking a turn',diary(/^Took a turn on the (?:rota|sign-up sheet) to help (.+)\.$/),[d=>`${d.a} signed up to help the neighbors, and took a turn helping ${d.f[1]}. Thank you, ${d.a}!`,d=>`It was ${d.a}’s turn on the sign-up sheet for helpers, so ${d.a} went over to help ${d.f[1]}.`],['alone']],
 ['hour','One more hour',diary(/^(.+) gave them an extra hour a day\.$/),[d=>`${d.f[1]} gave ${d.a} an extra hour of work each day. That’s one more hour of pay, too.`]],
 ['soldout','Sold out',diary(/^Ray had sold out\.$/,(X,x)=>!X.hungry(x.p.hh)&&!X.trouble),[d=>`Ray’s grocery had sold out by the time ${d.a} got there. The shelf was empty, but very clean.`,d=>`${d.a} went to Ray’s grocery and found an empty shelf. Everybody else had got there first.`],['supper']],
 ['daywork','A day across the river',diary(/^Found a day.s work across the river for (\$\d+(?:,\d{3})*(?:\.\d+)?)/),[d=>`${d.a} found a day’s work across the river, for ${d.f[1]}, and came home with very tired feet.`,d=>`${d.a} crossed the river for a day’s work, and came back with ${d.f[1]}. The ducks waved.`],['lostjob','letgo','between']],
 // At ten in the morning, as the paper goes to print.
 ['chess','Quiet, they’re thinking',X=>X.S.people.filter(p=>p.act?.k==='chess'&&/^Chess with/.test(p.act.label)).map(p=>({a:p.name,b:p.act.label.slice(11),who:p.id})),[d=>`As we went to print, ${d.a} and ${d.b} were playing chess, and staring very hard at a small wooden horse.`,d=>`At ten this morning, ${d.a} and ${d.b} were at the chess table. One of the pawns looked nervous.`,d=>`${d.a} is playing ${d.b} at chess. The little horses may jump. The players may not.`,d=>`${d.a} is playing ${d.b} at chess in the park. Even the pigeons have gone quiet.`]],
 ['juggle','Fruit in the air',X=>at(X,'work',/^Juggling/),[d=>`${d.a}, who runs the grocery, was juggling fruit outside at ten this morning. The fruit seemed to enjoy it.`,d=>`${d.a} juggles fruit outside the grocery to bring people in. We went in. It works!`]],
 ['gutter','Somebody else’s gutter',X=>at(X,'work',/^Fixing a gutter/),[d=>`${d.a}, the handyman, spent the morning fixing a gutter. It wasn’t ${d.a}’s own gutter. That one still leaks.`,d=>`${d.a}, the handyman, was up a ladder at ten this morning, fixing a gutter. A pigeon watched, and gave advice.`]],
 ['door','Small repairs',X=>at(X,'work',/^Mending a door/),[d=>`${d.a}, the handyman, was fixing a door this morning. It used to be stuck closed. Now it’s stuck open.`,d=>`${d.a}, the handyman, is fixing a sticky door. Until it’s done, please knock and then push very hard.`]],
 ['wiring','Lights on',X=>at(X,'work',/^Checking the wiring/),[d=>`${d.a}, the handyman, was checking the wiring this morning. The lights came on, so that went well.`,d=>`${d.a}, the handyman, is checking the wiring. If your lights blink twice, that’s only ${d.a} saying hello.`]],
 ['paint','Wet paint',X=>at(X,'work',/^Painting a window/),[d=>`${d.a}, the handyman, was painting a window frame at ten this morning. Please don’t touch it to see if it’s wet. It is.`,d=>`${d.a}, the handyman, is painting a window frame, and now has a nose to match.`]],
 ['dough','Tomorrow’s bread today',X=>at(X,'work',/^Shaping tomorrow/),[d=>`At ten this morning, ${d.a} the baker was making dough for tomorrow. Today’s bread is trying not to be jealous.`,d=>`${d.a} the baker has started on tomorrow’s bread. Bakers live one day ahead of the rest of us.`]],
 ['oven','Deep clean',X=>at(X,'work',/^Cleaning the oven/),[d=>`${d.a} the baker was cleaning the oven this morning. We talked to the feet, which were all we could see.`,d=>`${d.a} the baker is cleaning the big oven, with a long brush and a brave face.`]],
 ['bench','Seat taken',X=>at(X,'park').filter(d=>!one(X,d.who).child&&/^Sitting/.test(d.l)),[d=>`${d.a} was sitting in the park at ten this morning, doing nothing at all, and doing it very well.`,d=>`Seen in the park this morning: ${d.a}, having a sit. The pigeons moved over to make room.`,d=>`${d.a} took a seat in the park. Don’t worry, the seat is still there.`]],
 ['garden','Flowers get a drink',X=>at(X,'garden'),[d=>`${d.a} was watering the window boxes this morning. So watch your head if you walk underneath.`,d=>`${d.a} watered the window boxes this morning, and said good morning to every flower.`,d=>`${d.a} watered the window boxes at ten. One of the daisies asked for a second glass.`]],
 ['dance','Dancing, before lunch',X=>at(X,'dance'),[d=>`${d.a} was dancing by the fountain at ten this morning. The fountain did its best to join in.`,d=>`Somebody was dancing by the fountain this morning. It was ${d.a}! It looked like fun.`]],
 ['sing','Song by the fountain',X=>at(X,'sing'),[d=>`${d.a} was singing by the fountain this morning. The second verse was mostly la la la.`]],
 ['read','Do not disturb',X=>at(X,'read'),[d=>`${d.a} was reading in the park this morning, and didn’t look up, even for a newspaper.`,d=>`${d.a} is reading in the park, and has got to a good bit. Please tiptoe.`]],
 ['coffee','Coffee time',X=>at(X,'coffee').filter(d=>!one(X,d.who).child),[d=>`${d.a} was having a coffee at Dot’s Diner as we went to print. We wished we were, too.`,d=>`Seen at Dot’s Diner at ten: ${d.a}, with one coffee and no hurry at all.`],['supper']],
 ['bun','The big bun decision',X=>at(X,'pastry'),[d=>`${d.a} was in the bakery at ten this morning, choosing a bun. The bun on the left looks hopeful.`],['supper']],
 ['visit','Two friends, one chat',X=>X.S.people.filter(p=>p.act?.k==='visit'&&/^Catching up with/.test(p.act.label)).map(p=>({a:p.name,b:p.act.label.slice(17),who:p.id})),[d=>`${d.a} and ${d.b} were catching up at ten this morning. They had got as far as last Tuesday.`,d=>`${d.a} met ${d.b} for a chat. They both talked at once, and both heard everything.`,d=>`${d.a} and ${d.b} were deep in a chat this morning. We leaned in to listen, and they noticed.`]],
 ['laundry','Laundry news',X=>at(X,'home',/^Housework/),[d=>`${d.a} was doing the laundry at ten this morning. One sock has run away.`,d=>`${d.a} was folding the laundry this morning. The bedsheet with the stretchy corners is winning.`,d=>`${d.a} was tidying up at home this morning. By tonight, you won’t be able to tell.`,d=>`${d.a} did the housework this morning. We’re sorry to say that it will need doing again.`]],
 ['asleep','Quiet, please',X=>X.S.people.filter(p=>p.act?.k==='sleep'&&!p.child).map(p=>({a:p.name,who:p.id})),[d=>`At ten this morning, ${d.a} was fast asleep. Please turn this page very quietly.`]],
 ['class','Too quiet in class',X=>at(X,'work',/^Teacher/),[d=>`${d.a}, who teaches at the school, had a very quiet class at ten this morning. That’s never a good sign.`,d=>`School is in! ${d.a}, the teacher, already knows who did it, and nobody has done it yet.`]],
 ['bus','On the road',X=>at(X,'work',/^Driving the bus/),[d=>`${d.a} was driving the bus at ten this morning. It went to the hotel, and then it came all the way back.`,d=>`${d.a} drives the town bus, and waves at every dog on the way. Some of the dogs wave back.`]],
 ['clerk','From the town hall',X=>at(X,'work',/^Town clerk/),[d=>`${d.a}, the town clerk, was at the town hall desk at ten. There is a form to say you have read this.`,d=>`The town hall is open. ${d.a}, the town clerk, has sharpened every pencil in the building.`]],
 ['nurse','At the clinic',X=>at(X,'work',/^Nurse/),[d=>`${d.a}, the nurse, was at the clinic this morning. The advice is the same as ever: drink water, go to bed on time.`,d=>`${d.a}, the nurse, is at the clinic today, and isn’t scared of anything except paper cuts.`]],
 ['towels','A towel with wings',X=>at(X,'work',/^Hotel laundry/),[d=>`${d.a} works in the hotel laundry, and was folding sheets at ten this morning. Tomorrow they’ll all be back.`,d=>`${d.a} works in the hotel laundry, and can fold a towel into a swan. Nobody dares to dry their hands on it.`]],
 ['wheels','Round and round',X=>at(X,'work',/^Bicycle works/),[d=>`${d.a} was building bicycles at the bicycle works this morning. Each one gets two wheels. We counted.`,d=>`${d.a} builds bicycles at the bicycle works. The last job is to test the bell. It gets tested a lot.`]],
 ['kitchen','Something is simmering',X=>at(X,'work',/^Hotel kitchen/),[d=>`${d.a} was at work in the hotel kitchen at ten this morning, and something was already bubbling.`,d=>`${d.a} works in the hotel kitchen, over the river. If you see steam over there, it’s only the potatoes.`]],
 // Counted from the town's own books.
 ['buns','The bun count',X=>tx(X,'treats',3),[d=>`${d.a} has bought ${d.n} buns in two weeks. The bakery isn’t counting. We are.`,d=>`${d.a} bought ${d.n} buns in the last two weeks, and can tell you which one was best.`,d=>`In two weeks, ${d.a} spent ${d.c} on ${d.n} buns. ${d.a} calls it research.`],['supper']],
 ['books','The shelf is full',X=>tx(X,'fun',2),[d=>`${d.a} has bought ${d.n} books in two weeks. The bookshelf at home has asked for a helper.`,d=>`${d.n} new books for ${d.a} in two weeks! The old ones are scooting over to make room.`]],
 ['regular','The usual, please',X=>tx(X,'eating out',5),[d=>`${d.a} has been to Dot’s Diner ${d.n} times in two weeks. One of the stools is saving itself for ${d.a}.`,d=>`${d.a} has been to Dot’s Diner ${d.n} times in two weeks, and doesn’t even need the menu any more.`],['supper']],
 ['nice','A little treat',X=>tx(X,'something nice',1),[d=>`${d.a} spent ${d.c} on something nice in the last two weeks, for no reason at all.`,d=>`${d.a} bought something nice for ${d.c} in the last two weeks. We asked what it was. It’s a surprise.`],['supper']],
 ['minding','Hours and hours',X=>{const n=X.since('kidscare');return n>=20?[{n,who:null}]:[]},[d=>`Neighbors babysat for ${d.n} hours since the last meeting. That’s a lot of hide-and-seek.`,d=>`Neighbors did ${d.n} hours of babysitting since we last met. The children aren’t tired at all.`],['gap','sitters']],
 ['tin','In the council tin',X=>X.S.acct.town>2000&&!X.owed&&X.S.jobs[X.S.P.omar?.job]?.by==='town'?[{n:m(X.S.acct.town),k:Math.floor(X.S.acct.town/(PRICE.meal*X.S.shops.diner.price)),who:'omar'}]:[],[d=>`There is ${d.n} in the council tin. That’s the price of ${d.k} meals at Dot’s Diner. We only did the math for fun.`,d=>`The council tin holds ${d.n}. If anybody shakes it, Omar, the town clerk, looks up.`,d=>`We asked how much is in the council tin. It’s ${d.n}. We asked if we could hold it. The town clerk said no.`],['owed','broke']],
 ['bakery','Crumbs',X=>X.S.shops.bakery.week>1000?[{n:m(X.S.shops.bakery.week),who:'bruno'}]:[],[d=>`The bakery sold ${d.n} of bread and buns last week. The crumbs were free, say the pigeons.`,d=>`The bakery sold ${d.n} of bread and buns last week. We went to check, and came back with three.`],['supper']],
 ['grocery','Fresh in',X=>X.S.shops.grocery.week>1000&&!X.trouble?[{n:m(X.S.shops.grocery.week),who:'ray'}]:[],[d=>`Ray’s grocery sold ${d.n} of food last week. The turnips would like you to know that they helped.`,d=>`Ray’s grocery sold ${d.n} of food last week, and every can on the shelf still faces the front.`],['supper','surge','prices']],
 ['diner','Order up',X=>X.S.shops.diner.week>1000?[{n:m(X.S.shops.diner.week),who:'dot'}]:[],[d=>`Dot’s Diner sold ${d.n} of meals and coffee last week. No pancake was dropped. Please don’t look at the ceiling.`,d=>`Dot’s Diner sold ${d.n} of meals and coffee last week, and every one came with a wave.`],['supper']],
 ['shelf','Turning pages',X=>X.S.shops.books.week>500?[{n:m(X.S.shops.books.week),who:'ruth'}]:[],[d=>`The bookshop sold ${d.n} of books last week. Ruth, who owns it, would really rather lend them to you.`]],
 ['friends','Good company',X=>{const p=[...X.S.people].filter(p=>!p.child).sort((a,b)=>b.company-a.company)[0];return p.company>.8?[{a:p.name,who:p.id}]:[]},[d=>`${d.a} has seen more friends than anybody in town lately. The sofa needs a rest.`,d=>`Nobody has had more company lately than ${d.a}. Even the doorbell is out of breath.`]],
 ['rested','Best sleeper in town',X=>{const p=[...X.S.people].filter(p=>!p.child).sort((a,b)=>b.rest-a.rest)[0];return p.rest>.6?[{a:p.name,who:p.id}]:[]},[d=>`${d.a} is the best rested person in town. Please don’t wake anybody up to check.`,d=>`Nobody in Alderbank is better rested than ${d.a}. The pillow deserves some of the credit.`]],
 ['cupboard','Well stocked',X=>{const h=Object.values(X.S.hh).map(h=>[h,h.food/Math.max(1,X.S.people.filter(p=>p.hh===h.id).length)]).sort((a,b)=>b[1]-a[1])[0];return h[1]>=3&&!X.trouble?[{a:name(X.S,h[0].id),who:h[0].id,n:Math.floor(h[1])}]:[]},[d=>`${d.a} has the fullest cupboard in town, with food for ${d.n} days. Open the door slowly. Things roll.`],['supper']],
 ['birthday','Many happy returns',X=>Math.floor(X.D/112)>Math.floor((X.F.from?.day||0)/112)?[{n:X.S.people.length,who:'kit'}]:[],[d=>`All ${d.n} people in town turned a year older on the same day. That’s a lot of candles to blow out.`,d=>`It was everybody’s birthday! ${d.n} people sang to ${d.n} people, and nobody knew when to stop.`,()=>'Everybody in Alderbank turned one year older on the same day. They took turns with the paper crown.']],
 ['kitpip','Growing up',X=>['kit','pip','sol','theo'].map(id=>X.S.P[id]).filter(p=>p?.child&&p.age<13).map(p=>({a:p.name,n:p.age,who:p.id})),[d=>`${d.a} is ${d.n}, which is very nearly ${d.n+1}, says ${d.a}.`,d=>`${d.a} is ${d.n} now. Whoever buys the shoes has asked ${d.a} to please stop growing.`,d=>`${d.a} is ${d.n}, and just the right height for finding things under benches.`]],
 ['rosa','New on the street',X=>X.S.hh.rosa&&X.D-X.S.hh.rosa.from<=28*X.seasons?[{who:'bo'}]:[],[()=>'Little Bo has just moved in, and is a dinosaur. The neighbors say it’s very nice to have one.',()=>'Little Ivy has just moved in, with a rabbit. The rabbit likes it here. Ivy asked it.'],['family']],
 ['oldest','The oldest of us all',X=>{const p=[...X.S.people].sort((a,b)=>b.age-a.age)[0];return[{a:p.name,n:p.age,who:p.id}]},[d=>`At ${d.n}, ${d.a} is the oldest person in town. The stories are free, and there are plenty.`,d=>`${d.a} is ${d.n}, and the oldest person in Alderbank. There’s no prize, but there should be.`]],
 ['spring','Weather',X=>X.season==='Spring'?[{who:null}]:[],[()=>'It’s spring! First there will be rain, then sun, then both at once.',()=>'Spring is here. The daffodils came up first, and are pretending not to be cold.',()=>'It’s spring, so you can put your big coat away. No, wait. Get it out again.']],
 ['summer','Weather',X=>X.season==='Summer'?[{who:null}]:[],[()=>'Summer is here! The shady end of the park bench is now the best seat in town.',()=>'It’s summer. The evenings are so long that some people fit in a second one.',()=>'Summer is here! The ducks have asked everybody to stop borrowing the river.']],
 ['autumn','Weather',X=>X.season==='Autumn'?[{who:null}]:[],[()=>'It’s autumn. The trees have dropped their leaves everywhere, and they aren’t going to tidy up.',()=>'Autumn is here! The leaves are extra crunchy this year. We’ve tested most of them.',()=>'It’s autumn. The wind has swapped everybody’s hats, and some of them look better.']],
 ['winter','Weather',X=>X.season==='Winter'&&!X.ev('winter')?[{who:null}]:[],[()=>'It’s winter, and it gets dark very early. The street lamps love to be needed.',()=>'Winter is here. The town has lots of mittens, but hardly any pairs of mittens.',()=>'It’s winter, and you can see your breath. Everybody in town has tried being a dragon.'],['cold','snap']],
 ['silly','A law like no other',X=>{const w=X.law();return w?[{k:w.k,n:w.used,c:m(w.cost),who:{pancakes:'dot',sing:'ray'}[w.k]||null}]:[]},[d=>({pancakes:`Dot’s Diner served ${pl(d.n,'plate')} of free pancakes, and the council paid ${d.c}. There’s syrup on the ceiling.`,nap:`Town nap time cost the council ${d.c}. Every day at 2, a very loud bell told everybody to be quiet.`,party:`The Friday street parties cost the council ${d.c}. The band only knows four songs, so they played them all twice.`,noschool:`Pajama Wednesdays cost the council ${d.c}. Running in slippers is harder than it looks.`,sing:`Shoppers sang ${pl(d.n,'song')} at Ray’s grocery, and the council paid ${d.c}. The line was slow, but in tune.`})[d.k]],['supper']],
 ['staff','About this newspaper',()=>[{who:null}],[()=>'This newspaper only has one pencil. If the news ever stops halfway down the page, that’s why.',()=>'Lost: one apostrophe. If you find it, please bring it back to the Gazettes front page.',()=>'We saved this space for a big scandal, but everybody has been very nice.']],
 ['match','A job and somebody to do it',X=>{const g=X.gapjob();return g?[{a:g.p.name,who:g.p.id,j:low(g.o.job.title),w:g.why,c:g.kid?.name}]:[]},[d=>`There is a job open: ${d.j}. ${d.a} is looking for one. ${{skill:'But it needs a skill that takes a while to learn.',hours:`But the hours clash with looking after ${d.c}.`,applied:`${d.a} has applied, and is waiting to hear.`,time:'It can take a while for the two to meet.'}[d.w]}`,d=>`${d.a} read this card on the job board twice: ${d.j}. ${{skill:`It asks for a skill that ${d.a} hasn’t learned yet.`,hours:`The hours clash with looking after ${d.c}.`,applied:'The letter is sent, and now comes the waiting.',time:'Finding the right job takes a while.'}[d.w]}`],['match']]
];

// ---------- both sides of a choice ----------
// While a program runs, or tax is not the low rate Bellwick keeps, two stories in three are about what the choice gave somebody and what it cost somebody, turn and turn about. Plain, with real numbers, and no jokes.
// What the town's books hold for a home: cents the council spent on it, or for these a plain count (turns, weeks, visits).
const counts=(S,k)=>['jobs','center','fair'].includes(k)||['care','elder'].includes(k)&&S.prog[k]?.who==='rota'||['rent','food'].includes(k)&&S.prog[k]?.who==='all';
const GAVE={
 care:(a,n,S)=>S.prog.care.who==='rota'?`Neighbors on the sign-up sheet looked after children from ${a}’s home ${pl(n,'time')} since the last meeting.`:`The childcare room looked after children from ${a}’s home ${pl(turns(S,'care',n),'time')} since the last meeting. That cost the council ${m(n)}.`,
 cash:(a,n)=>`${m(n)} of help with the bills came in the mail for ${a}’s home since the last meeting.`,jobs:(a,n,S,by)=>`Somebody at ${a}’s home kept a job at ${by==='building'?'the building company':by==='workshop'?'the workshop':by==='delivery'?'the parcel company':'the hotel'}. For ${pl(n,'week')}, the council paid part of the wages.`,
 train:(a,n)=>`The council paid ${m(n)} for evening classes for ${a}’s home since the last meeting.`,
 rent:(a,n,S)=>S.prog.rent.who==='all'?`The rent cap is a limit on rents. The rent at ${a}’s home is lower than it would have been without it.`:`The council paid ${m(n)} toward the rent at ${a}’s home since the last meeting.`,
 clinic:(a,n)=>`The council paid ${m(n)} of the health costs at ${a}’s home since the last meeting.`,center:(a,n)=>`${a}’s family went to the family center in ${pl(n,'week')} since the last meeting.`,
 elder:(a,n,S)=>S.prog.elder.who==='rota'?`Neighbors on the sign-up sheet came to help at ${a}’s home ${pl(n,'time')} since the last meeting.`:`A helper came to ${a}’s home ${pl(turns(S,'elder',n),'time')} since the last meeting, for stairs, shopping and supper. That cost the council ${m(n)}.`,
 food:(a,n,S)=>S.prog.food.who==='all'?`${a}’s home shopped at frozen prices ${pl(n,'time')} since the last meeting.`:S.prog.food.who==='strict'?`Children from ${a}’s home had ${pl(turns(S,'food',n),'school lunch','school lunches')} since the last meeting. The council paid.`:`The council paid ${m(n)} toward food for ${a}’s home since the last meeting.`,
 fare:(a,n,S)=>`${a}’s home took ${pl(turns(S,'fare',n),'council bus ride')} since the last meeting, and paid ${m(rides(S,n))} less in fares.`,fair:(a,n)=>`People from ${a}’s home joined the Saturday fair ${pl(n,'time')} since the last meeting.`};
// The books keep what a visit, a ride or an hour in the room cost the council. That is a cost, and never what it was worth to a home. This turns it back into how many times it was used. null: it cannot be counted that way.
const EACH={care:s=>s===2?70:35,elder:s=>s*70,fare:s=>s===2?14:9};
export const turns=(S,k,n)=>counts(S,k)?n:EACH[k]&&S.prog[k]?Math.round(n/EACH[k](S.prog[k].size)):k==='food'&&S.prog.food?.who==='strict'?Math.round(n/(S.prog.food.size*16)):null;
// What a home did not have to pay for the bus: the whole fare, or half of it.
const rides=(S,n)=>turns(S,'fare',n)*(S.prog.fare.size===2?34:17);
export function sides(X){
  const{S,B,F}=X,from=F.from||{},on=Object.keys(S.prog),R=E.records(S),help=[],cost=[],live=on.length>0||S.tax!==B.tax;if(!live)return{live,help,cost};
  const homes=Object.values(S.hh).filter(h=>S.P[h.id]),had=(k,h)=>({...S.led[k]?.homes,...k==='rent'?R.all.cap:k==='food'?R.all.freeze:k==='fair'?R.all.fair:null})[h]||0;
  const put=(L,g,who,text,n)=>{if(text.length<=MAX.story)L.push({g,who,text:tidy(text),n})};
  for(const k of on)if(GAVE[k])for(const h of homes){const n=had(k,h.id)-(from.homes?.[k]?.[h.id]||0);const by=k==='jobs'&&S.people.map(p=>p.hh===h.id&&S.jobs[p.job]?.by).find(x=>STAFFED.includes(x));if(n>0&&(k!=='jobs'||by))put(help,k,h.id,GAVE[k](S.P[h.id].name,Math.round(n),S,by),n)}
  // The council's own staff are paid from the tin too.
  for(const p of S.people)if(S.jobs[p.job]?.by==='town'){const n=(S.hh[p.hh]?.tx||[]).filter(x=>x.kind==='wages'&&x.who===p.id&&x.from==='town'&&x.t>S.t-14*E.DAY).reduce((a,x)=>a+x.amt,0);if(n>0)put(help,'staff',p.id,`${p.name} works for the council, and was paid ${m(n)} from the council tin in the last two weeks.`,n)}
  for(const h of homes){const a=S.P[h.id].name,n=Math.round((R.all.tax?.[h.id]||0)-(from.tax?.[h.id]||0));
    if(n>=100){put(cost,'tax',h.id,`${a}’s home paid ${m(n)} in tax since the last meeting. That money could not be spent on anything else.`,n);
      if(on.length&&!on.includes('build')&&!on.some(k=>had(k,h.id)))put(cost,'none',h.id,`${a}’s home paid ${m(n)} in tax since the last meeting. The programs running now have not reached that home.`,n)}
    else if(n<=0&&S.tax===0&&S.people.some(p=>p.hh===h.id&&E.inWork(S,p)))put(help,'kept',h.id,`${a}’s home paid no tax since the last meeting, and kept all of its pay.`,1)}
  if(S.prog.rent?.who==='all'&&S.P.alma){const n=Object.keys(R.all.cap||{}).filter(h=>(R.all.cap[h]||0)>(from.homes?.rent?.[h]||0)).length;if(n)put(cost,'cap','alma',`The rent cap held down the rent at ${pl(n,'home')}. Alma, who owns the apartments, has less coming in for repairs.`,n)}
  if(S.prog.food?.who==='all'&&S.P.ray){const n=Object.keys(R.all.freeze||{}).filter(h=>(R.all.freeze[h]||0)>(from.homes?.food?.[h]||0)).length;if(n)put(cost,'freeze','ray',`Shop prices are frozen, and ${pl(n,'home')} shopped at them. Ray, the grocer, could not charge more, even if the food cost him more to buy.`,n)}
  for(const k of on){const n=(S.led[k]?.cost||0)-(from.S?.cost?.[k]||0);if(n>=100)put(cost,'spent',null,`The council spent ${m(n)} since the last meeting on ${OURS[k]}. There is ${m(S.acct.town)} left in the council tin.`,n)}
  if(S.tax===0)put(cost,'notax',null,`With tax at zero, the council has lived mostly on money from outside town. There is ${m(S.acct.town)} left in the council tin.`,1);
  return{live,help,cost}}

// ---------- Bellwick ----------
// [measure, test, lines]. a: here since the last choice. b: Bellwick, over the same days, or both as they stand today.
const grew=k=>X=>{const a=X.since(k),b=X.since(k,'B');return a!==null&&b!==null&&{a:Math.max(0,a),b:Math.max(0,b)}}, now=k=>X=>X.C[k]&&X.b[k]&&{a:X.C[k].n,b:X.b[k].n,of:X.C[k].of,ob:X.b[k].of};
const line=(f,same)=>[d=>d.a===d.b?same[0](d):f[0](d),d=>d.a===d.b?same[1](d):f[1](d)];
export const RIVER=[
 ['kids',grew('kids'),line([d=>`In Bellwick, children missed ${pl(d.b,'supper')} since the last meeting. Here, they missed ${d.a}.`,d=>`Children’s suppers missed: ${d.b} in Bellwick, ${d.a} here.`],[d=>d.a?`Children in Bellwick missed ${pl(d.a,'supper')}, the same as here.`:'Every child in Bellwick had supper too.',d=>d.a?`Children’s suppers missed: ${d.a} in Bellwick, and ${d.a} here too.`:'No child missed supper on either side of the river.'])],
 ['kidsgap',grew('kidsgap'),line([d=>`In Bellwick, parents could not find a babysitter ${pl(d.b,'time')}. Here, it was ${d.a}.`,d=>`No babysitter to be found: ${pl(d.b,'time')} in Bellwick, ${d.a} here.`],[d=>d.a?`Parents in Bellwick could not find a babysitter ${pl(d.a,'time')}, the same as here.`:'Parents in Bellwick always found a babysitter, and so did parents here.',d=>d.a?`No babysitter to be found: ${pl(d.a,'time')} on each side of the river.`:'A babysitter was always found, on both sides of the river.'])],
 ['kidscare',grew('kidscare'),line([d=>`Neighbors in Bellwick babysat for ${pl(d.b,'hour')}. Here, it was ${d.a}.`,d=>`Hours of babysitting: ${d.b} in Bellwick, ${d.a} here.`],[d=>`Neighbors in Bellwick babysat for ${pl(d.a,'hour')}, the same as here.`,d=>`Hours of babysitting: ${d.a} in Bellwick, and ${d.a} here too.`])],
 ['kidsstart',now('kidsstart'),line([d=>`In Bellwick, ${d.b} of ${d.ob} children are off to a strong start. Here, ${d.a} of ${d.of}.`,d=>`Children with a strong start: ${d.b} in Bellwick, ${d.a} here.`],[d=>`Bellwick has ${d.a} children with a strong start, the same as here.`,d=>`Children with a strong start: ${d.a} in Bellwick, and ${d.a} here too.`])],
 ['work',now('work'),line([d=>`In Bellwick, ${d.b} of ${d.ob} adults who want work have it. Here, ${d.a} of ${d.of}.`,d=>`People in work: ${d.b} in Bellwick, ${d.a} here.`],[d=>`Bellwick has ${d.a} people in work, the same as here.`,d=>`People in work: ${d.a} in Bellwick, and ${d.a} here too.`])],
 ['worklive',now('worklive'),line([d=>`In Bellwick, pay covers the basics for ${d.b} of ${d.ob} workers. Here, ${d.a} of ${d.of}.`,d=>`Workers whose pay covers the basics: ${d.b} in Bellwick, ${d.a} here.`],[d=>`Pay covers the basics for ${pl(d.a,'worker')} in Bellwick, the same as here.`,d=>`Workers whose pay covers the basics: ${d.a} in Bellwick, and ${d.a} here too.`])],
 ['learn',now('learn'),line([d=>`In Bellwick, ${pl(d.b,'adult has','adults have')} learned a new skill. Here, ${d.a}.`,d=>`People with a new skill: ${d.b} in Bellwick, ${d.a} here.`],[d=>`${d.a?pl(d.a,'adult has','adults have'):'Nobody has'} learned a new skill in Bellwick, the same as here.`,d=>`People with a new skill: ${d.a} in Bellwick, and ${d.a} here too.`])],
 ['homerent',now('homerent'),line([d=>`In Bellwick, ${d.b} of ${d.ob} homes are up to date with the rent. Here, ${d.a} of ${d.of}.`,d=>`Rent paid on time: ${pl(d.b,'home')} in Bellwick, ${d.a} here.`],[d=>`In Bellwick, ${pl(d.a,'home')} ${is(d.a)} up to date with the rent, the same as here.`,d=>`Homes up to date with the rent: ${d.a} in Bellwick, and ${d.a} here too.`])],
 ['tax',grew('tax'),line([d=>`An average home in Bellwick paid ${m(d.b)} in tax since the last meeting. Here, ${m(d.a)}.`,d=>`Tax for an average home: ${m(d.b)} in Bellwick, ${m(d.a)} here.`],[d=>`An average home paid ${m(d.a)} in tax in Bellwick, the same as here.`,d=>`Tax for an average home: ${m(d.a)} in Bellwick, and ${m(d.a)} here too.`])],
 ['taxowed',now('taxowed'),line([d=>`Bellwick’s council owes its staff ${m(d.b)} in late pay. Ours owes ${m(d.a)}.`,d=>`Late council pay: ${m(d.b)} in Bellwick, ${m(d.a)} here.`],[d=>d.a?`Bellwick’s council owes its staff ${m(d.a)}, the same as ours.`:'Bellwick’s council owes its staff nothing. Neither does ours.',d=>d.a?`Late council pay: ${m(d.a)} in Bellwick, and ${m(d.a)} here too.`:'Council pay is up to date on both sides of the river.'])],
 ['care',grew('care'),line([d=>`In Bellwick, older people had no help on ${pl(d.b,'day')}. Here, it was ${d.a}.`,d=>`Days without help for older people: ${d.b} in Bellwick, ${d.a} here.`],[d=>d.a?`Older people in Bellwick had no help on ${pl(d.a,'day')}, the same as here.`:'Older people had help every day in Bellwick, and here too.',d=>`Days without help for older people: ${d.a} in Bellwick, and ${d.a} here too.`])]
];

// ---------- letters ----------
// Two neighbors who see the latest choice differently: one is glad of it, one paid for it, missed out, or would rather do without. Both are likeable, and neither is ever answered.
export const LETTERS='Letters', LETTER=110;
// Why somebody who gets nothing from a program is still glad of it: an opinion, never a claim about how it is going.
const GLAD={care:'Children need somewhere safe while their parents work.',cash:'A surprise bill can happen to anybody. It has happened to me.',jobs:'I like seeing the same faces on their way to work.',train:'It’s never too late to learn. I’m still learning to whistle.',rent:'I’d like my neighbors to stay my neighbors.',build:'A town with room in it can say yes to new friends.',clinic:'Nobody should put off a checkup because of the price.',center:'Being a parent is hard. Nobody gives you the instructions.',elder:'I hope to be old one day, and I’d like company when I am.',food:'Everybody thinks better after lunch.',fare:'A bus is a fine place to meet your neighbors.',fair:'A town needs a day out now and then.'};
// The same for somebody who would rather not have it. Both lists get equal care.
const DOUBT={care:'Families know best who their children like to stay with.',cash:'I like to help people I know, face to face, and with soup.',jobs:'If a business has no customers, somebody should try a new idea.',train:'People learn best when they pick the lesson themselves.',rent:'A landlord and a neighbor can sort things out over coffee.',build:'I’d like the builders to use their own money, and their own hammer.',clinic:'I’d sooner save up for my own checkups.',center:'Parents can learn a lot from grandparents, and grandparents are free.',elder:'I like helping my older neighbors myself. They tell the best stories.',food:'I’d sooner share my own supper with a neighbor.',fare:'Whoever rides the bus can pay for the ride. That seems fair to me.',fair:'We can have a party without a council. Everybody brings a dish.'};
const OURS={care:'the childcare room',cash:'help with the bills',jobs:'the keep-your-staff money',train:'the evening classes',rent:'help with rent',build:'the new homes',clinic:'the cheaper clinic',center:'the family center',elder:'help at home',food:'help with food',fare:'the free buses',fair:'the Saturday fair'}, MANY=['train','build','fare'];
const thing=(S,k)=>k==='care'&&S.prog.care?.who==='rota'?'the childcare sign-up sheet':k==='elder'&&S.prog.elder?.who==='rota'?'the helpers’ sign-up sheet':k==='rent'&&S.prog.rent?.who==='all'?'the rent cap':OURS[k];
// Who used it, and who did not. USED: "5 homes ...". NOT: "I paid $112 in tax, and ...". Each is only said of a home the books say has never had it.
const USED={care:'used the childcare room',cash:'got help with the bills',jobs:'kept a job with the council’s help',train:'went to the evening classes',rent:'got help with the rent',build:'found the rent easier',clinic:'paid less at the clinic',center:'went to the family center',elder:'had help at home',food:'got help with food',fare:'rode the free buses',fair:'went to the Saturday fair'};
const NOT={care:'nobody in my home uses the childcare room',cash:'my home gets no help with the bills',jobs:'none of it went to keep a job in my home',train:'nobody in my home goes to the evening classes',rent:'my home gets no help with the rent',build:'none of the new homes is for me',clinic:'my home gets nothing off at the clinic',center:'nobody in my home goes to the family center',elder:'my home gets no visits from the helpers',food:'my home gets no help with food',fare:'nobody in my home rides the free buses',fair:'nobody in my home goes to the Saturday fair'};
const used_=(S,k)=>k==='care'&&S.prog.care?.who==='rota'?'used the childcare sign-up sheet':k==='elder'&&S.prog.elder?.who==='rota'?'had help from the sign-up sheet':k==='rent'&&S.prog.rent?.who==='all'?'had a lower rent':k==='food'&&S.prog.food?.who==='all'?'shopped at frozen prices':k==='food'&&S.prog.food?.who==='strict'?'had school lunches':USED[k];
const not_=(S,k)=>k==='care'&&S.prog.care?.who==='rota'?'nobody in my home uses the childcare sign-up sheet':k==='rent'&&S.prog.rent?.who==='all'?'the rent cap does nothing for my home':k==='food'&&S.prog.food?.who==='all'?'my home has not used the frozen prices':k==='food'&&S.prog.food?.who==='strict'?'nobody in my home gets a school lunch':NOT[k];
// What a program did for one home since the last choice, as [writer, name of the line, text, weight]. Times used, or a real change set beside something: tax paid, or the same person in Bellwick. Never the council's cost.
function thanks(S,B,k,h,got,t,day){
  const all=E.records(S).all,twin=E.records(B).all,n=turns(S,k,got),c=m(got),rota=S.prog[k].who==='rota',out=[],put=(id,text,w=1,who=h.id)=>out.push([who,id,text,w]),kin=S.people.filter(p=>p.hh===h.id),ALL='Thank you to all who paid in.',beside=t>=100?`We paid ${m(t)} in tax. Thank you.`:ALL,x=n===1?'once':n+' times'+(k==='care'&&kin.filter(p=>p.small).length>1?' in all':''),since='since the last meeting';
  if(k==='care'){const kids=kin.filter(p=>p.small&&(rota||p.room>=day)),who=kids.length?list(kids.map(p=>p.name)):'our children',gap=R=>sum(Object.fromEntries(kids.map(p=>[p.id,R.gap?.[p.id]||0]))),a=gap(all),b=gap(twin);
    put('thanks',rota?`Neighbors on the sign-up sheet watched ${who} ${x} ${since}. Thank you, all of you!`:`The childcare room watched ${who} ${x} ${since}. ${ALL}`);
    if(kids.length&&a<b)put('stuck',`${a?`We have been stuck for childcare ${a===1?'once':a+' times'} so far`:'We have not been stuck for childcare so far'}. In Bellwick, a home like ours was stuck ${b===1?'once':b+' times'}.`,1.3);
    // Pay after tax for the whole of last season, for a parent who worked all of it, here and there.
    const P=kids.length?kin.filter(p=>!p.child&&B.P[p.id]).map(p=>[p,E.records(S).last,E.records(B).last]).filter(([p,A,Z])=>A?.wk[p.id]>=4&&Z?.wk[p.id]>=4).map(([p,A,Z])=>[p,A.got[p.id],Z.got[p.id]]).filter(([,y,z])=>y-z>=1000).sort((a,b)=>b[1]-b[2]-a[1]+a[2])[0]:null;
    if(P)put('pay',`I took home ${m(P[1])} last season. In Bellwick, with no childcare ${rota?'sign-up sheet':'room'}, somebody ${P[0].job===B.P[P[0].id].job?'with my job':'like me'} took home ${m(P[2])}.`,1.3,P[0].id)}
  else if(k==='elder'){const old=kin.filter(p=>E.frail(p)>0),p=old.map(p=>[p,all.unmet?.[p.id]||0,twin.unmet?.[p.id]||0]).sort((a,b)=>b[2]-b[1]-a[2]+a[1])[0];
    put('thanks',rota?`Neighbors on the sign-up sheet came to help us ${x} ${since}. Thank you, all of you!`:`Somebody came to help us at home ${x} ${since}. ${ALL}`);
    if(p&&p[1]<p[2])put('alone',`${p[1]?`I have gone without help on ${pl(p[1],'day')} so far`:'I have had help every day I needed it so far'}. In Bellwick, somebody like me went without on ${pl(p[2],'day')}.`,1.3,p[0].id)}
  else if(k==='cash')put('thanks',`Help with the bills put ${c} in our mailbox ${since}. ${beside}`);
  else if(k==='rent')put('thanks',`The council paid ${c} of our rent ${since}. ${beside}`);
  else if(k==='clinic')put('thanks',`We paid ${c} less at the clinic ${since}. ${ALL}`);
  else if(k==='center')put('thanks',`We went to the family center ${x} ${since}. ${ALL}`);
  else if(k==='food')put('thanks',S.prog.food.who==='strict'?`Our children had ${pl(n,'school lunch','school lunches')} ${since}. ${ALL}`:`The council gave us ${c} for food ${since}. ${beside}`);
  else if(k==='fare')put('thanks',`We rode the council’s buses ${x} ${since}, and paid ${m(rides(S,got))} less in fares. Thank you.`);
  else if(k==='fair')put('thanks',`We joined the Saturday fair ${x} ${since}. Thank you to everybody who came along.`);
  return out}
// The lines of the old meeting voices that belong to each side, by the key they come with.
const OLD={
 for:{prog:/^(care|cash|jobs|train|rent|clinic|center|elder|food|fare|fair|build|rota|rota good|came|owner|nap)$/,high:/^$/,none:/^ahead$/},
 against:{prog:/^(owed .+|rota tired|rota gaps|rent tax|cap|tax|form|loan|full|empty|may build|no need|knob \d)$/,high:/^(owed .+|rent tax|tax|full|knob \d)$/,none:/^(shirt|stuck|behind|full|knob \d)$/}};
const ALWAYS={full:4,empty:3,came:1,'knob 1':1,'knob 2':1,'knob 3':1,'knob 4':1}; // these are printed whenever their old test holds, until all their steps have been told
export function letters(S,B,F={}){
  const X=look(S,B,F),from=F.from||{},used=F.used||[],luck=(...k)=>E.rnd(S,'letters',X.D,...k),mine=used.filter(u=>u.startsWith('l.')),R=E.records(S);
  const on=Object.keys(S.prog),cur=k=>({...S.led[k]?.homes,...k==='rent'?R.all.cap:k==='food'?R.all.freeze:k==='fair'?R.all.fair:null}),homes=Object.values(S.hh).filter(h=>S.P[h.id]&&!S.P[h.id].child);
  const tax=h=>Math.round((R.all.tax?.[h.id]||0)-(from.tax?.[h.id]||0)),since=(k,h)=>Math.round((cur(k)[h]||0)-(from.homes?.[k]?.[h]||0)),spent=k=>(S.led[k]?.cost||0)-(from.S?.cost?.[k]||0),tin=S.acct.town;
  const mode=on.length?'prog':S.tax>B.tax?'high':'none';
  // The program to argue about: one that is new since the last choice, or else the one argued about least.
  const k=on.length?on.map(k=>[k,(from.homes?.[k]&&Object.keys(from.homes[k]).length?0:2)-mine.filter(u=>u.includes(`.${k}.`)).length+luck('about',k)*.5]).sort((a,b)=>b[1]-a[1])[0][0]:null;
  const L={for:[],against:[]},add=(side,g,who,text,w=0)=>{text=tidy(text);if(S.P[who]&&text.length<=LETTER)L[side].push({t:`l.${side}.${g}.`,id:`l.${side}.${g}.${who}`,who,text,w})};
  const helped=new Set(S.people.filter(p=>!p.child&&p.log.some(l=>/^(Gave up an evening to help|Set (?:an|\d+) extra |Said yes to looking)/.test(l.text))).map(p=>p.id)),working=h=>S.people.some(p=>p.hh===h.id&&E.inWork(S,p));
  if(k){
    const it=thing(S,k),n=Object.keys(cur(k)).filter(h=>S.hh[h]&&since(k,h)>0).length,cost=spent(k),c=m(cost),many=MANY.includes(k),cap=k==='rent'&&S.prog.rent.who==='all',freeze=k==='food'&&S.prog.food.who==='all',counted=!['build','jobs','train'].includes(k)&&!cap&&!freeze;
    for(const h of homes){const t=tax(h),T=m(t),got=since(k,h.id),ever=cur(k)[h.id]>0;
      if(got>0&&cap)add('for','rent.cap',h.id,'The rent cap kept our rent down. I can plan ahead now, so I’ve bought a calendar. It has ducks on it.',1);
      if(got>0&&freeze)add('for','food.freeze',h.id,'Food prices are frozen, so I know what I’ll pay before I get to the checkout. I like that a lot.',1);
      if(got>0&&counted){for(const[who,id,text,w]of thanks(S,B,k,h,got,t,from.day||0))add('for',`${k}.${id}`,who,text,w);if(k!=='fair')add('for',k+'.turn',h.id,`This year we needed ${it}. Another year it’ll be somebody else, and I’ll pay in.`,.5)}
      if(t>=100&&n>0&&k!=='build'){add('for',k+'.fair',h.id,`I paid ${T} in tax, and ${pl(n,'home')} ${used_(S,k)}. I call that a fair swap.`);
        if(!ever&&k!=='fair'&&!cap&&!freeze&&!(k==='food'&&S.prog.food.who==='strict')&&!S.led[k].missed?.[h.id])add('for',k+'.there',h.id,`I haven’t needed ${it}. ${pl(n,'home')} did, and I like knowing ${many?'they are':'it is'} there.`,.4)}
      if(k==='build'&&S.site)add('for','build.wait',h.id,'The new homes aren’t finished yet. I can wait. I walk past every day to say hello to the bricks.',1);
      if(n===0&&t>=100&&!['build','train'].includes(k))add('for',k+'.hope',h.id,`${cap1(it)} ${many?'have':'has'} not reached anybody new. I’m still glad to have ${many?'them':'it'}, in case of a bad week.`);
      if(t>=100){add('against',k+'.pick',h.id,`I paid ${T} in tax since the last meeting. I’d rather have picked where it went myself.`);
        add('against',k+'.save',h.id,`I like to save up and choose for myself. ${T} in tax makes that slower.`);
        add('against',k+'.list',h.id,`My home paid ${T} in tax. I know just what I’d have done with it. I had a list on the fridge.`);
        if(!ever&&n>0)add('against',k+'.missed',h.id,`I paid ${T} in tax${S.every===1?' this season':''}, and ${not_(S,k)}. I could use that money too.`,1);
        if(helped.has(h.id))add('against',k+'.hands',h.id,`I already help my neighbors, and nobody has to fill in a form. I paid ${T} in tax as well.`,.4)}
      if(cost>=100){if(['care','cash','elder','center','food','fair'].includes(k))add('against',k+'.less',h.id,`The council spent ${c} on ${it} since last time. I think neighbors could do it for less.`,.5);
        if(tin>=100)add('against',k+'.tin',h.id,`${c} went to ${it}. The council tin has ${m(tin)} left. I sleep better when it’s full.`,.3)}
      add('against',k+'.quiet',h.id,`I’d rather do without ${it}. ${DOUBT[k]||'I’d like to choose for myself.'}`,-1);
      add('for',k+'.glad',h.id,`I’m glad the council chose ${it}. ${GLAD[k]||'I’m happy to pay my share of it.'}`,-1)}
    if(cap&&n)add('against','rent.landlord','alma',`I own the apartments. The cap holds down rent at ${pl(n,'home')}, but fixing gutters costs the same as ever.`,1);
    if(freeze)add('against','food.shop','ray','I run the grocery. My prices are frozen, but what I pay for carrots isn’t. The carrots won’t listen.',1);
  }else if(mode==='high')for(const h of homes){const t=tax(h),T=m(t);
      if(t>=100){add('against','high.pick',h.id,`I paid ${T} in tax since the last meeting, and no program is running. I’d like it back.`,1);add('against','high.save',h.id,`${T} in tax. I like to save up and choose for myself, and that makes it slower.`);add('against','high.list',h.id,`My home paid ${T} in tax. I know just what I’d have done with it. I had a list on the fridge.`);
        add('for','high.glad',h.id,`I paid ${T} in tax, and that’s fine by me. The school and the bus don’t run on good wishes.`,1);add('for','high.chip',h.id,`We each put in a bit. I put in ${T}. That is how a town buys what one home cannot.`)}
      if(tin>2000)add('for','high.tin',h.id,`There’s ${m(tin)} in the council tin. I like a town that saves up for a bad winter.`,.6);
      add('for','high.ready',h.id,'I’d rather pay in now than pass a hat around later. The hat has a hole in it.',-1);add('against','high.small',h.id,'If the council has no plan for the money yet, I’d rather look after it at my house.',-1)}
  else{
    const gone=Object.keys(from.homes||{}).filter(k=>S.led[k]&&OURS[k]&&Object.keys(S.led[k].homes||{}).length);
    for(const h of homes){const t=tax(h),T=m(t);
      if(t>=100&&working(h)){add('for','none.plan',h.id,`I paid ${T} in tax since the last meeting. The rest was mine to plan with, and I like a plan.`,.5);add('for','none.best',h.id,`I paid ${T} in tax, and spent the rest how I like. Nobody had to hold a meeting about it.`,.5);add('for','none.small',h.id,`Small council, small bill: ${T} since last time. I can find my own ways to help.`)}
      else if(S.tax===0&&t<1&&working(h))add('for','none.zero',h.id,'No tax at all since the last meeting. I decided where every dollar went, and I wrote it all down.',1);
      if(tin>2000)add('for','none.tin',h.id,`There’s ${m(tin)} in the council tin. I’m happy for it to stay there until we really need it.`);
      add('for','none.same',h.id,'No program, and no fuss. I like things simple. I’ve only just learned where everything is.',-.5);
      if(helped.has(h.id))add('for','none.hands',h.id,'When a neighbor needs a hand, I just go over. It’s quicker than a form, and there’s often cake.',1);
      if(h.late.rent>=100)add('against','none.late',h.id,`We are ${m(h.late.rent)} behind with the rent. I’d like a council that could help with that.`,1);
      for(const g of gone)if(S.led[g].homes[h.id])add('against',`${g}.gone`,h.id,`I miss ${OURS[g]}. I’d pay a bit more to have ${MANY.includes(g)?'them':'it'} back.`,1);
      if(X.gap)add('against','none.gap',h.id,`${pl(X.gap,'time')}, a parent could not find a sitter. I’d put in a little for a safe childcare room.`,.5);
      if(X.unmet)add('against','none.unmet',h.id,`On ${pl(X.unmet,'day')}, an older neighbor had no help. I’d pay a bit more to change that.`,.5);
      if(X.miss)add('against','none.miss',h.id,`Children missed ${pl(X.miss,'supper')}. I’d pay a bit more tax to change that.`,1);
      if(tin>10000)add('against','none.use',h.id,`The council tin has ${m(tin)} in it. I’d like some of it to go around, while somebody needs it.`);
      add('against','none.more',h.id,'I’d pay a little more, if it meant there was help when somebody got stuck. One day it might be me.',-.5);
      add('against','none.fair',h.id,'I’d like us to try something together, like a fair or a class. I’ll bring the lemonade.',-.5)}}
  // The old meeting voices speak up here too, with their old tests and their old words. ~n in the id is which step of the line it was.
  const past={};for(const u of mine){const v=u.match(/^l\.\w+\.v:(.+)~\d+\.\w+$/);if(v)past[v[1]]=(past[v[1]]||0)+1}
  if(from.S?.care!==undefined&&from.B?.care!==undefined)for(const v of voices(S,B,from,{past,quiet:F.quiet||0,start:F.start??Infinity})){const key=v.key.split(' ').slice(1).join(' '),done=past[v.key]||0,all=ALWAYS[key];
    if(mode==='prog'&&OURS[key]&&!S.prog[key]||key==='nap'&&!S.prog.care)continue;
    const p=S.P[v.who];if(!p||key==='jobs'&&!STAFFED.includes(S.jobs[p.job]?.by)||key==='care'&&!E.inWork(S,p)||key==='elder'&&!(E.frail(p)>0))continue; // the line must be true of whoever says it, not only of their home
    const side=OLD.for[mode].test(key)?'for':OLD.against[mode].test(key)?'against':null;if(!side)continue;
    let text=v.text.replace(/ We have about \S+ more than a home like ours in Bellwick\.$/,'');if(key==='empty'&&spent('care')>=100){const more=`${text} The room cost ${m(spent('care'))}.`;if(more.length<=LETTER)text=more}
    add(side,`v:${v.key}~${done}`,v.who,text,all&&done<all?100:done>=3?-20:1.2-done*.6)}
  const wrote=(side,who)=>mine.some(u=>u.startsWith(`l.${side}.`)&&u.endsWith('.'+who));
  const choose=(side,not)=>{const other=side==='for'?'against':'for';return L[side].filter(x=>x.who!==not).map((x,i)=>({...x,s:x.w+luck(side,i)*1.5-mine.filter(u=>u.startsWith(x.t)).length*2.5-(mine.includes(x.id)?50:0)-mine.filter(u=>u.endsWith('.'+x.who)).length*.8-(wrote(other,x.who)?6:0)})).sort((a,b)=>b.s-a.s)[0]};
  // Which side is printed first takes turns, so that neither always has the first word, or the last. The side with an old line to tell picks its writer first.
  const lead=(Math.floor(mine.length/2)+(E.rnd(S,'letters first')<.5?0:1))%2?'for':'against',rare=L.for.some(x=>x.w===100)?'for':'against',a=choose(rare),b=choose(rare==='for'?'against':'for',a.who),pick={[rare]:a,[rare==='for'?'against':'for']:b};
  return[lead,lead==='for'?'against':'for'].map(side=>({who:pick[side].who,text:pick[side].text,side,id:pick[side].id}))}

// ---------- putting the page together ----------
const fits=(t,max)=>typeof t==='string'&&t.length<=max;
// No line about food on a page that tells of a missed supper.
const FOOD=/cake|hungry|soup|pancake|carrot|peas|broccoli|biscuit|cookie|sandwich|lunch|syrup|supper|shopping|bun\b/i;
// The fixed plain line for what is wrong and is not the headline. Never left out, never a joke.
function also(X,g){const out=[],l=X.missed;
  if(X.miss>0&&g!=='supper')out.push((l.length<3&&l.reduce((a,x)=>a+x.n,0)===X.miss?list(l.map(x=>`${x.p.name} missed ${pl(x.n,'supper')}`)):`Children missed ${pl(X.miss,'supper')}`)+' since the last meeting.');
  if(X.owed>=100&&g!=='owed')out.push(`The council owes its staff ${m(X.owed)} in late pay.`);
  return out.length?'Also: '+out.join(' '):null}
export function front(S,B,F={}){
  const X=look(S,B,F),used=new Set(F.used||[]),day=X.D,ids=[],uses=g=>[...used].filter(u=>u.startsWith(g+'.')).length,luck=(...k)=>E.rnd(S,'gazette',day,...k);
  // The headline: what matters most, with a turn for other news when the same thing has been told before. Real trouble is never pushed off the page by a joke.
  const sad=X.sad,news=[],jobs=['job','match','between'],late=[...used].filter(u=>u.startsWith('h.')).slice(-2).some(u=>jobs.includes(u.split('.')[1])); // somebody finding a job is ordinary news in a busy town, so for two pages after one it gives way. Lost work, late pay and missed suppers never do
  HEADS.forEach(([g,tone,test,lines])=>{const d=test(X);if(!d)return;const L=lines.map((f,i)=>({id:`h.${g}.${i}${d.k?'-'+d.k:''}`,text:tidy(f(d))})).filter(l=>fits(l.text,MAX.head)&&(tone==='plain'||!X.miss||!FOOD.test(l.text)));if(L.length)news.push({g,tone,L,who:d.who&&S.P[d.who]?d.who:null,raw:d.s,s:d.s-uses('h.'+g)*7-(late&&jobs.includes(g)?14:0)+luck(g)*(tone==='plain'?16:36)-(tone==='plain'&&!['supper','owed','broke'].includes(g)?sad?60:d.s<65?24:0:0)})});
  news.sort((a,b)=>b.s-a.s);const heavy=news.filter(x=>x.tone==='plain'&&x.raw>=65&&(!sad||['supper','owed','broke'].includes(x.g))),rest=X.leads.supper||X.leads.owed?news.filter(x=>x.tone==='plain'):news,pool=heavy.length?heavy:rest,pick=(L)=>{const f=L.filter(l=>!used.has(l.id)),A=f.length?f:L;return A[Math.floor(luck('line',A.length)*A.length)]};
  const fresh=x=>x.L.some(l=>!used.has(l.id)),top=pool.find(fresh)||rest.find(fresh)||pool[0],h=pick(top.L),head={id:h.id,text:h.text,tone:top.tone,who:top.who,group:top.g};ids.push(h.id);
  // The small story: something that really happened, as particular as possible.
  const hush=[top.g,X.miss&&'supper',X.owed>=100&&'owed'],tales=[];STORIES.forEach(([g,title,test,lines,topic],n)=>{if(topic?.some(t=>hush.includes(t)))return;const l=(test(X)||[]).filter(d=>!d.who||!X.sore(d.who));if(!l.length)return;const d=l[Math.floor(luck(g,'who')*l.length)];
    const L=lines.map((f,i)=>({id:`s.${g}.${i}${g==='silly'?'-'+d.k:''}`,text:tidy(f(d))})).filter(x=>fits(x.text,MAX.story));if(L.length)tales.push({g,title,L,who:d.who&&S.P[d.who]?d.who:null,s:(n<18?.55:n<45?.4:.3)+luck(g)*.6-uses('s.'+g)*.5-(/^(spring|summer|autumn|winter|staff|oldest)$/.test(g)?.45:0)})});
  // Whose turn is it? The side told less often goes first. Two such stories, then a small one.
  const both=sides(X),h_=uses('s.help'),c_=uses('s.cost'),small=[...used].filter(u=>u.startsWith('s.')).length-h_-c_,side=!both.live||h_+c_>=2*(small+1)?null:h_<c_||h_===c_&&luck('side')<.5?'help':'cost',turn=side&&(both[side].length?side:h_===c_?(side==='help'?'cost':'help'):null);
  if(turn&&both[turn].length){const told=g=>uses(`s.${turn}.${g}`),met=w=>[...used].filter(u=>/^s\.(help|cost)\./.test(u)&&u.endsWith('.'+w)).length;
    const L=both[turn].map((d,i)=>({...d,id:`s.${turn}.${d.g}.${d.who||'all'}`,s:-told(d.g)*3-met(d.who||'all')*2-(['staff','kept'].includes(d.g)&&both.help.some(x=>x.g!=='staff')?4:0)+luck(turn,i)})).sort((a,b)=>b.s-a.s),d=L.find(x=>!used.has(x.id))||L[0];
    if(!used.has(d.id)||!tales.some(x=>x.L.some(l=>!used.has(l.id))))tales.unshift({g:turn,title:turn==='help'?'What it gave':'What it cost',L:[{id:d.id,text:d.text}],who:d.who,s:99})}
  tales.sort((a,b)=>b.s-a.s);const tale=tales.find(x=>x.L.some(l=>!used.has(l.id)))||tales[0],s=pick(tale.L);ids.push(s.id);
  // Bellwick: the chapter's main count first, then its others.
  const mine=Object.values(CHAPTER[F.ch]?.measure||{}),main=CHAPTER[F.ch]?.goals.map(g=>CHAPTER[F.ch].measure[g])||[],order=[...main,...mine,'kids','homerent','work','care','tax','kidsgap','learn','worklive','kidsstart','taxowed','kidscare'].filter((k,i,a)=>a.indexOf(k)===i),R=[];
  for(const k of order){const r=RIVER.find(x=>x[0]===k),d=r&&r[1](X);if(d)R.push(...r[2].map((f,i)=>({id:`r.${k}.${i}`,text:f(d),k})).filter(l=>fits(l.text,MAX.river)))}
  const river=R.find(l=>!used.has(l.id))||R[(X.seasons+day/28)%Math.max(1,Math.min(2,R.length))|0]||{id:'r.none',text:'Bellwick has sent no news this time.'};ids.push(river.id);
  ids.push(X.mark);
  return{also:also(X,top.g),mast:NAME,date:`${X.season}, year ${X.year}`,head,story:{id:s.id,title:tale.title,text:s.text,who:tale.who,group:tale.g,side:['help','cost'].includes(tale.g)?tale.g:null},river,ids}}

// "How many children had supper every night? You guessed 3. It was 4." It always says what was counted. No score, and no word about who was close.
const COUNTED={kids:'In the last 28 days, how many children had supper every night?',kidsgap:'In the last 28 days, how many times could a parent find no sitter?',kidscare:'In the last 28 days, how many hours did neighbors babysit for free?',kidsstart:'How many children are off to a strong start?',work:'How many adults who want work have it?',worklive:'How many workers earn enough for the basics?',learn:'How many adults have learned a new skill?',homerent:'How many homes are up to date with the rent?',care:'In the last 28 days, how many older people got help every time?',caretired:'How many of the neighbors who help are worn out?'};
export function guessed(k,guess,S,B){const a=count(S)[k],b=count(B)[k];if(guess===null||guess===undefined||!a)return null;const v=(c,n)=>c.unit==='$'?m(n):String(n);return`${COUNTED[k]?COUNTED[k]+' ':''}You guessed ${v(a,guess)}. It was ${v(a,a.n)}.${b?` In Bellwick it was ${v(b,b.n)}${v(a,a.n)===v(b,b.n)?' too':''}.`:''}`}

// ---------- gags ----------
// Pure jokes about the townspeople, from who they are and from their surprises. Never about hunger, money troubles, illness or bodies, and never printed about somebody who is having a hard time now.
// [who, title or tag, text, from age, to age, who they work for, if the joke says what their job is]. A title makes it a joke article. A tag in capitals makes it a small ad. who null: by the paper itself. Everybody named in the text has to live here, and be all right.
export const GAGS=[
 ['nora','Swan found in a pile of towels','Nora works in the hotel laundry, and folded a towel into such a good swan that somebody offered it bread. The swan is thinking it over.',0,99,'hotel'],
 ['nora','FOUND','One left sock. I’ve been looking for it since spring. Now I can’t find the right one.'],
 ['nora','SWAP','I’ll trade three cups of cold coffee for one hot one. I keep forgetting to drink them.'],
 ['kit','Airplane lands safely in cap','Kit threw a paper airplane as far as it would go. It turned around and landed in Kit’s own cap. Kit says that was the plan.',0,8],
 ['kit','FLYING LESSONS','Fold some paper. Whisper to it. Throw it! That’s how you make an airplane fly. Bring your own paper.',0,8],
 ['kit','LOST','One paper airplane. It’s white, with wings. If it’s on your roof, it probably likes it there.',0,8],
 ['kit','Kite takes Kit for a walk','Kit went out to fly a kite, but the wind was strong, and the kite took Kit for a walk instead. They both had a lovely time.',9,15],
 ['kit','FOR SALE','Paper airplane, new design, with flaps. I don’t know what the flaps do, but they look great.',9,15],
 ['kit','NOTICE','I’m not playing with paper airplanes. I’m an engineer. Please stop asking.',9,15],
 ['kit','Inventor rolled up in own drawing','Kit drew a flying machine on a very long sheet of paper. The paper rolled itself up, with Kit inside. Kit says the wings look good from in there.',16],
 ['kit','WANTED','One hill, not too steep, for testing a flying machine. Please bring a cushion.',16],
 ['kit','FOUND','Eleven paper airplanes, on eleven roofs. They’re all mine. May I borrow a ladder?',16],
 ['len','Pigeon wins at chess','Len was explaining a chess move to a pigeon. The pigeon walked across the board and made a better one. Len would like a rematch.'],
 ['len','FOR HIRE','Nap expert. I’ll sit next to you on any bench and nap. I’m very quiet, except for the snoring.'],
 ['len','LOST','One pawn from my chess set. A pigeon was standing right there, looking innocent.'],
 ['jo','Three alarm clocks, one late dancer','Jo owns three alarm clocks, and is still late for everything except dancing. The clocks have held a meeting about it.'],
 ['jo','DANCE PARTNER','I’ve been dancing with a broom. It’s good, but it never talks. Looking for somebody with feet.'],
 ['jo','NOTICE','The dance starts at six. I’ll be there at six. By six, I mean seven.'],
 ['sol','Small cloud follows Sol home','Sol says that a small cloud came along on the walk home. It’s no trouble at all. It sleeps in a saucer by the window.',0,12],
 ['sol','FOUND','One star. I’ll put it back soon. Please don’t count them tonight.',0,12],
 ['sol','CLOUD WATCH','On Monday I saw a whale. On Tuesday I saw a boot. Today it’s a whale wearing a boot.',0,12],
 ['sol','Sol goes fishing from the moon','Sol drew a picture of somebody fishing from the moon. They had caught one old boot. It’s the best boot in space.',13],
 ['sol','NOTICE','If I’m looking up, I’m not ignoring you. I’m just busy watching the sky.',13],
 ['sol','SWAP','One notebook full of sunset drawings, for an empty notebook. There keep being more sunsets.',13],
 ['mika','Lamp post accepts apology','Mika was reading and walking at the same time, bumped into a lamp post, and told it sorry. It was the third time this week. They’re nearly friends.'],
 ['mika','LOST','My place in my book. I was on page 212, and then somebody said hello.'],
 ['mika','THANK YOU','To the lamp post outside the bakery, for standing still. I read while I walk, so it really helps.'],
 ['fay','Cabbages ask for another song','Fay works at the grocery, and sings to the vegetables. The leeks sway along. The cabbages pretend not to listen, but they lean in.',0,99,'grocery'],
 ['fay','MUSIC LESSONS','I’ll teach you to sing the high notes. For the low notes, please ask a cow.'],
 ['fay','WANTED','Three small birds to sing with me. You come in on the second verse. Tweeting is fine.'],
 ['pip','Frog moves into boot','A frog has moved into Pip’s left rain boot. Pip has agreed to knock before putting it on.',0,8],
 ['pip','FOR RENT','Half a puddle, the deep half. I’m using the other half for jumping.',0,8],
 ['pip','SHIP’S CREW','I turned my umbrella upside down, and now it’s a boat. I need one sailor. Bring a spoon, in case it leaks.',0,8],
 ['pip','Ball goes up, forgets to come down','Pip kicked a ball right over the fountain, and nobody saw it land. If a ball lands on you, it’s Pip’s.',9],
 ['pip','PUDDLE MAP','I’ve drawn a map of the best puddles in town, and how deep they are. New map after every rain.',9],
 ['pip','FOUND','One duck, wearing red rain boots. I have red rain boots too. We’re working out whose are whose.',9],
 ['dot','Diner has “never dropped a pancake”','Dot, who runs the diner, says that no pancake has ever been dropped there. Something round and golden is stuck to the ceiling. Dot says it’s a lamp.'],
 ['dot','LOST','One pancake. I flipped it at the diner this morning, and it hasn’t come down yet.'],
 ['dot','WEATHER AT DOT’S','Inside my diner today: cloudy, with a chance of flying syrup. Umbrellas are by the door.'],
 ['ray','Shop whispers while orange naps','Ray, who runs the grocery, sang an orange to sleep. Shoppers had to whisper all morning. The lemons were much too excited to nap.'],
 ['ray','LESSONS','Learn to juggle at my grocery! Week one is just one orange. That part is called holding an orange.'],
 ['ray','NOTICE','Please don’t take an apple from the bottom of the pile. We’re still finding the others.'],
 ['alma','Sunflower grows through ceiling','Alma gave a sunflower a little too much water. It grew right through the ceiling, and the people upstairs have given it a chair.'],
 ['alma','CHESS','I’ll play chess with anybody. I’ve never lost, so bring a brave face. I’ll bring the cookies.'],
 ['alma','FREE TO A GOOD HOME','One fern. You can tell it your secrets. It’s a very good listener.'],
 ['bruno','Baker wakes rooster','A rooster is supposed to wake everybody up. In Alderbank, Bruno the baker is up first, and wakes the rooster. The rooster wants five more minutes.'],
 ['bruno','NOTICE','The croissant in my bakery window is not a mustache. I did try it on. It’s a croissant again now.'],
 ['bruno','FOUND','Four o’clock in the morning. That’s when I get up to bake. Nobody else was using it.'],
 ['priya','Nurse tells plant to rest','Priya, a nurse, listened very carefully to a droopy house plant. The advice was water, light and a nap. It has grown a leaf to say thank you.',0,99,'clinicCo'],
 ['priya','NOTICE','I’ve seen everything. If you have something I haven’t seen, please bring it to the clinic. Not the goose again.',0,99,'clinicCo'],
 ['priya','SWAP','One letter, still in its envelope. I’m scared of paper cuts. Will trade for a postcard.'],
 ['tess','Unicorn seen, then not seen','Tess was seen in the park with a large pink unicorn. Tess says that there was no unicorn, and that its name is a secret.'],
 ['tess','NOTICE','I was not dancing in the street. I was checking that the street is flat. It’s flat.'],
 ['tess','LOST','One cinnamon bun, with a bite out of it. I know who has the bite.'],
 ['walt','Snail with suitcase catches the bus','Walt, who drives the town bus, waited while a snail crossed the road with a suitcase. The snail has sent a thank-you card. It’s still on its way.',0,99,'town'],
 ['walt','NOTICE','I drive the bus, and I wave at every dog. If I’ve missed your dog, please bring it to the bus stop.',0,99,'town'],
 ['walt','FOUND','On my bus: one mitten, one umbrella, one trombone. Somebody had a wonderful evening.',0,99,'town'],
 ['inez','Airplane caught without looking','A paper airplane flew across the classroom, and Inez, the teacher, caught it without looking up. The airplane has said sorry.',0,99,'town'],
 ['inez','NOTICE','To my class: I know who did it. You have until Friday to tell me what you did.',0,99,'town'],
 ['inez','SPOT THE MISTAKES','Their are three misteaks in this add. Can you find them all?',0,99,'town'],
 ['theo','Bus ticket was hiding more bus tickets','Theo collects bus tickets. Theo pulled one out of a pocket, and another came out after it, and then another. They’re still coming.'],
 ['theo','WANTED','A green bus ticket for my collection. I have a blue one, and it’s lonely.'],
 ['theo','ALL ABOARD','I made a bus out of a cardboard box. It goes from the kitchen to the sofa, at noon. Please hold on tight.'],
 ['mina','Toast escapes from toaster','Mina’s toaster threw two slices of toast across the kitchen. One has been caught. The other is golden brown, and very fast.'],
 ['mina','NOTICE','I cook at the diner all day. At home I just make toast. Don’t look so sad. It’s great toast.',0,99,'diner'],
 ['mina','SECOND OPINION','My pet crab tastes all my soups. It always says more salt. Please don’t listen to the crab.',0,99,'diner'],
 ['ruth','Mouse finishes chapter four','Ruth, who runs the bookshop, reads to a mouse every evening. It likes the part with the cheese. There’s no cheese in the book. Ruth adds some.'],
 ['ruth','PSST','I keep tiny books in my coat pockets. Ask nicely, and I’ll lend you one.'],
 ['ruth','NOTICE','To whoever folds down the corners of my books: I’m not angry, but the page is.'],
 ['omar','Hat form is now a hat','To wear a hat in the town hall, you must fill in a form. Omar, the town clerk, folded the form into a hat, and is now wearing it.',0,99,'town'],
 ['omar','LOST','One ruler. It’s twelve inches long. I know, because I measured the space where it was.'],
 ['omar','NOTICE','To put up a notice, fill in the form for notices. This is a notice about the form for notices.',0,99,'town'],
 ['gus','Old gutter plays first tune','Gus, the town’s handyman, took down an old gutter pipe and blew in the end. It makes a very good trumpet. It’s giving a concert on Sunday.'],
 ['gus','FOUND','In my toolbox: one wrench, two screws and a fish. Whose fish is it?'],
 ['gus','NOTICE','I can fix your gutter this week. I’ll fix my own next week. I’ve said that for nine years.'],
 ['cal','Silver lid lifted, puppy found','Cal works at the hotel, and lifted a big silver lid at dinner. A puppy was sitting there. Nobody had ordered it. Everybody wanted to hold it.',0,99,'hotel'],
 ['cal','HATS','I might buy a hat. If you see me in it, please say something nice. I’m very nervous about it.'],
 ['cal','NOTICE','My friend Walt tells very long stories. The next one is on Thursday. I’ve saved you a seat, and a pillow.'],
 ['lena','Suitcase turns out to hold a lamp','Lena came to town with two suitcases. A tall floor lamp came out of the first one. Something in the second one is humming.'],
 ['lena','LOST','Me, twice this week. Lovely streets, both times. Thank you to everybody who pointed the way home.'],
 ['lena','MEET MY CACTUS','She wears a little red scarf, and she’s shy. Please don’t hug her. I really mean it.'],
 ['abe','Bird moves into cap','A small bird has built a nest in Abe’s cap. Abe now takes the cap off very slowly, and says good morning to the bird first.'],
 ['abe','FREE','Time. I’m retired, and I have lots of it. Come and sit on my bench, and I’ll give you some.'],
 ['abe','TAP DANCING','Tuesdays, by the park bench. My walking stick does most of the dancing. I just hold on.'],
 ['rosa','Wardrobe goes upstairs in one hand','Rosa carried a wardrobe up four flights of stairs with one hand. There was a cup of tea in the other hand. Not a drop was spilled.'],
 ['rosa','FOUND','One duckling. It’s been sitting on my arm all day. It thinks I’m a tree, and I can’t bear to tell it.'],
 ['rosa','MOVING BOXES','One of my boxes just says “things”. I forget what’s in it. Please don’t tell me. I like surprises.'],
 ['ivy','Rabbit has no comment','We asked Ivy’s rabbit for an interview. The rabbit looked at us for a long time and said nothing. Ivy says that it went very well.'],
 ['ivy','TEA PARTY','My rabbit is having a tea party. Two sugars for Rabbit, please. Whisper at the door.'],
 ['ivy','NOTICE','My rabbit knows a secret about you. It’s a nice one.'],
 ['bo','Dinosaurs are back, says dinosaur','People say there are no dinosaurs any more. Little Bo is a dinosaur, and roared to prove it. We’re sorry we ever doubted it.'],
 ['bo','LOST','My dinosaur tail. It said meow and walked off.'],
 ['bo','BEWARE','I am a dinosaur. Rawr. Thank you.'],
 [null,'Our pencil is still going','This newspaper has one pencil, and it’s now shorter than its own eraser. We don’t have the heart to sharpen it again.'],
 [null,'Fountain says “splash”','We asked the fountain what it thought of the news. It said “splash”. We asked again, to be sure, and it said “splash” again.'],
 [null,'Pigeon reads paper, sits on it','Crumb, the town pigeon, read our last issue by standing on it. Then Crumb sat down on page two. We think that means it was good.'],
 [null,'Park bench wins a prize','The bench in the park has won the prize for best place to sit. It couldn’t come to the party, so we held the party on the bench.'],
 [null,'FOR SALE','This space, right here. It’s nearly new. Nothing has ever been in it except this ad.'],
 [null,'LOST AND FOUND','One umbrella. We found it hiding under another umbrella. We think they’re friends.'],
 [null,'PUZZLE CORNER','What goes up but never comes down? (Your age! Not a pancake, whatever the diner says.)'],
 [null,'NOTICE','The town clock is not late. Everybody else is early.'],
 [null,'CHESS CORNER','It’s White’s turn. It has been White’s turn since Tuesday. White is still thinking.'],
 [null,'PIGEONS','Please don’t tell the pigeons your secrets. They tell all the other pigeons.'],
 [null,'Puddle won’t move','The puddle by the crossing has been there since it last rained. Somebody tried a broom. The puddle moved over, and then it moved back.'],
 [null,'Bridge says hello back','Somebody shouted hello under the bridge, and the bridge shouted hello back. They were at it all morning. Nobody wanted to be rude and stop.'],
 [null,'Leaf wins chess game','A leaf fell out of a tree and landed on the chess board in the park. It was a very good move. The leaf has been asked to join the club.'],
 [null,'Tall hat waits for snowman','There’s a tall hat in the park with nobody under it. It says it’s waiting for a snowman, and that it doesn’t mind how long it takes.'],
 [null,'Moon comes out in the morning','The moon was in the sky at ten in the morning. We asked if it was up late, or up early. It hid behind a cloud.'],
 [null,'Wind reads newspaper','The wind took our last issue off a bench, and brought it back the next day. It had done half of the crossword.'],
 [null,'Two ducks start a line','Two ducks stood one behind the other by the river, so people lined up behind them. Nine people waited for an hour. Nobody knew what for.'],
 [null,'Bus stop has lovely week','The bus stop says that people came and stood with it every day. Then they all left on a bus. It hopes they’ll come back tomorrow.'],
 [null,'Garden gate learns new squeak','A garden gate on the Crescent has learned a new squeak, a bit higher than the old one. It practices on everybody who walks through.'],
 [null,'Small dog has very big shadow','At sunset, a small dog saw that its shadow was as big as a horse. It walked all the way home with its nose in the air.'],
 [null,'Paint dries, crowd cheers','Three people stopped to watch the paint dry on a fence. They all agreed that the middle part was the most exciting.'],
 [null,'Worm says thank you','A worm came up after the rain, looked left, looked right, and went back down. We think it only wanted to say thank you.'],
 [null,'Kite and tree are now best friends','The kite that got stuck in the big tree was offered a ladder. It said no, thank you. The tree has been telling it stories.'],
 [null,'Teapot wins staring contest','A teapot has beaten everybody in town at staring. It never blinked once. Then somebody noticed that it doesn’t have any eyes.'],
 [null,'Clock and bell can’t agree','The town clock said three, and the bell rang four times. They’ve agreed to call it half past three, and to try again tomorrow.'],
 [null,'Ant carries whole crumb home','An ant carried a crumb across the whole square by itself. We offered to help. The ant asked us, very politely, to mind our feet.'],
 [null,'LOST','One echo. It used to live under the bridge. Say something nice, and it’ll say it back.'],
 [null,'FREE','One puddle. You’ll have to carry it home yourself. Bring a sponge.'],
 [null,'PUZZLE CORNER','What has hands but can’t clap? (A clock! The town clock has asked us to stop telling this one.)'],
 [null,'FOUND','One left mitten, stuck on a fence, waving. We waved back. Is it yours?'],
 [null,'FOR SALE','One jigsaw puzzle of a blue sky. A thousand pieces, all of them blue. We gave up after four.'],
 [null,'WANTED','A good name for a goose. So far, she has said no to Lucy, Gertrude and Susan.'],
 [null,'LESSONS','Learn to whistle! Please don’t eat crackers first. We’re still sweeping up from last week.'],
 [null,'NOTICE','The “wet paint” sign is dry. The paint is not. Please don’t mix them up.'],
 [null,'SWAP','One umbrella that turns inside out when it’s windy, for one that behaves.'],
 [null,'LOST AND FOUND','One left shoe, one kazoo and one cake pan. We think they’re all from one person. We’d love to meet them.'],
 [null,'FOR HIRE','One scarecrow. Works outdoors in any weather. A bit shy. The crows say he’s very nice.'],
 [null,'THANK YOU','To whoever lines up the pine cones on the wall, from smallest to biggest: please never stop.'],
 [null,'FOUND','A shopping list that says “eggs, string, trumpet”. We’d love to know how your day went.'],
 [null,'FREE','Advice, from a goose. You don’t have to ask for it. She’ll follow you.'],
 [null,'NOTICE','The echo under the bridge is out to lunch. Please shout again at two.'],
 [null,'WANTED','The end of a joke. It starts “A penguin walks into a bakery”, and then the page is torn.'],
 [null,'FOR SALE','One boomerang. I’ve sold it four times, and it keeps coming back.'],
 [null,'LOST','One yo-yo. It went down, and it hasn’t come back up yet. We’re still hopeful.'],
 [null,'SWAP','One very long scarf, for two short ones. We think it was knitted for a giraffe.'],
 [null,'PUZZLE CORNER','What gets wetter the more it dries? (A towel! Last week’s winner was a towel, too.)'],
 [null,'NOTICE','This notice doesn’t say anything. It’s only here to keep the next one company.'],
 [null,'FOR RENT','One sandcastle by the river, with a lovely view. Yours until it rains.'],
 [null,'LESSONS','Learn to skip stones on the river! Bring a flat stone. The fish have been told.'],
 [null,'FOUND','One small key. We’ve tried it in every door in town. The doors say it tickles.'],
 [null,'BIRD NEWS','The robin on the fence is the same robin as yesterday. It would like somebody to say well done.'],
 [null,'THANK YOU','To the big tree in the park, for all the shade. Love from the bench.'],
 // About the neighbors in the bigger town. Kept at the end, so that the numbers of the older ones stay as they are.
 ['hugo','Piano stops for moth','Hugo delivers parcels, and can carry a piano. Halfway across the square, a moth landed on it. Hugo is afraid of moths, so they all waited.',0,99,'delivery'],
 ['hugo','NOTICE','I can carry anything: a piano, a sofa, a cow. If there’s a moth on it, please call somebody else.'],
 ['greta','Bagpipe show has one happy fan','Greta sat in the front row at the bagpipe show and smiled the whole time. Both hearing aids were in Greta’s pocket. It was a lovely evening.'],
 ['ezra','Park bench won’t say how old it is','Ezra asks a lot of questions. Today Ezra asked the park bench how old it was. The bench said nothing, so Ezra wrote down “maybe nine”.'],
 ['ezra','QUESTIONS','I have eleven questions, and you can have one for free. Do worms know which end is the front?'],
 ['zuri','FOUND IN MY BAG','One lamp, one drum and half a kite. I carry everything for everybody. Is any of it yours?'],
 ['birdy','Small bird seen hopping to park','A little bird with cardboard wings was seen hopping down the street. It was Birdy, who never just walks. Every puddle was hopped in, on purpose.'],
 ['dev','Fastest wheels in town get faster','Dev raced around the fountain in a wheelchair, faster than ever before. The person with the stopwatch forgot to stop it. It’s still going.'],
 ['sven','Tall man asked about the weather','Sven is so tall that people ask what the weather is like up there. Sven says it’s the same as down here, but it gets there a little sooner.'],
 ['tariq','FOR SALE','One shelf. I’m a builder, so I know it’s perfectly straight. It’s the wall that leans.',0,99,'building'],
 ['cleo','Nobody can read shopping list','Cleo, the town doctor, wrote a shopping list. Nine people have tried to read it. It says either “lemons” or “lemurs”. The family is ready for both.',0,99,'clinicCo'],
 ['ike','CAPES','I make capes out of towels. Bring your own towel. No money back after takeoff.'],
 ['marge','Park bench gets a sweater','The park bench woke up in a green sweater with four sleeves. Marge, who knits for everybody, says she knows nothing. She did ask if it fits.'],
 ['vito','NOTICE','Hi, Mom. Yes, I’m up on a roof. That’s my job. Yes, I’m wearing my scarf. I can see you waving.',0,99,'building'],
 ['pearl','PICNIC RULES','Rule one: sit down. Rule two: pass the jam. There is no rule three. We’ve never needed one.'],
 ['edie','LOST A BUTTON','Did you? I’ll find one to match your coat. I have a jar of blue ones, and a jar of nearly blue ones.'],
 ['otto','Old engine tells a joke','Otto, who knows all about engines, put an ear to an old one and burst out laughing. Otto won’t tell us the joke. The engine is still giggling.'],
 ['quinn','Six plates, one shoelace','Quinn is a waiter at the diner, and carried six plates across the room without a wobble. Then Quinn tripped over a shoelace. The plates are fine.',0,99,'diner'],
 ['uma','LESSONS','Learn to fold a stretchy bedsheet! Week one: take a deep breath. Week two: we look at the sheet.'],
 ['hana','FOR THE RECORD','This paper said the duck was brown. It was beige. I write everything down. See page four of my notebook.'],
 ['kofi','Soup joins in with song','Kofi works at the hotel, and hums while cooking. Yesterday the lid on the soup pot rattled along in time. The soup has a lovely low voice.',0,99,'hotel'],
 ['wren','LOST','One nice wind. It pushed my bicycle along all morning. Then I turned around, and it pushed me back.',0,99,'delivery'],
 ['nils','Nine clocks strike twelve, one by one','Nils mends clocks, and has nine at home. It takes them four minutes to finish saying that it’s noon. The last one likes to be listened to.',0,99,'workshop'],
 ['bex','SWAP','I tried to weld a broken spoon, and now it’s a fork. Will trade it for another spoon, to try again.',0,99,'workshop'],
 ['yusuf','Leaf called Steve stays all week','Yusuf looks after the park, and has made friends with a leaf called Steve. When it’s time to sweep the paths, Yusuf sweeps around Steve.',0,99,'town'],
 ['luz','Bee visits painted flower','Luz has a metal leg with a sunflower painted on it. A bee sat on the flower all morning, left, and came back with a friend.'],
 // More ads, so that each one stays away for longer.
 ['greta','NOTICE','I’ve taken out my hearing aids, because of the bagpipes. If you need me, please wave.'],
 ['zuri','NOTICE','I can tie a shoe, open a door and wave hello with one hand. The other hand is holding Birdy.'],
 ['birdy','HOPPING LESSONS','Step one: hop. There is no step two.'],
 ['dev','RACE DAY','My wheelchair against the town bus, once around the fountain. The bus hasn’t said yes yet.'],
 ['sven','FOR HIRE','Very tall person. I can reach it, whatever it is.'],
 ['sven','FOUND','Three kites and a ball. I can see them all from up here.'],
 ['tariq','NOTICE','I measured the park bench twice. Then I measured it again, because it was fun.'],
 ['cleo','NOTICE','To whoever got my note: it says “thank you very much”. It does not say “thank your moth”.'],
 ['ike','WANTED','One sidekick. You get the second-best cape.'],
 ['ike','NOTICE','I was not stuck in the tree. I was keeping watch. Thank you for the ladder.'],
 ['marge','FREE SWEATERS','I knit them without asking your size. We’ll both be surprised.'],
 ['marge','LOST','One ball of green wool. If you find the end of it, please start walking back.'],
 ['vito','FOUND','Up on the roofs this week: two kites, a slipper, and a pigeon who says it was here first.',0,99,'building'],
 ['pearl','NOTICE','I used to run a bank. Now I count ducks. They’re all here.'],
 ['edie','SWAP','One odd button for another odd button. Then we’ll both be even.'],
 ['edie','FOUND','One blue button. Somebody’s coat is open.'],
 ['otto','ENGINE DOCTOR','Let me listen to your engine, and I’ll tell you its name. It’s probably Gerald.'],
 ['quinn','NOTICE','I’m a waiter. I can carry six plates, but I can’t open a door. Please be ready with the door.',0,99,'diner'],
 ['uma','FOUND','One sock, inside a pillowcase, inside a bedsheet. It was having a nap.'],
 ['hana','NOTICE','My notebook is full. Please don’t do anything interesting until Monday.'],
 ['kofi','SING ALONG','I’ll hum the first part, and you hum the second part. The soup already knows it.'],
 ['wren','NOTICE','I deliver parcels by bicycle. If you hear a bell and see nobody, I was very fast.',0,99,'delivery'],
 ['nils','LOST','Four minutes. One of my clocks has them, and none of the clocks will say which.'],
 ['bex','FOR SALE','One metal flower. It never needs water. Please don’t tell the real ones.'],
 ['yusuf','WANTED','One very small umbrella, for a leaf called Steve.'],
 ['yusuf','NOTICE','I look after the park. The ducks are not lost. They always walk like that.',0,99,'town'],
 ['luz','NOTICE','I painted a sunflower on my metal leg. Now my bicycle wants one, too.'],
 ['cal','SWAP','One very good wave for another very good wave. You’ll find me at the hotel.',0,99,'hotel'],
 [null,'LOST','One hiccup. It was here a second ago. Ah, there it is.'],
 [null,'WANTED','A second pigeon, to check the first pigeon’s work.'],
 [null,'NOTICE','The park bench will be closed for one minute on Friday, so that it can stretch.'],
 [null,'FOR SALE','One drum. Very loud. The neighbors will help you carry it away.'],
 [null,'LESSONS','Learn to wait. The first lesson starts soon.'],
 [null,'FOUND','One snowball in a freezer, with a name tag on it. We put it back.'],
 [null,'THANK YOU','To the duck who stopped the traffic: you were very calm about it.'],
 [null,'FREE','One long piece of string. Or two short ones. It was an accident.'],
 [null,'SWAP','One rainy Sunday for one sunny Sunday. We know it’s a lot to ask.'],
 [null,'WANTED','A snail, for a small job. No hurry.'],
 [null,'LOST AND FOUND','One mirror. The owner looks just like whoever picks it up.'],
 [null,'NOTICE','The fountain will be turned off on Monday, for a drink.']
];
// Jokes about food wait for an issue with no missed suppers in it, while there is any other joke left.
const SNACK=/pancake|toast|soup|\bbuns?\b|cookie|cheese|croissant|bread|cracker|syrup|picnic|jam\b|lunch|apple|orange|bakery|bake|shopping list|spoon|puppy found/i;
// Corrections: by the paper, about the paper.
const FIXES=['In the last issue, page two was printed upside down. Thank you to everybody who read it standing on their head.','We said the puzzle had one answer. It had none. Well done to the reader who sent in four.','We spelled “Gazette” with one T. The other T has been found, and is feeling much better.','We said there was more on page three. There is no page three. We looked under everything.','We called the fountain “wet”. The fountain says it prefers “sparkly”.','We printed “beard” when we meant “bread”. The bakery does not sell beards. We’re sorry if you stood in line.','We called a pigeon “it”. The pigeon would like to be called “Your Honor”.','We promised to print the end of the story in this issue. We have lost the story. Everybody was happy in the end.',
 'We said that the turnips at the grocery were shy. We’re told that they’re only new.','We called the big tree “old”. The big tree would like us to say “very experienced”.'];
const PRICES=['Price: one good story','Price: a wave','Price: two crumbs','Price: say please','Price: whatever is in your left pocket','Price: free, but fold it nicely','Price: one nod','Price: a cookie, if you have one'];
const SKY={Spring:['Rain, then sun, then both','Showers, with ducks','Mild. Carry your coat'],Summer:['Sun, and a lot of it','Warm. Find some shade','Blue, with one cloud'],Autumn:['Leaves, heavy at times','Wind from every side','Crisp, like an apple'],Winter:['Cold, and dark early','Cold. Wear both mittens','Frosty, with pink noses']}, SNOW=['Snow, then more snow','White all over','Snow. Wear a hat'];
const SKYLONG={Spring:['The rain will stop as soon as you go in to get your umbrella.','A warm day is on its way. It’s a bit late, because it stopped to look at the daffodils.','Sun in the morning. Rain as soon as the laundry is hung out.'],Summer:['Long evenings. Please use them up before autumn.','Hot at noon. The shade will be under the tree, as usual.','No clouds until Sunday. If you need one, please plan ahead.'],Autumn:['Falling leaves, then more falling leaves, then one very big pile.','Windy. If a hat lands on you, somebody up the hill is missing one.','Mist in the morning. The river is still there. We checked with one toe.'],Winter:['It will get dark early. Don’t worry, it isn’t bedtime yet.','Cold toes, warming up by bedtime.','Ice on the puddles. Ducks, please walk carefully.']}, SNOWLONG=['Snow. If you’ve dropped something white, good luck finding it.','More snow. The snowmen are asking for a street of their own.','Deep snow. The path is still there, just lower down.'];

// ---------- wanted ----------
// What people need now, in their own words. [kind, how pressing, who and what, lines]. Every one is true on the day the paper comes out.
export const WANTS=[
 ['supper',100,X=>Object.values(X.S.hh).filter(h=>X.missed.some(x=>x.p.hh===h.id&&x.p.child)&&X.S.P[h.id]).map(h=>{const n=X.missed.filter(x=>x.p.hh===h.id&&x.p.child).reduce((a,x)=>a+x.n,0);return{who:h.id,n,s:n}}),[
  d=>`Help to fill a cupboard. The children here have missed ${pl(d.n,'supper')} since the last meeting.`,d=>`A few bags of groceries. We were short, and the children missed ${pl(d.n,'supper')}.`,d=>`Something for supper on the bad days. There have been ${d.n===1?'one':d.n} since the last meeting.`]],
 ['pay',92,X=>X.S.people.filter(p=>(E.records(X.S).owed[p.id]||0)>=100).map(p=>({who:p.id,n:m(E.records(X.S).owed[p.id]),s:E.records(X.S).owed[p.id]/2000})),[d=>`The ${d.n} in pay that the council owes me for my work. Any day would be fine.`,d=>`My pay, please. I work for the council, and it’s ${d.n} behind.`,d=>`${d.n} in late pay from the council. I have bills to pay with it.`]],
 ['rent',84,X=>Object.values(X.S.hh).filter(h=>X.S.P[h.id]&&h.late.rent>=100).map(h=>({who:h.id,n:m(h.late.rent),s:h.late.rent/2000})),[d=>`${d.n}, to catch up with the rent.`,d=>`A way to pay the last ${d.n} of the rent.`,d=>`Extra hours, or a little time. We are ${d.n} behind with the rent.`]],
 ['work',74,X=>X.S.people.filter(p=>!p.child&&p.seek&&!E.inWork(X.S,p)).map(p=>({who:p.id,s:1})),[()=>'A job. I can start tomorrow. I can start today!',()=>'A job. I’m friendly, and I can carry things.',()=>'Any kind of work. I’ll bring my own apron.']],
 ['stuck',72,X=>X.S.people.filter(p=>!p.child&&p.stuck&&!E.inWork(X.S,p)).map(p=>({who:p.id,s:1})),[()=>'Somebody to look after my little ones, so that I can go out to work.',()=>'Childcare that costs less than I’d earn at work.']],
 ['sitter',66,X=>X.S.people.filter(p=>p.child).map(p=>({p,n:(E.records(X.S).all.gap?.[p.id]||0)-(X.F.from?.who?.[p.id]?.gap||0),by:info[p.id].parent})).filter(x=>x.n>0&&X.S.P[x.by]).map(x=>({who:x.by,c:x.p.name,n:x.n,s:x.n/4})),[d=>`Somebody to watch ${d.c}. ${d.n===1?'Once':cap1(pl(d.n,'time'))} since the last meeting, nobody could.`,d=>`Somebody to pick up ${d.c} from school while I’m at work.`,d=>`A babysitter for ${d.c}. Must like stories, and then the same story again.`]],
 ['stairs',64,X=>X.S.people.filter(p=>E.frail(p)>0).map(p=>({p,n:(E.records(X.S).all.unmet?.[p.id]||0)-(X.F.from?.who?.[p.id]?.unmet||0)})).filter(x=>x.n>0).map(x=>({who:x.p.id,n:x.n,s:x.n/6})),[d=>`Help with the stairs and the shopping. On ${pl(d.n,'day')}, nobody could come.`,()=>'Somebody to carry my shopping upstairs. I’ll tell you a good story on the way.',()=>'An arm to lean on, now and then. I walk slowly, but I’m good company.']],
 ['bills',58,X=>Object.values(X.S.hh).filter(h=>X.S.P[h.id]&&h.late.bills>=500).map(h=>({who:h.id,n:m(h.late.bills),s:h.late.bills/3000})),[d=>`${d.n}, to catch up with the bills.`,d=>`A little time. We are ${d.n} behind with the bills.`]],
 ['rest',46,X=>X.S.people.filter(p=>!p.child&&p.rest<E.WORN).map(p=>({who:p.id,s:(E.WORN-p.rest)*20})),[()=>'One good night’s sleep. Two, if you have a spare.',()=>'An evening off. I’m worn out.',()=>'Somebody to take over for one evening, so that I can put my feet up.']],
 ['company',40,X=>X.S.people.filter(p=>!p.child&&p.company<.35).map(p=>({who:p.id,s:(.35-p.company)*20})),[()=>'Company. I have two chairs, and I only ever use one.',()=>'Somebody to talk to. I’ve told my plants everything already.',()=>'A friend to walk around the park with. No hurry.']]
];
function wants(X){const used=X.F.used||[],all=[];
  for(const[kind,s,test,lines]of WANTS)for(const d of test(X)){const L=lines.map((f,i)=>({id:`w.${kind}.${i}.${d.who}`,text:tidy(f(d))})),fresh=L.filter(l=>!used.includes(l.id)),A=fresh.length?fresh:L;all.push({alts:[...A,...L],...A[Math.floor(E.rnd(X.S,'gazette',X.D,'want',kind,d.who)*A.length)],kind,tag:'WANTED',sign:signed(X.S,d.who),who:d.who,s:s+Math.min(7,d.s)})}
  // One ad for each home, and different needs before the same need twice.
  all.sort((a,b)=>b.s-a.s);const out=[],home=a=>X.S.P[a.who].hh;for(const once of[1,0])for(const a of all)if(out.length<4&&!out.includes(a)&&!out.some(o=>home(o)===home(a)||once&&o.kind===a.kind))out.push(a);
  // Two people who need the same thing do not say it in the same words.
  const nth=a=>a.id.split('.').slice(0,3).join('.');for(const[i,a]of out.entries()){const said=out.slice(0,i).map(nth);if(said.includes(nth(a)))Object.assign(a,a.alts.find(l=>!said.includes(nth(l)))||{})}
  return out.sort((a,b)=>b.s-a.s).map(({s,alts,...a})=>a)}

// ---------- how it is going ----------
const AIM={care:'Somewhere safe for children while parents work.',cash:'A little help with the bills every Monday.',jobs:'To help people keep their jobs when work is quiet.',train:'New skills, for better pay later.',rent:'To make the rent easier to pay.',build:'More homes, so that rents are easier to pay later.',clinic:'Smaller health bills.',center:'Advice and company for parents of young children.',elder:'A hand for older people with stairs, shopping and supper.',food:'To help families pay less for food.',fare:'Free rides, for work and for company.',fair:'Company for people, and customers for the shops.'};
// What to count beside each program. It is what happened, not proof of what the program did, so Bellwick stands next to it.
const BESIDE={care:'kidsgap',cash:'kids',jobs:'work',train:'learn',rent:'homerent',build:'homerent',center:'kidsstart',elder:'care',food:'kids',fare:'work'};
const SAY={kidsgap:(a,b)=>`Times a parent found no sitter: ${a} here, ${b} in Bellwick.`,kids:(a,b)=>`Children’s suppers missed: ${a} here, ${b} in Bellwick.`,care:(a,b)=>`Days an older person had no help: ${a} here, ${b} in Bellwick.`,work:(a,b)=>`Adults with a job: ${a} here, ${b} in Bellwick.`,learn:(a,b)=>`Grown-ups who learned a new skill: ${a} here, ${b} in Bellwick.`,homerent:(a,b)=>`Homes with the rent paid: ${a} here, ${b} in Bellwick.`,kidsstart:(a,b)=>`Children with a strong start: ${a} here, ${b} in Bellwick.`};
// The same counts in fewer words, for a row that already has a lot to say.
const BRIEF={'Times a parent found no sitter':'Times with no sitter','Days an older person had no help':'Days without help','Grown-ups who learned a new skill':'Adults with a new skill','Children with a strong start':'Strong starts for children'};
const trim=t=>t.length<=90?t:Object.entries(BRIEF).reduce((t,[a,b])=>t.replace(a,b),t);
const beside=(X,k)=>{const flow=['kidsgap','kids','care'].includes(k),a=flow?X.since(k):X.C[k]?.n,b=flow?X.since(k,'B'):X.b[k]?.n;return a==null||b==null?null:SAY[k](Math.max(0,a),Math.max(0,b))};
const UNIT={pancakes:n=>`${pl(n,'plate')} of pancakes eaten.`,nap:n=>`The bell rang on ${pl(n,'afternoon')}.`,party:n=>`${n===1?'One party':n+' parties'} by the fountain.`,noschool:n=>`${n===1?'One pajama day':n+' pajama days'} in the park.`,sing:n=>`${pl(n,'song')} sung at the grocery.`};
function doing(X){
  const{S,F}=X,from=F.from||{},R=E.records(S),rows=[],on=Object.keys(S.prog),cur=k=>({...S.led[k]?.homes,...k==='rent'?R.all.cap:k==='food'?R.all.freeze:k==='fair'?R.all.fair:null}),spent=k=>(S.led[k]?.cost||0)-(from.S?.cost?.[k]||0);
  for(const k of on){const who=S.prog[k].who,c=cur(k),n=Object.keys(c).filter(h=>S.hh[h]&&c[h]>(from.homes?.[k]?.[h]||0)).length,cost=spent(k),seen=BESIDE[k]&&beside(X,BESIDE[k]);
    const did=k==='build'?(who==='allow'?(S.built||S.homes?'Owners have built here.':'No new home yet.'):S.site?`Being built. ${pl(Math.max(1,S.site.at+112-X.D),'day')} to go.`:S.homes?'The new homes are finished.':'Not started yet.'):n?`${pl(n,'home')} reached.`:'Nobody yet since the last meeting.';
    const free=k==='rent'&&who==='all'?'It costs the council nothing. The landlord gets less rent.':k==='food'&&who==='all'?'It costs the council nothing. The shops can’t raise prices.':k==='build'&&who==='allow'?'It costs the council nothing. The owners pay.':null;
    rows.push({k,kind:'program',name:program(k),meant:AIM[k],did:seen?`${did} ${seen}`:did,cost:free||(k==='build'&&S.loan?`The council still owes the bank ${m(S.loan.left)}.`:cost>=1?`Cost: ${m(cost)} since the last meeting.`:'Nothing spent since the last meeting.')})}
  // Programs that are gone. Each paper notes what was running on its day, so the next one can tell what the council ended at that meeting. The first meeting has no paper before it.
  const broke=X.all(/^The council ran out of money\. (.+) has stopped\.$/).map(f=>low(f[1])),day=from.day||0,ran=k=>(F.used||[]).some(u=>/^p\./.test(u))?F.used.includes(`p.${k}~${day}`):day<7?!!S.led[k]:k!=='build'&&!!from.had?.[k];
  for(const k of Object.keys(PROGRAMS)){if(S.prog[k])continue;const dry=broke.includes(low(program(k)));if(!dry&&!ran(k))continue;
    const n=from.had?.[k]||0,cost=spent(k),seen=BESIDE[k]&&beside(X,BESIDE[k]),was=dry?!Object.keys(cur(k)).some(h=>S.hh[h]&&cur(k)[h]>(from.homes?.[k]?.[h]||0))?'The money ran out before it reached anybody.':`${pl(Object.keys(cur(k)).filter(h=>S.hh[h]&&cur(k)[h]>(from.homes?.[k]?.[h]||0)).length,'home')}, then the money ran out.`:k==='build'?`The council ended it. ${S.site?'The homes already begun will still be finished.':S.homes?'The homes stay.':'No homes yet.'}`:n?`${pl(n,'home')}, then the council ended it.`:'The council ended it last meeting.';
    rows.push({k,kind:'stopped',name:program(k),meant:AIM[k],did:seen&&!(k==='build'&&S.site)?`${was} ${seen}`:was,cost:k==='build'&&S.loan?`The council still owes the bank ${m(S.loan.left)}.`:cost>=1?`Cost: ${m(cost)} since the last meeting, until it stopped.`:'Nothing spent since the last meeting.'})}
  const w=(S.wilds||[]).at(-1);if(w&&w.at>=(from.day||0)&&wildText(w.k))rows.push({k:w.k,kind:'wild',name:wildText(w.k).name,meant:wildText(w.k).good,did:(w.used?UNIT[w.k](w.used):'Nobody used it.')+(w.short?' The money ran out partway.':''),cost:`Cost: ${m(w.cost||0)} since the last meeting.`});
  let none=null;if(!rows.length){const g=X.since('kidsgap'),c=X.since('kidscare'),u=X.since('care'),L=[];if(c)L.push(`Neighbors babysat for ${pl(c,'hour')}.`);if(g)L.push(`${g===1?'Once':g+' times'}, a parent could not find a sitter.`);else if(u)L.push(`On ${pl(u,'day')}, an older neighbor had no help.`);none='No program is running. '+(L.join(' ')||'People have managed by themselves.')}
  const a=X.since('tax'),b=X.since('tax','B');rows.push({k:'tax',kind:'tax',name:S.shape==='step'?'Tax, in steps':`Tax, ${S.tax}%`,meant:'To pay for the school, the bus, the town hall and any programs.',did:a==null?'No figure yet.':`An average home paid since the last meeting: ${m(a)} here, ${m(b||0)} in Bellwick.`,cost:a===0&&S.tax===0&&S.acct.town>=100&&!S.loan?`There is ${m(S.acct.town)} in the council tin: the town’s grant, ${S.prog.fare?.who==='all'?'':'bus fares, '}and any left from before.`:`There is ${m(S.acct.town)} in the council tin now.`});
  return{title:'How it’s going',rows:rows.map(r=>({...r,meant:tidy(r.meant),did:trim(tidy(r.did)),cost:tidy(r.cost)})),none}}

// ---------- coming up ----------
// Only what is certain: what the street sign already shows, and dates that are fixed. How long a slump lasts is for the town to find out.
function due(X){const{S,D}=X,next=D+28*(S.every||1),L=[],put=(k,icon,at,text)=>{const days=at-D;if(days>0&&at<=next)L.push({k,icon,days,when:days===1?'Tomorrow':`In ${days} days`,text:tidy(text)})};
  for(const q of E.coming(S))if(EVENTS[q.k])put(q.k,EVENTS[q.k].icon,q.at,`${EVENTS[q.k].name}. ${EVENTS[q.k].what}`);
  for(const e of S.now)if(e.to-D<=28&&!['slump','surge'].includes(e.k)&&EVENTS[e.k].days>1)put(e.k+'-over',EVENTS[e.k].icon,e.to,`${EVENTS[e.k].name}: this is the end of it.`);
  if(S.site)put('homes','🏗️',S.site.at+112,'The new homes should be ready.');
  const st=S.people.filter(p=>p.study);if(st.length)put('class','🎓',D+27-D%28,`The evening class ends. ${list(st.map(p=>p.name))} will find out who passed.`.replace(/^(The evening class ends\. \S+) will find out who passed/,(x,a)=>st.length===1?a+' will find out if it is a pass':x));
  put('rent','🔑',D+28-D%28,'Rent day, when homes pay their rent.');if(D+112-D%112<=next)put('birthday','🎂',D+112-D%112,'It’s everybody’s birthday! The whole town turns a year older.');
  put('meeting','🔔',next,'The next town meeting.');
  L.sort((a,b)=>a.days-b.days);const keep=L.filter(x=>x.k!=='meeting').slice(0,4);return{title:'Coming up',items:[...keep,...L.filter(x=>x.k==='meeting')],none:null}}

// ---------- the story under the headline ----------
// Two or three plain sentences: more about the headline, then something to compare it with. All counted, nothing guessed.
function body(X,g,who,text){
  const{S}=X,c=X.C,out=[],p=who&&S.P[who],num=X.missed.slice(0,3).map((x,i)=>`${x.p.name} missed ${i?x.n:pl(x.n,'supper')}`),job=q=>S.jobs[q.job],cmp=(k,t)=>{const flow=['kids','kidsgap','care','tax','kidscare'].includes(k),a=flow?X.since(k):c[k]?.n,b=flow?X.since(k,'B'):X.b[k]?.n;return a==null||b==null?null:t(Math.max(0,a),Math.max(0,b))};
  // Every story opens with this town, in a plain sentence that explains the headline. Bellwick comes after.
  const twin=(same,t)=>same?'It is the same in Bellwick.':t,all=(a,of,b,ob,full,some)=>`${a===of?full:some} ${twin(a===b&&of===ob,`In Bellwick it is ${b} of ${ob}.`)}`;
  const work=()=>cmp('work',(a,b)=>all(a,c.work.of,b,X.b.work.of,`Everyone who wants work has it, all ${a}.`,`${a} of the ${c.work.of} adults who want work ${a===1?'has':'have'} it.`)),rent=()=>cmp('homerent',(a,b)=>all(a,c.homerent.of,b,X.b.homerent.of,`Every renting home is up to date with the rent, all ${a}.`,`${a} of ${pl(c.homerent.of,'renting home')} ${a===1?'is':'are'} up to date with the rent.`)),there=()=>cmp('kids',(a,b)=>twin(a===b,`In Bellwick, children missed ${b?pl(b,'supper'):'none'}.`)),sup=()=>cmp('kids',SAY.kids),tin=()=>S.acct.town>=100?`There is ${m(S.acct.town)} in the council tin.`:'The council tin is empty.',tax=()=>cmp('tax',(a,b)=>`An average home has paid ${m(a)} in tax since the last meeting. ${twin(m(a)===m(b),`In Bellwick it is ${m(b)}.`)}`),ev=k=>EVENTS[k].what, hotel=()=>{const n=S.people.filter(q=>job(q)?.by==='hotel').length;return n?`${pl(n,'neighbor')} ${n===1?'works':'work'} at the hotel now.`:'None of the neighbors works at the hotel now.'},past=(k,then,t=ev(k))=>S.now.some(e=>e.k===k)?t:then;
  const named=S.people.filter(q=>q.id===who||new RegExp(`\\b${q.name}\\b`).test(text)),idle=()=>{const L=named.filter(q=>!E.inWork(S,q)&&q.seek);return L.length?`${list(L.map(q=>q.name))} ${L.length===1?'is':'are'} looking for work now.`:null};
  // Why the job ended, in the words of their own diary. p.left, if the town keeps one, is surer: a diary only holds the last few lines.
  const reason=l=>{const p=l[0],t=l.length===1&&(p.left?.why||p.log.find(x=>x.t>(X.F.from?.day||0)*E.DAY&&/let them go|afford to keep|^Gave up (work|the)|gave the job back|(job|contract|trial|season|work) (has |is )?(ended|over|finished|stopped)|^Left |^Quit/i.test(x.text))?.text);return t?`The reason: ${low(t)}`:null};
  const about={
   supper:()=>[`${list(num)}.`,there(),tin()],fed:()=>[`There are ${pl(X.kids,'child','children')} in town, and none went without.`,there()],
   owed:()=>[S.people.filter(q=>(E.records(S).owed[q.id]||0)>=100).map(q=>`${q.name} is owed ${m(E.records(S).owed[q.id])}.`).join(' '),tin(),`The tax rate is ${S.tax}%.`],
   broke:()=>['There was not enough in the tin to pay for it, so it stopped.',tin(),tax()],paidback:()=>['Nobody who works for the council is waiting for pay now.',tin()],
   letgo:()=>[idle(),hotel(),work()],lostjob:()=>[idle(),reason(X.lost),work()],between:()=>[idle(),reason(X.lost)||'It happens in good times too. Finding the right job takes a few weeks.',work()],
   match:()=>{const g=X.gapjob();return[`${g.p.name} is looking for work, and this job is still open: ${low(g.o.job.title)}.`,{skill:`It needs a skill that ${g.p.name} has not learned yet.`,hours:`The hours do not fit with looking after ${g.kid?.name}.`,applied:`${g.p.name} has applied, and is waiting to hear. Choosing somebody takes time.`,time:'Finding the right person for a job takes time, and so does finding the right job.'}[g.why],work()]},shift:()=>X.told(/^Quiet week at the (?!hotel)/)?['When a business is quiet, it cuts a day here and there, and the pay goes with it.',work()]:['When the hotel is quiet, it cuts a day here and there, and the pay goes with it.',hotel()],slump:()=>[ev('slump'),work()],closing:()=>[ev('closing'),work()],slumpover:()=>[hotel(),work()],
   alone:()=>['Those were days when an older person needed a hand, and nobody was free.',cmp('care',(a,b)=>twin(a===b,`In Bellwick it was ${pl(b,'day')}.`))],cared:()=>['Each time an older neighbor needed a hand, somebody came.',cmp('care',(a,b)=>twin(a===b,`In Bellwick, help did not come on ${pl(b,'day')}.`)),work()],
   gap:()=>['A parent asked around and nobody was free, or a job did not fit around the school day.',cmp('kidsgap',(a,b)=>twin(a===b,`In Bellwick it happened ${pl(b,'time')}.`))],sitters:()=>['Each time somebody asked for a sitter, there was one.',cmp('kidscare',(a,b)=>twin(a===b,`In Bellwick, neighbors gave ${pl(b,'hour')}.`))],
   late:()=>[rent(),tax()],rentok:()=>[rent(),tax()],rents:()=>[ev('rents'),rent()],shut:()=>['Nobody can move in until it has been repaired.',rent()],wear:()=>['Alma owns the apartments, and pays for the repairs out of the rent.',rent()],repaired:()=>['Somebody can move in now.',rent()],
   surge:()=>[ev('surge'),sup()],prices:()=>[past('prices','They have settled down now. For two weeks, groceries cost about a quarter more.'),sup()],surgeover:()=>['Food and bills are back to about what they were.',tax()],squeeze:()=>[ev('squeeze'),tin()],cold:()=>[ev('winter'),sup()],winterover:()=>['Heating bills go back to normal, and the snow is off the road.',work()],
   job:()=>[work(),p&&S.jobs[p.job]?.by==='hotel'?hotel():null],backwork:()=>[work(),'A day like this is rare, and does not often last. Jobs end, and people move.'],bareboard:()=>[work(),'There is no open job on the board either. That does not often last.'],passed:()=>['After a class, better pay comes bit by bit.',cmp('learn',(a,b)=>`Adults with a new skill: ${a} here, ${b} in Bellwick.`)],trade:()=>['Some skills need no class. You pick them up as you work.',cmp('learn',(a,b)=>`Adults with a new skill: ${a} here, ${b} in Bellwick.`)],
   grown:()=>[p?`${p.name} is ${p.age} now.`:null,work()],walks:()=>[p?`${p.name} is ${p.age} now, and doesn’t need picking up any more.`:null,'That is one less child who needs a sitter after school.'],family:()=>['Rosa lives on the Crescent now, with Ivy and Bo.',`That makes ${S.people.length} people in town.`],
   homes:()=>[S.homes?`${S.homes} new homes have been built.`:null,rent()],owner:()=>[S.homes?`Owners have built ${pl(S.homes,'home')} so far.`:null,rent()],loan:()=>['Nothing is owed to the bank for the new homes now.',tin()],
   film:()=>[past('film','The crew has packed up now. The shops were a lot busier while it lasted.','The shops get a lot busier while the crew is here.'),tin()],busy:()=>[past('busy','The hotel was full for two weeks. The last guests have gone home now.'),hotel()],flu:()=>[past('flu','It is over now. Everyone was tired for a while, and stayed in more.'),work()],bridge:()=>[past('bridge','It is open again now. For four days there was no bus, and hotel staff lost those shifts.'),hotel()],snap:()=>[past('cold','It is over now. While it lasted, heating cost each home $7 a week more.'),sup()],pipe:()=>[ev('pipe'),rent()],
   wild:()=>{const w=X.law();return[wildText(w.k)?.what,`It cost the council ${m(w.cost||0)}. It has ended now.`]},fair:()=>['The council pays for the music. Anybody can come.',tin()],tax:()=>['Some homes paid more, and some less. This is the whole amount, shared out evenly.',cmp('tax',(a,b)=>twin(m(a)===m(b),`In Bellwick, it was ${m(b)}.`)),tin()],notax:()=>['The council has its grant, and little else.',tin()],
   reach:()=>[`Those are the homes it has reached since the last meeting. There are ${X.homes} in town.`,tin()],nobody:()=>['It is running, but no home has had any of it yet since then.',tin()],shifts:()=>['That is all the work done in town since the last meeting, added up.',work()],season:()=>['Here is how the town stands as it begins.',work(),tax()],quiet:()=>['Nobody has started a job, lost one, or finished anything to tell us about.',work()],plainly:()=>[work(),tax()]}[g];
  const L=(about?about():[]).filter(Boolean);for(const f of[work,tax,tin,rent]){if(L.length>=2)break;const t=f();if(t&&!L.includes(t))L.push(t)}
  return L.slice(0,3).map(tidy)}
function caption(X,who,tone){const p=X.S.P[who];if(!p)return'The street, this morning.';const j=X.S.jobs[p.job],shop=p.owns&&{grocery:'Ray’s Grocery',diner:'Dot’s Diner',bakery:'the bakery',books:'the bookshop'}[p.owns];
  return tidy(tone==='plain'||p.child?`${p.name}, ${p.age}.`:shop?`${p.name}, who runs ${shop}.`:j&&E.inWork(X.S,p)?`${p.name}, ${p.age}. ${cap1(signed(X.S,who).split(', ').slice(1).join(', '))}.`:`${p.name}, ${p.age}.`)}

// ---------- the whole paper ----------
export function issue(S,B,F={}){
  const P=front(S,B,F),X=look(S,B,F),used=F.used||[],luck=(...k)=>E.rnd(S,'issue',X.D,...k),ids=[...P.ids],told=u=>used.filter(x=>x===u).length;
  // Somebody who is having a hard time now is left in peace by the jokes.
  const hard=id=>{const p=S.P[id],h=p&&S.hh[p.hh];return!p||X.sore(id)||h.late.rent+h.late.bills>0||S.people.some(q=>q.hh===p.hh&&(q.seek&&!q.child||q.stuck||q.out))||p.rest<E.WORN||p.company<.3||X.missed.some(x=>x.p.hh===p.hh)||E.frail(p)>0&&p.alone!==undefined&&X.D-p.alone<28};
  const ok=([who,,text,a=0,b=99,by])=>!(who&&(hard(who)||S.P[who].age<a||S.P[who].age>b||by&&(!E.inWork(S,S.P[who])||S.jobs[S.P[who].job]?.by!==by)))&&!PEOPLE.some(p=>new RegExp(`\\b${p.name}\\b`).test(text)&&p.id!==who&&hard(p.id));
  // Every chapter has its own third of the jokes and ads, and only borrows from the others when it runs out. So an ad stays away for two chapters before it comes back.
  const turn=Math.max(0,Object.keys(CHAPTER).indexOf(F.ch)),shown=new Set([P.head.who,P.story.who].filter(Boolean)),gag=(ad,i)=>{const L=GAGS.map((g,n)=>({g,id:`g.${n}`})).filter(x=>/^[A-Z’ ]+$/.test(x.g[1])===ad&&ok(x.g)&&!ids.includes(x.id)).map(x=>({...x,s:luck('gag',i,x.id)-told(x.id)*10-(X.miss&&SNACK.test(x.g[1]+x.g[2])?2:0)-(x.g[0]&&shown.has(x.g[0])?3:0)-(x.g[0]?used.filter(u=>/^g\./.test(u)&&GAGS[+u.slice(2)]?.[0]===x.g[0]).length*.35:0)-((x.n+turn)%3?.9:0)})).sort((a,b)=>b.s-a.s)[0];
    if(!L)return null;ids.push(L.id);if(L.g[0])shown.add(L.g[0]);return{id:L.id,[ad?'tag':'title']:L.g[1],text:tidy(L.g[2]),who:L.g[0],...ad?{sign:L.g[0]?signed(S,L.g[0]):null}:{}}};
  const joke=gag(false,0),wanted=wants(X),busy=wanted.length>2?2:3,ads=Array.from({length:busy},(_,i)=>gag(true,i+1)).filter(Boolean);ids.push(...wanted.map(w=>w.id));
  const snow=E.on(S,'winter')||E.on(S,'cold'),from=(L,k)=>{const A=L.map((t,i)=>({t,id:`${k}.${i}`})),f=A.filter(x=>!used.includes(x.id)),G=f.length?f:A,x=G[Math.floor(luck(k)*G.length)];ids.push(x.id);return{id:x.id,text:x.t}};
  const weather=snow?from(SNOWLONG,'k.snow'):from(SKYLONG[X.season],'k.'+X.season.toLowerCase()),fix=X.D>28&&luck('fix')<.4?from(FIXES,'c'):null;
  const list2=letters(S,B,F);ids.push(...list2.map(l=>l.id),...Object.keys(S.prog).map(k=>`p.${k}~${X.D}`));const no=Math.max(1,Math.round(X.D/(28*(S.every||1)))),sky=snow?SNOW:SKY[X.season];
  // For the wide front page, which has room for one more joke and one more ad.
  const extra={joke:gag(false,8),ad:gag(true,9)};
  return{mast:NAME,line:{vol:`Vol. ${X.year}, No. ${no}`,date:P.date,weather:sky[no%sky.length],price:PRICES[(no+S.seed)%PRICES.length]},
    lead:{...P.head,caption:caption(X,P.head.who,P.head.tone),body:body(X,P.head.group,P.head.who,P.head.text),also:P.also},doing:doing(X),brief:P.story,guess:F.guess?guessed(F.guess.measure,F.guess.guess,S,B):null,joke,extra,
    wanted:{title:'Wanted',ads:wanted,none:wanted.length?null:'Nobody has asked for anything this time. The board is empty, so we dusted it.'},coming:F.end?null:due(X),letters:{title:LETTERS,list:list2},
    small:{title:'Small ads and notices',ads,weather,correction:fix},river:{title:RIVER_TITLE,...P.river},farewell:F.end?'That’s the last issue for now. Thank you for reading! Please fold it into a paper airplane.':null,ids}}
