// What the council can run, and what can happen to the town. Money is in cents. Effects live in economy.mjs.
// Every program has three designs (who gets it) and two sizes. fix: paid each season whoever turns up.
export const TAXES=[5,10,15,20];
export const PROGRAMS={
 care:{name:'Childcare room',icon:'🧸',what:'A safe place for small children after school and on Saturdays.',size:['Low fee, few staff','Free, well staffed'],fix:[2600,4600],
  who:{all:['Every small child','Simple. Families who could pay get it too.'],need:['Lower-paid families','Cheaper, but there is a form and a cut-off.'],strict:['Only while a parent is at work','Cheapest. No help while someone is still looking.']}},
 cash:{name:'Help with the bills',icon:'✉️',what:'Money through the letter box every Monday.',size:['$3 a week','$6 a week'],fix:[0,0],
  who:{all:['Every home','Nobody is missed. Most of it goes to homes that were fine.'],need:['Homes that are short','Aimed well, but some never fill in the form.'],strict:['Workers and job hunters, 8 weeks at most','Costs least. Retired people get nothing.']}},
 jobs:{name:'Keep-your-staff money',icon:'🛎️',what:'The council pays part of the hotel’s wages so it keeps people on.',size:['A quarter of wages','Half of wages'],fix:[0,0],
  who:{all:['Every week, busy or quiet','Steady, but you pay for jobs that were safe.'],need:['Quiet weeks only','Starts and stops with the trouble.'],strict:['Quiet weeks, 12 weeks at most','A bridge over a dip. No use in a long slump.']}},
 train:{name:'Evening classes',icon:'🎓',what:'One season of study, then better pay for good.',size:['1 place a season','3 places a season'],fix:[600,1200],
  who:{all:['Any adult','First come, first served.'],need:['Low-paid or out of work','Reaches people who gain most.'],strict:['Out of work only','Small and cheap.']}},
 rent:{name:'Help with rent',icon:'🔑',what:'Three very different ways to make rent easier.',size:['Gentle','Strong'],fix:[0,0],
  who:{all:['Cap every rent','Costs the council nothing. The landlord pays, and may stop fixing things.'],need:['Pay part of the rent for homes that are short','The council pays. Landlords can keep raising it.'],strict:['Only when rent is already late','Stops the worst. Does nothing before that.']}},
 build:{name:'Build new homes',icon:'🏗️',what:'A year of building. More homes means lower rents later.',size:['Three small homes','Six homes'],fix:[6500,11000],
  who:{all:['Open to anyone','Rents ease for everybody, slowly.'],need:['Set aside for lower-paid families','Rents ease less, but the right people move in.'],strict:['Set aside for people with jobs in town','Fills quickly.']}},
 clinic:{name:'Cheaper clinic',icon:'🩺',what:'Part of each home’s health bill. Healthier homes have fewer nasty surprises later.',size:['$10 off','$20 off'],fix:[0,0],
  who:{all:['Everyone','Quick, and nobody puts off a visit.'],need:['Homes that are short','Cheaper, with a form.'],strict:['Children and over-65s','Reaches those who get ill most.']}},
 center:{name:'Family center',icon:'🌈',what:'Advice, playgroups and company for parents. Children feel it years later.',size:['Two days a week','Every day'],fix:[3200,6200],
  who:{all:['All families','Open door. No labels.'],need:['Lower-paid families','Smaller, and some feel judged.'],strict:['Families sent by the school','Reaches a few, late.']}},
 elder:{name:'Help at home',icon:'🫖',what:'Someone to help older people with shopping, stairs and supper.',size:['Short visits','Long visits'],fix:[500,900],
  who:{all:['Everyone over 75','Grows as the town gets older.'],need:['Over 75 and short of money','Smaller, with a form.'],strict:['Only when they cannot manage','Cheaper. Family and friends fill the gap.']}},
 food:{name:'Affordable food',icon:'🥕',what:'Three ways to keep supper on the table.',size:['Gentle','Strong'],fix:[0,0],
  who:{all:['Freeze shop prices','Costs the council nothing. Shops order less when they lose money.'],need:['Food vouchers for homes that are short','The council pays, and Ray still sells.'],strict:['Free school lunches','Children only. No forms.']}},
 fare:{name:'Free buses',icon:'🚌',what:'Nobody drops a coin in Walt’s tin.',size:['Off-peak only','All day'],fix:[200,400],
  who:{all:['Everyone','No tickets, no fuss.'],need:['Homes that are short','A pass, and a form.'],strict:['Job hunters and new starters','For the first weeks of work.']}},
 fair:{name:'Saturday street fair',icon:'🎪',what:'Music by the fountain. Company for people and customers for shops.',size:['A small band','A big day out'],fix:[5200,8800],
  who:{all:['Open to all','It is a party. Everyone is invited.']}}
};
export const NEED=2500; // "short" means less than $25 to spare by the next rent day
// days: how long it lasts. Long ones are the pressures that shape a chapter.
export const EVENTS={
 slow:{name:'The hotel goes quiet',icon:'🛎️',days:14,bad:1,what:'Fewer guests across the river. Shifts and jobs may go.'},
 busy:{name:'Wedding season',icon:'💐',days:14,what:'The hotel is full. More work, and more visitors to the shops.'},
 cold:{name:'Cold snap',icon:'❄️',days:14,bad:1,what:'Snow. Heating costs each home $7 a week, and nobody sits in the park.'},
 flu:{name:'Flu going round',icon:'🤧',days:10,bad:1,what:'Everyone tires faster, so they stay in more.'},
 prices:{name:'Food prices jump',icon:'🥕',days:14,bad:1,what:'Groceries and meals cost about a quarter more.'},
 bridge:{name:'Bridge repairs',icon:'🚧',days:4,bad:1,what:'No bus for four days. Hotel staff lose those shifts, and the pay.'},
 pipe:{name:'Burst pipes at the flats',icon:'💧',days:3,bad:1,what:'Every home in the flats faces a $14 repair.'},
 film:{name:'A film crew comes to town',icon:'🎬',days:10,what:'Hungry strangers with money. The shops get a lot busier.'},
 slump:{name:'A long slump',icon:'📉',days:112,bad:1,what:'Visitors stop coming for a whole year. The hotel cuts shifts, then people.'},
 winter:{name:'A hard winter',icon:'❄️',days:28,bad:1,what:'Snow all season. Heating costs each home an extra $14 a week.'},
 surge:{name:'Prices surge everywhere',icon:'🥕',days:84,bad:1,what:'Food costs a third more for most of a year.'},
 rents:{name:'Rents go up',icon:'🔑',days:1,bad:1,what:'City people want homes here. Rents rise by a quarter, and stay up.'},
 closing:{name:'The hotel lays off half its staff',icon:'🏨',days:1,bad:1,what:'For good, this time. A bicycle works is opening, but it wants trained people.'},
 family:{name:'A new family arrives',icon:'📦',days:1,what:'Rosa moves in with Ivy, 4, and Bo, 3. She would like to work.'},
 squeeze:{name:'The council’s grant is cut',icon:'✂️',days:1,bad:1,what:'The council gets $90 less every season from now on.'}
};
export const SMALL=['slow','busy','cold','flu','prices','bridge','pipe','film'];
