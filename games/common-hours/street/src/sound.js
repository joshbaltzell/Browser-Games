// All music and sound is made here, as it plays. No recordings, so nothing to license or download. The songs themselves are in songs.mjs.
import {SONGS,songFor,chord,darken} from './songs.mjs';
let A,out,music,sfx,room,on={music:true,sfx:true,vol:'full'};const LOUD={quiet:.3,medium:.6,full:1},loud=()=>.85*(LOUD[on.vol]||1);try{Object.assign(on,JSON.parse(localStorage.getItem('common-hours-sound')||'{}'))}catch(e){}
let mood={night:0,season:'Autumn',zoom:0,trouble:0,snow:0},timer,next=0;
const mtof=m=>440*2**((m-69)/12);
function start(){
  if(A){A.resume()?.catch(()=>{});return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;A=new C();
  const comp=A.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=3;out=A.createGain();out.gain.value=loud();out.connect(comp).connect(A.destination);
  music=A.createGain();sfx=A.createGain();music.gain.value=on.music?.7:0;sfx.gain.value=on.sfx?.8:0;music.connect(out);sfx.connect(out);
  // A small wooden room: decaying noise as an echo.
  room=makeRoom();
  timer=setInterval(plan,60);ambient();
}
function makeRoom(){const n=A.sampleRate*1.7|0,b=A.createBuffer(2,n,A.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**3.2}const r=A.createConvolver(),wet=A.createGain();r.buffer=b;wet.gain.value=.22;r.connect(wet).connect(music);return r}
// ---------- instruments: note, time, loudness, length in seconds. They play into the current song's own bus: dry to the speakers, wet to the room. ----------
let bus;
function env(g,t,a,peak,d){g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+d)}
function osc(type,f,t,d,peak,dest,a=.004){const o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.value=f;env(g,t,a,peak,d);o.connect(g);for(const x of[].concat(dest))g.connect(x);o.start(t);o.stop(t+d+.05);return o}
function kalimba(m,t,v=.2){const f=mtof(m),d=[bus.dry,bus.wet];osc('sine',f,t,1.5,v,d);osc('sine',f*3.01,t,.35,v*.22,d);osc('sine',f*5.4,t,.09,v*.16,d)}
function bells(m,t,v=.12){const f=mtof(m);osc('sine',f,t,2.2,v,bus.wet);osc('sine',f*2.76,t,.9,v*.3,bus.wet);osc('sine',f,t,1.6,v*.7,bus.dry)}
function box(m,t,v=.12){const f=mtof(m+12),d=[bus.dry,bus.wet];osc('sine',f/2,t,1.7,v*.6,d);osc('sine',f,t,1.3,v*.4,d);osc('sine',f*4.02,t,.16,v*.08,d)}
function pluck(m,t,v=.13){const f=mtof(m);osc('triangle',f,t,.75,v,bus.dry);osc('sine',f*2,t,.3,v*.3,bus.dry)}
function felt(m,t,v=.15,d=1){const f=mtof(m),l=Math.max(1.1,Math.min(2.6,d*1.4)),x=[bus.dry,bus.wet];osc('sine',f,t,l,v,x,.012);osc('triangle',f,t,l*.4,v*.4,x,.012);osc('sine',f*2.003,t,l*.5,v*.16,x,.01)}
function bass(m,t,v=.24){osc('sine',mtof(m),t,1.1,v,bus.dry,.012);osc('triangle',mtof(m),t,.4,v*.25,bus.dry,.01)}
// Blown notes hold for their length, with a little waver once they have settled.
function blow(type,m,t,v,d,cutoff){const o=A.createOscillator(),g=A.createGain(),f=A.createBiquadFilter(),e=t+Math.max(.12,d*.94);o.type=type;o.frequency.value=mtof(m);f.type='lowpass';f.frequency.value=cutoff;o.detune.setValueAtTime(-14,t);o.detune.linearRampToValueAtTime(0,t+.07);for(let q=t+.35,k=1;q<e;q+=.095,k=-k)o.detune.linearRampToValueAtTime(7*k,q);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.05);g.gain.linearRampToValueAtTime(v*.72,e);g.gain.linearRampToValueAtTime(.0001,e+.13);o.connect(f).connect(g);g.connect(bus.dry);g.connect(bus.wet);o.start(t);o.stop(e+.16)}
const flute=(m,t,v,d)=>{blow('triangle',m,t,v*.55,d,1500);tick(t,v*.09,.07)};
const reed=(m,t,v,d)=>blow('square',m,t,v*.24,d,1150);
function pad(ms,t,d,v=.028){for(const m of ms)for(const x of[-4,4]){const o=A.createOscillator(),g=A.createGain(),f=A.createBiquadFilter();o.type='sawtooth';o.frequency.value=mtof(m);o.detune.value=x;f.type='lowpass';f.frequency.value=720;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+d*.4);g.gain.linearRampToValueAtTime(.0001,t+d*1.15);o.connect(f).connect(g);g.connect(bus.dry);g.connect(bus.wet);o.start(t);o.stop(t+d*1.2)}}
let hiss;function tick(t,v,d=.05){if(!hiss){hiss=A.createBuffer(1,A.sampleRate*.1|0,A.sampleRate);const x=hiss.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1}const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=hiss;f.type='highpass';f.frequency.value=5800;env(g,t,.008,v,d);s.connect(f).connect(g).connect(bus.dry);s.start(t);s.stop(t+d+.01)}
function noise(t,d,type,f0,f1,v,dest,q=1){const n=Math.ceil(A.sampleRate*d),b=A.createBuffer(1,n,A.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=Math.random()*2-1;const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=b;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);env(g,t,Math.min(.01,d/4),v,d);s.connect(f).connect(g).connect(dest);s.start(t)}
// ---------- the player: one song at a time, planned a bar ahead ----------
const LEAD={kalimba:[kalimba,1],flute:[flute,1],reed:[reed,1],pluck:[pluck,1.1],felt:[felt,1],box:[box,1]};
let scene={},song=null,asked=null,askedAt=0;const at={}; // song: the one playing. at: bars played of each, so a song can pick up where it left off.
// A new song must be wanted for this long before it starts, so quick taps on fast forward change nothing.
const hold=(a,b)=>a==='fast'||b==='fast'?1.5:a==='night'||b==='night'?3:.3;
function newBus(){const d=A.createGain(),w=A.createGain();d.connect(music);w.connect(room);return{dry:d,wet:w}}
function fade(b,t,from,to,d){for(const g of[b.dry.gain,b.wet.gain]){g.cancelScheduledValues(t);g.setValueAtTime(from,t);g.linearRampToValueAtTime(to,t+d)}}
const drop=(b,ms)=>setTimeout(()=>{b.dry.disconnect();b.wet.disconnect()},ms);
// Songs of the town come back at the line they stopped in. The others begin again, played the next way.
function leave(){const s=SONGS[song],n=at[song]||0,B=s.bars.length;at[song]=s.town||song==='fast'?n-n%4:Math.ceil(n/B)*B}
function change(id,t){if(song){leave();fade(bus,t,1,0,.9);drop(bus,(t-A.currentTime+2)*1000)}song=id;bus=newBus();if(t>A.currentTime+.01)fade(bus,t,.6,1,.3)}
function silence(){if(!A||!song)return;leave();fade(bus,A.currentTime,1,0,.09);drop(bus,250);song=null}
function plan(){
  if(!A||A.state!=='running'||!on.music)return;const now=A.currentTime,want=songFor(scene,mood);if(want!==asked){asked=want;askedAt=now}
  if(!song){next=now+.08;change(want,next)}if(next<now)next=now+.05; // a long stall: carry on from here, and don't rush to catch up
  while(next<now+.35){if(song!==asked&&now-askedAt>=hold(song,asked))change(asked,next);const n=at[song]||0;next+=bar(song,next,n);at[song]=n+1}}
function voicing(c,key,sad){const{root,tones}=chord(c),t=tones.length>3?[tones[0],tones[1],tones[3]]:tones,f=p=>sad?(darken(p,key,root)+12)%12:p,low=36+f(root);
  return{root,low:[low,...[tones[1],tones[2]].map(p=>{const x=36+f(p);return x<low?x+12:x})],ch:t.map(p=>57+(f(p)-9+12)%12).sort((a,b)=>a-b)}}
// Plays bar n of a song at time t and returns how long it lasts.
function bar(id,t,n){
  const s=SONGS[id],B=s.bars.length,i=n%B,p=s.verses[Math.floor(n/B)%s.verses.length],{c,mel}=s.bars[i],{season,trouble,snow}=mood,zoom=s.town?mood.zoom:0;
  const b=60/(s.bpm*(zoom>.6?.92:1)),len=b*s.beats,sad=(s.town||id==='fast')&&trouble>.5&&i<B/2,{root,low,ch}=voicing(c,s.key,sad),flat=m=>sad?darken(m,s.key,root):m;
  const winter=s.town&&(snow>.5||season==='Winter'),rest=p.rest&&i>=p.rest[0]&&i<p.rest[1],k=s.vol,far=zoom>=.7,[lead,lv]=LEAD[p.lead],lull=id==='night'?.75:1;
  if(!rest)for(const[q,m0,d]of mel){const m=flat(m0),x=t+q*b+(Math.random()-.5)*.012,v=(.17+Math.random()*.03)*k*lv*lull;
    if(winter)bells(m+12,x,v*.62);else lead(m,x,v,d*b);
    if(p.harm&&s.strong.includes(q)&&!winter){const h=[...ch,...ch.map(y=>y+12)].filter(y=>y<=m-3).pop();if(h)(p.lead==='kalimba'||p.lead==='pluck'?pluck:felt)(h,x,v*.42,d*b)}}
  if(p.spark&&i%4===3)kalimba(ch[2]+12,t+b*s.beats/2,.07*k);
  for(const[q,x]of s.bass)bass(low[x],t+q*b,(q?.15:.24)*k*(s.bass.length>2?.85:1));
  if(!far&&!(p.thin&&!rest))for(const[q,x]of s.comp)(s.inst==='felt'?felt:pluck)(ch[x],t+q*b,(s.inst==='felt'?.05:q===1?.085:.08)*k,b);
  if(p.pad||rest||zoom>.35)pad(ch,t,len,(far?.036:.024)*k);
  if(!far&&!winter)for(const q of s.tick)tick(t+q*b,.028*k);
  return len}
// ---------- the world: birds, crickets, wind, river ----------
let wind,river;function ambient(){
  const loop=(f,v,q)=>{const n=A.sampleRate*4,b=A.createBuffer(1,n,A.sampleRate),d=b.getChannelData(0);let y=0;for(let i=0;i<n;i++){y=y*.97+(Math.random()*2-1)*.03;d[i]=y*6*Math.min(1,i/9000,(n-i)/9000)}const s=A.createBufferSource(),l=A.createBiquadFilter(),g=A.createGain();s.buffer=b;s.loop=true;l.type='bandpass';l.frequency.value=f;l.Q.value=q;g.gain.value=v;s.connect(l).connect(g).connect(sfx);s.start();return g};
  wind=loop(420,0,.8);river=loop(900,.0,.5);
  setInterval(()=>{if(!A||A.state!=='running'||!on.sfx||document.hidden)return;const t=A.currentTime;wind.gain.setTargetAtTime(mood.snow*.32+(mood.season==='Winter'?.09:0),t,1.5);river.gain.setTargetAtTime(.02+mood.zoom*.05,t,1.5);
    if(mood.zoom<.6){if(mood.night<.3&&mood.season!=='Winter'&&Math.random()<.35){const f=2300+Math.random()*1500,k=2+Math.random()*3|0;for(let i=0;i<k;i++){const o=osc('sine',f,t+i*.13,.09,.018,sfx,.01);o.frequency.setValueAtTime(f,t+i*.13);o.frequency.exponentialRampToValueAtTime(f*(1.25-.5*Math.random()),t+i*.13+.08)}}
      if(mood.night>.7&&mood.season!=='Winter'&&Math.random()<.6)for(let i=0;i<5;i++)osc('sine',4300,t+i*.055,.035,.008,sfx)}},900)}
// ---------- one-off sounds ----------
let last={};const FX={
 paper:t=>noise(t,.13,'bandpass',1400,4200,.2,sfx,.8),flip:t=>{noise(t,.22,'bandpass',700,3600,.24,sfx,.7);noise(t+.2,.05,'lowpass',900,300,.3,sfx)},pop:t=>{const o=osc('sine',300,t,.12,.22,sfx);o.frequency.exponentialRampToValueAtTime(720,t+.09)},
 coin:t=>{osc('sine',1568,t,.18,.07,sfx);osc('sine',2093,t+.06,.32,.07,sfx)},spend:t=>{osc('sine',880,t,.12,.045,sfx);osc('sine',659,t+.06,.18,.045,sfx)},step:t=>noise(t,.035,'lowpass',620,260,.13,sfx),
 bell:t=>{osc('sine',1319,t,.7,.07,sfx);osc('sine',1047,t+.16,.8,.06,sfx)},click:t=>noise(t,.03,'bandpass',2600,1800,.16,sfx,2),stamp:t=>{noise(t,.09,'lowpass',420,120,.75,sfx);noise(t,.03,'highpass',2500,3500,.1,sfx)},
 horn:t=>{osc('triangle',392,t,.28,.1,sfx,.02);osc('triangle',494,t,.28,.1,sfx,.02)},good:t=>[67,71,74,79].forEach((m,i)=>osc('sine',mtof(m+5),t+i*.08,.5,.07,sfx)),bad:t=>[67,63,60].forEach((m,i)=>osc('triangle',mtof(m),t+i*.13,.45,.07,sfx)),
 gong:t=>{osc('sine',196,t,2.4,.17,sfx,.01);osc('sine',294.5,t,1.7,.07,sfx);osc('sine',531,t,.9,.04,sfx)},cheer:t=>{for(let i=0;i<16;i++)noise(t+Math.random()*.9,.05,'bandpass',900+Math.random()*1200,1500,.1,sfx,2)},bark:t=>{for(const d of[0,.17]){const o=osc('sawtooth',420,t+d,.09,.07,sfx);o.frequency.exponentialRampToValueAtTime(210,t+d+.08)}},
 coo:t=>{const o=osc('sine',430,t,.35,.07,sfx,.04);o.frequency.linearRampToValueAtTime(520,t+.12);o.frequency.linearRampToValueAtTime(400,t+.33)},splash:t=>noise(t,.4,'bandpass',2600,700,.18,sfx,.6),hello:t=>{const f=mtof(69+Math.random()*7);const o=osc('triangle',f,t,.11,.08,sfx,.01);o.frequency.exponentialRampToValueAtTime(f*1.35,t+.1);osc('triangle',f*1.2,t+.13,.14,.08,sfx,.01)}
};
export const sound={start,on,get ready(){return !!A&&A.state==='running'},
  play(k,gap=.05){if(!A||A.state!=='running'||!on.sfx||document.hidden)return;const t=A.currentTime;if(t-(last[k]||-9)<gap)return;last[k]=t;FX[k](t+.005)},
  mood(m){Object.assign(mood,m)},
  set(k,v){on[k]=v;try{localStorage.setItem('common-hours-sound',JSON.stringify(on))}catch(e){}if(v)start();if(A)(k==='music'?music:sfx).gain.setTargetAtTime(v?(k==='music'?.7:.8):0,A.currentTime,k==='music'?.03:.12);if(k==='music'&&!v)silence()},
  // Where the player is: {where:'title'|'meeting'|'street'|'ending', chapter, fast}. The song follows at the next bar line.
  scene(s){scene=s||{}},
  get now(){const n=at[song]||0;return song&&{song,bar:Math.max(0,n-1)%SONGS[song].bars.length+1,verse:Math.floor(Math.max(0,n-1)/SONGS[song].bars.length)+1}},
  // For the listening page: start the song for this scene again at once, from the top of a verse.
  seek(verse=0){silence();const id=songFor(scene,mood);at[id]=verse*SONGS[id].bars.length},
  volume(v){on.vol=v;try{localStorage.setItem('common-hours-sound',JSON.stringify(on))}catch(e){}if(on.music||on.sfx)start();if(A)out.gain.setTargetAtTime(loud(),A.currentTime,.05)},
  sleep(v){if(A)(v?A.suspend():A.resume())?.catch(()=>{})}, // both can be refused while the page is closing
  // For checking: play a song into a buffer instead of the speakers. sc is a scene, and sc.from the bar to begin at.
  async render(sec,m,sc={}){const live=[A,music,room,bus,mood];let job;try{A=new OfflineAudioContext(2,44100*sec,44100);music=A.createGain();music.gain.value=.7;music.connect(A.destination);room=makeRoom();bus=newBus();mood={night:0,season:'Autumn',zoom:0,trouble:0,snow:0,...m};
    const id=songFor(sc,mood);for(let t=.05,n=sc.from||0;t<sec;n++)t+=bar(id,t,n);job=A.startRendering()}finally{[A,music,room,bus,mood]=live}return job}};
