// What the player set on the Settings page, kept apart from the saved game so that starting over does not lose it. Music, sounds and volume are kept by sound.js.
const KEY='common-hours-settings',own={still:null,big:false,why:false};try{const d=JSON.parse(localStorage.getItem(KEY)||'{}');if(typeof d.still==='boolean')own.still=d.still;own.big=d.big===true;own.why=d.why===true}catch(e){}
const device=window.matchMedia?.('(prefers-reduced-motion: reduce)');
export const settings={get still(){return own.still??!!device?.matches},get big(){return own.big},get why(){return own.why}, // why: the note behind the work number has been shown once.
  // still: less motion. It follows the device until the player chooses.
  set(k,v){own[k]=v;try{localStorage.setItem(KEY,JSON.stringify(own))}catch(e){}apply()}};
function apply(){document.body.classList.toggle('still',settings.still);document.body.classList.toggle('big',settings.big)}
device?.addEventListener?.('change',apply);apply();
