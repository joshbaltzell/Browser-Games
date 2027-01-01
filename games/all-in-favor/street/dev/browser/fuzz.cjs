// Random taps, drags, zooms, follows and skips in several chapters at once. Prints every page error with its stack. SECS=45
const {chromium}=require('playwright');const quiet=require('./quiet.cjs');const U='file://'+require('path').resolve(__dirname,'../../index.html');
(async()=>{const b=await quiet(chromium,{args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});const errs={};
await quiet.turns(b,['years','winter','older','center'].map((ch,i)=>async()=>{const p=await b.newPage({viewport:i%2?{width:390,height:844}:{width:1280,height:800}});p.on('pageerror',e=>{const k=e.message+(e.stack||'').split('\n').slice(1,4).join(' ');errs[k]=(errs[k]||0)+1});
 await p.goto(U+'?ch='+ch+'&day=2.3');await p.waitForFunction('window.town');const end=Date.now()+1000*(process.env.SECS||45),R=n=>Math.random()*n|0;let n=0;
 while(Date.now()<end){n++;const v=p.viewportSize(),r=R(12);try{
  if(r<4)await p.mouse.click(R(v.width),80+R(v.height-200),{timeout:900});
  else if(r===4){await p.mouse.move(R(v.width),300);await p.mouse.down();await p.mouse.move(R(v.width),320,{steps:4});await p.mouse.up()}
  else if(r===5)await p.mouse.wheel(0,R(900)-450);
  else if(r===6)await p.locator('[data-z]').nth(R(4)).click({timeout:500});
  else if(r===7)await p.locator('#cast button').nth(R(10)).click({timeout:500});
  else if(r===8)await p.locator('#next').click({timeout:500});
  else if(r===9)await p.evaluate(()=>{const S=town.S;for(const q of S.people)q.energy=Math.random()});
  else await p.locator('#sheet .primary').first().click({timeout:300})}catch{}
  await p.waitForTimeout(60+R(300))}
 console.log(ch,'actions',n,'ended',await p.evaluate("town.game.phase+' day '+(town.S.t/1440|0)"))}));
if(Object.keys(errs).length)process.exitCode=1;
console.log(Object.keys(errs).length?'FAIL':'PASS no page errors',errs);await b.close()})()
