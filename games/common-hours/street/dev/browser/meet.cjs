// Walks the cards of a meeting the way a player does, pressing the real buttons. Shared by the scripts that play the game.
const step=p=>p.evaluate(()=>document.querySelector('#sheet').dataset.step||''),land=p=>p.evaluate(()=>document.querySelector('.veil')?.click()),next=async p=>{await land(p);await p.locator('#sheet .mgo .primary').click()},back=async p=>{await land(p);await p.locator('#sheet .mgo .more').click()};
// Turn the Gazette to page n, with its own button. Does nothing on any other card, or when both pages are out.
async function page(p,n){await land(p);if(await p.locator('.turn').count()&&!await p.locator('.mbody>.page'+n).count()){await p.locator('.turn').click();await p.waitForFunction(n=>document.querySelector('.mbody>.page'+n)&&!document.getAnimations().some(a=>a.effect.target?.closest?.('#sheet')),n)}}
// At the end the last issue comes first. This presses on to the account, and waits for it to be added up.
async function account(p,timeout=120000){if(await p.evaluate("town.game.phase==='end'")&&await step(p)==='news')await next(p);await p.waitForFunction(()=>!document.querySelector('.broadsheet')&&!document.querySelector('#sheet .adding'),null,{timeout})}
const ORDER=['wish','news','decide','pay','guess','handoff'];
// Go to a card, forwards or backwards. k: the program to open on the Decide card, when there is a list. False if this meeting has no such card.
async function to(p,card,k){for(let i=0;i<8;i++){const at=await step(p),d=ORDER.indexOf(card)-ORDER.indexOf(at),open=await p.evaluate(()=>document.querySelector('#sheet .program[data-k]')?.dataset.k||null),listed=open&&await p.innerText('#sheet .mgo .primary')==='Done';
  if(!at)return false;if(d===0){if(card!=='decide'||!k||open&&(open===k||!listed))return true;if(open)await back(p);else if(await p.locator(`.prow[data-k="${k}"]`).count())await p.locator(`.prow[data-k="${k}"]`).click();else return false;continue}
  await(d>0?next(p):back(p));if(await p.evaluate("town.game.phase")!=='meeting')return false;const now=ORDER.indexOf(await step(p));if(now>ORDER.indexOf(card)&&d>0)return false}return false}
// Through every card that is left, and on to the street.
async function begin(p){for(let i=0;i<8&&await p.evaluate("town.game.phase==='meeting'");i++)await next(p)}
// Calls f(card) on every card of this meeting in turn, from the first, and stops on the last one.
async function each(p,f){for(let i=0;i<8;i++){await f(await step(p));if(await p.evaluate(()=>!!document.querySelector('#sheet .dots i:last-child.on')))return;await next(p)}}
// The Decide card with nothing opened: one program, or the list of them. Returns how many there are.
async function list(p){if(!await to(p,'decide'))return 0;for(let i=0;i<3&&await p.innerText('#sheet .mgo .primary')==='Done';i++)await back(p);return await p.locator('.prow').count()||1}
// From the second meeting on the first question is keep, change, close, or leave, start. This opens the designs, if there are any to open.
const ask=p=>p.evaluate(()=>[...document.querySelectorAll('#sheet .program.three [data-do]')].map(b=>b.dataset.do)),press=(p,x)=>p.locator(`#sheet [data-do="${x}"]`).click();
const designs=async p=>{const l=await ask(p);for(const x of['change','start'])if(l.includes(x)){await press(p,x);return}};
// Press choice j of program i (0 is the first), and leave its card open. 0 is no program, and the rest are its designs. False if that program has nothing to choose, like homes that are finished.
async function choose(p,i,j){await list(p);const r=p.locator('.prow');if(await r.count())await r.nth(i).click();if(!await p.locator('#sheet .program[data-k] .opt').count())return false;
  const l=await ask(p);if(l.length){if(!j){await press(p,l.includes('close')?'close':'leave');return true}await designs(p);if((await ask(p)).length){if(l.includes('keep')&&!l.includes('change'))await press(p,'keep');return true}j--}
  await p.locator('#sheet .program[data-k] .opt').nth(j).click();return true}
// The same by name: program id and the words on the choice.
async function pick(p,k,words){if(!await to(p,'decide',k))throw Error('no program '+k);const l=await ask(p);if(l.length){if(/^No program/.test(String(words)))return press(p,l.includes('close')?'close':'leave');await designs(p);if((await ask(p)).length)return l.includes('keep')&&!l.includes('change')?press(p,'keep'):undefined}await p.locator('#sheet .opt',{hasText:words}).first().click()}
async function rate(p,x){if(!await to(p,'pay'))throw Error('no Pay card');await p.locator(`#sheet [data-rate="${x}"]`).click()}
// What is behind More for choice j of the program that is open, or for the tax.
async function more(p,j=0){await p.locator('#sheet .tell').nth(j).click();const t=await p.innerText('.tellbox');await p.keyboard.press('Escape');return t}
module.exports={ask,press,designs,land,page,account,step,next,back,to,begin,each,list,choose,pick,rate,more};
