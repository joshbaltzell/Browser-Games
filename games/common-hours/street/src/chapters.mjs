// Ten chapters in one town. Each asks one question. tools: what the council may touch. queue: pressures, by day.
// low: Bellwick's tax in this chapter. The lowest whole rate from 7 to 10 at which a council with no programs pays its staff on time from start to finish in at least 17 of 20 towns.
//   Payday is the exception: the grant is cut and the tin starts nearly empty, so even 10 manages it in only 13 of 20.
// big: 1 for the town of 48 (neighbors.mjs). Everywhere else has the first 24 people.
// every: seasons between town meetings. key: the program the closing comparison is about.
import {day} from './economy.mjs';
const age=(S,years,who)=>{for(const p of S.people)if(!who||who.includes(p.id)){p.age+=years;if(p.small&&p.age>=8){p.small=false;p.guard=null}if(p.child&&p.age>=18){p.child=false;p.seek=false}}};
const put=(S,k,who,size,cost=0,since=0)=>{S.prog[k]={who,size,since};S.led[k]={cost,homes:{},missed:{},used:0,rows:[]}};
export const SEASONS=['Spring','Summer','Autumn','Winter'];
const T={tax:1};
export const CHAPTERS=[
 {id:'nora',low:8,title:'Nora’s Saturdays',q:'Does it help?',focus:'nora',seasons:2,every:1,first:2,seed:4,town:12000,key:'care',only:{who:['all'],size:[2]},tools:{care:1},
  intro:['Nora folds sheets at the hotel. There is an extra shift every Saturday, and she needs the money.','But who looks after Kit? Most weeks it is Len from downstairs, and Len is 68 and tired.'],
  ask:'The council could open a childcare room at the school. Should it?',
  guess:{q:'If you open it, who will end up with the most extra money?',o:[['Nora','nora'],['Fay, who works half days','fay'],['Ray, who runs the shop','ray']],by:'top'},
  end:'A choice made for one person lands on others too. Look past Nora, and see who else it touched.'},
 {id:'payday',low:10,title:'Payday',q:'Who pays?',focus:'omar',seasons:3,every:1,first:0,seed:22,town:3000,key:'care',tools:{care:1,fair:1,...T},queue:[['squeeze',1]],start:S=>put(S,'care','all',2,10600),
  intro:['The childcare room is open and people like it. Now Omar has a letter.','The council’s grant has been cut by $90 a season. The tin is nearly empty.'],
  ask:'Raise the tax, change the program, or let something go?',
  guess:{q:'If tax goes from 10% to 15%, what does an average home pay extra each season?',o:[['About $3','a'],['About $10','b'],['About $60','c']],by:'tax'},
  end:'Every program comes out of somebody’s wages. Every cut lands in somebody’s week. Both belong in the sum.'},
 {id:'winter',low:8,title:'A hard winter',q:'Who should get it?',focus:'gus',seasons:3,every:1,first:2,seed:24,town:22000,key:'cash',tools:{cash:1,...T},queue:[['winter',28]],
  intro:['Abe’s knee says snow. Abe’s knee is never wrong.','Heating will cost every home an extra $18 a week, all winter. Some have savings. Some have a jar.'],
  ask:'Help everyone a little, or only the people who need it?',
  guess:{q:'If you help only homes that are short, how many of them will miss out because of the form?',o:[['None','a'],['Some','b'],['Most of them','c']],by:'form'},
  end:'Help for all pays people who were fine. Aimed help misses some who were not. No help leaves it to savings and friends.'},
 {id:'slump',big:1,low:8,title:'The long quiet',q:'When should it stop?',focus:'cal',seasons:6,every:1,first:1,seed:16,town:70000,key:'jobs',tools:{jobs:1,cash:1,train:1,...T},queue:[['slump',10]],
  intro:['The hotel’s guest book has been blank for a week. Cal has polished the same doorknob nine times.','The builders and the parcel firm count their orders too. Nobody knows if this lasts a month or a year.'],
  ask:'Help quiet firms keep their people, help those who lose their jobs, or teach them something new?',
  guess:{q:'How long will the quiet last?',o:[['One season','a'],['About a year','b'],['It never ends','c']],by:'slump'},
  end:'A bridge is a good idea if there is another side. The hard part is not knowing.'},
 {id:'older',low:7,title:'Kit is nine',q:'Is it still worth it?',focus:'kit',seasons:8,every:2,first:0,seed:17,town:15000,key:'care',tools:{care:1,elder:1,train:1,...T},queue:[['family',84]],
  start:S=>{age(S,3);put(S,'care','all',2,127000);for(const id of['nora','fay'])S.P[id].skill=.12},
  intro:['Three years on. Kit walks home alone now, and so does Pip.','The childcare room has two teachers, eleven tiny chairs and nobody in them.'],
  ask:'Keep it open just in case, shrink it, spend the money on something else, or close it?',
  guess:{q:'In two years, how many children will need the room?',o:[['None','0'],['One or two','2'],['Five or more','5']],by:'small'},
  end:'The children grew up. Then other children came. What suits a town one year may not suit it the next, so look again.'},
 {id:'rent',low:8,title:'The rent letter',q:'Who carries the cost?',focus:'mina',seasons:8,every:2,first:0,seed:9,town:30000,key:'rent',size:2,tools:{rent:1,build:1,cash:1,...T},queue:[['rents',7],['family',150]],
  intro:['People from the city have discovered Alderbank. They think it is adorable.','Rents are going up by a third. Mina read the letter twice, then burned the toast.'],
  ask:'Cap the rents, pay part of them, let owners build, or build homes for the town?',
  guess:{q:'Under a cap on every rent, who pays for it?',o:[['The council','a'],['Alma, who owns the flats','b'],['Nobody','c']],by:'cap'},
  end:'A cap is quick, and the landlord carries it. Building is slow, and whoever builds carries it. Do neither, and renters carry it.'},
 {id:'center',low:9,title:'The rainbow door',q:'Can you wait?',focus:'inez',seasons:24,every:4,first:0,seed:8,town:25000,key:'center',tools:{center:1,cash:1,fair:1,...T},queue:[['squeeze',28*9],['surge',28*13]],
  intro:['Inez has a plan for a family center, with a rainbow over the door.','She also has an honest graph. For the first few years the line is flat.'],
  ask:'It costs money now. The children it helps will not show it for years.',
  guess:{q:'After one year, how much better off will the children seem?',o:[['A lot','a'],['Hardly at all','b'],['Worse','c']],by:'wait'},
  end:'Children grow slowly, and the bills come every season. Whatever you chose, the full answer is still years away.'},
 {id:'elder',low:7,title:'Seventy-nine stairs',q:'Who does the caring?',focus:'len',seasons:12,every:2,first:1,seed:24,town:25000,key:'elder',tools:{elder:1,clinic:1,fair:1,...T},start:S=>{age(S,8,['len','alma','abe','ruth']);age(S,4,['kit','pip','sol','theo'])},
  intro:['Alma is 82 and still wins at chess. She no longer wins against the stairs.','Friends take turns to help. Look closely at how tired the friends are.'],
  ask:'Should the council send help, start a rota, or leave it to friends?',
  guess:{q:'What happens to the cost over three years?',o:[['It stays the same','a'],['It climbs','b'],['It falls','c']],by:'climb'},
  end:'Care is never free. It is paid for in tax, in friends’ evenings, or in days when nobody came.'},
 {id:'closing',low:9,title:'The last guests',q:'What if it never comes back?',focus:'jo',seasons:12,every:2,first:2,seed:29,town:35000,key:'train',versus:'jobs',tools:{jobs:1,train:1,cash:1,fare:1,food:1,...T},queue:[['closing',9]],
  intro:['This time it is not a quiet season. The hotel is closing half its floors for good.','A bicycle works is opening by the river. It pays better. It wants people who can read a drawing.'],
  ask:'Which programs help people move, and which help them wait?',
  guess:{q:'Which will put more people in work by the end?',o:[['Paying the hotel','a'],['Evening classes','b'],['Neither','c']],by:'none'},
  end:'Some help keeps people where they are. Some helps them move. Which is wiser depends on whether the old jobs are coming back.'},
 {id:'years',low:9,title:'Fifteen years',q:'What do we owe each other?',focus:'kit',seasons:60,every:4,first:0,seed:0,town:20000,key:null,tools:'all',random:true,
  queue:[['winter',28*7],['family',28*17],['slump',28*22],['surge',28*31],['rents',28*36],['squeeze',28*41],['closing',28*46]],
  intro:['Kit is 6. By the end, Kit will be 21, and will come to the town meeting to ask for something.','Everything is unlocked. The weather, the economy and the neighbors are not.'],
  ask:'What kind of town does Kit grow up in?',end:''}
];
export function begin(E,c,seed){const S=E.create(seed||c.seed||1+Math.floor(Math.random()*9999),c.big);S.first=c.first;S.every=c.every;S.random=!!c.random;S.acct.town=c.town+S.grant;S.total=E.total(S);if(c.start){c.start(S);E.replan(S)}for(const[k,at]of c.queue||[])S.queue.push({k,at});return S}
export const seasonOf=S=>SEASONS[(S.first+Math.floor(day(S)/28))%4];
export const yearOf=S=>1+Math.floor(day(S)/112);
