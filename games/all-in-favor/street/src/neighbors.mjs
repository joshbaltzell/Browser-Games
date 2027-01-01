// Twenty-four more neighbors, for the town of 48. Same shape as PEOPLE and HOUSES in world.mjs, and the same money: cents, about $1 here to $15.
// Comments say the job each one should have, or wants. Their jobs are in JOBS2. trade: they can do that employer's skilled jobs already.
const P=(id,age,hh,o={})=>({id,name:id[0].toUpperCase()+id.slice(1),age,hh,taste:{},pals:[],...o});
export const NEIGHBORS=[
 // A couple and their son. Two steady wages, and nobody at home at three o'clock.
 P('hugo',39,'hugo',{job:'hugoJ',taste:{diner:1.4,sing:1.1},pals:['bruno','tariq','greta'],h:2.3,bio:'Can lift a piano. Afraid of moths.'}), // job: delivery, parcel van driver, full weeks, about 1300 a day
 P('greta',37,'hugo',{job:'gretaJ',kids:['ezra'],taste:{garden:1.2,coffee:1.2},pals:['priya','uma','luz'],h:2.12,bio:'Hears everything with her hearing aids in. Takes them out for bagpipes.'}), // job: clinic, front desk, 8.5 to 16.5, about 1150 a day
 P('ezra',6,'hugo',{parent:'greta',help:['pearl','marge','len'],taste:{play:1.5,park:1.2},pals:['kit','birdy'],h:1.66,bio:'Always has eleven questions. The first one is “Why?”'}),
 // A single parent. The clinic pays better, but every desk job she finds ends after the school day does.
 P('zuri',30,'zuri',{seek:1,kids:['birdy'],taste:{dance:1.4,park:1.2},pals:['nora','uma','fay'],h:2.14,bio:'Can do anything one-handed. The other hand is holding Birdy.'}), // job: none. Looking since her evening shifts clashed with minding Birdy. Wants hours that end by 15.00: shop, clinic desk or hotel mornings
 P('birdy',4,'zuri',{parent:'zuri',help:['uma','marge','fay'],taste:{play:1.6},pals:['pip','ezra'],h:1.4,bio:'Is a bird, thank you. Hops everywhere.'}),
 // Two friends sharing, to halve the rent.
 P('dev',23,'dev',{job:'devJ',taste:{coffee:1.4,sky:1.2},pals:['sven','cal','mika'],h:1.75,bio:'Fastest wheels in Alderbank. Times every trip.'}), // job: hotel, front desk, 8 to 16, about 950 a day. Uses a wheelchair, so a home at street level
 P('sven',25,'dev',{job:'svenJ',taste:{garden:1.6,park:1.4},pals:['dev','sol','wren'],h:2.32,bio:'So tall that he hears the weather first.'}), // job: hotel, gardener, about 850 a day
 // Well off: a doctor and a builder with his own firm.
 P('tariq',45,'tariq',{job:'tariqJ',trade:'building',taste:{chess:1.2,diner:1.3},pals:['gus','vito','hugo'],h:2.18,bio:'Measures everything twice. Then once more, for fun.'}), // job: building, runs the building firm, about 2200 a day
 P('cleo',43,'tariq',{job:'cleoJ',kids:['ike'],taste:{book:1.3,read:1.2},pals:['priya','inez','greta'],h:2.26,bio:'The doctor. Nobody can read her handwriting.'}), // job: clinic, doctor, about 3400 a day
 P('ike',13,'tariq',{taste:{play:1.2,book:1.3},pals:['tess','hana'],h:1.88,bio:'Has a plan for the future. It’s mostly capes.'}),
 // A grown son back home with his mother.
 P('marge',67,'marge',{taste:{sing:1.4,coffee:1.3},pals:['alma','pearl','ruth'],pension:12500,h:2.02,bio:'Knits for everybody. Never asks what size you are.'}), // retired from the hotel kitchen
 P('vito',33,'marge',{job:'vitoJ',trade:'building',taste:{diner:1.5,sing:1.2},pals:['tariq','hugo','cal'],h:2.16,bio:'Not afraid of any roof. A little afraid of his mother.'}), // job: building, roofer, about 1250 a day, fewer days in winter
 // Alone, retired and well off.
 P('pearl',78,'pearl',{slow:1.35,taste:{park:1.4,pastry:1.4},pals:['len','marge','edie'],pension:16000,h:1.98,bio:'Used to run a bank. Now runs very tidy picnics.'}), // retired
 // Her wool shop up the hill closed in the spring.
 P('edie',57,'edie',{job:'edieJ',taste:{garden:1.2,coffee:1.2},pals:['pearl','dot','ruth'],h:2.08,bio:'Can match any button. Has never thrown one away.'}), // job: shops, afternoons at Ray's since her own wool shop closed, 680 a day. The first to go if his takings drop
 // Mended bus engines for thirty years. The new buses are electric.
 P('otto',54,'otto',{seek:1,taste:{chess:1.3,diner:1.2},pals:['walt','gus','nils'],h:2.2,bio:'Fixed bus engines for years. Knows each one by its cough.'}), // job: none. Needs a new skill (electric motors). Wants workshop or bus repair work, about 1500 a day once trained
 P('quinn',29,'quinn',{job:'quinnJ',taste:{dance:1.5,diner:1.1},pals:['mina','jo','bex'],h:2.12,bio:'Can carry six plates. Trips over nothing.'}), // job: shops, waiter at the diner, 11 to 19, about 850 a day
 // A single parent with an older child.
 P('uma',35,'uma',{job:'umaJ',kids:['hana'],taste:{read:1.3,sing:1.1},pals:['nora','zuri','greta'],h:2.1,bio:'Can fold anything. Even a fitted sheet.'}), // job: hotel, rooms, 9 to 16, about 850 a day
 P('hana',9,'uma',{parent:'uma',help:['marge','nora','luz'],taste:{sky:1.2,read:1.5},pals:['theo','ike'],h:1.78,bio:'Writes everything down. You’re on page four.'}),
 P('kofi',31,'kofi',{job:'kofiJ',taste:{sing:1.7,diner:1.2},pals:['mina','fay','yusuf'],h:2.2,bio:'Hums while he chops. The carrots know the chorus.'}), // job: hotel, kitchen, 8 to 16, about 1000 a day
 P('wren',22,'wren',{job:'wrenJ',taste:{park:1.5,sky:1.1},pals:['sven','kit','bex'],h:2.06,bio:'Goes everywhere by bicycle. Rings the bell at clouds.'}), // job: delivery, bicycle parcels, about 800 a day, short days
 P('nils',62,'nils',{job:'nilsJ',trade:'workshop',taste:{read:1.4,chess:1.3},pals:['otto','abe','omar'],h:2.14,bio:'Loves clocks. Is always early, so they feel appreciated.'}), // job: workshop, clocks and furniture, about 1300 a day
 P('bex',27,'bex',{job:'bexJ',trade:'workshop',taste:{dance:1.3,coffee:1.3},pals:['quinn','wren','lena'],h:2.08,bio:'Can join any two bits of metal. Made a fork out of a spoon.'}), // job: workshop, welder, about 1400 a day
 P('luz',28,'luz',{job:'luzJ',taste:{pastry:1.6,dance:1.4},pals:['bruno','greta','lena'],h:2.1,bio:'Has a metal leg, with a sunflower painted on it.'}), // job: shops, bakery counter, 7 to 14, about 750 a day
 P('yusuf',48,'yusuf',{job:'yusufJ',taste:{garden:1.5,park:1.5},pals:['walt','kofi','abe'],h:2.16,bio:'Loves the park. Knows most of the leaves by name.'}) // job: town, park and street keeper, about 1100 a day
];
// let: who the rent goes to. Alma owns the flats and the row house. The rest are let by owners from over the river.
// own: owns the home, so rent is what is still paid on it. Two homes are well off (tariq, pearl). Six have almost nothing put by (zuri, dev, uma, kofi, wren, otto).
const HH=(id,home,cash,saved,rent,o={})=>({id,home,cash:cash*100,saved:saved*100,rent:rent*100,card:0,...o});
export const HOMES2=[
 HH('hugo','cottageE',150,130,112,{let:'outside'}),HH('zuri','block',62,4,72,{let:'outside',support:3000}),HH('dev','double',80,8,84,{let:'outside'}),HH('tariq','crescent',280,900,125,{own:1}),
 HH('marge','row',95,70,78),HH('pearl','corner',240,1400,0,{own:1}),HH('edie','terrace',110,160,42,{own:1}),HH('otto','cottageW',70,12,70,{let:'outside'}),
 HH('quinn','double',90,35,74,{let:'outside'}),HH('uma','block',78,6,78,{let:'outside',support:2400}),HH('kofi','block',82,3,76,{let:'outside',card:2600}),HH('wren','row',60,2,66),
 HH('nils','terrace',120,240,0,{own:1}),HH('bex','double',115,90,78,{let:'outside'}),HH('luz','block',88,28,72,{let:'outside'}),HH('yusuf','cottageW',105,85,74,{let:'outside'})
];
const W=[0,1,2,3,4];
// about: a different place every day. boss: runs the firm, so never let go.
export const JOBS2={
 hugoJ:{by:'delivery',title:'Delivery driver',pay:1300,days:W,s:8,e:16,at:'about'},wrenJ:{by:'delivery',title:'Bicycle parcels',pay:800,days:W,s:10,e:15,at:'about'},
 tariqJ:{by:'building',title:'Builder',pay:2200,days:W,s:8,e:16,at:'about',boss:1},vitoJ:{by:'building',title:'Roofer',pay:1250,days:W,s:8,e:16,at:'about'},
 nilsJ:{by:'workshop',title:'Clock mender',pay:1300,days:W,s:9,e:17},bexJ:{by:'workshop',title:'Welder',pay:1400,days:W,s:9,e:17},
 gretaJ:{by:'clinicCo',title:'Clinic front desk',pay:1150,days:W,s:8.5,e:16.5,at:'clinic'},cleoJ:{by:'clinicCo',title:'Doctor',pay:3400,days:W,s:9,e:17,at:'clinic'},
 devJ:{by:'hotel',title:'Hotel front desk',pay:950,days:W,s:8,e:16},svenJ:{by:'hotel',title:'Hotel garden',pay:850,days:W,s:9,e:17},
 umaJ:{by:'hotel',title:'Hotel rooms',pay:850,days:W,s:9,e:16},kofiJ:{by:'hotel',title:'Hotel kitchen',pay:1000,days:W,s:8,e:16},
 edieJ:{by:'grocery',title:'Helper at Ray\'s',pay:680,days:W,s:13,e:19,at:'grocery'},
 quinnJ:{by:'diner',title:'Waiter at Dot’s',pay:850,days:[1,2,3,4,5],s:11,e:19,at:'diner'},luzJ:{by:'bakery',title:'Bakery counter',pay:750,days:W,s:7,e:14,at:'bakery'},
 yusufJ:{by:'town',title:'Park keeper',pay:1100,days:W,s:8,e:16,at:'park'}
};
