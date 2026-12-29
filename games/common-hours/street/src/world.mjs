// The street, the people and the starting money. Amounts are in cents of town money ($1 here is about $15).
// Sources and guesses: docs/superpowers/specs/2026-12-21-common-hours-street-design.md
export const CROSS=[-13,5.6,22.4], BUS_X=9.5;
const at=(x,z=-2.9,o={})=>({x,z,...o});
// visit and work are spots where people stand. Places without spots hide whoever is inside.
export const PLACES={
 flats:at(-20.5),row:at(25.4),cottageE:at(40.5),crescent:at(47.6),cottageW:at(-46.5),
 // The shopkeepers' homes, one at each end of the street: a house for Bruno's family, and a terrace for Ray, Dot and Ruth.
 corner:at(55),terrace:at(-54.5),

 clinic:at(-39.5),hall:at(-31,-2.9,{name:'the town hall',visit:[[-28.6,-1.7],[-33.2,-1.7],[-27.4,-1.4]]}),
 grocery:at(-10.5,-2.9,{name:'Ray\'s',shop:1,work:[[-7.3,-2],[-13.5,-2]],visit:[[-9.4,-1.35],[-10.7,-1.25],[-12,-1.35],[-8.6,-.7]]}),
 diner:at(0,-3.2,{name:'Dot\'s',shop:1,work:[[2.5,-5.6],[-.4,-5.75]],visit:[[.1,-4.75],[1.95,-4.75],[-3.1,-4.75],[-1.45,-4.75],[.9,-5.5],[-2.5,-5.5]]}),
 books:at(9.2,-2.9,{name:'the bookshop',shop:1,work:[[10.9,-2.1]],visit:[[8,-1.6],[9.3,-1.45],[7,-1.3]]}),
 school:at(17.5,-2.9,{name:'school',yard:[[14.6,-1.3],[16.2,-.9],[18.8,-1.2],[20.4,-1.5],[17.5,-.6]]}),
 bakery:at(33.2,-2.9,{name:'the bakery',shop:1,work:[[35.1,-2],[31,-2]],visit:[[32.4,-1.4],[33.6,-1.3],[34.4,-.9]]}),
 stop:at(9.5,5.35,{name:'the bus stop',visit:[[8.9,5.3],[8,5.5],[7.1,5.25],[9.7,5.6],[6.3,5.5],[5.5,5.2]]}),
 park:at(-1,7.8,{name:'the park',visit:[[-7.9,8.6],[-7,8.6],[14.2,8.6],[14.9,8.6],[-2.2,7.7],[.9,7.7],[-.6,8.3],[11.4,8.8],[9.4,8.2],[-9.6,8.2],[3.2,8],[12.7,7.7],[-11.2,8.3]]}),
 chess:at(-14.4,8.7,{name:'the chess table',visit:[[-15.5,8.7],[-13.3,8.7]]})
};
export const PRICE={food:45,meal:100,coffee:30,pastry:30,book:80,bus:17,aftercare:320,util:2200,health:2500,clothes:600};
// Shops: hours, what a sale costs them, trade from people up the hill (cents a day), and fixed costs a month.
export const SHOPS={
 grocery:{owner:'ray',name:'Ray\'s Grocery',open:[7,19],shut:[6],cost:.65,hill:3500,rent:7000,util:2000,solo:4000,extra:2200,cash:9000,day:[1,.95,.95,1,1.15,1.3,0]},
 diner:{owner:'dot',name:'Dot\'s Diner',open:[7,20],shut:[0],cost:.36,hill:2700,rent:7500,util:3000,solo:2300,extra:2200,cash:9000,day:[0,.9,.9,1,1.15,1.35,1]},
 bakery:{owner:'bruno',name:'The Bakery',open:[7,14],shut:[6],cost:.4,hill:2700,rent:7000,util:2500,solo:2500,extra:1500,cash:9000,day:[.9,.95,.95,1,1.1,1.25,0]},
 books:{owner:'ruth',name:'The Bookshop',open:[10,17],shut:[0,6],cost:.55,hill:2000,rent:5500,util:1200,solo:3000,extra:0,cash:7000,day:[0,.8,.85,.95,1.1,1.5,0]}
};
const W=[0,1,2,3,4];
export const JOBS={
 noraJ:{by:'hotel',title:'Hotel laundry',pay:900,days:W,s:9,e:17},mikaJ:{by:'hotel',title:'Hotel laundry',pay:900,days:W,s:9,e:17},
 joJ:{by:'hotel',title:'Hotel breakfasts',pay:900,days:W,s:8,e:16},calJ:{by:'hotel',title:'Hotel porter',pay:900,days:[1,2,3,4,5],s:10,e:17},
 priyaJ:{by:'clinicCo',title:'Nurse',pay:2500,days:W,s:8.5,e:16.5,at:'clinic'},inezJ:{by:'town',title:'Teacher',pay:1850,days:W,s:8,e:16.5,at:'school'},
 waltJ:{by:'town',title:'Bus driver',pay:1500,days:W,s:7.1,e:18.8,at:'stop',drive:1},omarJ:{by:'town',title:'Town clerk',pay:1200,days:W,s:9,e:17,at:'hall'},
 minaJ:{by:'diner',title:'Cook at Dot\'s',pay:950,days:[1,2,3,4,5],s:10,e:18,at:'diner'},fayJ:{by:'grocery',title:'Helper at Ray\'s',pay:450,days:W,s:9.5,e:13.5,at:'grocery'}
};
// Who posts jobs across the river. want: how many people they need in an ordinary week. kinds: the jobs, and how often each comes up (odds).
// trained: only somebody who has learned a trade can take it. weeks: the job is for a while only. The early and late ones do not fit around a school day.
export const EMPLOYERS={
 hotel:{name:'The hotel',want:5,kinds:[
  {odds:4,title:'Hotel kitchen',pay:900,days:W,s:9,e:17},
  {odds:3,title:'Hotel breakfasts',pay:900,days:W,s:8,e:16},
  {odds:2,title:'Hotel kitchen, evenings',pay:950,days:W,s:10,e:18},
  {odds:3,title:'Hotel garden for the season',pay:900,days:W,s:9,e:17,weeks:10},
  {odds:2,title:'Hotel front desk',pay:1050,days:W,s:9,e:17,trained:1}]},
 works:{name:'The bicycle works',want:7,kinds:[{odds:1,title:'Bicycle works',pay:1150,days:W,s:9,e:17,trained:1}]}
};
// taste: what they enjoy. pal: who they turn to. slow: walking pace.
const P=(id,age,hh,o={})=>({id,name:id[0].toUpperCase()+id.slice(1),age,hh,taste:{},pals:[],...o});
export const PEOPLE=[
 P('nora',29,'nora',{job:'noraJ',taste:{coffee:1.4},pals:['jo','len','fay'],kids:['kit'],h:2.15,bio:'Runs on coffee and good intentions.'}),
 P('kit',6,'nora',{parent:'nora',help:['len','fay','alma'],h:1.65,bio:'Turns into a paper airplane when he is happy.'}),
 P('len',68,'len',{slow:1.3,taste:{chess:1.5,park:1.3},pals:['alma','nora','abe'],pension:15500,h:2.1,bio:'Crumples when he is tired. Smooths out after a rest.'}),
 P('jo',24,'jo',{job:'joJ',taste:{dance:1.8,diner:1.1},pals:['nora','mina','cal'],kids:['sol'],h:2.15,bio:'Late for everything, except dancing.'}),
 P('sol',7,'jo',{parent:'jo',help:['fay','gus','len'],taste:{sky:1.6,park:1.3},pals:['theo','kit'],h:1.8,bio:'Watching the sky. Someone has to.'}),
 P('mika',27,'mika',{job:'mikaJ',taste:{book:1.7,read:1.6},pals:['ruth','omar'],h:2.1,bio:'Reads while walking. Has met every lamp post in town.'}),
 P('fay',31,'fay',{job:'fayJ',more:1,taste:{sing:1.6,park:1.1},pals:['nora','priya','lena'],kids:['pip'],h:2.15,bio:'Sings while she works. Wants more hours.'}),
 P('pip',5,'fay',{parent:'fay',help:['nora','alma','len'],h:1.5,bio:'If there is a puddle, she has already been in it.'}),
 P('dot',52,'dot',{owns:'diner',taste:{park:1},pals:['ray','alma','gus'],h:2.15,bio:'Has never dropped a pancake. Please do not look up.'}),
 P('ray',45,'ray',{owns:'grocery',taste:{diner:1.3},pals:['dot','bruno','gus'],h:2.2,bio:'Juggles when the shop is quiet, to draw people in.'}),
 P('alma',74,'alma',{slow:1.2,taste:{chess:1.6,garden:1.5},pals:['len','ruth','dot'],pension:9000,h:2.05,bio:'Owns the flats and the row house. Undefeated at chess.'}),
 P('bruno',47,'bruno',{owns:'bakery',taste:{diner:1},pals:['ray','walt'],h:2.2,bio:'Up before the birds. Smells of cinnamon.'}),
 P('priya',44,'bruno',{job:'priyaJ',taste:{coffee:1.2,book:1.1},pals:['fay','inez'],h:2.12,bio:'Has seen everything. Still faints at paper cuts.'}),
 P('tess',15,'bruno',{taste:{book:1.2,pastry:1.2,dance:1.2},pals:['sol','jo'],h:1.95,bio:'Fifteen, and will tell you so.'}),
 P('walt',50,'walt',{job:'waltJ',taste:{diner:1.1},pals:['bruno','cal'],h:2.2,bio:'Has never left anyone behind who was actually running.'}),
 P('inez',42,'walt',{job:'inezJ',kids:['theo'],taste:{book:1.3,park:1.1},pals:['priya','ruth'],h:2.12,bio:'Teaches the whole school. Knows who did it.'}),
 P('theo',7,'walt',{parent:'inez',help:['bruno','abe','alma'],taste:{park:1.4,play:1.4},pals:['sol','kit'],h:1.72,bio:'Collects bus tickets.'}),
 P('mina',34,'mina',{job:'minaJ',taste:{dance:1.2,park:1.1},pals:['jo','dot','gus'],h:2.12,bio:'Cooks all day, orders toast.'}),
 P('ruth',61,'ruth',{owns:'books',taste:{read:1.6,coffee:1.1},pals:['mika','alma','inez'],h:2.05,bio:'Would rather lend you the book.'}),
 P('omar',38,'omar',{job:'omarJ',taste:{book:1.2,chess:1.1},pals:['mika','gus'],h:2.15,bio:'Has a form for that.'}),
 P('gus',41,'gus',{gigs:1,taste:{diner:1.3},pals:['dot','ray','omar'],h:2.18,bio:'Can fix anything except his own gutter.'}),
 P('cal',26,'cal',{job:'calJ',taste:{diner:1.5,dance:1.1},pals:['jo','walt'],h:2.12,bio:'Generous. It shows on his credit card.'}),
 P('lena',28,'lena',{seek:1,taste:{park:1.1,sing:1.1},pals:['fay'],h:2.1,bio:'New in town. Two suitcases and a good attitude.'}),
 P('abe',71,'abe',{slow:1.3,taste:{park:1.4,read:1.2,chess:1.1},pals:['len','alma'],pension:15000,h:2.08,bio:'Plenty of time, and happy to share it.'}),
 P('rosa',32,'rosa',{later:1,taste:{park:1.2,coffee:1.2},pals:['nora','fay','lena'],kids:['ivy','bo'],h:2.15,bio:'Can carry a wardrobe up four flights. Alone.'}),
 P('ivy',4,'rosa',{later:1,parent:'rosa',help:['nora','fay'],h:1.4,bio:'Will tell the rabbit, and only the rabbit.'}),
 P('bo',3,'rosa',{later:1,parent:'rosa',help:['nora','fay'],h:1.25,bio:'A dinosaur. Do not say otherwise.'})
];
const HH=(id,home,cash,saved,rent,o={})=>({id,home,cash:cash*100,saved:saved*100,rent:rent*100,card:0,...o});
export const HOUSES=[
 HH('nora','flats',95,22,80,{support:3300}),HH('len','flats',100,90,72),HH('jo','row',96,24,80,{support:1900}),HH('mika','flats',98,40,78),
 HH('fay','row',88,12,74,{support:5000}),HH('dot','terrace',60,120,0,{own:1}),HH('ray','terrace',60,150,0,{own:1}),HH('alma','flats',90,260,0),
 HH('bruno','corner',160,420,0,{own:1}),HH('walt','cottageE',210,380,115,{own:1}),HH('mina','row',98,45,78),HH('ruth','terrace',70,170,0,{own:1}),
 HH('omar','row',120,110,80),HH('gus','row',95,60,76),HH('cal','flats',92,5,78,{card:4200}),HH('lena','flats',110,95,72),HH('abe','cottageW',90,140,40,{own:1}),
 HH('rosa','crescent',120,60,82,{support:9000,later:1})
];
// When the bus is at the town stop. It takes 30 minutes to reach the hotel.
export const BUS=[[440,500,560,880,1000,1060,1120],[500,560,880,1000,1060]];
