// The main flow in Safari's engine (webkit) and in Firefox, clicking the real buttons. Three pages at once. OUT=folder for pictures.
const {webkit,firefox}=require('playwright');const quiet=require('./quiet.cjs'),M=require('./meet.cjs');
const U='file://'+require('path').resolve(__dirname,'../../index.html'),OUT=process.env.OUT||'/tmp';
const errs=[];let bad=0;
// The Firefox that matches the installed Playwright does not start on every macOS. Then use the newest one already downloaded (FIREFOX=path to choose).
async function open(engine){
 if(engine!==firefox)return quiet(engine);
 if(!process.env.FIREFOX){try{return await quiet(engine,{timeout:30000})}catch(e){console.log('note: the matching Firefox did not start, trying a newer download')}}
 const fs=require('fs'),root=require('path').resolve(firefox.executablePath(),'../../../../../..');
 const newest=fs.readdirSync(root).filter(d=>/^firefox-\d+$/.test(d)).sort((a,b)=>b.slice(8)-a.slice(8))[0];
 return quiet(engine,{timeout:60000,executablePath:process.env.FIREFOX||firefox.executablePath().replace(/firefox-\d+/,newest)});
}
async function run(engine,n,w,h,touch){
 let b;const ok=(k,v)=>{console.log(v?'PASS':'FAIL',n,k);if(!v)bad++};
 let step='launch';
 try{
  b=await open(engine);
  const p=await b.newPage({viewport:{width:w,height:h},hasTouch:touch,...(touch?{isMobile:true}:{})});
  p.setDefaultTimeout(60000);
  p.on('pageerror',e=>errs.push(n+' '+e.message+' '+((e.stack||'').split('\n')[1]||'')));
  p.on('console',m=>m.type()==='error'&&errs.push(`${n} [${step}] ${m.text().slice(0,200)} ${m.location().url.split('/').pop()}:${m.location().lineNumber}`));
  const press=l=>touch?l.tap():l.click(), at=(x,y)=>touch?p.touchscreen.tap(x,y):p.mouse.click(x,y);
  const phase=()=>p.evaluate('town.game.phase'), shot=k=>p.screenshot({path:`${OUT}/E-${n}-${k}.png`});
  const main=()=>p.locator('#sheet .primary').last();
  step='open';await p.goto(U);await p.waitForFunction('window.town');await p.waitForTimeout(2000);ok('opens',await p.isVisible('#sheet'));await shot('0-menu');
  step='start chapter 1';const book=p.locator('#sheet .book');await press(await book.count()?book.first():p.locator('#sheet .primary').first());await p.waitForTimeout(900);await press(main());
  await p.waitForFunction("town.game.phase==='meeting'");await p.waitForTimeout(900);ok('chapter starts at a meeting',true);await shot('1-meeting');
  step='choose';const card=async k=>{for(let i=0;i<6&&await p.getAttribute('#sheet','data-step')!==k;i++)await press(main())},days=async()=>{for(let i=0;i<8&&await phase()==='meeting';i++)await press(main())};await card('decide');const opt=p.locator('#sheet .opt');if(await opt.count()){const o=opt.nth(Math.min(1,await opt.count()-1));await press(o);ok('choice pressed',await o.getAttribute('aria-pressed')==='true')}else ok('a choice is offered',false);
  await card('guess');const guess=p.locator('#sheet .guess button,#sheet .nudge');ok('a guess is offered',await guess.count()>1);await press(guess.nth(1));
  step='play a season';await days();await p.waitForFunction("town.game.phase==='play'");await p.waitForTimeout(1500);ok('playing',true);await shot('2-play');
  step='tap a person';await press(p.locator('#cast button').first());await p.waitForTimeout(1200);ok('face in the bar opens a card',await p.isVisible('#card'));await shot('3-card');await press(p.locator('#card .close'));
  step='pause';await press(p.locator('#pause'));await p.waitForTimeout(800);const c=await p.evaluate('town.clock');await p.waitForTimeout(900);ok('pause holds the clock',c===await p.evaluate('town.clock'));
  step='tap a person in the street';
  const find=()=>p.evaluate(()=>{for(const q of town.people){if(q.hidden||q.inside||!q.g.visible)continue;const a=town.px(q.pos.x,q.pos.y+q.h/2,q.pos.z),e=document.elementFromPoint(a[0],a[1]);if(e&&e.tagName==='CANVAS'&&e.parentElement===document.body)return[a[0],a[1],q.id]}});
  let who=await find();for(const z of['.45','1']){if(who||!await p.locator(`[data-z="${z}"]`).count())break;await press(p.locator(`[data-z="${z}"]`));await p.waitForTimeout(2500);who=await find()}
  // the camera eases for a while after a card closes; tap only once the person has stopped moving on screen
  for(let i=0;who&&i<10;i++){await p.waitForTimeout(700);const next=await find(),still=next&&next[2]===who[2]&&Math.hypot(next[0]-who[0],next[1]-who[1])<2;who=next;if(still)break}
  if(who){await at(who[0],who[1]);await p.waitForTimeout(800);ok('tap on '+who[2]+' opens a card',await p.isVisible('#card'));if(await p.isVisible('#card .close'))await press(p.locator('#card .close'))}else console.log('SKIP',n,'nobody in view to tap');
  step='carry on playing';await press(p.locator('#pause'));const c2=await p.evaluate('town.clock');await p.waitForTimeout(1500);ok('clock runs again',c2!==await p.evaluate('town.clock'));
  step='next meeting';await press(p.locator('#next'));await p.waitForFunction("town.game.phase==='meeting'",null,{timeout:120000});await p.waitForTimeout(1500);ok('reaches the next meeting',true);await shot('4-next');
  ok('no sideways scroll',await p.evaluate('document.documentElement.scrollWidth<=innerWidth'));
  step='reload';const state=()=>p.evaluate("[town.game.ch.id,town.game.phase,town.game.meet,town.S.t].join()"),before=await state();
  await p.reload();await p.waitForFunction('window.town');await p.waitForTimeout(1200);await press(p.locator('#sheet .primary').first());await p.waitForTimeout(1200);const after=await state();ok(`reload and carry on (${before} / ${after})`,before===after);
  step='finish the chapter';let meets=0;
  while(await phase()!=='end'){if(await phase()!=='meeting')throw new Error('phase '+await phase());if(++meets>40)throw new Error('over 40 meetings');
   await days();await p.evaluate(()=>{let i=0;while(town.game.phase==='play'&&i++<40000)town.advance()});await p.waitForTimeout(150)}
  ok('chapter finishes',true);
  step='closing table';await M.account(p,180000);await p.waitForSelector('#sheet .alts tr',{state:'attached',timeout:180000});await p.waitForFunction(()=>!document.querySelector('#sheet .adding'),null,{timeout:180000});
  await p.locator('#sheet .alts').first().scrollIntoViewIfNeeded();ok('closing table',await p.locator('#sheet .alts tr').count()>1);await shot('5-table');
 }catch(e){ok(`${step}: ${e.message.split('\n')[0]}`,false)}
 if(b)await b.close();
}
(async()=>{await quiet.turns(null,[()=>run(webkit,'webkit-phone',390,844,true),()=>run(webkit,'webkit-desk',1280,800,false),()=>run(firefox,'firefox-desk',1280,800,false)]);
console.log('errors',errs);process.exit(bad||errs.length?1:0)})();
