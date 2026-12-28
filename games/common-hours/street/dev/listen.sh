#!/bin/sh
# Makes dev/listen.html, one file for hearing every song. Open it with a double-click. Run this again after changing src/songs.mjs or src/sound.js.
cd "$(dirname "$0")" || exit 1
JS=$(mktemp) && trap 'rm -f "$JS"' EXIT
../../../gyms-of-war/node_modules/.bin/esbuild --bundle --minify --format=iife --log-level=warning >"$JS" <<'CODE' || exit 1
import {sound} from '../src/sound.js';import {SONGS} from '../src/songs.mjs';
const LIST=[
 ['title','The title screen.',{where:'title'}],
 ['meeting','Town meetings, while you read and choose.',{where:'meeting'}],
 ['play','The street, in chapters about kids and care: Nora’s Saturdays, Kit is nine, The rainbow door.',{where:'street',chapter:'nora'}],
 ['work','The street, in chapters about work and money: Payday, The long quiet, The last guests.',{where:'street',chapter:'slump'}],
 ['homes','The street, in chapters about homes and neighbors: A hard winter, The rent letter, Seventy-nine stairs. This is the tune the game already had.',{where:'street',chapter:'rent'}],
 ['years','The street, in Fifteen years.',{where:'street',chapter:'years'}],
 ['fast','Fast forward, in any chapter.',{where:'street',chapter:'nora',fast:true}],
 ['night','The street after dark, in any chapter, when you are close enough to see people.',{where:'street',chapter:'nora'}],
 ['ending','The account at the end of a chapter.',{where:'ending'}]];
const $=q=>document.querySelector(q),mood={night:0,winter:0,trouble:0};let now=null,verse=0;
Storage.prototype.setItem=()=>{}; // never change the game's own sound settings
Object.assign(sound.on,{music:false,sfx:false,vol:'full'});
const feel=()=>sound.mood({night:mood.night||now==='night'?1:0,season:mood.winter?'Winter':'Autumn',snow:mood.winter,trouble:mood.trouble,zoom:0});
const box=$('#songs');for(const[id,text]of LIST){const s=SONGS[id],d=document.createElement('div');d.className='song';d.id='s-'+id;d.innerHTML=`<button class="play" aria-pressed="false"><i></i></button><div><h2></h2><p></p><small></small></div>`;d.querySelector('h2').textContent=s.name;d.querySelector('p').textContent=text;d.querySelector('button').onclick=()=>tap(id);box.append(d)}
function tap(id){if(now===id){now=null;sound.set('music',false);return draw()}const blend=$('#blend').checked&&now;now=id;verse=0;feel();sound.scene(LIST.find(x=>x[0]===id)[2]);if(!blend)sound.seek(0);sound.set('music',true);draw()}
for(const b of document.querySelectorAll('[data-mood]'))b.onclick=()=>{const k=b.dataset.mood;if(k==='day'||k==='dark')mood.night=k==='dark'?1:0;else mood[k]=mood[k]?0:1;feel();draw()};
$('#next').onclick=()=>{if(!now)return;const p=sound.now;verse=((p?p.verse:1))%SONGS[p?p.song:now].verses.length;sound.seek(verse);draw()};
function draw(){for(const[id]of LIST){const on=now===id,d=$('#s-'+id),b=d.querySelector('button');d.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',(on?'Stop ':'Play ')+SONGS[id].name)}
 for(const b of document.querySelectorAll('[data-mood]')){const k=b.dataset.mood;b.setAttribute('aria-pressed',k==='day'?!mood.night:k==='dark'?!!mood.night:!!mood[k])}$('#next').disabled=!now;tell()}
function tell(){const p=now&&sound.now;for(const[id]of LIST){const m=$('#s-'+id+' small'),s=p&&SONGS[p.song];m.textContent=now===id&&s?p.song!==id?`Now: ${s.name}, bar ${p.bar} of ${s.bars.length}`:`Verse ${(p.verse-1)%s.verses.length+1} of ${s.verses.length}, bar ${p.bar} of ${s.bars.length}`:''}}
setInterval(tell,250);document.addEventListener('visibilitychange',()=>sound.sleep(document.hidden));draw();
CODE
{ cat <<'HTML'
<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Common Hours: the songs</title>
<style>*{box-sizing:border-box}body{margin:0;background:#f3e8cf;color:#3a2a20;font:17px/1.4 'Avenir Next',Avenir,system-ui,sans-serif}main{max-width:640px;margin:auto;padding:20px 16px 170px}h1{font-size:28px;margin:0 0 4px}h1+p{margin:0 0 16px}
.song{display:flex;gap:14px;align-items:flex-start;background:#fffaf0;border:2px solid #0000;border-radius:14px;padding:12px;margin:0 0 10px}.song.on{border-color:#2f6b57}h2{font-size:19px;margin:0}.song p{margin:2px 0 0}small{display:block;min-height:20px;font-size:14px;line-height:20px;color:#2f6b57;font-weight:600}
button{font:inherit;font-weight:700;color:inherit;cursor:pointer;border:0}button:focus-visible{outline:3px solid #c9503a;outline-offset:2px}.play{flex:none;width:64px;height:64px;border-radius:50%;background:#2f6b57;display:grid;place-items:center}.play i{width:0;height:0;border:13px solid #0000;border-left:20px solid #fffaf0;border-right:0;margin-left:5px}.on .play{background:#c9503a}.on .play i{width:22px;height:22px;border:0;background:#fffaf0;margin:0;border-radius:3px}
#bar{position:fixed;inset:auto 0 0;background:#fffaf0;border-top:2px solid #d9c9a3;padding:10px 12px calc(10px + env(safe-area-inset-bottom))}#bar>div{max-width:640px;margin:auto;display:flex;flex-wrap:wrap;gap:8px;align-items:center}#bar button{min-height:44px;padding:0 14px;border-radius:22px;background:#f3e8cf}#bar [aria-pressed=true]{background:#2f6b57;color:#fffaf0}#bar button:disabled{opacity:.45}label{display:flex;gap:8px;align-items:center;font-size:15px;min-height:32px}input{width:20px;height:20px}</style></head>
<body><main><h1>The songs of Common Hours</h1><p>Press a button to hear a song. Each one plays a little differently every time through. “Next verse” skips ahead. Night turns any street song into the lullaby. Winter and Hard times change only the songs you hear on the street (and Hard times also changes fast forward).</p><div id="songs"></div></main>
<div id="bar"><div><button data-mood="day">Day</button><button data-mood="dark">Night</button><button data-mood="winter">Winter</button><button data-mood="trouble">Hard times</button><button id="next">Next verse</button><label><input type="checkbox" id="blend">Change songs the way the game does: finish the bar, then blend</label></div></div>
<script>
HTML
sed 's#</script#<\\/script#g' "$JS"; echo '</script></body></html>'; } >listen.html && ls -la listen.html
