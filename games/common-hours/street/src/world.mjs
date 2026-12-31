// The street, the people and the starting money. Amounts are in cents of town money ($1 here is about $15).
// Sources and guesses: docs/superpowers/specs/2026-12-21-common-hours-street-design.md
export const CROSS=[-13,5.6,22.4], BUS_X=9.5;
const at=(x,z=-2.9,o={})=>({x,z,...o});
// visit and work are spots where people stand. Places without spots hide whoever is inside.
export const PLACES={
 flats:at(-20.5),row:at(25.4),cottageE:at(40.5),crescent:at(47.6),cottageW:at(-46.5),
 // The shopkeepers' homes, one at each end of the street: a house for Bruno's family, and a terrace for Ray, Dot and Ruth.
 corner:at(55),terrace:at(-54.5),
 // Two more, past each end, for the town of 48.
 double:at(-71),block:at(73.5),

 clinic:at(-39.5),hall:at(-31,-2.9,{name:'the town hall',visit:[[-28.6,-1.7],[-33.2,-1.7],[-27.4,-1.4]]}),
 grocery:at(-10.5,-2.9,{name:'Ray\'s',shop:1,work:[[-7.3,-2],[-13.5,-2]],visit:[[-9.4,-1.35],[-10.7,-1.25],[-12,-1.35],[-8.6,-.7]]}),
 diner:at(0,-3.2,{name:'Dot\'s',shop:1,work:[[2.5,-5.6],[-.4,-5.75]],visit:[[.1,-4.75],[1.95,-4.75],[-3.1,-4.75],[-1.45,-4.75],[.9,-5.5],[-2.5,-5.5]]}),
 books:at(9.2,-2.9,{name:'the bookshop',shop:1,work:[[10.9,-2.1]],visit:[[8,-1.6],[9.3,-1.45],[7,-1.3]]}),
 school:at(17.5,-2.9,{name:'school',yard:[[14.6,-1.3],[16.2,-.9],[18.8,-1.2],[20.4,-1.5],[17.5,-.6]]}),
 bakery:at(33.2,-2.9,{name:'the bakery',shop:1,work:[[35.1,-2],[31,-2]],visit:[[32.4,-1.4],[33.6,-1.3],[34.4,-.9]]}),
 stop:at(9.5,5.35,{name:'the bus stop',visit:[[8.9,5.3],[8,5.5],[7.1,5.25],[9.7,5.6],[6.3,5.5],[5.5,5.2]]}),
 park:at(-1,7.8,{name:'the park',work:[[-5,8.4]],visit:[[-7.9,8.6],[-7,8.6],[14.2,8.6],[14.9,8.6],[-2.2,7.7],[.9,7.7],[-.6,8.3],[11.4,8.8],[9.4,8.2],[-9.6,8.2],[3.2,8],[12.7,7.7],[-11.2,8.3]]}),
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
// Who gives work, besides the shops, the clinic and the council. kinds: the jobs, and how often each comes up (odds). river: a bus ride away. like: whose skilled people can do this work as well. How many people each needs is in SIZE.
// orders: where a firm's work comes from, as shares of an ordinary week. hotel: jobs it does for the hotel, so it follows the hotel's guests. town: what homes and shops here really spend on the kinds in feeds. The rest comes from further off and is steady, but for a price surge.
// usual: what those kinds come to in an ordinary four weeks, in cents. does: what the work looks like.
// trained: only somebody who has learned a trade can take it. weeks: the job is for a while only. The early and late ones do not fit around a school day.
export const EMPLOYERS={
 hotel:{name:'The hotel',river:1,kinds:[
  {odds:4,title:'Hotel kitchen',pay:900,days:W,s:9,e:17},
  {odds:3,title:'Hotel breakfasts',pay:900,days:W,s:8,e:16},
  {odds:2,title:'Hotel kitchen, evenings',pay:950,days:W,s:10,e:18},
  {odds:3,title:'Hotel garden for the season',pay:900,days:W,s:9,e:17,weeks:10},
  {odds:2,title:'Hotel front desk',pay:1050,days:W,s:9,e:17,trained:1}]},
 works:{name:'The bicycle works',river:1,like:'workshop',kinds:[{odds:1,title:'Bicycle works',pay:1150,days:W,s:9,e:17,trained:1}]},
 building:{name:'The building company',orders:{hotel:.3,town:.5},feeds:{repairs:1,upkeep:1,building:1,build:1},usual:112000,sites:['hall','school','clinic','bakery','books'],does:['Measuring twice','Mending a wall','Up on the roof','Mixing plaster'],kinds:[
  {odds:3,title:'Builder’s helper',pay:900,days:W,s:9,e:17},{odds:2,title:'Roofer',pay:1250,days:W,s:8,e:16,trained:1}]},
 workshop:{name:'The workshop',river:1,to:'the workshop',orders:{hotel:.45,town:.25},feeds:{repairs:1,'something nice':1},usual:92000,kinds:[
  {odds:2,title:'Welder',pay:1350,days:W,s:9,e:17,trained:1},{odds:2,title:'Clock and chair mending',pay:900,days:W,s:9,e:17}]},
 delivery:{name:'The parcel company',orders:{hotel:.25,town:.65},feeds:{supplies:1,clothes:1,fun:1,'something nice':1},usual:260000,sites:['grocery','bakery','books','hall','clinic'],does:['Sorting the parcels','Looking for number nine','Carrying a box up the stairs','Asking for a signature'],kinds:[
  {odds:2,title:'Parcel sorting',pay:850,days:W,s:9,e:15},{odds:2,title:'Delivery driver',pay:1050,days:W,s:8,e:16}]}
};
// What depends on how big the town is, for a town of 24 and one of 48. This is the only place that says so.
// grant: from outside, each season. want: how many people each employer needs in an ordinary week. dip: how many fewer in a quiet week and in a very quiet one. cap: the most the hotel can take. left: how many it keeps when half of it closes for good.
// cuts, lets: shifts cut and people let go in a very quiet week, for each one in the smaller town. keep: the hotel never lets go of its last few, [usually, in a slump]. cards: how many jobs an employer advertises at once. posts: how many new ones a week the hotel and the bicycle works may put up. open: jobs already on the board on the first day. begin: who starts a new job that day, with a trial month like anybody else.
// saturday: extra hotel shifts. odd: what Saturday shifts and odd days pay in a season, for the tax sum. places: evening class places, small and large. fix: the fixed bills of a program. hill: shoppers from up the hill.
export const SIZE={
 24:{grant:59000,want:{hotel:5,works:7},dip:[1,2],cap:9,left:2,cuts:1,lets:1,keep:[2,1],cards:2,posts:1,open:[],begin:{},saturday:1,odd:8000,places:[1,3],fix:1,hill:{grocery:1,diner:1,bakery:1,books:1}},
 48:{grant:36000,want:{hotel:9,works:12,building:3,workshop:3,delivery:3},dip:[2,4],cap:16,left:4,cuts:2,lets:2,keep:[4,3],cards:3,posts:2,open:[['workshop',1]],begin:{lena:['delivery',0]},saturday:2,odd:16000,places:[2,6],fix:2,hill:{grocery:.7,diner:1.2,bakery:1.1,books:1}}
};
// taste: what they enjoy. pal: who they turn to. slow: walking pace.
const P=(id,age,hh,o={})=>({id,name:id[0].toUpperCase()+id.slice(1),age,hh,taste:{},pals:[],...o});
export const PEOPLE=[
 P('nora',29,'nora',{job:'noraJ',taste:{coffee:1.4},pals:['jo','len','fay'],kids:['kit'],h:2.15,bio:'Runs on coffee. A second coffee is for emergencies.'}),
 P('kit',6,'nora',{parent:'nora',help:['len','fay','alma'],h:1.65,bio:'Turns into a paper airplane when he is happy.'}),
 P('len',68,'len',{slow:1.3,taste:{chess:1.5,park:1.3},pals:['alma','nora','abe'],pension:15500,h:2.1,bio:'Crumples when he is tired. Smooths out after a rest.'}),
 P('jo',24,'jo',{job:'joJ',taste:{dance:1.8,diner:1.1},pals:['nora','mina','cal'],kids:['sol'],h:2.15,bio:'Late for everything, except dancing.'}),
 P('sol',7,'jo',{parent:'jo',help:['fay','gus','len'],taste:{sky:1.6,park:1.3},pals:['theo','kit'],h:1.8,bio:'Watches the clouds. Somebody has to.'}),
 P('mika',27,'mika',{job:'mikaJ',taste:{book:1.7,read:1.6},pals:['ruth','omar'],h:2.1,bio:'Reads while walking. Has met every lamp post in town.'}),
 P('fay',31,'fay',{job:'fayJ',more:1,taste:{sing:1.6,park:1.1},pals:['nora','priya','lena'],kids:['pip'],h:2.15,bio:'Sings all day long. The neighbors know the words.'}),
 P('pip',5,'fay',{parent:'fay',help:['nora','alma','len'],h:1.5,bio:'If there is a puddle, she has already been in it.'}),
 P('dot',52,'dot',{owns:'diner',taste:{park:1},pals:['ray','alma','gus'],h:2.15,bio:'Has never dropped a pancake. Please don’t look up.'}),
 P('ray',45,'ray',{owns:'grocery',taste:{diner:1.3},pals:['dot','bruno','gus'],h:2.2,bio:'Juggles when the shop is quiet, to draw people in.'}),
 P('alma',74,'alma',{slow:1.2,taste:{chess:1.6,garden:1.5},pals:['len','ruth','dot'],pension:9000,h:2.05,bio:'Owns the apartments and the row house. Has never lost at chess.'}),
 P('bruno',47,'bruno',{owns:'bakery',taste:{diner:1},pals:['ray','walt'],h:2.2,bio:'Up before the birds. Smells of cinnamon.'}),
 P('priya',44,'bruno',{job:'priyaJ',taste:{coffee:1.2,book:1.1},pals:['fay','inez'],h:2.12,bio:'Nothing scares her, except paper cuts.'}),
 P('tess',15,'bruno',{taste:{book:1.2,pastry:1.2,dance:1.2},pals:['sol','jo'],h:1.95,bio:'Secretly loves unicorns and dancing. Will say no if you ask.'}),
 P('walt',50,'walt',{job:'waltJ',taste:{diner:1.1},pals:['bruno','cal'],h:2.2,bio:'If you’re running for the bus, he’ll wait.'}),
 P('inez',42,'walt',{job:'inezJ',kids:['theo'],taste:{book:1.3,park:1.1},pals:['priya','ruth'],h:2.12,bio:'Teaches the whole school. Knows who did it.'}),
 P('theo',7,'walt',{parent:'inez',help:['bruno','abe','alma'],taste:{park:1.4,play:1.4},pals:['sol','kit'],h:1.72,bio:'Collects bus tickets.'}),
 P('mina',34,'mina',{job:'minaJ',taste:{dance:1.2,park:1.1},pals:['jo','dot','gus'],h:2.12,bio:'Loves to cook. Eats toast at home.'}),
 P('ruth',61,'ruth',{owns:'books',taste:{read:1.6,coffee:1.1},pals:['mika','alma','inez'],h:2.05,bio:'Owns the bookshop. Would rather lend you a book than sell it.'}),
 P('omar',38,'omar',{job:'omarJ',taste:{book:1.2,chess:1.1},pals:['mika','gus'],h:2.15,bio:'Has a form for everything. Even hats.'}),
 P('gus',41,'gus',{gigs:1,taste:{diner:1.3},pals:['dot','ray','omar'],h:2.18,bio:'Can fix anything except his own gutter.'}),
 P('cal',26,'cal',{job:'calJ',taste:{diner:1.5,dance:1.1},pals:['jo','walt'],h:2.12,bio:'Loves giving presents. His credit card is tired.'}),
 P('lena',28,'lena',{seek:1,taste:{park:1.1,sing:1.1},pals:['fay'],h:2.1,bio:'New in town. Two suitcases and a good attitude.'}),
 P('abe',71,'abe',{slow:1.3,taste:{park:1.4,read:1.2,chess:1.1},pals:['len','alma'],pension:15000,h:2.08,bio:'Plenty of time, and happy to share it.'}),
 P('rosa',32,'rosa',{later:1,taste:{park:1.2,coffee:1.2},pals:['nora','fay','lena'],kids:['ivy','bo'],h:2.15,bio:'Can carry a wardrobe up four flights. Alone.'}),
 P('ivy',4,'rosa',{later:1,parent:'rosa',help:['nora','fay'],h:1.4,bio:'Very quiet. Tells all her secrets to her toy rabbit.'}),
 P('bo',3,'rosa',{later:1,parent:'rosa',help:['nora','fay'],h:1.25,bio:'Is a dinosaur. Rawr!'})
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
