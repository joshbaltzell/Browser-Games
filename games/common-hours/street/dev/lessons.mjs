// Writes every chapter's lesson and its exact wording to one Markdown file, for review.   node dev/lessons.mjs > file.md
import {readFileSync} from 'node:fs';
import {CHAPTERS,SEASONS} from '../src/chapters.mjs';
import {GOALS,CHAPTER,GUESS,INTRO,PICK,TAXWHY,SHAPE,WORKWHY} from '../src/goaltext.mjs';
import {PROGRAMS,TAXES,NOSIZE,EVENTS,LOAN} from '../src/programs.mjs';
import {DOUBTS,VIEW} from '../src/doubts.mjs';
const H=JSON.parse(readFileSync(new URL('../src/history.json',import.meta.url))),cap=s=>s[0].toUpperCase()+s.slice(1),out=[],p=(...a)=>out.push(...a,'');
// The point of each chapter in plain words. For review only: players never see these.
const POINT={
 nora:'A program built for one person changes other people’s weeks too, and doing nothing also has a price.',
 payday:'Every program is paid for by somebody. Raising tax and cutting help both land on real people.',
 winter:'Help for everyone reaches people who did not need it. Help with a form misses people who did.',
 slump:'Supporting jobs through a slump makes sense if the work comes back, and nobody knows if it will.',
 older:'A program that worked can stop being needed, and closing it can be a mistake later.',
 rent:'Making rent cheaper always costs somebody: the landlord, the council, or renters who wait.',
 center:'Some help takes years to show, while the bills start now. Can a town wait, and how would it know?',
 elder:'Care always costs somebody: taxpayers, tired friends, or an older person who goes without.',
 closing:'When jobs leave for good, help that keeps people in place and help that moves them do different things.',
 years:'All of it together, over a childhood. You choose what matters, and live with the tradeoffs.'};
// PROPOSED: each chapter as somebody bringing a request to the council. [who, what is going on, what they ask for, what you weigh, how they would say it]
const REQUEST={
 nora:['Nora, who cleans at the hotel','She is offered an extra shift every Saturday and needs the pay, but has nobody reliable to look after Kit.','Open a **childcare room** at the school, for after school and Saturdays.','Is it worth the town’s money if only some homes have small children? Would families manage without it?','I can work Saturdays if Kit has somewhere safe to go. Would the council open a childcare room at the school?'],
 payday:['Omar, the council’s clerk','The council’s outside grant has been cut by $90 a season. The childcare room is open, and there may not be enough to pay for it.','**Raise the tax** from 10% to 15%, so the childcare room can stay as it is.','Is the room worth a bigger bite from everyone’s pay? Or should it shrink, charge a fee or close?','We are $90 short every season. I’m asking you to raise the tax from 10% to 15%, so we can keep the childcare room open.'],
 winter:['Fay, Pip’s mom, who works half days','A hard winter adds $18 a week to every home’s heating bill. Some homes have savings, and some don’t.','Send every home **$6 a week to help with the bills**.','Should everyone get it, including homes that are fine? Or only homes that are short, knowing some will never send in the form?','Heating is going up $18 a week. Could the council send every home $6 a week until spring?'],
 slump:['The hotel’s manager, a new character, with Cal the doorman','There’s a recession. Guests have stopped coming and the hotel can’t cover its wages. The manager thinks it’s temporary, but can’t prove it.','A **small bailout**: pay half the wages at businesses that have gone quiet, so nobody is let go.','If the guests come back soon, it saves jobs. If they don’t, you’ve paid for jobs that go anyway. When would you stop?','I can’t cover wages much longer. If the council pays half until the guests come back, I won’t have to let anyone go. Will you help?'],
 older:['Priya, a neighbor who pays tax','Three years on, the children have grown up. The childcare room still has staff, but no children use it.','**Close the childcare room**, and stop paying for it.','Is it a waste now? What if small children move in later? Would a smaller room be enough?','We are paying for a room with nobody in it. Will the council close it and stop spending the money?'],
 rent:['Mina, who rents a flat','City people want homes here, and rents are going up by a third. Mina’s pay isn’t.','**Cap every rent**, so nobody has to move.','A cap costs the council nothing, but Alma, the landlord, loses money and may put off repairs. Would helping with rent or building homes work better?','My rent is going up by a third and my pay is not. Will the council put a limit on rents?'],
 center:['Inez, the teacher','Some children start school far behind. Inez believes early help would change that, but it would take years to show.','Open a **family center**, with advice and playgroups for all families.','The bills start now and the results come years later. Before you say yes, you also decide **what you’d need to see, and by when**, to keep paying.','Give me a family center, and give it time. You won’t see much for the first few years. Will you pay for it anyway?'],
 elder:['Alma, who is 82','She can’t manage the stairs or her shopping. Her friends help, but they are getting old and tired too.','Pay for **help at home** for everyone over 75.','Costs rise as the town gets older. Should everyone over 75 get it, only those who can’t manage, or should neighbors take turns?','I want to stay in my own home without wearing out my friends. Will the council send someone to help?'],
 closing:['Jo, who works at the hotel','The hotel is laying off half its staff for good, and the council now pays **out-of-work pay** to people who can’t find a job. A new bicycle works is hiring, but only people with training.','Pay for **evening classes**, so people can stop needing out-of-work pay and start earning.','Classes cost money now, and about one in four people don’t pass. Do they save more in out-of-work pay than they cost?','You’re paying us while we look for work. Will you pay for evening classes instead, so we can get the new jobs?'],
 years:['A different neighbor each year','Kit is 6 now and will be 21 at the end. Snow, slumps and new families arrive along the way.','**A new request at each yearly meeting**, for any program in the game.','You can’t afford everything. Which requests matter most for the town Kit grows up in?','When I’m big, I want to live here. What will you do to make that happen?']};
// PROPOSED: the dial for each chapter
const DIAL={nora:'Hours the room is open each week',payday:'The tax rate, and whether higher pay is taxed more',winter:'Dollars a week for each home',slump:'Share of wages paid, and for how many weeks',older:'How many places to keep open',rent:'How much rents may rise each year',center:'Days open each week',elder:'Hours of help each week',closing:'Places in each class, and how much out-of-work pay is',years:'All of them'};
const CARDS={care:['care'],cash:['cash_all','cash_strict','cash_basic'],jobs:['jobs'],train:['training'],rent:['rentcap'],build:['rentallow','rentbuild'],clinic:['clinic'],center:['center'],elder:['elder'],food:['pricecap','school'],fare:['fare']};
const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1),toolsOf=c=>c.tools==='all'?Object.keys(PROGRAMS):Object.keys(c.tools).filter(k=>k!=='tax'),note=()=>p('**Your notes:**','','---');
p('# Common Hours: every lesson and how it’s worded');
p('All quotes, questions, guesses, closing lines and program wording are copied straight from the game. **The point** is a plain summary, which players never see.');
p('**How to give feedback:** type under any **Your notes** line, or just send me the chapter number and what you’d change. Short notes like “3: too wordy” are fine.');
p('## The ten lessons at a glance');
p('**Proposed, not in the game yet.** In every chapter, somebody comes to the council and asks for one specific thing. You decide whether it’s a good idea: say yes, say no, or offer something different.');
p(['| # | Who comes to the council | What’s going on | What they ask for | What you have to weigh |','|---|---|---|---|---|',...CHAPTERS.map((c,i)=>{const r=REQUEST[c.id];return`| ${i+1} | **${c.title}:** ${r[0]} | ${r[1]} | ${r[2]} | ${r[3]} |`})].join('\n'));
p('**Every meeting would follow the same steps:**','1. **The request.** A neighbor stands up, says what’s wrong and asks for one thing.\n2. **The cost.** You see the price, who would pay and who it would help.\n3. **For and against.** Two neighbors who want the same goal disagree about the request.\n4. **Your vote.** Yes, no, or something different. Where it makes sense, you also turn a dial.\n5. **Did it work?** The next newspaper and the ending go back to the request and show what happened.');
p('### The dials');
p('Each request comes with something to tune, and the cost updates as you move it. **Proposed**, not in the game yet.');
p(['| # | Chapter | What the dial changes |','|---|---|---|',...CHAPTERS.map((c,i)=>`| ${i+1} | ${c.title} | ${DIAL[c.id]} |`)].join('\n'));
p('### Testing every dial before launch');
p('Before the game ships, we’d run each dial setting through many versions of the town, with different luck, and save the results in the game. They’d be used for two things:','- **Explaining the result.** For example: “More hours helped until every family who wanted a place had one. After that, they only cost more.” The words would come from the results, not from what we expect.\n- **Charts at the end.** One chart shows how each setting usually turns out, with a dot for your town. It shows the spread as well as the average, so players can see when they were lucky or unlucky.');
p('Players would see these charts **after** they vote, so the chart doesn’t make the choice for them.');
p('### A second lesson about the long term');
p('**The old bridge.** Walt, the bus driver, says the bridge to the hotel is wearing out. He asks the council to **rebuild it now**, while it still works.','- **Why it’s hard:** nobody thanks you for a bridge that didn’t break. Patching is cheaper every single year, until it isn’t.\n- **What’s uncertain:** the bridge might last three more years or fifteen.\n- **The dial:** how much to spend on upkeep each year.');
p('**Good money after bad.** This belongs in both long-term chapters. In The rainbow door, you say what you’d need to see and by when. At each later meeting, the game shows that promise beside the real results. In some towns the center works slowly, and in some it doesn’t work. The player has to tell “not yet” from “not working”, as real councils do.');
p('## What the title screen says');
p('> A game about how government policies get decided, who pays for them, and whether they really work.','','> A policy is a rule or program that a government picks. Here, you are the council of Alderbank, a small paper town. Everyone wants the same things, and nobody agrees on how to get them.','','> There are no right answers, and you can always go back and try the opposite.');
note();
CHAPTERS.forEach((c,i)=>{const t=CHAPTER[c.id],n=c.seasons/c.every,years=c.id==='years';
 p(`## ${i+1}. ${c.title}`);
 p(`**The request (proposed):** “${REQUEST[c.id][4]}”`,'',`**The question in the game now:** ${c.q}`,'',`**The point:** ${POINT[c.id]}`,'',`**Length:** ${c.seasons<5?`${c.seasons} seasons`:`${c.seasons/4} years`}, ${n} meetings, starting in ${SEASONS[c.first].toLowerCase()}`);
 p('### The opening');
 p(years?`**Mission:** the player picks three of six goals: ${PICK.ids.map(g=>GOALS[g].name).join("; ")}.\n\n> ${PICK.lead}`:`**Mission:** ${t.goals.map(g=>`${GOALS[g].name}: “${t.say[g]||GOALS[g].sentence}”`).join('  \n**Also:** ')}`);
 p(`**${cap(t.wish.who)}’s wish:** “${t.wish.text}”`);
 p(`**Setting the scene:** “${INTRO[c.id]||c.intro.at(-1)}”`);
 if(!years)p(`**Written, but never shown now:** “${INTRO[c.id]?c.intro.join(' '):c.intro.slice(0,-1).join(' ')}”`);
 p('### Two neighbors who disagree');
 p(t.pair.map(x=>`- **${cap(x.who)}:** “${x.text}”`).join('\n'));
 p('### What the player can choose');
 if(c.ask)p(`**What the meeting asks:** “${c.ask}”`);
 const only=c.only?.who;
 p(only?`- **${PROGRAMS.care.name}:** open it for every small child, or don’t.`:years?'- Every program in the list at the end, and tax.':[...toolsOf(c).map(k=>`- **${PROGRAMS[k].name}:** ${list(Object.values(PROGRAMS[k].who).map(w=>w[0].toLowerCase()))}`),c.tools.tax?'- **Tax:** the rate, and who pays more':''].filter(Boolean).join('\n'));
 if(c.queue)p(`**What happens along the way:** ${c.queue.map(q=>`${EVENTS[q[0]].name} (“${EVENTS[q[0]].what}”)`).join('; ')}`);
 if(c.guess)p(`**The opening guess:** “${GUESS[c.id]||c.guess.q}”  \nAnswers: ${c.guess.o.map(o=>o[0]).join(' / ')}`);
 if(c.end)p('### The closing line',`> ${c.end}`);else p('### The closing line','None. The ending looks at the player’s three goals instead.');
 p('### “Is that really true?”');
 p(DOUBTS[c.id].map(d=>`- **${VIEW[d.view]}:** “${d.says}”  \n  **The game answers:** “${d.answer}”`).join('\n'));
 note()});
p('## Shared wording');
p('These appear in several chapters, so one change here fixes them everywhere.');
p('### Tax');
p(TAXES.map(r=>`- **${r}%:** ${TAXWHY[r]}`).join('\n'),'',Object.values(SHAPE).map(s=>`- **${s.name}:** ${s.why}`).join('\n'));
p(`### ${WORKWHY.title}`,WORKWHY.lines.map(l=>'> '+l).join('\n>\n'));
note();
p('## Every program');
for(const k in PROGRAMS){const P=PROGRAMS[k];p(`### ${P.name}`,P.what,'',Object.entries(P.who).map(([,w])=>`- **${w[0]}:** ${w[1]}`).join('\n'));
 if(P.size)p(`Sizes: ${P.size.join(' / ')}${NOSIZE[k]?` (not for “${NOSIZE[k].map(w=>P.who[w][0]).join('”, “')}”)`:''}`);
 for(const h of CARDS[k]||[]){const r=H[h];p(`**Real-world card: ${r.title}, ${r.place}, ${r.year}** (evidence: ${r.evidence})`,`- What they did: ${r.did}\n- What helped: ${r.helped}\n- What it cost: ${r.cost}\n- What happened later: ${r.later}`)}}
note();
console.log(out.join('\n').replace(/\n{3,}/g,'\n\n'));
