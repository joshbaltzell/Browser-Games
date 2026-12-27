// All music and sound is made here, as it plays. No recordings, so nothing to license or download.
let A,out,music,sfx,room,on={music:true,sfx:true,vol:'full'};const LOUD={quiet:.3,medium:.6,full:1},loud=()=>.85*(LOUD[on.vol]||1);try{Object.assign(on,JSON.parse(localStorage.getItem('common-hours-sound')||'{}'))}catch(e){}
let mood={night:0,season:'Autumn',zoom:0,trouble:0,snow:0},timer,beat=0,next=0;
const mtof=m=>440*2**((m-69)/12);
function start(){
  if(A){A.resume()?.catch(()=>{});return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;A=new C();
  const comp=A.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=3;out=A.createGain();out.gain.value=loud();out.connect(comp).connect(A.destination);
  music=A.createGain();sfx=A.createGain();music.gain.value=on.music?.7:0;sfx.gain.value=on.sfx?.8:0;music.connect(out);sfx.connect(out);
  // A small wooden room: decaying noise as an echo.
  const n=A.sampleRate*1.7,b=A.createBuffer(2,n,A.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**3.2}
  room=A.createConvolver();room.buffer=b;const wet=A.createGain();wet.gain.value=.22;room.connect(wet).connect(music);
  next=A.currentTime+.15;timer=setInterval(plan,60);ambient();
}
// ---------- instruments ----------
function env(g,t,a,peak,d){g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+d)}
function osc(type,f,t,d,peak,dest,a=.004){const o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.value=f;env(g,t,a,peak,d);o.connect(g).connect(dest);o.start(t);o.stop(t+d+.05);return o}
function kalimba(m,t,v=.2){const f=mtof(m);for(const d of[music,room]){osc('sine',f,t,1.5,v,d);osc('sine',f*3.01,t,.35,v*.22,d);osc('sine',f*5.4,t,.09,v*.16,d)}}
function bells(m,t,v=.12){const f=mtof(m);osc('sine',f,t,2.2,v,room);osc('sine',f*2.76,t,.9,v*.3,room);osc('sine',f,t,1.6,v*.7,music)}
function pluck(m,t,v=.13){const f=mtof(m),o=osc('triangle',f,t,.75,v,music);osc('sine',f*2,t,.3,v*.3,music);return o}
function bass(m,t,v=.24){osc('sine',mtof(m),t,1.1,v,music,.012);osc('triangle',mtof(m),t,.4,v*.25,music,.01)}
function pad(ms,t,d,v=.028){for(const m of ms)for(const x of[-4,4]){const o=A.createOscillator(),g=A.createGain(),f=A.createBiquadFilter();o.type='sawtooth';o.frequency.value=mtof(m);o.detune.value=x;f.type='lowpass';f.frequency.value=720;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+d*.4);g.gain.linearRampToValueAtTime(.0001,t+d*1.15);o.connect(f).connect(g);g.connect(music);g.connect(room);o.start(t);o.stop(t+d*1.2)}}
function noise(t,d,type,f0,f1,v,dest,q=1){const n=Math.ceil(A.sampleRate*d),b=A.createBuffer(1,n,A.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=Math.random()*2-1;const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=b;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);env(g,t,Math.min(.01,d/4),v,d);s.connect(f).connect(g).connect(dest);s.start(t)}
// ---------- the tune: a slow waltz in G, 32 bars, A A B A. Each bar is a chord and up to three melody notes [beat, note, beat, note...]. ----------
const CH={G:[43,[59,62,67]],Em:[40,[59,64,67]],C:[36,[60,64,67]],D:[38,[57,62,66]],Am:[45,[57,60,64]],Bm:[47,[59,62,66]],D7:[38,[60,62,66]],Gm:[43,[58,62,67]],Cm:[36,[60,63,67]],Eb:[39,[58,63,67]]};
const AA=[['G',[0,71,2,74]],['Em',[0,76,1.5,74,2,71]],['C',[0,72,2,76]],['D',[0,74]],['G',[0,71,1,69,2,67]],['Em',[0,69,2,71]],['Am',[0,72,1.5,71,2,69]],['D7',[0,69,2,66]]];
const A2=[...AA.slice(0,6),['Am',[0,69,1,72,2,69]],['G',[0,67]]];
const BB=[['C',[0,76,1,79,2,76]],['G',[0,74,2,71]],['Am',[0,72,1,76,2,72]],['Em',[0,71]],['C',[0,72,1,74,2,76]],['Bm',[0,78,2,74]],['Am',[0,76,1.5,74,2,72]],['D7',[0,74,2,69]]];
const SONG=[...AA,...A2,...BB,...A2],MIN={G:'Gm',Em:'Eb',C:'Cm',Am:'Cm',Bm:'Gm'};
function plan(){if(!A||A.state!=='running')return;while(next<A.currentTime+.35){bar(next,beat++);}}
function bar(t,n){
  const{night,season,zoom,trouble,snow}=mood,bpm=(night>.5?74:98)-(zoom>.6?8:0),b=60/bpm,sec=Math.floor(n/32),[c0,mel]=SONG[n%32],sad=trouble>.5&&n%32<16,c=sad&&MIN[c0]||c0,[root,ch]=CH[c],rest=sec%3===2&&n%32<8;next=t+b*3;if(!on.music)return;
  const flat=m=>sad?(m%12===11||m%12===4||m%12===9&&c!=='D'?m-1:m):m,lead=snow>.5||season==='Winter'?(m,q,v)=>bells(m+12,q,v*.62):night>.5?(m,q,v)=>bells(m,q,v*.7):kalimba;
  if(!rest)for(let i=0;i<mel.length;i+=2){if(night>.5&&i%4===2)continue;lead(flat(mel[i+1]),t+mel[i]*b+(Math.random()-.5)*.012,.17+Math.random()*.03)}
  if(sec%2===1&&n%4===3&&night<.5)kalimba(flat(ch[2])+12,t+b*1.5,.07);
  bass(root,t);if(zoom<.7){pluck(ch[0],t+b,.09);pluck(ch[1],t+b,.08);if(night<.5){pluck(ch[1],t+b*2,.08);pluck(ch[2],t+b*2,.08)}}
  if(zoom>.35||night>.5||rest)pad(ch,t,b*3,zoom>.7?.036:.024);
  if(night<.5&&zoom<.7&&season!=='Winter'){noise(t+b,.05,'highpass',5200,7000,.028,music);noise(t+b*2,.05,'highpass',5200,7000,.028,music)}
}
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
  set(k,v){on[k]=v;try{localStorage.setItem('common-hours-sound',JSON.stringify(on))}catch(e){}if(v)start();if(A)(k==='music'?music:sfx).gain.setTargetAtTime(v?(k==='music'?.7:.8):0,A.currentTime,.12)},
  volume(v){on.vol=v;try{localStorage.setItem('common-hours-sound',JSON.stringify(on))}catch(e){}if(on.music||on.sfx)start();if(A)out.gain.setTargetAtTime(loud(),A.currentTime,.05)},
  sleep(v){if(A)(v?A.suspend():A.resume())?.catch(()=>{})}, // both can be refused while the page is closing
  // For checking: play the tune into a file-like buffer instead of the speakers.
  async render(sec,m){const live=[A,out,music,sfx,room,next,beat,mood,on];A=new OfflineAudioContext(2,44100*sec,44100);music=A.createGain();music.gain.value=.7;sfx=A.createGain();music.connect(A.destination);sfx.connect(A.destination);const n=44100*1.7|0,b=A.createBuffer(2,n,44100);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**3.2}room=A.createConvolver();room.buffer=b;const w=A.createGain();w.gain.value=.22;room.connect(w).connect(music);on={music:true,sfx:true};mood={...mood,...m};next=.05;beat=0;while(next<sec)bar(next,beat++);const r=await A.startRendering();[A,out,music,sfx,room,next,beat,mood,on]=live;return r}};
