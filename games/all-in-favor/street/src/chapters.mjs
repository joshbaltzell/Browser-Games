// Ten chapters in one town. Each asks one question. tools: what the council may touch. queue: pressures, by day.
// low: Bellwick's tax in this chapter. The lowest whole rate from 7 to 10 at which a council with no programs pays its staff on time from start to finish in at least 17 of 20 towns.
// big: 1 for the town of 48 (neighbors.mjs). Every chapter has it.
// every: seasons between town meetings. key: the program the closing comparison is about.
import {day} from './economy.mjs';
const age=(S,years,who)=>{for(const p of S.people)if(!who||who.includes(p.id)){p.age+=years;if(p.small&&p.age>=8){p.small=false;p.guard=null}if(p.child&&p.age>=18){p.child=false;p.seek=false}}};
const put=(S,k,who,size,cost=0,since=0)=>{S.prog[k]={who,size,since};S.led[k]={cost,homes:{},missed:{},used:0,rows:[]}};
export const SEASONS=['Spring','Summer','Autumn','Winter'];
const T={tax:1};
export const CHAPTERS=[
 {id:'nora',big:1,low:7,title:'Nora’s Saturdays',q:'Who does the room help?',focus:'nora',seasons:2,every:1,first:2,seed:4,town:54000,key:'care',only:{who:['all'],size:[2]},tools:{care:1},
  intro:['Nora, who does the laundry at the hotel, could earn extra money with a shift every Saturday.','But most weeks the only person free to look after Kit, who is 6, is Len, a kind neighbor who is 68 and tired.','Nora hopes the council will open a childcare room at the school.'],
  ask:'Should the council open a childcare room at the school?',
  guess:{q:'Compare this town with a childcare room and without one. After two seasons, whose home gains the most money from the room?',o:[['Nora’s','nora'],['Fay’s, who works half days','fay'],['Ray’s, who runs the grocery','ray']],by:'top'},
  end:'This began with Nora’s Saturdays, but a choice like that touches other people’s weeks too. Look past Nora, and see whose.'},
 {id:'payday',big:1,low:10,title:'Payday',q:'Who pays?',focus:'omar',seasons:3,every:1,first:0,seed:22,town:40000,key:'care',tools:{care:1,fair:1,...T},queue:[['squeeze',1]],start:S=>put(S,'care','all',2,10600),
  intro:['The childcare room is open and people like it, but the council’s grant, which is money from outside town, has been cut by $90 a season.','There is money in the council tin today, but it could be nearly empty before the season is out.','Omar, the town clerk, is asking how the council will pay for everything.'],
  ask:'Raise the tax, change the childcare room, or close it?',
  guess:{q:'If tax goes from 10% to 15%, what does an average home pay extra each season?',o:[['About $3','a'],['About $10','b'],['About $60','c']],by:'tax'},
  end:'Raising the tax takes money out of somebody’s pay. Cutting a program takes help out of somebody’s week. A fair look counts both.'},
 {id:'winter',big:1,low:7,title:'A hard winter',q:'Who should get the help?',focus:'gus',seasons:3,every:1,first:2,seed:24,town:74000,key:'cash',tools:{cash:1,...T},queue:[['winter',28]],
  intro:['Old Abe’s knee always aches before it snows, and today it aches a lot.','Heating will cost every home an extra $18 a week, all winter, and some homes have only a few coins in a jar.','People are asking the council for help with the bills.'],
  ask:'Help every home with the bills, or only the homes that need it?',
  guess:{q:'If only homes short of money get help, how many of them will miss out by the end of the chapter because they never fill in the form?',o:[['None','a'],['Some, up to 6 in 10','b'],['More than 6 in 10','c']],by:'form'},
  end:'Help for everyone also goes to homes that were fine. A form can miss homes that need the help. With no help, people count on savings and friends.'},
 {id:'slump',big:1,low:9,title:'The long quiet',q:'When should the help stop?',focus:'cal',seasons:6,every:1,first:1,seed:16,town:84000,key:'jobs',tools:{jobs:1,cash:1,train:1,...T},queue:[['slump',10]],
  intro:['The hotel has had no new guests for a week, and Cal, the porter, has polished the same doorknob nine times.','The builders and the parcel company are worried too, and nobody knows if this will last a month or a year.','People are asking if the council can help them keep their jobs, or find new ones.'],
  ask:'Help quiet businesses keep their staff, help people with their bills, or teach them something new?',
  guess:{q:'How long will the hotel stay quiet?',o:[['One season','a'],['About a year','b'],['Longer than this chapter','c']],by:'slump'},
  end:'Paying to keep a job going makes sense if the work is coming back. The hard part is that nobody can be sure.'},
 {id:'older',big:1,low:8,title:'Kit is nine',q:'Is the room still worth it?',focus:'kit',seasons:8,every:2,first:0,seed:17,town:60000,key:'care',tools:{care:1,elder:1,train:1,...T},queue:[['family',84]],
  start:S=>{age(S,3);put(S,'care','all',2,127000);for(const id of['nora','fay'])S.P[id].skill=.12},
  intro:['Three years have gone by, and Kit is nine and walks home alone now.','The childcare room still has two teachers and eleven tiny chairs, but Birdy, who is 7, is the only child young enough to use it.','Some neighbors are asking if the town should still pay for it.'],
  ask:'Keep the childcare room, run it with fewer staff, close it, or pay for something else?',
  guess:{q:'Two years from now, how many children in town will be young enough for the childcare room?',o:[['None','0'],['One to three','2'],['Four or more','5']],by:'small'},
  end:'The children grew up. Then other children came. What suits a town one year may not suit it the next, so look again.'},
 {id:'rent',big:1,low:8,title:'The rent letter',q:'Who carries the cost?',focus:'mina',seasons:8,every:2,first:0,seed:9,town:90000,key:'rent',size:2,tools:{rent:1,build:1,cash:1,...T},queue:[['rents',7],['family',150]],
  intro:['People from the city think Alderbank is adorable and want homes here, so rents are going up by a third.','Mina, who cooks at the diner, read her rent letter twice, then burned the toast.','Renters are asking the council to help.'],
  ask:'Put a limit on rents, pay part of them, let owners build, or build homes for the town?',
  guess:{q:'If the council puts a limit on every rent, who loses the most money?',o:[['The council','a'],['Alma, who owns the apartments','b'],['Nobody','c']],by:'cap'},
  end:'With a limit on rents, landlords pay. With help for renters, taxpayers pay. With new homes, whoever builds them pays, and it takes time. With none of these, renters pay.'},
 {id:'center',big:1,low:9,title:'The rainbow door',q:'Can you wait?',focus:'inez',seasons:24,every:4,first:0,seed:8,town:80000,key:'center',tools:{center:1,cash:1,fair:1,...T},queue:[['squeeze',28*9],['surge',28*13]],
  intro:['Inez, the teacher, wants the council to open a family center to help parents and small children, with a rainbow over the door.','She has also drawn an honest graph of how much it will help. For the first few years, the line is flat.'],
  ask:'Pay for a family center now, if any good it does takes years to show?',
  guess:{q:'A child’s start in life gets a score out of 100. One year after the center opens for everyone, how much higher will scores be than with no center?',o:[['More than 5 points','a'],['Hardly at all','b'],['They will be lower','c']],by:'wait'},
  end:'Children take years to grow, and a family center has to be paid for every season. Whatever you chose, the full answer is still years away.'},
 {id:'elder',big:1,low:8,title:'Seventy-nine stairs',q:'Who does the caring?',focus:'len',seasons:12,every:2,first:1,seed:24,town:80000,key:'elder',tools:{elder:1,clinic:1,fair:1,...T},start:S=>{age(S,8,['len','alma','abe','ruth']);age(S,4,['kit','pip','sol','theo'])},
  intro:['Alma is 82 and still wins at chess, but the 79 stairs to her apartment are winning against her.','Her friends take turns to help with the stairs and the shopping, and they are getting tired.','They are asking if the council can help too.'],
  ask:'Send help, put up a sign-up sheet, or leave it to friends?',
  guess:{q:'If everyone over 75 gets help, how will the cost in the third year compare with the first?',o:[['About the same','a'],['Higher','b'],['Lower','c']],by:'climb'},
  end:'Care always costs somebody something. Taxpayers pay for it, or friends give up their evenings, or an older person has a day when nobody comes.'},
 {id:'closing',big:1,low:9,title:'The last guests',q:'What if the work never comes back?',focus:'jo',seasons:12,every:2,first:2,seed:29,town:100000,key:'train',versus:'jobs',tools:{jobs:1,train:1,cash:1,fare:1,food:1,...T},queue:[['closing',9]],
  intro:['The hotel is closing half its floors for good, and Jo, who serves breakfast there, may need a new job.','A bicycle works is opening by the river, and it pays better, but it only takes people who have learned a trade.','People are asking what the council can do to help.'],
  ask:'Pay the hotel to hold on to its staff for a while, or help people learn a new trade?',
  guess:{q:'At the end of the chapter, which will have added more jobs, compared with doing nothing? A tie has no winner.',o:[['Paying the hotel to hold on to its staff','a'],['Evening classes','b'],['Neither adds any','c']],by:'none'},
  end:'Some help keeps people in the jobs they have. Some helps them learn new ones. Which is wiser depends on whether the old jobs are coming back.'},
 {id:'years',big:1,low:9,title:'Fifteen years',q:'What do we owe each other?',focus:'kit',seasons:60,every:4,first:0,seed:0,town:70000,key:null,tools:'all',random:true,
  queue:[['winter',28*7],['family',28*17],['slump',28*22],['surge',28*31],['rents',28*36],['squeeze',28*41],['closing',28*46]],
  intro:['Kit is 6 today, and at the end of this chapter Kit will be 21, and will come to a town meeting to ask for something.','You can use every program in the game. Snow, hard times and new neighbors will turn up whenever they like.'],
  ask:'What kind of town does Kit grow up in?',end:''}
];
export function begin(E,c,seed){const S=E.create(seed||c.seed||1+Math.floor(Math.random()*9999),c.big);S.first=c.first;S.every=c.every;S.random=!!c.random;S.acct.town=c.town+S.grant;S.total=E.total(S);if(c.start){c.start(S);E.replan(S)}for(const[k,at]of c.queue||[])S.queue.push({k,at});return S}
export const seasonOf=S=>SEASONS[(S.first+Math.floor(day(S)/28))%4];
export const yearOf=S=>1+Math.floor(day(S)/112);
