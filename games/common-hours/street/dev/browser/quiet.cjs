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
