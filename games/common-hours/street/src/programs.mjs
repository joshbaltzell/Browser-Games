// What the council can run, and what can happen to the town. Money is in cents. Effects live in economy.mjs.
// Every program has three designs (who gets it) and two sizes. fix: paid each season whoever turns up.
export const LOWTAX=7; // a low rate the player can choose. The rate a council with no programs needs differs by chapter: see `low` in chapters.mjs. dev/goals.mjs shows it
export const TAXES=[0,5,LOWTAX,10,15,20,50];
export const PROGRAMS={
 care:{name:'Childcare room',icon:'🧸',what:'A safe place for small children after school and on Saturdays.',size:['Low fee ($1 a day), few staff','Free, well staffed'],fix:[2600,4600],
  who:{all:['Every small child','Simple. Families who could pay get it too.'],need:['Lower-paid families','For homes that take in less than $120 a season for each person. Costs less, but there is a form.'],strict:['Only while a parent is at work','Costs less than a place for every child. No help for a parent who is still looking for a job.'],rota:['Neighbors’ sign-up sheet','Neighbors sign up to take turns looking after the children, for free. It costs the council very little, but people tire of it, and some days nobody can come.']}},
 cash:{name:'Help with the bills',icon:'✉️',what:'Money from the council, in the mailbox every Monday.',size:['$3 a week','$6 a week'],fix:[0,0],
  who:{all:['Every home','Nobody is missed. Most of it goes to homes that were fine.'],need:['Homes short of money','For homes with less than $25 left after the next rent day. It goes where it is needed, but some never fill in the form.'],strict:['Workers and job hunters, 8 weeks a year','Homes where everybody is retired get nothing. For homes short of money where somebody works or is looking for work. No form, but it stops after 8 weeks.']}},
 jobs:{name:'Keep-your-staff money',icon:'🛎️',what:'The council pays part of the wages when the hotel, or another business, goes quiet, so that people keep their jobs.',size:['A quarter of wages','Half of wages'],fix:[0,0],
  who:{all:['Every week, busy or quiet','Steady, but the council also pays for jobs that were safe.'],need:['Quiet weeks only','Costs less. It starts late, because the boss has to show that work is quiet.'],strict:['Quiet weeks, 12 weeks at most','Enough for a short quiet spell. In a long one, it runs out.']}},
 train:{name:'Evening classes',icon:'🎓',what:'A season of evening classes at the school, to learn a trade. About one in four people do not pass. For the rest, better pay comes bit by bit.',size:['2 places a season','6 places a season'],fix:[600,1200],
  who:{all:['Any adult','People looking for work get the first places. People who already earn good pay do not join.'],need:['Low-paid or out of work','For people looking for work or doing odd jobs, and for low-paid people whose homes are struggling.'],strict:['People with no steady job','Only for people looking for work, doing odd jobs, or on very low pay.']}},
 rent:{name:'Help with rent',icon:'🔑',what:'Three very different ways to make rent easier.',size:['Gentle','Strong'],fix:[0,0],
  who:{all:['Cap every rent','Costs the council nothing. Rents are held 4% (gentle) or 12% (strong) below where they were when the chapter began. The landlord gets less. With strong, repairs may stop, and in time an apartment may close.'],need:['Pay part of the rent for homes short of money','The council pays up to $12 (gentle) or $24 (strong) of each season’s rent. There is a form. The rent itself stays as high as it was.'],strict:['Only when rent is already late','Once rent is a week late, the council pays up to $12 (gentle) or $24 (strong) of it, once a season. Does nothing before that.']}},
 build:{name:'Build new homes',icon:'🏗️',what:'More homes mean lower rents later. If the council builds them, it borrows the money and pays it back over five years.',size:['Three small homes','Six homes'],fix:[0,0],
  who:{all:['Open to anyone','Rents ease for everybody, slowly.'],need:['Set aside for lower-paid families','Rents ease less overall, but lower-paid families get the first offers.'],strict:['Set aside for people with jobs in town','Rents ease less overall, but people who work on the street get the first offers.'],allow:['Let owners build','Costs the council nothing. Owners add a home or two a year while rents are high. The first takes about a year.']}},
 clinic:{name:'Cheaper clinic',icon:'🩺',what:'Every home gets a health bill once a season, usually $25. The council pays part of it. Over the years, surprise bills get a little rarer.',size:['$10 off each season’s bill','$20 off each season’s bill'],fix:[0,0],
  who:{all:['Everyone','No form. Homes that could easily pay get it too.'],need:['Homes on a small income','For homes that take in less than $160 a season for each person. Costs less, but there is a form.'],strict:['Children and over-65s','No form. A home without either gets nothing.']}},
 center:{name:'Family center',icon:'🌈',what:'Advice, playgroups and company for parents. The council pays from the first day, and any change in the children takes years.',size:['Two days a week','Every day'],fix:[3200,6200],
  who:{all:['All families','Anyone can walk in. Families who are doing fine come too.'],need:['Lower-paid families','For homes that take in less than $120 a season for each person. Some families feel judged, so they come late or not at all.'],strict:['Families sent by the school','Only once there is trouble, and only for a while.']}},
 elder:{name:'Help at home',icon:'🫖',what:'Someone to help older people with shopping, stairs and supper.',size:['Short visits','Long visits'],fix:[500,900],
  who:{all:['Everyone over 75','It costs more as the town gets older, and people ask more often when it is free.'],need:['Over 75, unless well off','For homes that take in less than $220 a season for each person. Costs less, but there is a form.'],strict:['Only once they cannot manage','Costs less. It only starts after a day when somebody needed help and nobody came.'],rota:['Neighbors’ sign-up sheet','Neighbors sign up to take turns helping, for free. It costs the council very little, but people tire of it, and it reaches lonely people least.']}},
 food:{name:'Affordable food',icon:'🥕',what:'Three ways to help with the cost of food.',size:['Gentle','Strong'],fix:[0,0],
  who:{all:['Freeze shop prices','Prices cannot go up, and it costs the council nothing. But shops order less, and even less with strong, so shelves can run out.'],need:['Food vouchers for homes short of money','Every week, each person gets a voucher for $1.40 (gentle) or $2.80 (strong). There is a form.'],strict:['Free school lunches','Every child over 4 gets a small lunch (gentle) or a big one (strong) on school days. No forms, so children who were fine get it too.']}},
 fare:{name:'Free buses',icon:'🚌',what:'Nobody pays to ride Walt’s bus, so people out of work can look for a job further from home.',size:['Free one way','Free both ways'],fix:[200,400],
  who:{all:['Everyone','No tickets. People who could easily pay ride free too.'],need:['Homes short of money','Fill in a form, and get a free pass.'],strict:['Job hunters and new starters','For the first weeks of work.']}},
 fair:{name:'Saturday street fair',icon:'🎪',what:'Music by the fountain, with company for people and customers for shops. The big day out brings in twice as many extra shoppers as the small band.',size:['A small band','A big day out'],fix:[5200,8800],
  who:{all:['Open to all','Everyone is invited. The bill is the same when it snows.']}}
};
// Building homes is the one thing the council may borrow for. home: what one costs. rate: interest each season. seasons: how long it takes to pay back.
export const LOAN={home:55000,rate:.015,seasons:20};
// Silly laws. One is offered at each meeting after the first, and lasts until the next. each: what the council pays every week, or for each plate, or the share of each shopping bill. The words here are plain spares: wildtext.mjs has the real ones.
export const WILD={
 pancakes:{name:'Free pancakes on Saturdays',icon:'🥞',each:100},
 nap:{name:'Town nap time at 2',icon:'😴',each:1200},
 party:{name:'A street party every Friday',icon:'🎉',each:1500,out:1},
 noschool:{name:'Pajama Wednesdays',icon:'🧦',each:1000,out:1,kids:1},
 sing:{name:'Sing at the register',icon:'🎤',each:.25}
};
// Designs with no size to choose.
export const NOSIZE={build:['allow'],care:['rota'],elder:['rota']};
export const NEED=2500; // "short of money" means less than $25 to spare by the next rent day
// days: how long it lasts. Long ones are the pressures that shape a chapter.
export const EVENTS={
 slow:{name:'The hotel goes quiet',icon:'🛎️',days:14,bad:1,what:'Fewer guests at the hotel across the river, so people may lose shifts or jobs.'},
 busy:{name:'Wedding season',icon:'💐',days:14,what:'The hotel is full of wedding guests. More work, and more visitors to the shops.'},
 cold:{name:'Cold snap',icon:'❄️',days:14,bad:1,what:'Snow. Heating costs each home $7 a week, and nobody sits in the park.'},
 flu:{name:'Flu going around',icon:'🤧',days:10,bad:1,what:'Everyone tires faster, so they stay in more.'},
 prices:{name:'Food prices jump',icon:'🥕',days:14,bad:1,what:'Groceries and meals cost about a quarter more.'},
 bridge:{name:'Bridge repairs',icon:'🚧',days:4,bad:1,what:'No bus for four days, so hotel staff miss those shifts and lose the pay.'},
 pipe:{name:'Burst pipes at the apartments',icon:'💧',days:3,bad:1,what:'Every home in Alma’s apartments faces a $14 repair.'},
 film:{name:'A film crew comes to town',icon:'🎬',days:10,what:'Hungry strangers with cameras and money. The shops get a lot busier.'},
 slump:{name:'A long slump',icon:'📉',days:112,bad:1,what:'Visitors stop coming for a whole year. The hotel cuts shifts, then people.'},
 winter:{name:'A hard winter',icon:'❄️',days:28,bad:1,what:'Snow all season. Heating costs each home an extra $18 a week, and some mornings the bus cannot run.'},
 surge:{name:'Prices surge everywhere',icon:'🥕',days:84,bad:1,what:'Food and bills cost a third more for most of a year, and the hotel is quieter.'},
 rents:{name:'Rents go up',icon:'🔑',days:1,bad:1,what:'City people want homes here. Rents rise by a third, and stay up.'},
 closing:{name:'The hotel lays off half its staff',icon:'🏨',days:1,bad:1,what:'These jobs are gone for good. A bicycle works is opening, but it wants trained people.'},
 family:{name:'A new family arrives',icon:'📦',days:1,what:'Rosa moves in with Ivy, 4, and Bo, 3. She would like to work.'},
 squeeze:{name:'The council’s grant is cut',icon:'✂️',days:1,bad:1,what:'The council gets $90 less from outside town every season from now on.'}
};
export const SMALL=['slow','busy','cold','flu','prices','bridge','pipe','film'];
