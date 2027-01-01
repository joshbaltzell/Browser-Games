// A check on an old build proves nothing, so stop if any source is newer than street.js. STALE=1 goes on anyway.
{const fs=require('fs'),path=require('path'),D=path.resolve(__dirname,'../..'),built=fs.statSync(D+'/street.js').mtimeMs,late=fs.readdirSync(D+'/src').filter(f=>f!=='worker.txt'&&fs.statSync(D+'/src/'+f).mtimeMs>built);if(late.length&&!process.env.STALE){console.error('FAIL old build: '+late.join(', ')+' changed after street.js. Run build.sh.');process.exit(1)}}
// Every test browser starts silent. Use quiet(engine,opts) in place of engine.launch(opts).
// WebKit has no mute switch, so its audio is sent through a gain of zero: the sound code still runs, nothing reaches the speakers.
const hush=()=>{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
 class Q extends C{constructor(...a){super(...a);const g=this.createGain();g.gain.value=0;g.connect(super.destination);Object.defineProperty(this,'destination',{value:g})}}
 window.AudioContext=window.webkitAudioContext=Q};
module.exports=async(engine,o={})=>{const k=engine.name();
 if(k==='chromium')o={...o,args:[...(o.args||[]),'--mute-audio']};
 if(k==='firefox')o={...o,firefoxUserPrefs:{...o.firefoxUserPrefs,'media.volume_scale':'0.0'}};
 const b=await engine.launch(o);
 if(k==='webkit'){const open=b.newPage.bind(b);b.newPage=async x=>{const p=await open(x);await p.addInitScript(hush);return p}}
 return b};

// Runs jobs one page at a time, because several 3D towns at once freeze a laptop. PAGES=3 runs three at once.
// With one at a time, pages a job leaves open are closed before the next one starts.
module.exports.turns=async(b,jobs)=>{const n=+process.env.PAGES||1,q=[...jobs];await Promise.all(Array.from({length:n},async()=>{while(q.length){await q.shift()();if(n===1&&b)for(const c of b.contexts())for(const p of c.pages())await p.close()}}))};
