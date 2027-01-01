// Watches the simulation and remembers how things were, so the town can show what is getting better or worse.
// It never changes the simulation.
import {moneyWord,has,owes,mins} from './economy.mjs';
import {SHOPS} from './world.mjs';
const sum=a=>a.reduce((x,y)=>x+y,0), KEEP=56;
export const stage=(S,h)=>{const[w]=moneyWord(S,h);return w==='Comfortable'?3:w==='Steady'?2:w==='Tight'?1:0};
export const newHist=S=>({base:counts(S),town:[],hh:{},p:{},shop:{}});
const avg=(S,k)=>Math.round(sum(S.people.map(p=>p[k]))/S.people.length*100);
const counts=S=>({money:Object.values(S.hh).filter(h=>stage(S,h)>1).length,rest:avg(S,'rest'),friends:avg(S,'company')});
const put=(o,k,v)=>{(o[k]??=[]).push(v);if(o[k].length>KEEP)o[k].shift()};
export function record(S,H){ // once a day, after the shops shut and before their tills reset
  if(mins(S)!==1255)return;H.town.push(counts(S));if(H.town.length>KEEP)H.town.shift();
  for(const h of Object.values(S.hh))put(H.hh,h.id,has(S,h)-owes(h));for(const p of S.people)put(H.p,p.id,[p.rest,p.company]);for(const k in SHOPS)put(H.shop,k,S.shops[k].today)}
// Sales compared with the same weekdays a week earlier. Null until there is something to compare.
export function trend(H,k){const a=k?H.shop[k]||[]:(H.shop.grocery||[]).map((_,i)=>sum(Object.values(H.shop).map(s=>s[i]))),n=a.length,m=Math.min(7,n-7);if(m<2)return null;const old=sum(a.slice(n-m-7,n-7));return old?sum(a.slice(n-m))/old-1:null}
export function gauges(S,H){
  const now=counts(S),was=H.town.length>=7?H.town.at(-7):H.base,homes=Object.keys(S.hh).length,g=(k,label,long,of)=>({k,label,long,text:`${now[k]} of ${of}`,part:now[k]/of,d:now[k]-was[k],say:now[k]===was[k]?'no change':`${Math.abs(now[k]-was[k])} ${now[k]>was[k]?'more':'fewer'} than ${H.town.length>=7?'last week':'at the start'}`,series:[...H.town.map(t=>t[k]),now[k]]}),
    pc=(k,label,long)=>{const d=now[k]-was[k],flat=Math.abs(d)<2;return{...g(k,label,long,100),text:now[k]+'%',pct:1,d:flat?0:d,say:flat?'about the same':`${d>0?'up':'down'} ${Math.abs(d)} points since ${H.town.length>=7?'last week':'the start'}`}};
  const all=(H.shop.grocery||[]).map((_,i)=>sum(Object.values(H.shop).map(s=>s[i]))),week=all.map((_,i)=>i>5?sum(all.slice(i-6,i+1)):null).filter(x=>x!==null),t=trend(H),v=week.length?week.at(-1):sum(all)+sum(Object.values(S.shops).map(s=>s.today));
  return[g('money','Money','Homes with money to spare',homes),pc('rest','Rest','How rested people are'),pc('friends','Friends','How much people see their friends'),
    {k:'sales',label:'Sales',long:'Shop sales over a week',cash:v,part:week.length?v/Math.max(...week):0,d:t===null||Math.abs(t)<.03?0:t,say:t===null?'too soon to compare':Math.abs(t)<.03?'about the same as last week':`${Math.round(Math.abs(t)*100)}% ${t>0?'up':'down'} on last week`,series:week}]}
