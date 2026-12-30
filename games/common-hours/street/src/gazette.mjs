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
const m=c=>E.money(Math.round(c/(Math.abs(c)<1000?1:100))*(Math.abs(c)<1000?1:100)), cap1=t=>t.charAt(0).toUpperCase()+t.slice(1), pl=(n,one,many=one+'s')=>n===1&&one==='time'?'once':`${n} ${n===1?one:many}`, is=n=>n===1?'is':'are', sum=o=>Object.values(o||{}).reduce((a,b)=>a+b,0), low=s=>s.charAt(0).toLowerCase()+s.slice(1);
const tidy=t=>t.replace(/^once/,'Once').replace(/'/g,'’').replace(/\bray(?=’s\b)/g,'Ray');
const list=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' and '+l.at(-1);
// In the bigger town, ten names do not fit in a headline.
const crowd=(X,l)=>X.S.people.length>30&&list(l).length>38?[`${l.length} neighbors`]:l;

// ---------- what happened since the last choice ----------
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
 ['supper','plain',X=>X.leads.supper&&{n:X.miss,s:66+Math.min(34,X.miss/Math.max(1,X.kids*X.seasons)*17)},[
  d=>`Children missed ${pl(d.n,'supper')} since the last meeting`,d=>`${pl(d.n,'supper')} missed by children since we last met`,d=>`Some cupboards were bare: children missed ${pl(d.n,'supper')}`,d=>`Not every child had supper: ${d.n} missed`,d=>`Suppers missed by children: ${d.n} since last time`,d=>`Supper was not on every table: children missed ${d.n}`,d=>`For some children, no supper: it happened ${pl(d.n,'time')}`,d=>`Some homes ran short: ${pl(d.n,'child’s supper','children’s suppers')} missed`]],
 ['owed','plain',X=>{if(!X.leads.owed)return null;const o=Object.entries(E.records(X.S).owed).filter(([id,c])=>c>=100&&X.S.P[id]).sort((a,b)=>b[1]-a[1]);return o.length&&{n:m(sum(E.records(X.S).owed)),a:name(X.S,o[0][0]),who:o[0][0],s:88}},[
  d=>`The council owes its own staff ${d.n}`,d=>`${d.a} is still waiting to be paid by the council`,d=>`Council staff are waiting for ${d.n} in late pay`,d=>`The council is ${d.n} behind with its own staff’s pay`,d=>`Late pay at the town hall: ${d.n} still owed`,d=>`The council has not caught up with its pay bill`]],
 ['broke','plain',X=>{const f=X.told(/^The council ran out of money\. (.+) has stopped\.$/);return f&&{n:low(f[1]),s:82}},[d=>`The council’s money ran out. Stopped: ${d.n}`,d=>`The tin is empty, so this has stopped: ${d.n}`]],
 ['letgo','plain',X=>{const l=[...new Set(X.all(/^The hotel let (.+) go\.$/).map(f=>f[1]))].filter(n=>X.S.P[idOf[n]]&&!works(X.S,X.S.P[idOf[n]]));return l.length&&(l.length>X.size||X.lead&&l.length>=X.size)&&{l,n:l.length,who:idOf[l[0]],s:72+l.length*3/X.size}},[
  d=>d.n===1?`The hotel has let ${d.l[0]} go`:`The hotel has let ${d.n} people go`,d=>`${list(d.l)} ${d.n===1?'has':'have'} lost work at the hotel`,d=>`Looking for work after the hotel: ${list(d.l)}`]],
 ['lostjob','plain',X=>{const l=X.lost;return l.length&&X.lead&&{l:l.map(p=>p.name),n:l.length,who:l[0].id,s:60+l.length*3/X.size}},[
  d=>`${list(d.l)} ${d.n===1?'is':'are'} out of work and looking`,d=>d.n===1?`One more neighbor is looking for work: ${d.l[0]}`:`${d.n} more neighbors are looking for work`,d=>`Has anybody got work for ${list(d.l)}?`]],
 ['alone','plain',X=>X.unmet>0&&{n:X.unmet,s:52+Math.min(26,X.unmet/X.seasons/X.size)},[d=>`On ${pl(d.n,'day')}, an older neighbor had no help`,d=>`Nobody could come: ${pl(d.n,'day')} without help`,d=>`Days when an older neighbor had no help: ${d.n}`,d=>`Help did not come on ${pl(d.n,'day')}`]],
 ['late','plain',X=>{const h=X.C.homerent;if(!h)return null;const n=h.of-h.n,was=X.was('homerent'),w=was===null?0:h.of-was;return n>0&&{n,of:h.of,s:46+(n*3+Math.max(0,n-w)*6)/X.size}},[d=>`${pl(d.n,'home')} ${is(d.n)} behind with the rent`,d=>`Rent is late at ${d.n} of ${d.of} homes`,d=>`${d.n} of ${d.of} homes could not pay all the rent`,d=>`Behind with the rent: ${pl(d.n,'home')}`]],
 ['gap','plain',X=>X.gap>0&&{n:X.gap,s:44+Math.min(24,X.gap/X.seasons*2/X.size)},[d=>`Nobody free to mind a child: it happened ${pl(d.n,'time')}`,d=>`${pl(d.n,'time')}, a parent could not find a sitter`,d=>`Sitters were hard to find: ${pl(d.n,'time')}, nobody came`,d=>`No sitter to be found, ${pl(d.n,'time')} in all`]],
 ['shut','plain',X=>X.S.shut&&{s:58},[()=>'One flat is shut until it is repaired',()=>'A flat stands empty, waiting for repairs']],
 ['wear','plain',X=>X.S.wear>.35&&!X.S.shut&&{who:'alma',s:49},[()=>'The flats need repairs that have not been done',()=>'Repairs at the flats have been put off']],
 ['shift','plain',X=>{const l=[...new Set(X.all(/^Quiet week at the .+?\. (.+) loses a shift\.$/).map(f=>f[1]))],only=!X.told(/^Quiet week at the (?!hotel)/);return l.length&&{n:l.length,only,s:50+l.length/X.size}},[d=>d.only?'The hotel is quiet, and some shifts are gone':'Quiet weeks at work, and some shifts are gone',d=>`Quiet weeks ${d.only?'at the hotel ':''}cost ${pl(d.n,'person','people')} a shift`]],
 ['slump','plain',X=>X.S.now.some(e=>e.k==='slump')&&{s:57},[()=>'The hotel is still waiting for its guests',()=>'A long, quiet year at the hotel goes on',()=>'Few guests over the river, and nobody knows how long']],
 ['closing','plain',X=>X.ev('closing')&&{s:76},[()=>'The hotel closes half its floors for good',()=>'Half the hotel’s jobs are gone, and not coming back']],
 ['rents','plain',X=>X.ev('rents')&&{who:'mina',s:70},[()=>'Rents go up by a third',()=>'The rent letters are here, and the rents are higher']],
 ['surge','plain',X=>X.S.now.some(e=>e.k==='surge')&&{s:56},[()=>'Food and bills cost a third more',()=>'Prices are up all over, and staying up for now']],
 ['squeeze','plain',X=>X.ev('squeeze')&&{who:'omar',s:62},[()=>'The council’s grant is cut by $90 a season',()=>'$90 a season less for the council from now on']],
 ['cold','plain',X=>X.S.now.some(e=>e.k==='winter')&&{s:58},[()=>'Snow all season, and dear heating',()=>'A hard winter, and every home feels the cost']],
 // Good or ordinary news from here on.
 ['winterover','light',X=>X.over('winter')&&{who:'abe',s:62},[()=>'The hard winter is over. Socks may stand down',()=>'Snow gone. Several gloves still missing',()=>'Winter lets go at last. Abe’s knee had said it would']],
 ['slumpover','light',X=>X.over('slump')&&{who:'cal',s:74},[()=>'Guests are back! The hotel doorknobs are ready',()=>'The long quiet is over at the hotel',()=>'Hotel busy again. Doorbell remembers its job']],
 ['surgeover','light',X=>X.over('surge')&&{who:'ray',s:62},[()=>'Prices settle down at last',()=>'Shopping costs less again. Carrots welcome back']],
 ['paidback','light',X=>X.owed<100&&!!X.told(/^The council has paid .+ what it owed/)&&{who:'omar',s:68},[()=>'The council has paid its staff all it owed',()=>'Late pay arrives, every cent of it']],
 ['fed','light',X=>!X.trouble&&(X.since('kids')!==null)&&X.kids>0&&(E.records(X.S).all.due>0)&&{n:X.kids,s:(X.F.from?.S?.goals?.kids?.all?.n>0?60:['winter','years'].includes(X.F.ch)?55:46)},[()=>'Every child had supper, every single night',()=>'Not one child’s supper missed since the last meeting',d=>`${d.n} children, supper every night, and seconds requested`,()=>'Supper served to every child, peas and all',()=>'All children fed. Broccoli still under discussion',()=>'Full plates for every child in town']],
 ['job','light',X=>{const l=[...new Map(X.all(/^(.+) starts a new job: (.+)\.$/).map(f=>[f[1],f[2]])).entries()].filter(([n,j])=>X.S.jobs[X.S.P[idOf[n]]?.job]?.title.toLowerCase()===j);return l.length&&{a:l[0][0],j:l[0][1],n:l.length,l:l.map(x=>x[0]),who:idOf[l[0][0]],s:50+l.length*3/X.size}},[
  d=>d.n===1?`New job for ${d.a}: ${d.j}`:`New jobs for ${list(d.l)}`,d=>d.n===1?`${d.a} starts a new job, and the alarm clock knows it`:`${d.n} neighbors start new jobs`,d=>`${d.a} has a new job. Good shirt gets a day off`,d=>`“You start Monday”: ${list(d.l)} in new work`,d=>`Hired! ${list(d.l)}`]],
 ['backwork','light',X=>{const c=X.C.work,w=X.was('work');return c&&w!==null&&c.n===c.of&&w<c.n&&{n:c.n,s:57}},[()=>'Rare sight: everyone who wants a job has one',d=>`All ${d.n} who want work have it, for now. Quick, a photo!`,()=>'Nobody is looking for work. We checked twice']],
 // The same news on a day when there is no open job either.
 ['bareboard','light',X=>{const c=X.C.work,w=X.was('work');return c&&w!==null&&c.n===c.of&&w<c.n&&!X.open.length&&{n:c.n,s:58}},[d=>`${d.n} jobs, ${d.n} people, and one very bored job board`,()=>'Job board bare. It is being used for lost gloves']],
 ['between','light',X=>X.lost.length>0&&!X.lead&&{a:X.lost[0].name,who:X.lost[0].id,s:54},[d=>`${d.a} is looking for a new job`,d=>`${d.a} is between jobs just now`,d=>`Know of a good job? ${d.a} would like to hear`]],
 ['match','light',X=>{const g=X.gapjob();return g&&{a:g.p.name,who:g.p.id,s:(g.why==='skill'||g.why==='hours'?56:48)-(X.size-1)*8}},[d=>`An empty job, and ${d.a} without one. Why?`,d=>`One open job, and ${d.a} still looking`,d=>`A job looks for somebody. ${d.a} looks for a job`]],
 ['passed','light',X=>{const l=X.S.people.filter(p=>p.trained&&p.how==='class'&&X.F.from?.who?.[p.id]&&!X.F.from.who[p.id].skill);return l.length&&{l:crowd(X,l.map(p=>p.name)),n:l.length,who:l[0].id,s:52+l.length}},[d=>`${list(d.l)} ${d.n===1?'passes':'pass'} the evening class`,d=>`Pencils down: ${list(d.l)} passed`,d=>`Homework done, class passed: ${list(d.l)}`]],
 ['trade','light',X=>{const l=X.S.people.filter(p=>p.trained&&p.how==='job'&&X.F.from?.who?.[p.id]&&!X.F.from.who[p.id].skill);return l.length&&{l:crowd(X,l.map(p=>p.name)),n:l.length,who:l[0].id,s:47+l.length}},[d=>`${list(d.l)} learned a new trade on the job`,d=>`Learned at work, bit by bit: a trade for ${list(d.l)}`,d=>`New skills spotted on ${list(d.l)}`]],
 ['grown','light',X=>{const f=X.told(/^(.+) has finished school\.$/);return f&&{a:f[1],who:idOf[f[1]],s:56}},[d=>`${d.a} finishes school. School pretends not to cry`,d=>`School’s out for ${d.a}, and this time for good`]],
 ['walks','light',X=>{const l=X.all(/^(.+) is (\d+), and walks home from school alone now\.$/);return l.length&&{a:l[0][1],n:l[0][2],who:idOf[l[0][1]],s:51}},[d=>`${d.a} is ${d.n} and walks home alone. Slowly`,d=>`${d.a}, ${d.n}, now walks home without a grown-up`,d=>`Big news on small feet: ${d.a} walks home alone`]],
 ['family','light',X=>X.S.hh.rosa&&X.ev('family')&&{who:'rosa',s:64},[()=>'New family arrives, with one rabbit and one dinosaur',()=>'Rosa, Ivy and Bo move in. Bo says rawr']],
 ['homes','light',X=>X.told(/^The new homes are finished/)&&{s:63},[()=>'The new homes are finished, and the doors all open',()=>'New homes are ready. Rents ease across town']],
 ['owner','light',X=>X.told(/ has finished a new home\./)&&{who:X.told(/^Alma has finished/)?'alma':null,s:58},[()=>'A new home is finished. It smells of paint',()=>'One more roof in town']],
 ['loan','light',X=>X.told(/has paid off what it borrowed/)&&{who:'omar',s:61},[()=>'The council pays off its building loan. Pen retired']],
 ['repaired','light',X=>!X.S.shut&&X.told(/^The empty flat has been repaired/)&&{who:'alma',s:55},[()=>'The empty flat is mended, and to let again']],
 ['rentok','light',X=>{if(X.trouble)return null;const h=X.C.homerent,w=X.was('homerent');return h&&w!==null&&h.n===h.of&&w<h.n&&{n:h.of,s:53}},[()=>'Every home in town is up to date with the rent',d=>`Rent paid at all ${d.n} homes. Letterboxes relax`]],
 ['cared','light',X=>!X.trouble&&X.C.care&&X.unmet===0&&X.since('care')!==null&&{s:X.F.from?.S?.goals?.care?.all?.n>0?51:34},[()=>'Older neighbors had help every day they needed it',()=>'Not a day without help for older neighbors',()=>'All stairs climbed in good company']],
 ['film','light',X=>X.ev('film')&&{s:48},[()=>'Film crew comes to town. Town keeps looking at camera',()=>'Lights, camera, Alderbank',()=>'Film crew in town, and very hungry']],
 ['busy','light',X=>X.ev('busy')&&{s:45},[()=>'Wedding season fills the hotel. Rice found in shoes',()=>'Hotel full of weddings. Cake levels high',()=>'Here come the brides, and their luggage']],
 ['flu','light',X=>X.ev('flu')&&{who:'priya',s:41},[()=>'Flu goes round town. Soup in demand',()=>'Town sneezes as one']],
 ['bridge','light',X=>X.ev('bridge')&&{who:'walt',s:42},[()=>'Bridge shut for repairs. River carries on underneath',()=>'Four days without a bridge. River very smug']],
 ['snap','light',X=>X.ev('cold')&&!X.ev('winter')&&{who:'abe',s:43},[()=>'Cold snap arrives. Scarves called up',()=>'Snow! Whole town looks out of window']],
 ['pipe','plain',X=>X.ev('pipe')&&{s:44},[()=>'Burst pipes at the flats',()=>'A pipe burst, and every flat got a repair bill']],
 ['prices','plain',X=>X.ev('prices')&&{who:'ray',s:43},[()=>'Food prices jumped for a while',()=>'Groceries cost more for a couple of weeks']],
 ['reach','light',X=>{const l=Object.keys(X.S.prog).filter(k=>!['rent','build','food','fair'].includes(k)).map(k=>[k,X.reached(k).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1])[0];return l&&{p:program(l[0]),n:l[1],of:X.homes,s:42}},[d=>`${d.p}: ${pl(d.n,'home')} since last time`,d=>`${d.n} of ${d.of} homes: ${low(d.p)}`]],
 ['nobody','plain',X=>{const k=Object.keys(X.S.prog).find(k=>!['rent','build','food','fair'].includes(k)&&!X.reached(k).length&&X.S.prog[k].who!=='rota');return k&&{p:program(k),s:45}},[d=>`${d.p}: nobody since the last meeting`]],
 ['fair','light',X=>X.S.prog.fair&&sum(E.records(X.S).all.fair)>sum(X.F.from?.homes?.fair)&&{s:46},[()=>'Street fair every Saturday. Fountain joins in',()=>'Band plays on Saturdays. Pigeons keep the beat',()=>'Saturday fair goes on. So does the last song']],
 ['tax','light',X=>{const n=X.since('tax');return n>=100&&{n:m(n),s:37}},[d=>`An average home paid ${d.n} in tax since the last meeting`,d=>`Tax since last time: ${d.n} for an average home`,d=>`The sum is in: ${d.n} of tax from an average home`]],
 ['notax','light',X=>X.owed<100&&X.S.tax===0&&X.since('tax')===0&&{s:39},[()=>'No tax this season. Omar’s ledger has a blank page',()=>'Tax rate: zero. Percent sign feels lonely']],
 ['sitters','light',X=>{const n=X.since('kidscare');return n>=30&&X.gap===0&&{n,s:38}},[d=>`Neighbors gave ${d.n} hours to minding children`,d=>`${d.n} hours of babysitting, paid in thanks`]],
 ['shifts','light',X=>{const n=X.add('shifts');return n>50&&{n:Math.round(n),s:32}},[d=>`Town works ${d.n} shifts, then sits down`,d=>`${d.n} shifts worked since last time. Kettle on`,d=>`${d.n} shifts later, the town would like a biscuit`]],
 ['wild','light',X=>{const w=X.law();return w&&{k:w.k,n:w.used,s:46}},[d=>({pancakes:`Free pancakes at Dot’s: ${pl(d.n,'plate')} eaten`,nap:'Bell rings at 2, and the town lies down',party:`Friday parties: ${d.n} so far. Fountain tired`,noschool:'No school on Wednesdays. Pajamas seen in park',sing:`${pl(d.n,'song')} sung at Ray’s till`})[d.k],d=>({pancakes:'Saturdays smelled of pancakes',nap:'Nap time ends. Town has pillow marks',party:'Street party over. Band still humming',noschool:'Wednesday goes to the park in slippers',sing:'Ray’s customers hit the high notes'})[d.k]]],
 ['season','light',X=>({x:X.season,s:26}),[d=>`${d.x} arrives, right on time`,d=>`${d.x} is here. Everyone had been expecting it`,d=>`It is ${low(d.x)} again. No refunds`,d=>`${d.x} begins with a Monday`]],
 ['quiet','light',X=>!X.trouble&&!X.news.length&&{s:35},[()=>'Nothing much happens, says everyone',()=>'Quiet times. Editor sharpens pencil, then the other one',()=>'No news. We checked twice']],
 ['plainly','plain',()=>({s:1}),[()=>'What has changed since the last meeting',()=>'The town, since we last met',()=>'News from both sides of the street',()=>'Here is how the town is doing']]
];

// ---------- small stories ----------
// [group, title, test, lines, topic]. topic: the headline groups it must not sit beside. The test may give several people; one is picked.
const at=(X,k,re)=>X.S.people.filter(p=>p.act?.k===k&&(!re||re.test(p.act.label||''))).map(p=>({a:p.name,who:p.id,l:p.act.label}));
const diary=(re,f=()=>true)=>X=>X.logs(re).filter(x=>f(X,x)).map(x=>({a:x.p.name,who:x.p.id,f:x.f}));
const fine=(X,x)=>!X.S.people.some(p=>p.hh===x.p.hh&&p.log.some(l=>/^(Could not cover|Borrowed|Put \$|Skipped supper)/.test(l.text))); // no joke about a bill that hurt
const tx=(X,kind,min)=>Object.values(X.S.hh).flatMap(h=>{if(!h.tx.length||h.tx.at(-1).t>X.S.t-14*E.DAY)return[];const by={};for(const x of h.tx)if(x.kind===kind&&x.who&&x.t>X.S.t-14*E.DAY&&x.from===h.id){(by[x.who]??=[0,0])[0]++;by[x.who][1]+=x.amt}return Object.entries(by).filter(([id,v])=>v[0]>=min&&X.S.P[id]&&!X.S.P[id].owns).map(([id,v])=>({a:X.S.P[id].name,who:id,n:v[0],c:m(v[1])}))});
const one=(X,id)=>X.S.P[id];
export const STORIES=[
 ['late','A question of minutes',diary(/^Got to work (\d+) minutes late\.$/),[d=>`${d.a} got to work ${pl(+d.f[1],'minute')} late. The clock declined to comment.`,d=>`${d.a} was ${pl(+d.f[1],'minute')} late for work. The minutes have not been found.`,d=>`Work began without ${d.a}, who arrived ${pl(+d.f[1],'minute')} later. Work was very good about it.`]],
 ['back','Returned with thanks',diary(/^Handed (.+) back to (.+)\.$/),[d=>`${d.a} looked after ${d.f[1]}, then gave ${d.f[1]} back. Both sides are thought to have won.`,d=>`${d.a} has returned ${d.f[1]} to ${d.f[2]}, complete and at full volume.`,d=>`${d.a} minded ${d.f[1]} for ${d.f[2]}. A nap may follow. It is not clear whose.`,d=>`Handed back this week: ${d.f[1]}, to ${d.f[2]}, by ${d.a}. No receipt was needed.`],['gap']],
 ['yes','A short answer',diary(/^Said yes to looking after (.+)\.$/),[d=>`${d.a} said yes to looking after ${d.f[1]}. It is a small word with a lot of running in it.`,d=>`Asked to mind ${d.f[1]}, ${d.a} said yes. This paper admires a short answer.`],['gap']],
 ['table','Room at the table',diary(/^Laid (an extra place|\d+ extra places) at supper for (.+)\.$/),[d=>`${d.a} laid ${d.f[1]} at supper for ${d.f[2]}. That is what tables are for.`,d=>`Supper at ${d.a}’s had ${d.f[1]}, for ${d.f[2]}. It was good to have company.`],['supper']],
 ['evening','An evening well spent',diary(/^Gave up an evening to help (.+)\.$/),[d=>`${d.a} spent an evening helping ${d.f[1]}. The kettle is said to have worked hardest.`,d=>`${d.a} gave up an evening to help ${d.f[1]}. Evenings are free, but they are not cheap.`,d=>`One evening, given by ${d.a} to ${d.f[1]}. It did not need wrapping.`],['alone']],
 ['saturday','Saturday, sold',diary(/^Took a Saturday hotel shift for (\$[\d.]+)\.$/),[d=>`${d.a} worked a Saturday at the hotel, for ${d.f[1]}. Sunday has been told to be gentle.`,d=>`${d.a} took a Saturday shift for ${d.f[1]}. The weekend will try again next week.`]],
 ['glasses','Seeing is believing',diary(/^Unexpected bill: (\$[\d.]+) for a new pair of glasses/,fine),[d=>`${d.a} has new glasses, for ${d.f[1]}. The whole street now has edges.`,d=>`New glasses for ${d.a}. Several clouds turned out to be hills.`]],
 ['boiler','Warm again',diary(/^Unexpected bill: (\$[\d.]+) for a broken boiler/,fine),[d=>`${d.a}’s boiler broke, and was mended for ${d.f[1]}. It has made no promises.`]],
 ['roof','Bucket stands down',diary(/^Unexpected bill: (\$[\d.]+) for a leaking roof/,fine),[d=>`${d.a}’s roof leaked, and was mended for ${d.f[1]}. The bucket is resting.`]],
 ['dentist','Open wide',diary(/^Unexpected bill: (\$[\d.]+) for a dentist visit/,fine),[d=>`${d.a} went to the dentist, for ${d.f[1]}. The tooth had it coming.`,d=>`${d.a} has been to the dentist. All parties are being brave.`]],
 ['hired','First day',diary(/^Got the job: (.+), \$/,(X,x)=>works(X.S,x.p)&&X.S.jobs[x.p.job]?.title.toLowerCase()===x.f[1]),[d=>`${d.a} got the job: ${d.f[1]}. The first day is always the longest, and then it is Tuesday.`,d=>`${d.a} has new work: ${d.f[1]}. A good shirt has done its duty.`],['job']],
 ['alone8','The long way home',diary(/^Old enough to walk home alone\.$/),[d=>`${d.a} walks home from school alone now. It takes longer, because of the interesting stick.`,d=>`${d.a} now walks home alone. Every wall on the way must be walked along.`,d=>`Walking home alone, ${d.a} has the whole pavement and uses all of it.`],['walks']],
 ['classes','Pencil case required',X=>X.S.people.filter(p=>p.study).map(p=>({a:p.name,who:p.id})),[d=>`${d.a} is taking evening classes. The kitchen table is now a desk with crumbs.`,d=>`${d.a} has homework, and nobody to blame it on.`,d=>`${d.a} is back at school, in the evenings. The chairs are still too small.`]],
 ['skill','A new trade',diary(/^Learned a new trade at work/),[d=>`${d.a} has learned a new trade at work, bit by bit. The last bit is always the fiddly one.`],['trade']],
 ['rota','Your name here',diary(/^Took a turn on the rota to help (.+)\.$/),[d=>`${d.a} took a turn on the rota for ${d.f[1]}. The sheet on the hall door has one more tick.`,d=>`It was ${d.a}’s turn on the rota to help ${d.f[1]}. ${d.a} did not hide. We checked.`],['alone']],
 ['hour','One more hour',diary(/^(.+) gave them an extra hour a day\.$/),[d=>`${d.f[1]} gave ${d.a} an extra hour of work a day. It was found at the end of the old hours.`]],
 ['soldout','Gone by the time we got there',diary(/^Ray had sold out\.$/,(X,x)=>!X.hungry(x.p.hh)&&!X.trouble),[d=>`Ray’s had sold out when ${d.a} got there. The shelf was very clean.`,d=>`${d.a} went to Ray’s and found the shelf empty. It was, at least, a tidy shelf.`],['supper']],
 ['daywork','Over the bridge and back',diary(/^Found a day.s work across the river for (\$\d+(?:\.\d+)?)/),[d=>`${d.a} found a day’s work across the river, for ${d.f[1]}. The bridge helped.`,d=>`${d.a} went over the river for a day’s work and came back with ${d.f[1]}.`],['lostjob','letgo','between']],
 // At ten in the morning, as the paper goes to print.
 ['chess','Breaking news from the bench',X=>X.S.people.filter(p=>p.act?.k==='chess'&&/^Chess with/.test(p.act.label)).map(p=>({a:p.name,b:p.act.label.slice(11),who:p.id})),[d=>`${d.a} and ${d.b} were playing chess as we went to print. Neither had blinked.`,d=>`At ten this morning, ${d.a} and ${d.b} were at the chess table. A pawn is feeling nervous.`,d=>`${d.a} is playing ${d.b} at chess. The horse is allowed to jump. The players are not.`,d=>`The park went quiet to let ${d.a} play ${d.b} at chess.`]],
 ['juggle','Fruit in the air',X=>at(X,'work',/^Juggling/),[d=>`${d.a} was juggling outside the shop at ten this morning. The fruit had not agreed to it.`,d=>`${d.a} was seen juggling to bring people in. We went in. It works.`]],
 ['gutter','Somebody else’s gutter',X=>at(X,'work',/^Fixing a gutter/),[d=>`${d.a} spent the morning fixing a gutter. Not ${d.a}’s own. That one is next week.`,d=>`${d.a} was up a ladder at ten this morning, mending a gutter. It now gutters.`]],
 ['door','Small repairs',X=>at(X,'work',/^Mending a door/),[d=>`${d.a} was mending a door this morning. For a while it was just a wall with ideas.`,d=>`A door that stuck is being mended by ${d.a}. Until then, please knock with feeling.`]],
 ['wiring','Bright idea',X=>at(X,'work',/^Checking the wiring/),[d=>`${d.a} was checking the wiring this morning. If you can read this, it went well.`,d=>`${d.a} is looking at the wiring. The wiring is looking back.`]],
 ['paint','Wet paint',X=>at(X,'work',/^Painting a window/),[d=>`${d.a} was painting a window frame at ten this morning. Please do not check if it is wet.`,d=>`${d.a} is painting a window frame. The window has asked to be left out of it.`]],
 ['dough','Tomorrow’s news today',X=>at(X,'work',/^Shaping tomorrow/),[d=>`At ten this morning, ${d.a} was shaping tomorrow’s dough. Bakers live slightly in the future.`,d=>`${d.a} has started on tomorrow’s bread. Today’s bread is trying not to mind.`]],
 ['oven','Deep clean',X=>at(X,'work',/^Cleaning the oven/),[d=>`${d.a} was cleaning the oven this morning. Only the feet could be reached for comment.`,d=>`The bakery oven is being cleaned. ${d.a} went in with a brush and a brave face.`]],
 ['bench','Sitting news',X=>at(X,'park').filter(d=>!one(X,d.who).child&&/^Sitting/.test(d.l)),[d=>`${d.a} was sitting in the park at ten this morning. The bench is holding up well.`,d=>`Seen in the park this morning: ${d.a}, sitting. It was done very well.`,d=>`${d.a} took a seat in the park. It was put back afterwards.`]],
 ['garden','Window box latest',X=>at(X,'garden'),[d=>`${d.a} was watering the window boxes this morning. So was anybody walking underneath.`,d=>`The window boxes have been watered by ${d.a}. The flowers had nothing to add.`,d=>`${d.a} watered the window boxes at ten. A quiet word was had with one of the daisies.`]],
 ['dance','Dancing, before lunch',X=>at(X,'dance'),[d=>`${d.a} was dancing by the fountain at ten in the morning. The fountain kept time.`,d=>`Dancing was reported by the fountain. It was ${d.a}. No further action is needed.`]],
 ['sing','Song reaches second verse',X=>at(X,'sing'),[d=>`${d.a} was singing by the fountain this morning. The second verse was mostly la.`]],
 ['read','Do not disturb',X=>at(X,'read'),[d=>`${d.a} was reading in the park this morning, and did not look up for this paper.`,d=>`${d.a} is at a good bit. Please walk around.`]],
 ['coffee','Cup and saucer',X=>at(X,'coffee').filter(d=>!one(X,d.who).child),[d=>`${d.a} was having a coffee at Dot’s as we went to print. We would rather have been there.`,d=>`Seen at Dot’s at ten: ${d.a}, one coffee, no hurry.`],['supper']],
 ['bun','Bun located',X=>at(X,'pastry'),[d=>`${d.a} was in the bakery at ten this morning, choosing a bun. This can take some time.`],['supper']],
 ['visit','Two chairs, one story',X=>X.S.people.filter(p=>p.act?.k==='visit'&&/^Catching up with/.test(p.act.label)).map(p=>({a:p.name,b:p.act.label.slice(17),who:p.id})),[d=>`${d.a} and ${d.b} were catching up at ten this morning. They had got as far as last Tuesday.`,d=>`${d.a} met ${d.b} for a chat. Both of them did the talking.`,d=>`${d.a} and ${d.b} were deep in talk this morning. This paper leaned in, and was noticed.`]],
 ['laundry','Laundry latest',X=>at(X,'home',/^Housework/),[d=>`${d.a} was doing the laundry at ten this morning. One sock is helping with inquiries.`,d=>`At ${d.a}’s, the laundry is being folded. The fitted sheet is winning.`,d=>`${d.a} was tidying up this morning. By tonight there will be no sign of it.`,d=>`Housework has been done by ${d.a}. It will need doing again. This paper is sorry.`]],
 ['asleep','Quiet, please',X=>X.S.people.filter(p=>p.act?.k==='sleep'&&!p.child).map(p=>({a:p.name,who:p.id})),[d=>`At ten this morning, ${d.a} was asleep. This paper has been delivered very quietly.`]],
 ['class','Silence in class',X=>at(X,'work',/^Teacher/),[d=>`${d.a} was teaching at ten this morning. The class was quiet, which is being looked into.`,d=>`School is in. ${d.a} already knows who did it, and it has not been done yet.`]],
 ['bus','On the road',X=>at(X,'work',/^Driving the bus/),[d=>`${d.a} was driving the bus at ten this morning. It went to the hotel and, in a twist, came back.`,d=>`The bus is running, says ${d.a}, who was sitting down at the time.`]],
 ['clerk','From the town hall',X=>at(X,'work',/^Town clerk/),[d=>`${d.a} was at the town hall desk at ten. There is a form to say you have read this.`,d=>`The town hall is open. ${d.a} has sharpened everything that can be sharpened.`]],
 ['nurse','At the clinic',X=>at(X,'work',/^Nurse/),[d=>`${d.a} was on duty at the clinic this morning. The advice is the same: water, sleep, scarf.`,d=>`${d.a} is at the clinic today. Paper cuts are asked to see someone else.`]],
 ['towels','Sheet music',X=>at(X,'work',/^Hotel laundry/),[d=>`${d.a} was folding hotel sheets at ten this morning. They come back every day, like pigeons.`,d=>`${d.a} is at work in the hotel laundry. The towels are in good hands.`]],
 ['wheels','Going round in circles',X=>at(X,'work',/^Bicycle works/),[d=>`${d.a} was building bicycles at ten this morning. Each one gets two wheels. We counted.`,d=>`${d.a} makes bicycles now. The bell is tested last, and most.`]],
 ['kitchen','Something is simmering',X=>at(X,'work',/^Hotel kitchen/),[d=>`${d.a} was in the hotel kitchen at ten this morning, where lunch had already started.`,d=>`Steam seen over the river. It was only ${d.a}, doing the hotel’s potatoes.`]],
 // Counted from the town's own books.
 ['buns','The bun count',X=>tx(X,'treats',3),[d=>`${d.a} has bought ${d.n} buns in two weeks. The bakery is not counting. We are.`,d=>`Buns bought by ${d.a} in two weeks: ${d.n}. It would be rude to do the sum.`,d=>`In two weeks, ${d.a} spent ${d.c} on ${d.n} buns. This paper calls that research.`],['supper']],
 ['books','Shelf news',X=>tx(X,'fun',2),[d=>`${d.a} has bought ${d.n} books in two weeks. The shelf has been spoken to.`,d=>`${d.n} new books for ${d.a} in two weeks. The old ones are being very grown-up about it.`]],
 ['regular','The usual',X=>tx(X,'eating out',5),[d=>`${d.a} has been to Dot’s ${d.n} times in two weeks. The stool has started to look familiar.`,d=>`${d.n} visits to Dot’s in two weeks for ${d.a}. “The usual” is now official.`],['supper']],
 ['nice','Just because',X=>tx(X,'something nice',1),[d=>`${d.a} spent ${d.c} on something nice in the last two weeks. No reason was given. None is needed.`,d=>`Something nice was bought by ${d.a}, for ${d.c}. This paper is in favor of something nice.`],['supper']],
 ['minding','Hours and hours',X=>{const n=X.since('kidscare');return n>=20?[{n,who:null}]:[]},[d=>`Neighbors minded children for ${d.n} hours since the last meeting. That is a lot of “watch this”.`,d=>`${d.n} hours of babysitting since we last met. Nobody is quite as quick as they were.`],['gap','sitters']],
 ['tin','In the tin',X=>X.S.acct.town>2000&&!X.owed&&X.S.jobs[X.S.P.omar?.job]?.by==='town'?[{n:m(X.S.acct.town),k:Math.floor(X.S.acct.town/(PRICE.meal*X.S.shops.diner.price)),who:'omar'}]:[],[d=>`There is ${d.n} in the council tin. In breakfasts at Dot’s, that is ${d.k}. Dot has not been told.`,d=>`The council tin holds ${d.n}. If you shake it, Omar looks up.`,d=>`We asked how much is in the tin. It is ${d.n}. We asked to hold it. It is still ${d.n}.`],['owed','broke']],
 ['bakery','Crumbs',X=>X.S.shops.bakery.week>1000?[{n:m(X.S.shops.bakery.week),who:'bruno'}]:[],[d=>`The bakery sold ${d.n} of bread and buns last week. The crumbs were free.`,d=>`Last week at the bakery: ${d.n} of sales, and one smell, shared by everybody.`],['supper']],
 ['grocery','Fresh in',X=>X.S.shops.grocery.week>1000&&!X.trouble?[{n:m(X.S.shops.grocery.week),who:'ray'}]:[],[d=>`Ray’s sold ${d.n} of groceries last week. The turnips would like more credit.`,d=>`Last week Ray’s took ${d.n}. Every tin on the shelf still faces the front.`],['supper','surge','prices']],
 ['diner','Order up',X=>X.S.shops.diner.week>1000?[{n:m(X.S.shops.diner.week),who:'dot'}]:[],[d=>`Dot’s took ${d.n} last week. No pancake was dropped. Please do not look up.`,d=>`Dot’s served ${d.n} of meals and coffee last week, all of it with a wave.`],['supper']],
 ['shelf','Turning pages',X=>X.S.shops.books.week>500?[{n:m(X.S.shops.books.week),who:'ruth'}]:[],[d=>`The bookshop sold ${d.n} of books last week. Ruth would rather have lent them.`]],
 ['friends','Good company',X=>{const p=[...X.S.people].filter(p=>!p.child).sort((a,b)=>b.company-a.company)[0];return p.company>.8?[{a:p.name,who:p.id}]:[]},[d=>`Nobody in town has better company than ${d.a} just now. The chairs are worn, in a good way.`,d=>`${d.a} has seen a great many friends lately. The teapot has not had a day off.`]],
 ['rested','Sleep report',X=>{const p=[...X.S.people].filter(p=>!p.child).sort((a,b)=>b.rest-a.rest)[0];return p.rest>.6?[{a:p.name,who:p.id}]:[]},[d=>`The best rested person in town is ${d.a}. Please do not wake anybody up to check.`,d=>`${d.a} is better rested than anybody in Alderbank. The pillow was very modest about it.`]],
 ['cupboard','Well stocked',X=>{const h=Object.values(X.S.hh).map(h=>[h,h.food/Math.max(1,X.S.people.filter(p=>p.hh===h.id).length)]).sort((a,b)=>b[1]-a[1])[0];return h[1]>=3&&!X.trouble?[{a:name(X.S,h[0].id),who:h[0].id,n:Math.floor(h[1])}]:[]},[d=>`The fullest cupboard in town is at ${d.a}’s, with food for ${d.n} days. The door only just shuts.`],['supper']],
 ['birthday','Many happy returns',X=>Math.floor(X.D/112)>Math.floor((X.F.from?.day||0)/112)?[{n:X.S.people.length,who:'kit'}]:[],[d=>`All ${d.n} people in town turned a year older on the same day. There was a queue for the candles.`,d=>`It was everybody’s birthday again. ${d.n} people sang to ${d.n} people. It took a while.`,d=>`Everyone in Alderbank is one year older. They did it together, to save on cake.`]],
 ['kitpip','How they grow',X=>['kit','pip','sol','theo'].map(id=>X.S.P[id]).filter(p=>p?.child).map(p=>({a:p.name,n:p.age,who:p.id})),[d=>`${d.a} is ${d.n}, which is very nearly ${d.n+1}.`,d=>`${d.a} is ${d.n} now, and has been told to stop growing by everybody who buys shoes.`,d=>`At ${d.n}, ${d.a} is the right height for finding things under benches.`]],
 ['rosa','New on the street',X=>X.S.hh.rosa&&X.D-X.S.hh.rosa.from<=28*X.seasons?[{who:'bo'}]:[],[()=>'Bo, who has just moved in, is a dinosaur. The street has had worse neighbors, and quieter ones.',()=>'Ivy has moved in with a rabbit. The rabbit has not made a statement. Ivy says it is thinking.'],['family']],
 ['oldest','Longest in the tooth',X=>{const p=[...X.S.people].sort((a,b)=>b.age-a.age)[0];return[{a:p.name,n:p.age,who:p.id}]},[d=>`At ${d.n}, ${d.a} is the oldest person in town. Advice is free, and there is plenty.`,d=>`${d.a} is ${d.n}, which beats everybody else in Alderbank. There is no prize. There should be.`]],
 ['spring','Weather',X=>X.season==='Spring'?[{who:null}]:[],[()=>'It is spring. Rain is expected, then sun, then rain with the sun on.',()=>'Spring has begun. The daffodils went first, as usual, and are being brave about it.',()=>'It is spring, and the big coats may go back in the cupboard. Not yours. You will want it Tuesday.']],
 ['summer','Weather',X=>X.season==='Summer'?[{who:null}]:[],[()=>'Summer is here. The shady end of the bench is now the most wanted seat in town.',()=>'It is summer. The evenings go on for so long that some people have two.',()=>'Summer has started. Ice cream and gravity are at it again.']],
 ['autumn','Weather',X=>X.season==='Autumn'?[{who:null}]:[],[()=>'It is autumn. The trees have dropped everything, and are not going to pick it up.',()=>'Autumn has come. Leaves are down. Crunching is up.',()=>'It is autumn, and soup has been seen on several stoves. This paper will follow the story closely.']],
 ['winter','Weather',X=>X.season==='Winter'&&!X.ev('winter')?[{who:null}]:[],[()=>'It is winter. It gets dark at teatime, so tea has offered to move.',()=>'Winter has begun. There are now more gloves in town than pairs of gloves.',()=>'It is winter. Breath can be seen. Everyone has tried being a dragon.'],['cold','snap']],
 ['silly','A law like no other',X=>{const w=X.law();return w?[{k:w.k,n:w.used,c:m(w.cost),who:{pancakes:'dot',sing:'ray'}[w.k]||null}]:[]},[d=>({pancakes:`Dot’s served ${pl(d.n,'plate')} of free pancakes, and the council paid ${d.c}. The syrup got everywhere.`,nap:`Nap time cost the council ${d.c}. At 2 the bell rang to say be quiet, which is a lot to ask of a bell.`,party:`The Friday parties cost the council ${d.c}. The band knows four songs, and played them all.`,noschool:`Pajama Wednesdays cost the council ${d.c}. Slippers are not made for grass. Now everybody knows.`,sing:`${pl(d.n,'song')} sung at Ray’s till, and the council paid ${d.c}. The line was slow, but in tune.`})[d.k]],['supper']],
 ['staff','The staff of this paper',()=>[{who:null}],[()=>'This paper has one pencil. If the news stops halfway down the page, that is why.',()=>'Lost: one apostrophe. If found, please return it to the Gazettes front page.',()=>'This space was kept for a scandal. Nobody has brought one in.']],
 ['match','Two halves of a job',X=>{const g=X.gapjob();return g?[{a:g.p.name,who:g.p.id,j:low(g.o.job.title),w:g.why,c:g.kid?.name}]:[]},[d=>`There is a job open: ${d.j}. ${d.a} is looking for one. ${{skill:'It needs a skill, and that takes a class.',hours:`But the hours clash with looking after ${d.c}.`,applied:'The letter is in the post.',time:'They have not met yet.'}[d.w]}`,d=>`${d.a} read the card for this job twice: ${d.j}. ${{skill:'It asks for a skill that is not learned in a day.',hours:`The hours do not suit ${d.c}.`,applied:'Now comes the waiting.',time:'The card is still up.'}[d.w]}`],['match']]
];

// ---------- both sides of a choice ----------
// While a program runs, or tax is not the low rate Bellwick keeps, two stories in three are about what the choice gave somebody and what it cost somebody, turn and turn about. Plain, with real numbers, and no jokes.
// What the town's books hold for a home: cents the council spent on it, or for these a plain count (turns, weeks, visits).
const counts=(S,k)=>['jobs','center','fair'].includes(k)||['care','elder'].includes(k)&&S.prog[k]?.who==='rota'||['rent','food'].includes(k)&&S.prog[k]?.who==='all';
const GAVE={
 care:(a,n,S)=>S.prog.care.who==='rota'?`Neighbors on the rota looked after children from ${a}’s home ${pl(n,'time')} since the last meeting.`:`The childcare room minded children from ${a}’s home ${pl(turns(S,'care',n),'time')} since the last meeting. That cost the council ${m(n)}.`,
 cash:(a,n)=>`${m(n)} of help with the bills came through ${a}’s letter box since the last meeting.`,jobs:(a,n,S,by)=>`Somebody at ${a}’s home kept working at ${by==='building'?'the building company':by==='workshop'?'the workshop':by==='delivery'?'the parcel company':'the hotel'}. For ${pl(n,'week')}, the council paid part of the wages.`,
 train:(a,n)=>`Evening classes for ${a}’s home: the council paid ${m(n)} since the last meeting.`,
 rent:(a,n,S)=>S.prog.rent.who==='all'?`The cap held down the rent at ${a}’s home. It is lower than it would have been.`:`The council paid ${m(n)} toward the rent at ${a}’s home since the last meeting.`,
 clinic:(a,n)=>`The council paid ${m(n)} of the health costs at ${a}’s home since the last meeting.`,center:(a,n)=>`${a}’s family went to the family center in ${pl(n,'week')} since the last meeting.`,
 elder:(a,n,S)=>S.prog.elder.who==='rota'?`Neighbors on the rota came to help at ${a}’s home ${pl(n,'time')} since the last meeting.`:`A helper came to ${a}’s home ${pl(turns(S,'elder',n),'time')} since the last meeting, for stairs, shopping and supper. That cost the council ${m(n)}.`,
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
  for(const p of S.people)if(S.jobs[p.job]?.by==='town'){const n=(S.hh[p.hh]?.tx||[]).filter(x=>x.kind==='wages'&&x.who===p.id&&x.from==='town'&&x.t>S.t-14*E.DAY).reduce((a,x)=>a+x.amt,0);if(n>0)put(help,'staff',p.id,`${p.name} works for the council, and was paid ${m(n)} from the tin in the last two weeks.`,n)}
  for(const h of homes){const a=S.P[h.id].name,n=Math.round((R.all.tax?.[h.id]||0)-(from.tax?.[h.id]||0));
    if(n>=100){put(cost,'tax',h.id,`${a}’s home paid ${m(n)} in tax since the last meeting. That money could not be spent on anything else.`,n);
      if(on.length&&!on.includes('build')&&!on.some(k=>had(k,h.id)))put(cost,'none',h.id,`${a}’s home paid ${m(n)} in tax since the last meeting. The programs running now have not reached that home.`,n)}
    else if(n<=0&&S.tax===0&&S.people.some(p=>p.hh===h.id&&E.inWork(S,p)))put(help,'kept',h.id,`${a}’s home paid no tax since the last meeting, and kept all of its pay.`,1)}
  if(S.prog.rent?.who==='all'&&S.P.alma){const n=Object.keys(R.all.cap||{}).filter(h=>(R.all.cap[h]||0)>(from.homes?.rent?.[h]||0)).length;if(n)put(cost,'cap','alma',`The rent cap held down the rent at ${pl(n,'home')}. Alma owns the flats, and has less coming in for repairs.`,n)}
  if(S.prog.food?.who==='all'&&S.P.ray){const n=Object.keys(R.all.freeze||{}).filter(h=>(R.all.freeze[h]||0)>(from.homes?.food?.[h]||0)).length;if(n)put(cost,'freeze','ray',`${pl(n,'home')} shopped at frozen prices. Ray could not charge more, whatever the stock cost.`,n)}
  for(const k of on){const n=(S.led[k]?.cost||0)-(from.S?.cost?.[k]||0);if(n>=100)put(cost,'spent',null,`The council spent ${m(n)} since the last meeting on ${OURS[k]}. There is ${m(S.acct.town)} left in the tin.`,n)}
  if(S.tax===0)put(cost,'notax',null,`With tax at zero, the council has lived mostly on its grant. There is ${m(S.acct.town)} left in the tin.`,1);
  return{live,help,cost}}

// ---------- Bellwick ----------
// [measure, test, lines]. a: here since the last choice. b: Bellwick, over the same days, or both as they stand today.
const grew=k=>X=>{const a=X.since(k),b=X.since(k,'B');return a!==null&&b!==null&&{a:Math.max(0,a),b:Math.max(0,b)}}, now=k=>X=>X.C[k]&&X.b[k]&&{a:X.C[k].n,b:X.b[k].n,of:X.C[k].of,ob:X.b[k].of};
const line=(f,same)=>[d=>d.a===d.b?same[0](d):f[0](d),d=>d.a===d.b?same[1](d):f[1](d)];
export const RIVER=[
 ['kids',grew('kids'),line([d=>`In Bellwick, children missed ${pl(d.b,'supper')} since the last meeting. Here, they missed ${d.a}.`,d=>`Children’s suppers missed: ${d.b} in Bellwick, ${d.a} here.`],[d=>d.a?`Children in Bellwick missed ${pl(d.a,'supper')}, the same as here.`:'Every child in Bellwick had supper too.',d=>d.a?`Suppers missed by children: ${d.a} there, and ${d.a} here.`:'No child missed supper on either side of the river.'])],
 ['kidsgap',grew('kidsgap'),line([d=>`In Bellwick, parents could not find a sitter ${pl(d.b,'time')}. Here, it was ${d.a}.`,d=>`No sitter to be found: ${pl(d.b,'time')} in Bellwick, ${d.a} here.`],[d=>`Parents in Bellwick were stuck for a sitter ${pl(d.a,'time')}, the same as here.`,d=>d.a?`No sitter: ${pl(d.a,'time')} on each side of the river.`:'A sitter was always found, on both sides of the river.'])],
 ['kidscare',grew('kidscare'),line([d=>`Neighbors in Bellwick minded children for ${pl(d.b,'hour')}. Here, it was ${d.a}.`,d=>`Hours of babysitting: ${d.b} in Bellwick, ${d.a} here.`],[d=>`Neighbors in Bellwick gave ${pl(d.a,'hour')} to babysitting, the same as here.`,d=>`Babysitting: ${pl(d.a,'hour')} there and ${d.a} here.`])],
 ['kidsstart',now('kidsstart'),line([d=>`In Bellwick, ${d.b} of ${d.ob} children are off to a strong start. Here, ${d.a} of ${d.of}.`,d=>`Children with a strong start: ${d.b} in Bellwick, ${d.a} here.`],[d=>`Bellwick has ${d.a} children with a strong start, the same as here.`,d=>`A strong start: ${d.a} children there, ${d.a} here.`])],
 ['work',now('work'),line([d=>`In Bellwick, ${d.b} of ${d.ob} adults who want work have it. Here, ${d.a} of ${d.of}.`,d=>`People in work: ${d.b} in Bellwick, ${d.a} here.`],[d=>`Bellwick has ${d.a} people in work, the same as here.`,d=>`In work: ${d.a} there, ${d.a} here.`])],
 ['worklive',now('worklive'),line([d=>`In Bellwick, pay covers the basics for ${d.b} of ${d.ob} workers. Here, ${d.a} of ${d.of}.`,d=>`Workers whose pay covers the basics: ${d.b} in Bellwick, ${d.a} here.`],[d=>`Pay covers the basics for ${pl(d.a,'worker')} in Bellwick, the same as here.`,d=>`Pay covers the basics for ${d.a} there and ${d.a} here.`])],
 ['learn',now('learn'),line([d=>`In Bellwick, ${pl(d.b,'adult has','adults have')} learned a new skill. Here, ${d.a}.`,d=>`New skills: ${pl(d.b,'person','people')} in Bellwick, ${d.a} here.`],[d=>`${d.a?pl(d.a,'adult has','adults have'):'Nobody has'} learned a new skill in Bellwick, the same as here.`,d=>`New skills: ${d.a} there, ${d.a} here.`])],
 ['homerent',now('homerent'),line([d=>`In Bellwick, ${d.b} of ${d.ob} homes are up to date with the rent. Here, ${d.a} of ${d.of}.`,d=>`Rent paid on time: ${pl(d.b,'home')} in Bellwick, ${d.a} here.`],[d=>`${pl(d.a,'home')} up to date with the rent in Bellwick, the same as here.`,d=>`Rent up to date: ${d.a} homes there, ${d.a} here.`])],
 ['tax',grew('tax'),line([d=>`An average home in Bellwick paid ${m(d.b)} in tax since the last meeting. Here, ${m(d.a)}.`,d=>`Tax for an average home: ${m(d.b)} in Bellwick, ${m(d.a)} here.`],[d=>`An average home paid ${m(d.a)} in tax in Bellwick, the same as here.`,d=>`Tax: ${m(d.a)} a home there, ${m(d.a)} here.`])],
 ['taxowed',now('taxowed'),line([d=>`Bellwick’s council owes its staff ${m(d.b)} in late pay. Ours owes ${m(d.a)}.`,d=>`Late council pay: ${m(d.b)} in Bellwick, ${m(d.a)} here.`],[d=>d.a?`Bellwick’s council owes its staff ${m(d.a)}, the same as ours.`:'Bellwick’s council owes its staff nothing. Neither does ours.',d=>d.a?`Late council pay: ${m(d.a)} there, ${m(d.a)} here.`:'Council pay is up to date on both sides of the river.'])],
 ['care',grew('care'),line([d=>`In Bellwick, older people had no help on ${pl(d.b,'day')}. Here, it was ${d.a}.`,d=>`Days without help for older people: ${d.b} in Bellwick, ${d.a} here.`],[d=>d.a?`Older people in Bellwick had no help on ${pl(d.a,'day')}, the same as here.`:'Older people had help every day in Bellwick, and here too.',d=>`Days without help: ${d.a} there, ${d.a} here.`])]
];

// ---------- letters ----------
// Two neighbors who see the latest choice differently: one is glad of it, one paid for it, missed out, or would rather do without. Both are likeable, and neither is ever answered.
export const LETTERS='Letters', LETTER=110;
const OURS={care:'the childcare room',cash:'help with the bills',jobs:'the keep-your-staff money',train:'the evening classes',rent:'help with rent',build:'the new homes',clinic:'the cheaper clinic',center:'the family center',elder:'help at home',food:'help with food',fare:'the free buses',fair:'the Saturday fair'}, MANY=['train','build','fare'];
const thing=(S,k)=>k==='care'&&S.prog.care?.who==='rota'?'the childcare rota':k==='elder'&&S.prog.elder?.who==='rota'?'the helpers’ rota':k==='rent'&&S.prog.rent?.who==='all'?'the rent cap':OURS[k];
// Who used it, and who did not. USED: "5 homes ...". NOT: "I paid $112 in tax, and ...". Each is only said of a home the books say has never had it.
const USED={care:'used the childcare room',cash:'got help with the bills',jobs:'kept a job with the council’s help',train:'went to the evening classes',rent:'got help with the rent',build:'found the rent easier',clinic:'paid less at the clinic',center:'went to the family center',elder:'had help at home',food:'got help with food',fare:'rode the free buses',fair:'went to the Saturday fair'};
const NOT={care:'nobody in my home uses the childcare room',cash:'my home gets no help with the bills',jobs:'none of it went to keep a job in my home',train:'nobody in my home goes to the evening classes',rent:'my home gets no help with the rent',build:'none of the new homes is for me',clinic:'my home gets nothing off at the clinic',center:'nobody in my home goes to the family center',elder:'my home gets no visits from the helpers',food:'my home gets no help with food',fare:'nobody in my home rides the free buses',fair:'nobody in my home goes to the Saturday fair'};
const used_=(S,k)=>k==='care'&&S.prog.care?.who==='rota'?'used the childcare rota':k==='elder'&&S.prog.elder?.who==='rota'?'had help from the rota':k==='rent'&&S.prog.rent?.who==='all'?'had a lower rent':k==='food'&&S.prog.food?.who==='all'?'shopped at frozen prices':k==='food'&&S.prog.food?.who==='strict'?'had school lunches':USED[k];
const not_=(S,k)=>k==='care'&&S.prog.care?.who==='rota'?'nobody in my home uses the childcare rota':k==='rent'&&S.prog.rent?.who==='all'?'the rent cap does nothing for my home':k==='food'&&S.prog.food?.who==='all'?'my home has not used the frozen prices':k==='food'&&S.prog.food?.who==='strict'?'nobody in my home gets a school lunch':NOT[k];
// What a program did for one home since the last choice, as [writer, name of the line, text, weight]. Times used, or a real change set beside something: tax paid, or the same person in Bellwick. Never the council's cost.
function thanks(S,B,k,h,got,t,day){
  const all=E.records(S).all,twin=E.records(B).all,n=turns(S,k,got),c=m(got),rota=S.prog[k].who==='rota',out=[],put=(id,text,w=1,who=h.id)=>out.push([who,id,text,w]),kin=S.people.filter(p=>p.hh===h.id),ALL='Thank you to all who paid in.',beside=t>=100?`We paid ${m(t)} in tax. Thank you.`:ALL,x=n===1?'once':n+' times'+(k==='care'&&kin.filter(p=>p.small).length>1?' in all':''),since='since the last meeting';
  if(k==='care'){const kids=kin.filter(p=>p.small&&(rota||p.room>=day)),who=kids.length?list(kids.map(p=>p.name)):'our children',gap=R=>sum(Object.fromEntries(kids.map(p=>[p.id,R.gap?.[p.id]||0]))),a=gap(all),b=gap(twin);
    put('thanks',rota?`Neighbors on the rota minded ${who} ${x} ${since}. Thank you to everybody who joined in.`:`The childcare room minded ${who} ${x} ${since}. ${ALL}`);
    if(kids.length&&a<b)put('stuck',`${a?`We have been stuck for childcare ${a===1?'once':a+' times'} so far`:'We have not been stuck for childcare so far'}. In Bellwick, a home like ours was stuck ${b===1?'once':b+' times'}.`,1.3);
    // Pay after tax for the whole of last season, for a parent who worked all of it, here and there.
    const P=kids.length?kin.filter(p=>!p.child&&B.P[p.id]).map(p=>[p,E.records(S).last,E.records(B).last]).filter(([p,A,Z])=>A?.wk[p.id]>=4&&Z?.wk[p.id]>=4).map(([p,A,Z])=>[p,A.got[p.id],Z.got[p.id]]).filter(([,y,z])=>y-z>=1000).sort((a,b)=>b[1]-b[2]-a[1]+a[2])[0]:null;
    if(P)put('pay',`I took home ${m(P[1])} last season. In Bellwick, with no childcare ${rota?'rota':'room'}, somebody ${P[0].job===B.P[P[0].id].job?'with my job':'like me'} took home ${m(P[2])}.`,1.3,P[0].id)}
  else if(k==='elder'){const old=kin.filter(p=>E.frail(p)>0),p=old.map(p=>[p,all.unmet?.[p.id]||0,twin.unmet?.[p.id]||0]).sort((a,b)=>b[2]-b[1]-a[2]+a[1])[0];
    put('thanks',rota?`Neighbors on the rota came to help us ${x} ${since}. Thank you to everybody who joined in.`:`Somebody came to help us at home ${x} ${since}. ${ALL}`);
    if(p&&p[1]<p[2])put('alone',`${p[1]?`I have gone without help on ${pl(p[1],'day')} so far`:'I have had help every day I needed it so far'}. In Bellwick, somebody like me went without on ${pl(p[2],'day')}.`,1.3,p[0].id)}
  else if(k==='cash')put('thanks',`Help with the bills put ${c} in our letter box ${since}. ${beside}`);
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
  const helped=new Set(S.people.filter(p=>!p.child&&p.log.some(l=>/^(Gave up an evening to help|Laid |Said yes to looking)/.test(l.text))).map(p=>p.id)),working=h=>S.people.some(p=>p.hh===h.id&&E.inWork(S,p));
  if(k){
    const it=thing(S,k),n=Object.keys(cur(k)).filter(h=>S.hh[h]&&since(k,h)>0).length,cost=spent(k),c=m(cost),many=MANY.includes(k),cap=k==='rent'&&S.prog.rent.who==='all',freeze=k==='food'&&S.prog.food.who==='all',counted=!['build','jobs','train'].includes(k)&&!cap&&!freeze;
    for(const h of homes){const t=tax(h),T=m(t),got=since(k,h.id),ever=cur(k)[h.id]>0;
      if(got>0&&cap)add('for','rent.cap',h.id,'The cap held our rent down. I can plan past Friday now, and I have bought a calendar.',1);
      if(got>0&&freeze)add('for','food.freeze',h.id,'With frozen prices I know the bill before I get to the till. I like that a great deal.',1);
      if(got>0&&counted){for(const[who,id,text,w]of thanks(S,B,k,h,got,t,from.day||0))add('for',`${k}.${id}`,who,text,w);if(k!=='fair')add('for',k+'.turn',h.id,`This year we needed ${it}. Another year it will be somebody else, and I will pay in.`,.5)}
      if(t>=100&&n>0&&k!=='build'){add('for',k+'.fair',h.id,`I paid ${T} in tax, and ${pl(n,'home')} ${used_(S,k)}. I call that a fair swap.`);
        if(!ever&&k!=='fair'&&!cap&&!freeze&&!(k==='food'&&S.prog.food.who==='strict')&&!S.led[k].missed?.[h.id])add('for',k+'.there',h.id,`I have not needed ${it}. ${pl(n,'home')} did, and I like knowing ${many?'they are':'it is'} there.`,.4)}
      if(k==='build'&&S.site)add('for','build.wait',h.id,'The new homes are not finished yet. I can wait. I walk past to see how the walls are doing.',1);
      if(n===0&&t>=100&&!['build','train'].includes(k))add('for',k+'.hope',h.id,`${cap1(it)} ${many?'have':'has'} not reached anybody new. I am still glad to have ${many?'them':'it'} for a bad week.`);
      if(t>=100){add('against',k+'.pick',h.id,`I paid ${T} in tax since the last meeting. I would sooner have picked where it went.`);
        add('against',k+'.save',h.id,`I like to save up and choose for myself. ${T} in tax makes that slower.`);
        add('against',k+'.list',h.id,`My home paid ${T} in tax. I know just what I would have done with it. I had a list.`);
        if(!ever&&n>0)add('against',k+'.missed',h.id,`I paid ${T} in tax${S.every===1?' this season':''}, and ${not_(S,k)}. I could use that money too.`,1);
        if(helped.has(h.id))add('against',k+'.hands',h.id,`I help my neighbors already, and nobody has to fill in a form. I paid ${T} in tax as well.`,1)}
      if(cost>=100){if(['care','cash','elder','center','food','fair'].includes(k))add('against',k+'.less',h.id,`${c} on ${it} since the last meeting. I think neighbors could do it for less.`,.5);
        if(tin>=100)add('against',k+'.tin',h.id,`${c} went on ${it}. There is ${m(tin)} left in the tin. I sleep better with a full one.`,.3)}
      add('against',k+'.quiet',h.id,`I would sooner do without ${it}. We managed before, between neighbors, and we had the biscuits.`,-1);
      add('for',k+'.glad',h.id,`I am glad the council chose ${it}. It is the kind of thing I like a town to have.`,-1)}
    if(cap&&n)add('against','rent.landlord','alma',`The cap holds down the rent at ${pl(n,'home')}. The gutters still cost what they cost.`,1);
    if(freeze)add('against','food.shop','ray','My prices are frozen. What I pay for carrots is not. I have explained this to the carrots.',1);
  }else if(mode==='high')for(const h of homes){const t=tax(h),T=m(t);
      if(t>=100){add('against','high.pick',h.id,`I paid ${T} in tax since the last meeting, and no program is running. I would like it back.`,1);add('against','high.save',h.id,`${T} in tax. I like to save up and choose for myself, and that makes it slower.`);add('against','high.list',h.id,`My home paid ${T} in tax. I know just what I would have done with it. I had a list.`);
        add('for','high.glad',h.id,`I paid ${T} in tax, and it is fine by me. The school and the bus do not run on good wishes.`,1);add('for','high.chip',h.id,`We each put in a bit. I put in ${T}. That is how a town buys what one home cannot.`)}
      if(tin>2000)add('for','high.tin',h.id,`There is ${m(tin)} in the tin. I like a town that saves for a bad winter.`,.6);
      add('for','high.ready',h.id,'I would sooner pay in now than pass a hat round later. The hat has a hole in it.',-1);add('against','high.small',h.id,'If the council has no plan for the money yet, I would sooner look after it at my house.',-1)}
  else{
    const gone=Object.keys(from.homes||{}).filter(k=>S.led[k]&&OURS[k]&&Object.keys(S.led[k].homes||{}).length);
    for(const h of homes){const t=tax(h),T=m(t);
      if(t>=100&&working(h)){add('for','none.plan',h.id,`I paid ${T} in tax since the last meeting. The rest was mine to plan with, and I like a plan.`,.5);add('for','none.best',h.id,`${T} in tax, and the rest where I thought best. Nobody had to hold a meeting about it.`,.5);add('for','none.small',h.id,`Small council, small bill: ${T} since last time. I can find my own way to be useful.`)}
      else if(S.tax===0&&t<1&&working(h))add('for','none.zero',h.id,'No tax at all since the last meeting. I decided where every dollar went, and I kept notes.',1);
      if(tin>2000)add('for','none.tin',h.id,`There is ${m(tin)} in the tin. I am happy for it to stay there until we really need it.`);
      add('for','none.same',h.id,'No program, and no fuss. I like things simple. I have only just learned where everything is.',-.5);
      if(helped.has(h.id))add('for','none.hands',h.id,'When a neighbor needs a hand, I go round. It is quicker than a form, and there is often cake.',1);
      if(h.late.rent>=100)add('against','none.late',h.id,`We are ${m(h.late.rent)} behind with the rent. I would like a council that could help with that.`,1);
      for(const g of gone)if(S.led[g].homes[h.id])add('against',`${g}.gone`,h.id,`I miss ${OURS[g]}. I would pay a bit more to have ${MANY.includes(g)?'them':'it'} back.`,1);
      if(X.gap)add('against','none.gap',h.id,`${pl(X.gap,'time')}, a parent could not find a sitter. I would put in a little for a safe room.`,.5);
      if(X.unmet)add('against','none.unmet',h.id,`On ${pl(X.unmet,'day')}, an older neighbor had no help. I would pay a bit more to change that.`,.5);
      if(X.miss)add('against','none.miss',h.id,`Children missed ${pl(X.miss,'supper')}. I would pay a bit more tax to change that.`,1);
      if(tin>10000)add('against','none.use',h.id,`The tin has ${m(tin)} in it. I would like some of it to go round, while somebody needs it.`);
      add('against','none.more',h.id,'I would pay a little more, if it meant there was help when somebody got stuck. It might be me.',-.5);
      add('against','none.fair',h.id,'I would like us to try something together. A fair, or a class. I already have the hat for either.',-.5)}}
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
const FOOD=/cake|hungry|soup|pancake|carrot|peas|broccoli|biscuit|lunch|syrup|supper|shopping|bun\b/i;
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

// "You guessed 3. It was 4." No score, and no word about who was close.
export function guessed(k,guess,S,B){const a=count(S)[k],b=count(B)[k];if(guess===null||guess===undefined||!a)return null;const v=(c,n)=>c.unit==='$'?m(n):String(n);return`You guessed ${v(a,guess)}. It was ${v(a,a.n)}.${b?` In Bellwick it was ${v(b,b.n)}.`:''}`}

// ---------- gags ----------
// Pure jokes about the townspeople, from who they are and from their surprises. Never about hunger, money troubles, illness or bodies, and never printed about somebody who is having a hard time now.
// [who, title or tag, text, from age, to age]. A title makes it a joke article. A tag in capitals makes it a small ad. who null: by the paper itself. Everybody named in the text has to live here, and be all right.
export const GAGS=[
 ['nora','Swan found among towels','A towel folded by Nora looks so much like a swan that somebody has offered it bread. The swan is thinking it over.'],
 ['nora','FOUND','One left sock. I have been looking for this sock since spring. Now I cannot find the right one.'],
 ['nora','SWAP','Good intentions, nearly new, for one cup of coffee that is still hot.'],
 ['kit','Airplane lands safely in cap','Kit’s latest paper airplane has landed in Kit’s own cap. The pilot says that was the plan. The cap was not told.',0,8],
 ['kit','FLYING LESSONS','You whisper to the plane, then you throw it. That is the whole lesson. Bring paper.',0,8],
 ['kit','LOST','One paper airplane, white, with wings. If it is on your roof, it likes it there.',0,8],
 ['kit','Kite takes boy for walk','Kit went out to fly a kite. Witnesses say the kite had the string, and seemed to know the way.',9,15],
 ['kit','FOR SALE','Paper airplane, new design, with flaps. I do not know what the flaps do. They look great.',9,15],
 ['kit','NOTICE','I am not folding. It is engineering. Please stop asking.',9,15],
 ['kit','Big plan rolls up, inventor inside','Kit unrolled a very large drawing of a flying machine. It rolled itself up again. Kit reports good views of the wings.',16],
 ['kit','WANTED','One hill, not too steep, for testing something. No questions, please. Bring a cushion.',16],
 ['kit','FOUND','Eleven paper airplanes, on eleven roofs. All mine. I am ready to talk to the roofs.',16],
 ['len','Pigeon makes strong opening move','Len explained a chess move to a pigeon. The pigeon then made a better one. Len has asked for the bench to be turned round.'],
 ['len','FOR HIRE','One nap partner. Quiet, and very experienced. I bring my own bench.'],
 ['len','LOST','One pawn. It was here a minute ago. I suspect the bird.'],
 ['jo','Three alarm clocks ring, one dancer late','Jo owns three alarm clocks. They have started meeting in the kitchen, to talk about what else can be done.'],
 ['jo','DANCE PARTNER','I have a broom. He is very good, but he never talks. Looking for somebody with feet.'],
 ['jo','NOTICE','The dance starts at six. I will be there at six, in the sense of about seven.'],
 ['sol','Small cloud followed home','Sol says a small cloud came along on the walk home, and is very little trouble. It has been given a saucer.',0,12],
 ['sol','FOUND','One star. I will put it back later. Please do not count them tonight.',0,12],
 ['sol','CLOUD WATCH','Monday, a whale. Tuesday, a boot. Today, a whale in a boot.',0,12],
 ['sol','Nothing biting on the moon','Sol has tried fishing from the moon, in a drawing. The catch was one boot. It was a very old boot.',13],
 ['sol','NOTICE','If I am looking up, I am not ignoring you. I am busy with the top half of the world.',13],
 ['sol','SWAP','Notebook of sunsets, for another empty notebook. There are more sunsets than I planned for.',13],
 ['mika','Lamp post accepts apology','Mika walked into a lamp post while reading, and said sorry. The lamp post is said to have taken it well. They go back years.'],
 ['mika','LOST','My place. It was page 212. Somebody spoke to me.'],
 ['mika','THANK YOU','To the lamp post outside the bakery, for standing so still. It helps.'],
 ['fay','Cabbages ask for second song','Fay sang to the vegetables again. The leeks kept time. The cabbages are not saying anything, but they have been seen leaning in.'],
 ['fay','MUSIC LESSONS','I teach the high notes. For the low notes, see the boiler.'],
 ['fay','WANTED','Three small birds who can come in on the second verse. Must be good at waiting.'],
 ['pip','Frog moves into boot','A frog has been found in Pip’s left boot. The frog says it was there first. Pip has agreed to knock.',0,8],
 ['pip','FOR RENT','One puddle, deep end only. I am using the shallow end.',0,8],
 ['pip','SHIP’S CREW','My umbrella is upside down, so now it is a boat. I need somebody to bail. Bring a spoon.',0,8],
 ['pip','Ball goes up, does not report back','Pip kicked a ball over the fountain. It has not come down where anybody expected. People are asked to look up, but not for long.',9],
 ['pip','PUDDLE MAP','All the best ones, marked by depth. New edition after every rain.',9],
 ['pip','FOUND','One duck in red boots. Mine are red as well. We are sorting out whose are whose.',9],
 ['dot','“What pancake?” says Dot','Dot has never dropped a pancake. Dot would like it known that the ceiling has always been that color, and slightly round.'],
 ['dot','LOST','One pancake. Last seen going up.'],
 ['dot','WEATHER AT DOT’S','Cloudy, with a chance of syrup. Umbrellas are by the door.'],
 ['ray','Orange falls asleep, shop whispers','Customers at Ray’s were asked to keep their voices down. An orange had just nodded off. It took two songs and a blanket.'],
 ['ray','LESSONS','Learn to juggle. We start with one orange. That part is called holding.'],
 ['ray','NOTICE','Please take apples from the top. We do not talk about what happened last time.'],
 ['alma','Sunflower comes up where it likes','Alma says one of the plants may have been given too much water. It has come through the ceiling, and asked about the view.'],
 ['alma','CHESS','I will play anybody. Bring a cushion and a brave face. You may keep the cushion.'],
 ['alma','FREE TO A GOOD HOME','One fern. It listens well. It does not take advice.'],
 ['bruno','Rooster sleeps in, baker wakes it','Most mornings begin when the rooster calls Bruno. In Alderbank, Bruno calls the rooster. The rooster has asked for five more minutes.'],
 ['bruno','NOTICE','The croissant in the window is not a mustache. It was, briefly. It is now a croissant again.'],
 ['bruno','FOUND','Four in the morning. Nobody else was using it.'],
 ['priya','House plant told to rest','Priya listened to a droopy plant with great care. The advice was water, light, and fewer visitors. The plant has already put out a leaf.'],
 ['priya','NOTICE','I have seen everything. If you have something I have not seen, please make an appointment.'],
 ['priya','SWAP','One envelope, unopened. I do not trust the edges. Will take a postcard.'],
 ['tess','Unicorn seen, then not seen','A large pink unicorn was seen with Tess at the weekend. Tess says there was no unicorn, and that its name is private.'],
 ['tess','NOTICE','I was not dancing. I was checking the floor. The floor is fine.'],
 ['tess','LOST','One bun. I know who has it. This is their last chance.'],
 ['walt','Snail with suitcase catches bus','Walt waited while a snail with a suitcase crossed the road. The snail has left a thank-you note. It is still arriving.'],
 ['walt','NOTICE','I wave at every dog. If your dog has not been waved at, please send it round.'],
 ['walt','FOUND','One mitten, one umbrella, one trombone. Somebody had a very good evening.'],
 ['inez','Airplane caught without looking','A paper airplane crossed a quiet room and was plucked out of the air by Inez, who did not look up. The airplane has said sorry.'],
 ['inez','NOTICE','I know who did it. You have until Friday to tell me what it was.'],
 ['inez','CORRECT THIS','Their is one mistake in this add. I found three. See me.'],
 ['theo','Ticket roll shows no sign of ending','Theo pulled a bus ticket out of a pocket, and another came after it. At the time of printing, they were still coming.'],
 ['theo','WANTED','A green ticket. I have a blue one, and it is lonely.'],
 ['theo','ALL ABOARD','My cardboard bus leaves from the kitchen at noon. It goes to the sofa. No standing.'],
 ['mina','Toast leaves toaster, still at large','Two slices of toast left Mina’s toaster at some speed. One has been found. The other is described as golden, and very free.'],
 ['mina','NOTICE','People ask what a cook eats at home. Toast. Please stop looking so sad about it.'],
 ['mina','SECOND OPINION','One crab, good taste, always says more salt. Not for eating. We work together.'],
 ['ruth','Mouse finishes chapter four','Ruth has been reading aloud to a mouse. It likes the part with the cheese. There is no part with cheese. Ruth adds it in.'],
 ['ruth','PSST','I have tiny books in my coat. Ask me nicely. Bring them back whenever you like.'],
 ['ruth','NOTICE','To whoever folds the corners down: I am not angry. The page is.'],
 ['omar','Form for hats now a hat','Omar has folded the form for hats into a hat. To wear it, you need the form. Omar is wearing the form.'],
 ['omar','LOST','One ruler, twelve inches. I have measured the space where it was. Twelve inches.'],
 ['omar','NOTICE','To place a notice here, fill in the notice notice. This is the notice notice.'],
 ['gus','Gutter plays first tune','A gutter pipe taken down by Gus turned out to make a very good saxophone. It has not been put back. It has a concert.'],
 ['gus','FOUND','One spoon, two screws and a small wrench, all in one pocket, with a fish. Will the owner of the spoon come forward.'],
 ['gus','NOTICE','I will fix my own gutter next week. This notice has run since the paper began.'],
 ['cal','Lid lifted, puppy served','Cal lifted a silver lid with a bow, and there was a puppy on the plate. It had not been ordered. Everybody sent compliments to the kitchen.'],
 ['cal','HATS','I might buy a hat. If you see me with a hat, please say something kind. If not, I am still deciding.'],
 ['cal','NOTICE','Walt is telling the long story again on Thursday. I have saved seats. It has a new middle.'],
 ['lena','Suitcase found to hold lamp','Lena arrived with two suitcases, and has now taken a floor lamp out of one of them. The other is said to be humming.'],
 ['lena','LOST','Me, twice this week. Lovely streets, both times. Thank you to everybody who pointed.'],
 ['lena','INTRODUCING','My cactus. She wears a red scarf, and she is shy. Please do not hug her. I mean it kindly.'],
 ['abe','Cap taken, says bird','A small bird has made a home in Abe’s cap. Abe now takes the cap off very slowly, and says good morning to it first.'],
 ['abe','FREE','Time. I have plenty. Come and sit down, and I will give you some.'],
 ['abe','TAP DANCING','Tuesdays, by the bench. The cane does most of it. I am only there to hold on.'],
 ['rosa','Wardrobe carried up, asked for tea','Rosa took a wardrobe up four flights with one hand. The other hand had a cup of tea in it. Not a drop was lost from either.'],
 ['rosa','FOUND','One duckling, on my arm. It thinks I am a tree. I have not the heart.'],
 ['rosa','LABELS','One of my boxes just says “things”. If you know what is in it, please do not tell me. I am enjoying it.'],
 ['ivy','Rabbit has no comment','This paper asked Ivy’s rabbit for an interview. The rabbit looked at us for some time. Ivy says that was the interview.'],
 ['ivy','TEA PARTY','Rabbit is having people round. Two sugars for Rabbit. Whisper at the door.'],
 ['ivy','NOTICE','Rabbit knows a secret about you. It is a nice one.'],
 ['bo','Dinosaur not extinct, says dinosaur','There were reports that the dinosaurs had died out. Bo has looked into it, and roared. This paper is happy to put the record straight.'],
 ['bo','LOST','My tail. It said meow and walked off.'],
 ['bo','BEWARE','Of me. Rawr. Thank you.'],
 [null,'Pencil still going','This paper’s pencil is now shorter than its own eraser. It has been with us from the start. Nobody has the heart to sharpen it again.'],
 [null,'Fountain says same thing again','We asked the fountain for its views on the news. It went on for some time. We believe it is in favor of water.'],
 [null,'Pigeon reads paper, sits on it','Crumb the pigeon has looked over the last issue. It stood on the front page, then on the back. We are told this is a good review.'],
 [null,'Bench wins quiet award','The bench in the park has been named most patient seat in town. It accepted the award in its usual way.'],
 [null,'FOR SALE','This space. It has had one careful owner, and nothing has ever been in it.'],
 [null,'LOST PROPERTY','One umbrella, found under the umbrella that was handed in last time. We are keeping an eye on them.'],
 [null,'PUZZLE CORNER','What goes up and does not come down? Do not write in, Dot.'],
 [null,'NOTICE','The town clock is right. It is everybody else who is early.'],
 [null,'CHESS CORNER','White to move. White has been to move since Tuesday. White is thinking.'],
 [null,'PIGEONS','Please do not feed the pigeons your news. They tell everybody.'],
 [null,'Puddle keeps its place','A puddle by the crossing has been there since the last rain. It has seen off two suns and a broom. It has no plans to move.'],
 [null,'Echo answers back','Somebody shouted hello under the bridge, and the bridge said hello. They went on like that for a while. Neither wanted to be the first to stop.'],
 [null,'Leaf lands on correct square','A leaf came down in the park and landed on the chess board. It was a good move. Black is now in some difficulty.'],
 [null,'Snowman’s hat looks for work','A tall hat has been seen in the park with nobody under it. It says it is between snowmen.'],
 [null,'Moon seen in daytime','The moon was out at ten in the morning. We asked if it was early or late. It went behind a cloud.'],
 [null,'Wind returns newspaper','The wind took our last issue off a bench and brought it back the next day. It had done half of the puzzle.'],
 [null,'Two ducks form line','Two ducks stood one behind the other by the river, and a line began. Nine people joined it. Nobody knows what it was for.'],
 [null,'Bus stop enjoys visit','The bus stop says it was a lovely week. People came, stood with it for a while, and left. It hopes they will be back tomorrow.'],
 [null,'Garden gate learns new squeak','A gate on the Crescent has a new squeak, a little higher than the old one. It practices when anybody goes by.'],
 [null,'Shadow longer than owner','A small dog was seen in the park at sunset with the shadow of a horse. It walked home very proudly.'],
 [null,'Paint dries, crowd gathers','Three people stopped to watch the paint dry on a fence. All agreed that the middle part was the best.'],
 [null,'Worm thanks rain','A worm came up after the rain, looked both ways, and went back down. It had only wanted to say thank you.'],
 [null,'Kite and tree now friends','The kite in the big tree has been offered help to get down. It says it is fine. The tree has asked us not to push.'],
 [null,'Teapot wins staring contest','A teapot has beaten all comers at staring. Its trick is not to have eyes. The judges are looking at the rules.'],
 [null,'Clock and bell disagree','The clock said three, and the bell said four. They have agreed to call it half past, and to speak again tomorrow.'],
 [null,'Ant carries whole crumb','An ant took a crumb across the square by itself. It was offered a hand. It asked how that would work.'],
 [null,'LOST','One echo. Last heard under the bridge. If you hear it, please say something nice.'],
 [null,'FREE','One puddle. You collect. Bring something flat.'],
 [null,'PUZZLE CORNER','What has hands but cannot clap? The town clock has asked us to stop printing this one.'],
 [null,'FOUND','One left glove, waving. We waved back. It has not been collected.'],
 [null,'FOR SALE','One jigsaw of the sky. All the pieces are blue. All the pieces are there, we think.'],
 [null,'WANTED','A good name for a goose. She has turned down four already.'],
 [null,'LESSONS','Learn to whistle. Bring lips. Dry biscuits are not allowed.'],
 [null,'NOTICE','The wet paint sign is dry. The paint is not. Please read them both.'],
 [null,'SWAP','One umbrella that turns inside out, for one that does it only when asked.'],
 [null,'LOST PROPERTY','A left shoe, a kazoo and a cake tin. We think it is one person. We would like to meet them.'],
 [null,'FOR HIRE','One scarecrow. Good with crows, shy with people. Can start at once, and will not move about.'],
 [null,'TO WHOEVER','To whoever is leaving pine cones on the wall in order of size: please carry on.'],
 [null,'FOUND','A list that says eggs, string, trumpet. We would like to know how the day went.'],
 [null,'FREE','Advice, from a goose. You do not have to ask for it.'],
 [null,'NOTICE','The echo under the bridge is closed for lunch. Please shout again at two.'],
 [null,'WANTED','The other half of a joke. We have the part with the penguin.'],
 [null,'FOR SALE','One boomerang. Sold four times so far.'],
 [null,'LOST','A yo-yo. It went down. We are still hopeful.'],
 [null,'SWAP','A very long scarf for a very tall friend.'],
 [null,'PUZZLE CORNER','What gets wetter the more it dries? Last week’s winner was a towel.'],
 [null,'NOTICE','This notice is only here to keep the next one company.'],
 [null,'FOR RENT','One sandcastle, with a view. Free until the next rain.'],
 [null,'LESSONS','Learn to skip stones. The stones are very keen. The river is patient.'],
 [null,'FOUND','One key. It does not open anything, but it is a very good listener.'],
 [null,'BIRD NEWS','The robin on the fence is the same robin as yesterday. It would like some credit for this.'],
 [null,'THANK YOU','To the hedge, for the shade. To the shade, for the hedge.'],
 // About the neighbors in the bigger town. Kept at the end, so that the numbers of the older ones stay as they are.
 ['hugo','Piano moved, moth in charge','Hugo carried a piano across the square on Tuesday. He stopped halfway, because a moth had landed on it. They waited for the moth.'],
 ['hugo','NOTICE','I can lift most things. If it has wings, please ask somebody else.'],
 ['greta','Bagpipes play to calm crowd of one','Greta sat in the front row for the bagpipes, smiling the whole time. Both hearing aids were in her pocket. She called it a lovely evening.'],
 ['ezra','Boy asks bench a question','Ezra asked the bench how old it was. The bench did not know. Ezra has written that down as a maybe.'],
 ['ezra','QUESTIONS','I have some spare ones. Free. No answers needed, but I will wait.'],
 ['zuri','FOUND IN MY BAG','One lamp, one drum, half a kite. If it is yours, tell me what color it is.'],
 ['birdy','Small bird seen on foot','A very small bird with cardboard wings was seen hopping to the park. It is called Birdy. It landed in every puddle, on purpose.'],
 ['dev','Record broken, record keeper out of breath','Dev went round the fountain faster than ever. The person with the watch could not keep up, so the time is a guess. It is a very good guess.'],
 ['sven','Tall man asked for weather','People have started asking Sven what the weather is like up there. Sven says it is much the same, but it arrives a bit earlier.'],
 ['tariq','FOR SALE','One shelf. Perfectly level. It is the wall that leans.'],
 ['cleo','Shopping list goes unsolved','A shopping list by Cleo has now been read by nine people. It says either lemons or lemurs. The family is ready for both.'],
 ['ike','CAPES','Made to order. Bring your own towel. No refunds after takeoff.'],
 ['marge','Bench gets sweater','The park bench woke up in a green sweater with four sleeves. Marge says she knows nothing about it. She asked how the sleeves were.'],
 ['vito','NOTICE','To my mother: yes, I have eaten. Yes, I have the vest. I am on the roof. Hello.'],
 ['pearl','PICNIC RULES','One: sit. Two: pass the jam. Three: there is no three. We have never needed it.'],
 ['edie','LOST AND MATCHED','You bring the coat, and I find the button. I have one jar of blue and one jar of nearly blue.'],
 ['otto','Engine tells joke','Otto put an ear to an old engine and laughed out loud. The engine will not say what it told him. It is still ticking over.'],
 ['quinn','Six plates, one shoelace','Quinn crossed a busy room with six plates and did not spill a pea. Then came the step outside. The shoelace has said sorry.'],
 ['uma','LESSONS','Learn to fold a fitted sheet. Week one: be calm. Week two: we open the packet.'],
 ['hana','CORRECTION WANTED','You said the duck was brown. I have it down as beige. Please see page four.'],
 ['kofi','Soup joins choir','Kofi was humming over the big pot when the lid began to rattle in time. The soup has been offered a place among the low voices.'],
 ['wren','LOST','One tailwind. It was behind me all morning, and then I turned round.'],
 ['nils','Clocks strike twelve, one by one','Nils owns nine clocks, and noon took them four minutes. The last one, he says, just likes to have the room to itself.'],
 ['bex','SWAP','One fork that used to be a spoon, for one spoon. I would like to try again.'],
 ['yusuf','Leaf stays for lunch','A leaf called Steve has been on the same path since Monday. Yusuf rakes round him. Steve is said to be good company.'],
 ['luz','Bee visits painted flower','A bee has spent the morning on the sunflower on Luz’s metal leg. It left with nothing, and came back with a friend. Luz calls that a good review.']
];
// Corrections: by the paper, about the paper.
const FIXES=['In the last issue, page two was upside down. Some of you were also upside down, and noticed nothing.','We said the puzzle had one answer. It had none. Well done to the reader who sent in four.','We spelled “Gazette” with one T. It has been given its other T back.','We said there was more on page three. There is no page three. We looked.','A photograph of the fountain was printed the right way round. It should have been the other right way round.','We printed “bread” as “beard”. Bruno has been very good about it.','We called a pigeon “it”. The pigeon would like to be called “Your Honor”.','We said the end of the story would be in this issue. We have lost the story. It ended well.',
 'We described the turnip as shy. Ray says it is only new.','The crossword had a clue about chess. Alma answered it, and then the next nine.'];
const PRICES=['Price: one good story','Price: a wave','Price: two crumbs','Price: say please','Price: whatever is in your left pocket','Price: free, but fold it nicely','Price: one nod','Price: a biscuit, if you have one'];
const SKY={Spring:['Rain, then sun, then both','Showers, with ducks','Mild. Bring a coat, carry it'],Summer:['Sun, and a lot of it','Warm. Shade in demand','Blue, with one cloud'],Autumn:['Leaves, heavy at times','Wind from every side','Crisp, like an apple'],Winter:['Cold, dark by teatime','Gloves, both of them','Frost, with whistling']}, SNOW=['Snow, then more snow','White all over','Snow. Hats advised'];
const SKYLONG={Spring:['The rain will stop when you go in to fetch your umbrella.','A mild day is on its way. It has stopped to look at the daffodils.','Sun in the morning. Rain by the time the washing is out.'],Summer:['Long evenings. Please use them up before autumn.','Hot at noon. The shade will be under the tree, as usual.','No clouds until Sunday. Anybody who needs one should plan ahead.'],Autumn:['Falling leaves, followed by more of the same leaves.','Windy. If you find a hat, it is probably from up the hill.','Mist in the morning. The river is still there. We felt for it.'],Winter:['It will be dark early. It is not late. It only looks late.','Cold feet, clearing by bedtime.','Ice on the puddles. Please knock before stepping in.']}, SNOWLONG=['Snow. If you have lost something white, it may be a while.','Snow again. The snowmen are now ahead on numbers.','Deep snow. The path is where it always was, only lower.'];

// ---------- wanted ----------
// What people need now, in their own words. [kind, how pressing, who and what, lines]. Every one is true on the day the paper comes out.
export const WANTS=[
 ['supper',100,X=>Object.values(X.S.hh).filter(h=>X.missed.some(x=>x.p.hh===h.id&&x.p.child)&&X.S.P[h.id]).map(h=>{const n=X.missed.filter(x=>x.p.hh===h.id&&x.p.child).reduce((a,x)=>a+x.n,0);return{who:h.id,n,s:n}}),[
  d=>`Help to fill a cupboard. The children here have missed ${pl(d.n,'supper')} since the last meeting.`,d=>`A few bags of groceries. We were short, and the children missed ${pl(d.n,'supper')}.`,d=>`Something for supper, on the bad days. There have been ${d.n===1?'one':d.n} since the last meeting.`]],
 ['pay',92,X=>X.S.people.filter(p=>(E.records(X.S).owed[p.id]||0)>=100).map(p=>({who:p.id,n:m(E.records(X.S).owed[p.id]),s:E.records(X.S).owed[p.id]/2000})),[d=>`The ${d.n} in pay that the council owes me. Any day would suit.`,d=>`My pay. The council is ${d.n} behind with it.`,d=>`${d.n} in late pay from the council. I have the bills ready for it.`]],
 ['rent',84,X=>Object.values(X.S.hh).filter(h=>X.S.P[h.id]&&h.late.rent>=100).map(h=>({who:h.id,n:m(h.late.rent),s:h.late.rent/2000})),[d=>`${d.n}, to catch up with the rent.`,d=>`A way to pay the last ${d.n} of the rent.`,d=>`Extra hours, or a little time. We are ${d.n} behind with the rent.`]],
 ['work',74,X=>X.S.people.filter(p=>!p.child&&p.seek&&!E.inWork(X.S,p)).map(p=>({who:p.id,s:1})),[()=>'Work. Can start tomorrow. Can start today.',()=>'A job. I am on time, and I can lift things.',()=>'Work of any kind. I will bring my own apron.']],
 ['stuck',72,X=>X.S.people.filter(p=>!p.child&&p.stuck&&!E.inWork(X.S,p)).map(p=>({who:p.id,s:1})),[()=>'Somebody to mind the little ones, so that I can go out to work.',()=>'Childcare that costs less than I would earn.']],
 ['sitter',66,X=>X.S.people.filter(p=>p.child).map(p=>({p,n:(E.records(X.S).all.gap?.[p.id]||0)-(X.F.from?.who?.[p.id]?.gap||0),by:info[p.id].parent})).filter(x=>x.n>0&&X.S.P[x.by]).map(x=>({who:x.by,c:x.p.name,n:x.n,s:x.n/4})),[d=>`Somebody to watch ${d.c}. ${d.n===1?'Once':cap1(pl(d.n,'time'))} since the last meeting, nobody could.`,d=>`Somebody to collect ${d.c} from school when I am at work.`,d=>`A sitter for ${d.c}. Must like stories, and the same story again.`]],
 ['stairs',64,X=>X.S.people.filter(p=>E.frail(p)>0).map(p=>({p,n:(E.records(X.S).all.unmet?.[p.id]||0)-(X.F.from?.who?.[p.id]?.unmet||0)})).filter(x=>x.n>0).map(x=>({who:x.p.id,n:x.n,s:x.n/6})),[d=>`A hand with the stairs and the shopping. On ${pl(d.n,'day')} nobody could come.`,()=>'Somebody to carry the shopping up. I will do the talking.',()=>'An arm to lean on, now and then. I have good stories.']],
 ['bills',58,X=>Object.values(X.S.hh).filter(h=>X.S.P[h.id]&&h.late.bills>=500).map(h=>({who:h.id,n:m(h.late.bills),s:h.late.bills/3000})),[d=>`${d.n}, to catch up with the bills.`,d=>`A little time. We are ${d.n} behind with the bills.`]],
 ['rest',46,X=>X.S.people.filter(p=>!p.child&&p.rest<E.WORN).map(p=>({who:p.id,s:(E.WORN-p.rest)*20})),[()=>'One good night’s sleep. Two, if you have them.',()=>'An evening off. I am worn out.',()=>'Somebody to take a turn, so that I can put my feet up.']],
 ['company',40,X=>X.S.people.filter(p=>!p.child&&p.company<.35).map(p=>({who:p.id,s:(.35-p.company)*20})),[()=>'Company. I have two chairs, and I only use one.',()=>'Somebody to talk to. The kettle is a poor listener.',()=>'A friend for a walk round the park. No hurry.']]
];
function wants(X){const used=X.F.used||[],all=[];
  for(const[kind,s,test,lines]of WANTS)for(const d of test(X)){const L=lines.map((f,i)=>({id:`w.${kind}.${i}.${d.who}`,text:tidy(f(d))})),fresh=L.filter(l=>!used.includes(l.id)),A=fresh.length?fresh:L;all.push({...A[Math.floor(E.rnd(X.S,'gazette',X.D,'want',kind,d.who)*A.length)],kind,tag:'WANTED',sign:X.S.P[d.who].name,who:d.who,s:s+Math.min(7,d.s)})}
  // One ad for each home, and different needs before the same need twice.
  all.sort((a,b)=>b.s-a.s);const out=[],home=a=>X.S.P[a.who].hh;for(const once of[1,0])for(const a of all)if(out.length<4&&!out.includes(a)&&!out.some(o=>home(o)===home(a)||once&&o.kind===a.kind))out.push(a);
  return out.sort((a,b)=>b.s-a.s).map(({s,...a})=>a)}

// ---------- how it is going ----------
const AIM={care:'Somewhere safe for children while parents work.',cash:'A little help with the bills each Monday.',jobs:'To keep people in work through quiet weeks.',train:'New skills, for better pay later.',rent:'To make the rent easier to pay.',build:'More homes, so that rents ease later.',clinic:'Smaller health bills.',center:'Advice and company for parents of young children.',elder:'A hand for older people with stairs, shopping and supper.',food:'Cheaper food.',fare:'Free rides, for work and for company.',fair:'Company for people, and customers for the shops.'};
// What to count beside each program. It is what happened, not proof of what the program did, so Bellwick stands next to it.
const BESIDE={care:'kidsgap',cash:'kids',jobs:'work',train:'learn',rent:'homerent',build:'homerent',center:'kidsstart',elder:'care',food:'kids',fare:'work'};
const SAY={kidsgap:(a,b)=>`Times with no sitter: ${a} here, ${b} in Bellwick.`,kids:(a,b)=>`Children’s suppers missed: ${a} here, ${b} in Bellwick.`,care:(a,b)=>`Days without help: ${a} here, ${b} in Bellwick.`,work:(a,b)=>`In work: ${a} here, ${b} in Bellwick.`,learn:(a,b)=>`New skills in town: ${a} here, ${b} in Bellwick.`,homerent:(a,b)=>`Rent up to date: ${pl(a,'home')} here, ${b} in Bellwick.`,kidsstart:(a,b)=>`Strong start: ${pl(a,'child','children')} here, ${b} in Bellwick.`};
const beside=(X,k)=>{const flow=['kidsgap','kids','care'].includes(k),a=flow?X.since(k):X.C[k]?.n,b=flow?X.since(k,'B'):X.b[k]?.n;return a==null||b==null?null:SAY[k](Math.max(0,a),Math.max(0,b))};
const UNIT={pancakes:n=>`${pl(n,'plate')} of pancakes eaten.`,nap:n=>`The bell rang on ${pl(n,'afternoon')}.`,party:n=>`${n===1?'One party':n+' parties'} by the fountain.`,noschool:n=>`${n===1?'One pajama day':n+' pajama days'} in the park.`,sing:n=>`${pl(n,'song')} sung at the till.`};
function doing(X){
  const{S,F}=X,from=F.from||{},R=E.records(S),rows=[],on=Object.keys(S.prog),cur=k=>({...S.led[k]?.homes,...k==='rent'?R.all.cap:k==='food'?R.all.freeze:k==='fair'?R.all.fair:null}),spent=k=>(S.led[k]?.cost||0)-(from.S?.cost?.[k]||0);
  for(const k of on){const who=S.prog[k].who,c=cur(k),n=Object.keys(c).filter(h=>S.hh[h]&&c[h]>(from.homes?.[k]?.[h]||0)).length,cost=spent(k),seen=BESIDE[k]&&beside(X,BESIDE[k]);
    const did=k==='build'?(who==='allow'?(S.built||S.homes?'Owners have built here.':'No new home yet.'):S.site?`Being built. ${pl(Math.max(1,S.site.at+112-X.D),'day')} to go.`:S.homes?'The new homes are finished.':'Not started yet.'):n?`${pl(n,'home')}.`:'Nobody yet since the last meeting.';
    const free=k==='rent'&&who==='all'?'Nothing from the council. The landlord gets less rent.':k==='food'&&who==='all'?'Nothing from the council. The shops cannot raise prices.':k==='build'&&who==='allow'?'Nothing from the council. The owners pay.':null;
    rows.push({k,kind:'program',name:program(k),meant:AIM[k],did:seen?`${did} ${seen}`:did,cost:free||(k==='build'&&S.loan?`${m(S.loan.left)} still owed to the bank.`:cost>=1?`${m(cost)} since the last meeting.`:'Nothing spent since the last meeting.')})}
  // Programs that are gone. Each paper notes what was running on its day, so the next one can tell what the council ended at that meeting. The first meeting has no paper before it.
  const broke=X.all(/^The council ran out of money\. (.+) has stopped\.$/).map(f=>low(f[1])),day=from.day||0,ran=k=>(F.used||[]).some(u=>/^p\./.test(u))?F.used.includes(`p.${k}~${day}`):day<7?!!S.led[k]:k!=='build'&&!!from.had?.[k];
  for(const k of Object.keys(PROGRAMS)){if(S.prog[k])continue;const dry=broke.includes(low(program(k)));if(!dry&&!ran(k))continue;
    const n=from.had?.[k]||0,cost=spent(k),seen=BESIDE[k]&&beside(X,BESIDE[k]),was=dry?`${pl(Object.keys(cur(k)).filter(h=>S.hh[h]&&cur(k)[h]>(from.homes?.[k]?.[h]||0)).length,'home')}, then the money ran out.`:k==='build'?`The council ended it. ${S.site?'The homes already begun will still be finished.':S.homes?'The homes stay.':'No homes yet.'}`:n?`${pl(n,'home')}, then the council ended it.`:'The council ended it at the last meeting.';
    rows.push({k,kind:'stopped',name:program(k),meant:AIM[k],did:seen&&!(k==='build'&&S.site)?`${was} ${seen}`:was,cost:k==='build'&&S.loan?`${m(S.loan.left)} still owed to the bank.`:cost>=1?`${m(cost)} before it stopped.`:'Nothing spent since the last meeting.'})}
  const w=(S.wilds||[]).at(-1);if(w&&w.at>=(from.day||0)&&wildText(w.k))rows.push({k:w.k,kind:'wild',name:wildText(w.k).name,meant:wildText(w.k).good,did:(w.used?UNIT[w.k](w.used):'Nobody used it.')+(w.short?' The money ran out partway.':''),cost:`${m(w.cost||0)} in all.`});
  let none=null;if(!rows.length){const g=X.since('kidsgap'),c=X.since('kidscare'),u=X.since('care'),L=[];if(c)L.push(`Neighbors minded children for ${pl(c,'hour')}.`);if(g)L.push(`${g===1?'Once':g+' times'}, a parent could not find a sitter.`);else if(u)L.push(`On ${pl(u,'day')}, an older neighbor had no help.`);none='No program is running. '+(L.join(' ')||'People have managed between themselves.')}
  const a=X.since('tax'),b=X.since('tax','B');rows.push({k:'tax',kind:'tax',name:S.shape==='step'?'Tax, in steps':`Tax, ${S.tax}%`,meant:'To pay for the school, the bus, the town hall and any programs.',did:a==null?'No figure yet.':`An average home paid: ${m(a)} here, ${m(b||0)} in Bellwick.`,cost:`${m(S.acct.town)} in the council tin now.`});
  return{title:'How it’s going',rows:rows.map(r=>({...r,meant:tidy(r.meant),did:tidy(r.did),cost:tidy(r.cost)})),none}}

// ---------- coming up ----------
// Only what is certain: what the street sign already shows, and dates that are fixed. How long a slump lasts is for the town to find out.
function due(X){const{S,D}=X,next=D+28*(S.every||1),L=[],put=(k,icon,at,text)=>{const days=at-D;if(days>0&&at<=next)L.push({k,icon,days,when:days===1?'Tomorrow':`In ${days} days`,text:tidy(text)})};
  for(const q of E.coming(S))if(EVENTS[q.k])put(q.k,EVENTS[q.k].icon,q.at,`${EVENTS[q.k].name}. ${EVENTS[q.k].what}`);
  for(const e of S.now)if(e.to-D<=28&&!['slump','surge'].includes(e.k)&&EVENTS[e.k].days>1)put(e.k+'-over',EVENTS[e.k].icon,e.to,`${EVENTS[e.k].name}: the last of it.`);
  if(S.site)put('homes','🏗️',S.site.at+112,'The new homes should be ready.');
  const st=S.people.filter(p=>p.study);if(st.length)put('class','🎓',D+27-D%28,`The evening class ends. ${list(st.map(p=>p.name))} will find out who passed.`.replace(/^(The evening class ends\. \S+) will find out who passed/,(x,a)=>st.length===1?a+' will find out if it is a pass':x));
  put('rent','🔑',D+28-D%28,'Rent day.');if(D+112-D%112<=next)put('birthday','🎂',D+112-D%112,'Everybody in town turns a year older.');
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
   late:()=>[rent(),tax()],rentok:()=>[rent(),tax()],rents:()=>[ev('rents'),rent()],shut:()=>['Nobody can move in until it has been repaired.',rent()],wear:()=>['Alma owns the flats, and pays for the repairs out of the rent.',rent()],repaired:()=>['Somebody can move in now.',rent()],
   surge:()=>[ev('surge'),sup()],prices:()=>[past('prices','They have settled down now. For two weeks, groceries cost about a quarter more.'),sup()],surgeover:()=>['Food and bills are back to about what they were.',tax()],squeeze:()=>[ev('squeeze'),tin()],cold:()=>[ev('winter'),sup()],winterover:()=>['Heating bills go back to normal, and the snow is off the road.',work()],
   job:()=>[work(),p&&S.jobs[p.job]?.by==='hotel'?hotel():null],backwork:()=>[work(),'A day like this is rare, and does not often last. Jobs end, and people move.'],bareboard:()=>[work(),'There is no open job on the board either. That does not often last.'],passed:()=>['Better pay comes bit by bit after a class.',cmp('learn',(a,b)=>`Adults with a new skill: ${a} here, ${b} in Bellwick.`)],trade:()=>['Nobody sat in a class for it. It came with the work.',cmp('learn',(a,b)=>`Adults with a new skill: ${a} here, ${b} in Bellwick.`)],
   grown:()=>[p?`${p.name} is ${p.age} now.`:null,work()],walks:()=>[p?`${p.name} is ${p.age} now, and does not need collecting any more.`:null,'That is one less child who needs a sitter after school.'],family:()=>['Rosa lives on the Crescent now, with Ivy and Bo.',`That makes ${S.people.length} people in town.`],
   homes:()=>[S.homes?`${S.homes} new homes have been built.`:null,rent()],owner:()=>[S.homes?`Owners have built ${pl(S.homes,'home')} so far.`:null,rent()],loan:()=>['Nothing is owed to the bank for the new homes now.',tin()],
   film:()=>[past('film','The crew has packed up now. The shops were a lot busier while it lasted.','The shops get a lot busier while the crew is here.'),tin()],busy:()=>[past('busy','The hotel was full for two weeks. The last guests have gone home now.'),hotel()],flu:()=>[past('flu','It is over now. Everyone was tired for a while, and stayed in more.'),work()],bridge:()=>[past('bridge','It is open again now. For four days there was no bus, and hotel staff lost those shifts.'),hotel()],snap:()=>[past('cold','It is over now. While it lasted, heating cost each home $7 a week more.'),sup()],pipe:()=>[ev('pipe'),rent()],
   wild:()=>{const w=X.law();return[wildText(w.k)?.what,`It cost the council ${m(w.cost||0)}. It has ended now.`]},fair:()=>['The council pays for the music. Anybody can come.',tin()],tax:()=>['Some homes paid more, and some less. This is the whole amount, shared out evenly.',cmp('tax',(a,b)=>twin(m(a)===m(b),`In Bellwick, it was ${m(b)}.`)),tin()],notax:()=>['The council has its grant, and little else.',tin()],
   reach:()=>[`Those are the homes it has reached since the last meeting. There are ${X.homes} in town.`,tin()],nobody:()=>['It is running, but no home has had any of it yet since then.',tin()],shifts:()=>['That is all the work done in town since the last meeting, added up.',work()],season:()=>['Here is how the town stands as it begins.',work(),tax()],quiet:()=>['Nobody has started a job, lost one, or finished anything to tell us about.',work()],plainly:()=>[work(),tax()]}[g];
  const L=(about?about():[]).filter(Boolean);for(const f of[work,tax,tin,rent]){if(L.length>=2)break;const t=f();if(t&&!L.includes(t))L.push(t)}
  return L.slice(0,3).map(tidy)}
function caption(X,who,tone){const p=X.S.P[who];if(!p)return'The street, this morning.';const j=X.S.jobs[p.job],shop=p.owns&&{grocery:'Ray’s Grocery',diner:'Dot’s Diner',bakery:'the bakery',books:'the bookshop'}[p.owns];
  return tidy(tone==='plain'||p.child?`${p.name}, ${p.age}.`:shop?`${p.name}, who runs ${shop}.`:j&&E.inWork(X.S,p)?`${p.name}, ${p.age}. ${j.title}.`:`${p.name}, ${p.age}.`)}

// ---------- the whole paper ----------
export function issue(S,B,F={}){
  const P=front(S,B,F),X=look(S,B,F),used=F.used||[],luck=(...k)=>E.rnd(S,'issue',X.D,...k),ids=[...P.ids],told=u=>used.filter(x=>x===u).length;
  // Somebody who is having a hard time now is left in peace by the jokes.
  const hard=id=>{const p=S.P[id],h=p&&S.hh[p.hh];return!p||X.sore(id)||h.late.rent+h.late.bills>0||S.people.some(q=>q.hh===p.hh&&(q.seek&&!q.child||q.stuck||q.out))||p.rest<E.WORN||p.company<.3||X.missed.some(x=>x.p.hh===p.hh)||E.frail(p)>0&&p.alone!==undefined&&X.D-p.alone<28};
  const ok=([who,,text,a=0,b=99])=>!(who&&(hard(who)||S.P[who].age<a||S.P[who].age>b))&&!PEOPLE.some(p=>new RegExp(`\\b${p.name}\\b`).test(text)&&p.id!==who&&hard(p.id));
  const shown=new Set([P.head.who,P.story.who].filter(Boolean)),gag=(ad,i)=>{const L=GAGS.map((g,n)=>({g,id:`g.${n}`})).filter(x=>/^[A-Z’ ]+$/.test(x.g[1])===ad&&ok(x.g)&&!ids.includes(x.id)).map(x=>({...x,s:luck('gag',i,x.id)-told(x.id)*10-(x.g[0]&&shown.has(x.g[0])?3:0)-(x.g[0]?used.filter(u=>/^g\./.test(u)&&GAGS[+u.slice(2)]?.[0]===x.g[0]).length*.35:.25)})).sort((a,b)=>b.s-a.s)[0];
    if(!L)return null;ids.push(L.id);if(L.g[0])shown.add(L.g[0]);return{id:L.id,[ad?'tag':'title']:L.g[1],text:tidy(L.g[2]),who:L.g[0],...ad?{sign:L.g[0]?S.P[L.g[0]].name:null}:{}}};
  const joke=gag(false,0),wanted=wants(X),busy=wanted.length>2?2:3,ads=Array.from({length:busy},(_,i)=>gag(true,i+1)).filter(Boolean);ids.push(...wanted.map(w=>w.id));
  const snow=E.on(S,'winter')||E.on(S,'cold'),from=(L,k)=>{const A=L.map((t,i)=>({t,id:`${k}.${i}`})),f=A.filter(x=>!used.includes(x.id)),G=f.length?f:A,x=G[Math.floor(luck(k)*G.length)];ids.push(x.id);return{id:x.id,text:x.t}};
  const weather=snow?from(SNOWLONG,'k.snow'):from(SKYLONG[X.season],'k.'+X.season.toLowerCase()),fix=X.D>28&&luck('fix')<.4?from(FIXES,'c'):null;
  const list2=letters(S,B,F);ids.push(...list2.map(l=>l.id),...Object.keys(S.prog).map(k=>`p.${k}~${X.D}`));const no=Math.max(1,Math.round(X.D/(28*(S.every||1)))),sky=snow?SNOW:SKY[X.season];
  // For the wide front page, which has room for one more joke and one more ad.
  const extra={joke:gag(false,8),ad:gag(true,9)};
  return{mast:NAME,line:{vol:`Vol. ${X.year}, No. ${no}`,date:P.date,weather:sky[no%sky.length],price:PRICES[(no+S.seed)%PRICES.length]},
    lead:{...P.head,caption:caption(X,P.head.who,P.head.tone),body:body(X,P.head.group,P.head.who,P.head.text),also:P.also},doing:doing(X),brief:P.story,guess:F.guess?guessed(F.guess.measure,F.guess.guess,S,B):null,joke,extra,
    wanted:{title:'Wanted',ads:wanted,none:wanted.length?null:'Nobody has asked for anything this time. The board is empty, and we have dusted it.'},coming:F.end?null:due(X),letters:{title:LETTERS,list:list2},
    small:{title:'Small ads and notices',ads,weather,correction:fix},river:{title:RIVER_TITLE,...P.river},farewell:F.end?'That is the last issue for now. Thank you for reading. Please fold it nicely, or let Kit fold it.':null,ids}}
