// Checks the songs. node dev/songs.mjs          the tunes on paper, 30 s of each song, then the player
//                   node dev/songs.mjs --paper  the tunes on paper only, no browser
//                   node dev/songs.mjs --full   also every verse of every song, and winter, hard times and the map view
// The browser is one silent page with no game in it, at low priority.
import {createRequire} from 'module';import {execFileSync} from 'child_process';import os from 'os';import path from 'path';import {fileURLToPath} from 'url';
import {SONGS,chord,songFor,darken} from '../src/songs.mjs';
const here=path.dirname(fileURLToPath(import.meta.url)),arg=x=>process.argv.includes(x);let bad=0;const ok=(n,v,x='')=>{if(!v)bad++;console.log((v?'ok   ':'FAIL ')+n+(x!==''?'  '+x:''))};
const NAMES='C C# D Eb E F F# G Ab A Bb B'.split(' '),nm=m=>NAMES[m%12]+(Math.floor(m/12)-1);
// Strong-beat notes that lean on the chord on purpose: song, bar.
const MEANT={homes:{6:'A leans on Em and falls to B',14:'the same bar again',30:'the same bar again'}};
const list=Object.values(SONGS);
for(const s of list){
  const n=s.bars.length,sec=n*s.beats/s.bpm*60,ms=s.bars.flatMap(b=>b.mel.map(x=>x[1]));
  ok(s.id+': whole bars',s.bars.every(b=>b.len===s.beats)&&n%4===0,n+' bars');
  ok(s.id+': one time through is at least 40 s',sec>=40,sec.toFixed(0)+' s, '+s.verses.length+' verses, '+(sec*s.verses.length/60).toFixed(1)+' min before it repeats exactly');
  ok(s.id+': notes in range',Math.min(...ms)>=60&&Math.max(...ms)<=84,nm(Math.min(...ms))+' to '+nm(Math.max(...ms)));
  const off=[],leans=[];s.bars.forEach((b,i)=>{const t=chord(b.c).tones;for(const[q,m]of b.mel)if(s.strong.includes(q)&&!t.includes(m%12))(MEANT[s.id]?.[i+1]?leans:off).push(`bar ${i+1} ${nm(m)} on ${b.c}`)});
  ok(s.id+': strong beats fit the chord',!off.length,[...off,...leans.map(x=>x+' (meant)')].join(', '));
  const dark=s.bars.slice(0,n/2).flatMap(b=>{const{root,tones}=chord(b.c),d=tones.map(p=>(darken(p,s.key,root)+12)%12);return b.mel.filter(([q,m])=>s.strong.includes(q)&&tones.includes(m%12)&&!d.includes(darken(m,s.key,root)%12))});
  ok(s.id+': still fits in hard times',!dark.length);
}
// The longest run of notes two songs share, by steps and lengths, in any key. A short borrowed motif is fine.
const run=s=>s.bars.flatMap(b=>b.mel).map(([,m,d],i,a)=>i?(m-a[i-1][1])+':'+(d/s.beats).toFixed(2):'x').slice(1);
let most=[0];for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){const a=run(list[i]),b=run(list[j]);let k=0;for(let x=0;x<a.length;x++)for(let y=0;y<b.length;y++){let l=0;while(a[x+l]&&a[x+l]===b[y+l])l++;k=Math.max(k,l)}if(k>=8)ok(`${list[i].id} and ${list[j].id} are different tunes`,false,k+1+' notes the same');if(k>most[0])most=[k,list[i].id,list[j].id]}
ok('no two songs share a melody',most[0]<8,`longest shared run: ${most[0]+1} notes, ${most[1]} and ${most[2]}`);
const want={nora:'play',older:'play',center:'play',payday:'work',slump:'work',closing:'work',winter:'homes',rent:'homes',elder:'homes',years:'years'};
ok('every chapter has its song',Object.entries(want).every(([c,s])=>songFor({where:'street',chapter:c})===s&&songFor({where:'street',chapter:c,fast:true})==='fast'&&songFor({where:'street',chapter:c},{night:1})==='night'));

if(!arg('--paper')){
  os.setPriority(19); // the browser inherits this
  const need=createRequire(process.env.NODE_PATH?path.join(process.env.NODE_PATH,'x.js'):os.homedir()+'/.npm/_npx/5e2e484947874241/node_modules/x.js'),{chromium}=need('playwright'),quiet=createRequire(import.meta.url)('./browser/quiet.cjs');
  const code=execFileSync(path.join(here,'../../../gyms-of-war/node_modules/.bin/esbuild'),['--bundle','--format=iife','--log-level=warning'],{cwd:here,input:"import {sound} from '../src/sound.js';import {SONGS} from '../src/songs.mjs';window.sound=sound;window.SONGS=SONGS"}).toString();
  const b=await quiet(chromium,{args:['--autoplay-policy=no-user-gesture-required']});
  try{
    const p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
    await p.addInitScript(()=>{ // note every oscillator's start and stop, and listen in on what would reach the speakers
      window.osc=[];const O=OscillatorNode.prototype;for(const k of['start','stop']){const f=AudioScheduledSourceNode.prototype[k];O[k]=function(t=0){if(k==='start')osc.push(this.rec=[t,1e9]);else if(this.rec)this.rec[1]=t;return f.call(this,t)}}
      const c=AudioNode.prototype.connect;AudioNode.prototype.connect=function(d,...a){if(d instanceof AudioDestinationNode&&!(this.context instanceof OfflineAudioContext)){window.live=this.context;window.ear=this.context.createAnalyser();ear.fftSize=2048;c.call(this,ear)}return c.call(this,d,...a)};
      window.busiest=()=>{const e=osc.flatMap(([a,b])=>[[a,1],[b,-1]]).sort((x,y)=>x[0]-y[0]||x[1]-y[1]);let n=0,m=0;for(const[,d]of e)m=Math.max(m,n+=d);osc.length=0;return m};
      // Loudness the way broadcasters measure it (BS.1770 K-weighting, no gate), at 44.1 kHz.
      window.measure=r=>{const f=(x,[b0,b1,b2,a1,a2])=>{let x1=0,x2=0,y1=0,y2=0;return x.map(v=>{const y=b0*v+b1*x1+b2*x2-a1*y1-a2*y2;x2=x1;x1=v;y2=y1;y1=y;return y})};let sum=0,peak=0,hush=0,gap=0;const L=r.getChannelData(0),R=r.getChannelData(1),w=4410;
        for(const d of[L,R]){for(const v of d)peak=Math.max(peak,Math.abs(v));const k=f(f(d,[1.5308412,-2.6509800,1.1690790,-1.6636551,.7125954]),[1,-2,1,-1.9891697,.9891990]);let q=0;for(const v of k)q+=v*v;sum+=q/k.length}
        for(let i=0;i+w<L.length;i+=w){let q=0;for(let j=i;j<i+w;j++)q+=L[j]*L[j]+R[j]*R[j];if(Math.sqrt(q/w/2)<.0015){hush+=.1;gap=Math.max(gap,hush)}else hush=0}
        return{peak,gap,loud:-.691+10*Math.log10(sum)}}});
    await p.goto('about:blank');await p.addScriptTag({content:code});
    const hear=(sec,m,sc)=>p.evaluate(async([sec,m,sc])=>{osc.length=0;const r=await sound.render(sec,m,sc);return{...measure(r),n:busiest()}},[sec,m,sc]);
    const scene={title:[{where:'title'}],meeting:[{where:'meeting'}],ending:[{where:'ending'}],play:[{where:'street',chapter:'nora'}],work:[{where:'street',chapter:'slump'}],homes:[{where:'street',chapter:'rent'}],years:[{where:'street',chapter:'years'}],fast:[{where:'street',chapter:'nora',fast:true}],night:[{where:'street',chapter:'nora'},{night:1}]};
    const line=r=>`peak ${r.peak.toFixed(2)}, loudness ${r.loud.toFixed(1)}, longest quiet ${r.gap.toFixed(1)} s, at most ${r.n} oscillators`;
    const WALTZ=26; // the one waltz the game had before, at its busiest, counted the same way
    const all=[];for(const s of list){const[sc,m]=scene[s.id],r=await hear(30,m||{},sc);all.push(r.loud);ok(s.id+': 30 s',r.peak<1&&r.gap<=3&&r.n<=WALTZ&&r.peak>.02,line(r))}
    ok('all songs within 3 dB',Math.max(...all)-Math.min(...all)<=3,(Math.max(...all)-Math.min(...all)).toFixed(1)+' dB apart');
    if(arg('--full'))for(const s of list){const[sc,m]=scene[s.id],B=s.bars.length,sec=Math.ceil(B*s.beats/s.bpm*60);
      for(let v=0;v<s.verses.length;v++){const r=await hear(sec,m||{},{...sc,from:v*B});ok(`${s.id} verse ${v+1}`,r.peak<1&&r.gap<=3&&r.n<=WALTZ&&Math.abs(r.loud-all[0])<4.5,line(r))}
      if(s.town)for(const[k,x]of Object.entries({winter:{season:'Winter',snow:1},trouble:{trouble:1},map:{zoom:1}})){if(k==='map'&&s.id==='night')continue;const r=await hear(30,{...m,...x},sc);ok(`${s.id} ${k}`,r.peak<1&&r.gap<=3&&r.n<=WALTZ&&Math.abs(r.loud-all[0])<6,line(r))}}
    // The player, in real time.
    const wait=ms=>p.waitForTimeout(ms),go=s=>p.evaluate(s=>sound.scene(s),s),song=()=>p.evaluate(()=>sound.now?.song),until=async(s,ms=9000)=>{for(let i=0;i<ms/100;i++){if(await song()===s)return true;await wait(100)}return false};
    const level=()=>p.evaluate(()=>{const x=new Float32Array(2048);ear.getFloatTimeDomainData(x);return Math.max(...x.map(Math.abs))});
    const street={where:'street',chapter:'nora',fast:false},fast={...street,fast:true};
    await go({where:'title'});await p.evaluate(()=>{sound.on.sfx=false;sound.start()});ok('player: the title song starts',await until('title',2000));await wait(1500);ok('player: it makes a sound',await level()>.005,(await level()).toFixed(3));
    const n0=await p.evaluate(()=>osc.length);for(let i=0;i<40;i++)await go({where:'title'});ok('player: the same scene again does nothing',await p.evaluate(()=>osc.length)-n0<40&&(await p.evaluate(()=>sound.now)).song==='title');
    await go(street);ok('player: the street song follows',await until('play'));await wait(6500);
    let seen=new Set;for(let i=0;i<8;i++){await go(i%2?street:fast);for(let j=0;j<4;j++){await wait(120);seen.add(await song())}}await go(street);await wait(2200);seen.add(await song());ok('player: quick taps on fast forward change nothing',seen.size===1&&seen.has('play'),[...seen].join());
    const before=await p.evaluate(()=>sound.now.bar);await go(fast);ok('player: holding fast forward changes the song',await until('fast'));await wait(1500);await go(street);ok('player: and back',await until('play'));const after=await p.evaluate(()=>sound.now.bar);ok('player: the street song picks up where it left off',after>=before-4&&after<=before+6&&after>1,`bar ${before}, then ${after}`);
    await p.evaluate(()=>sound.set('music',false));await wait(220);const l=await level(),o1=await p.evaluate(()=>osc.length);await wait(1500);ok('player: music off is silent in 0.2 s',l<.002&&await level()<.002,l.toFixed(5));ok('player: no notes planned while off',await p.evaluate(()=>osc.length)===o1);
    await go({where:'meeting',chapter:'nora',fast:false});await wait(300);ok('player: still none after a scene change',await p.evaluate(()=>osc.length)===o1);
    await p.evaluate(()=>sound.set('music',true));ok('player: music on plays the right song',await until('meeting',800));await wait(700);ok('player: and it can be heard',await level()>.003);
    await p.evaluate(()=>sound.sleep(true));await wait(400);const o2=await p.evaluate(()=>osc.length);await wait(500);ok('player: asleep, nothing is planned',await p.evaluate(()=>osc.length)===o2);
    ok('no page errors',!errs.length,errs.join(' / '));
  }finally{await b.close()}
}
console.log(bad?`${bad} FAILED`:'ALL PASS');process.exitCode=bad?1:0;
