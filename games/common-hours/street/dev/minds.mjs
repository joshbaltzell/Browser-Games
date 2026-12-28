// What people say when you tap them: is it varied, and is it about them?
// nice -n 19 node dev/minds.mjs [seasons]   every person, every few hours, in all ten chapters, plain and with every tool the chapter offers
import * as E from '../src/economy.mjs';
import {CHAPTERS,begin} from '../src/chapters.mjs';
import {PROGRAMS} from '../src/programs.mjs';
import {mind,kindOf} from '../src/voices.mjs';
const SEASONS=+process.argv[2]||4, lines={}, who={}, kinds={}, awake={}, bad=[], samples=[], long={}, ownBy={}, W=40;let taps=0,up=0,near=0,pairs=0,twice=0,checked=0;
const add=(o,k)=>o[k]=(o[k]||0)+1;
for(const c of CHAPTERS)for(const busy of[0,1]){
  const S=begin(E,c,c.seed||22);if(busy)for(const k of c.tools==='all'?Object.keys(PROGRAMS):Object.keys(c.tools))if(k!=='tax')E.act(S,{prog:{k,who:'all',size:2}});
  const end=S.t+(c.id==='years'?60:Math.max(c.seasons>12?c.seasons:0,SEASONS))*28*E.DAY,step=c.seasons>12?17:5,last={};let n=0;
  while(S.t<end){E.step(S);if(S.t%W)continue;n++;const take=n%step===0;
    for(const p of S.people){const text=mind(S,p),before=last[p.id]||[];
      if(E.mins(S)>=420&&E.mins(S)<1260&&p.act?.k!=='sleep'){pairs++;if(before.includes(text))near++}last[p.id]=[text,...before].slice(0,2);
      if(!take)continue;const[kind,t]=kindOf(S,p);taps++;if(!text||typeof text!=='string'||/undefined|NaN|null|\{\}|\[object/.test(text)||t!==text)bad.push([c.id,p.id,text]);
      add(lines,text);(who[text]??=new Set).add(p.id);add(kinds,kind);if(kind==='own')(ownBy[text]??=new Set).add(p.id);if(kind!=='sleep'){up++;add(awake,text)}if(text.length>45)long[text]=text.length;
      const next=mind(S,p,1);checked++;if(next===text)twice++;
      if(kind!=='sleep'&&E.rnd(S,'sample',p.id,S.t,c.id,busy)<.0012)samples.push(`${c.id} day ${E.day(S)} ${E.clock(S.t)} ${p.name}, ${p.age} (${kind}; ${p.act?.goal||p.act?.label||'thinking'}): ${text}`)}
    if(take&&n%(step*20)===0){const a=JSON.stringify(S);for(const p of S.people)mind(S,p);if(JSON.stringify(S)!==a)bad.push([c.id,'mind changed the town'])}}}
const top=(o,n,k)=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,k).map(([t,x])=>`  ${(x/n*100).toFixed(2)}%  ${t}`).join('\n'), pc=(a,b)=>(a/b*100).toFixed(1)+'%', worst=Math.max(...Object.values(lines))/taps, worstUp=Math.max(...Object.values(awake))/up;
console.log(`${taps} taps, ${up} on people who are awake, ${Object.keys(lines).length} different lines\nMost common, all taps:\n${top(lines,taps,5)}\nMost common, awake:\n${top(awake,up,10)}`);
console.log(`Awake taps: about this moment ${pc(kinds.now||0,up)}, trouble ${pc(kinds.trouble||0,up)}, their own lines ${pc(kinds.own||0,up)}`);
console.log(`Same line as one of the last two (40 minutes apart): ${pc(near,pairs)}. Same line on a second tap, if the screen counts taps: ${pc(twice,checked)}`);
console.log(`Hat line said by: ${[...(who['I might buy a hat.']||[])].join(', ')||'nobody'}. Too long: ${Object.keys(long).length} ${Object.keys(long).slice(0,12).join(' | ')}`);
const picks=samples.sort((a,b)=>E.rnd({seed:7},a)-E.rnd({seed:7},b)).slice(0,30);console.log('30 samples:\n'+picks.join('\n'));
const own=new Set(Object.keys(ownBy).filter(t=>ownBy[t].size>1));console.log(`Their own lines said by two people: ${own.size?[...own].join(' | '):'none'}`);
const fail=bad.length||own.size||(who['I might buy a hat.']?.size||0)>1||Object.keys(long).length||worst>.02||worstUp>.02||near/pairs>.05;console.log(bad.length?'FAIL empty or broken: '+JSON.stringify(bad.slice(0,8)):'No empty or broken text',fail?'\nFAIL':'\nALL OK');process.exit(fail?1:0);
