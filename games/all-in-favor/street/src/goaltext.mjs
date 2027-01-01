// The words for the shared goals: what everyone wants, who says so, and two neighbors who want the same thing and disagree about how.
// GOALS[goal id] = {icon, name, sentence}
export const GOALS={
 kids:{icon:'🧸',name:'Kids safe and fed',sentence:'Every child has supper every night and someone kind to look after them.'},
 work:{icon:'💼',name:'Work that pays',sentence:'Anyone who wants a job can find one, and the pay covers what a home needs.'},
 school:{icon:'🏫',name:'Good schools',sentence:'Every child learns to read, count and wonder, with a teacher who knows their name.'},
 learn:{icon:'🎓',name:'Learn and move up',sentence:'Grown-ups can learn something new, in a class or at work, and get a better job.'},
 home:{icon:'🏡',name:'A home you can afford',sentence:'Any family can afford a good home and stay in it.'},
 safe:{icon:'🚸',name:'Safe streets',sentence:'Everyone can walk home, or go to school, without feeling scared.'},
 tax:{icon:'💵',name:'Low taxes, well spent',sentence:'People keep as much of their pay as they can, and the town’s money does some good.'},
 care:{icon:'🤝',name:'Nobody left alone',sentence:'When people are old or ill, someone is there to help them.'}
};
// MEASURE[measure id] = {short, long}: short sits beside a number at the top of a phone, long is a full label for the whole chapter
export const MEASURE={
 kids:{short:'Kids fed',long:'Suppers that children missed'},
 kidscare:{short:'Babysitting hours',long:'Hours neighbors spent babysitting for free'},
 kidsgap:{short:'No sitter',long:'Times nobody could look after a child, or a job did not fit around school'},
 kidsstart:{short:'Strong start',long:'How strong a start children are getting, out of 100'},
 work:{short:'Have work',long:'Shifts that people worked'},
 worklive:{short:'Pay covers bills',long:'Weeks of work that paid enough for the basics'},
 school:{short:'Doing well',long:'Children doing well at school'},
 learn:{short:'Learned a skill',long:'Adults who learned a new skill, in a class or at work'},
 home:{short:'Could buy a home',long:'Renters who could afford to buy a home'},
 homerent:{short:'Rent on time',long:'Weeks that homes were late with the rent'},
 safe:{short:'Feel safe',long:'People who feel safe walking home'},
 tax:{short:'Tax per home',long:'Tax an average home paid'},
 taxowed:{short:'Late wages',long:'The most the council owed its own staff in late wages'},
 care:{short:'Elders helped',long:'Days an older person needed help and had none'},
 caretired:{short:'Tired helpers',long:'Weeks that helpers were worn out'}
};
// CHAPTER[chapter id] = {goals:[goal ids, main one first], measure:{goal id: measure id}, say:{goal id: sentence for this chapter only}, wish:{who, text}, pair:[{who, text},{who, text}]}
export const CHAPTER={
 nora:{goals:['kids','work'],measure:{kids:'kidsgap',work:'worklive'},
  say:{kids:'Every child has a safe place to be while the grown-ups are at work.',work:'Parents can take the work they need, and the pay covers the bills.'},
  wish:{who:'nora',text:'I wish I could work on Saturdays and know that Kit is safe. Right now I have to pick one.'},
  pair:[{who:'inez',text:'Kids first. My school stands empty on Saturdays. Open a room there, share the cost, and every child has a safe place to go, whoever their parents know.'},
   {who:'ray',text:'Kids first. Parents know best who their child is happy with. Let families and friends settle Saturdays, and save the town’s money for when it is needed.'}]},
 payday:{goals:['tax','kids'],measure:{tax:'tax',kids:'kidsgap'},
  say:{tax:'People keep as much of their pay as they can, and every dollar the town spends does some good.',kids:'Children still have somewhere safe to be while their parents work.'},
  wish:{who:'omar',text:'We have $90 less every season now. I want to keep every promise we made, and still look my neighbors in the eye on tax day.'},
  pair:[{who:'dot',text:'I want our money well spent. When my diner is short of money, I shorten the menu before I raise the prices. The council can trim too, and let people keep their pay.'},
   {who:'nora',text:'I want our money well spent. The childcare room lets parents work while their children are safe. If we each put in a little more, we keep something that does real good.'}]},
 winter:{goals:['kids','tax'],measure:{kids:'kids',tax:'tax'},
  say:{kids:'Every child has a warm home and supper every night, even in the snow.',tax:'Getting through the winter does not take more of people’s pay than it has to.'},
  wish:{who:'fay',text:'Pip thinks snow is the best thing ever. I want her to come in to a warm room and a proper supper, all winter long.'},
  pair:[{who:'nora',text:'Every child should have supper. I know which bill has to come first in my home. Let me keep more of my pay, and I can deal with the cold before it gets in.'},
   {who:'walt',text:'Every child should have supper. A cold winter is nobody’s fault. Let those of us with steady pay chip in, so help arrives before any cupboard is bare.'}]},
 slump:{goals:['work','tax'],measure:{work:'work',tax:'tax'},
  say:{work:'People who want to work can keep a job, or find a new one, through the long quiet.',tax:'Help through the quiet does not cost people more than it has to.'},
  wish:{who:'cal',text:'I’d love to open the hotel door for a guest again. This doorknob has never been so shiny, or so lonely.'},
  pair:[{who:'mika',text:'I want everyone back at work. I do the hotel’s laundry, and I do it well. Help quiet businesses keep us on, and we will all be ready on the day the guests come back.'},
   {who:'ruth',text:'I want everyone back at work. A few people are always between jobs, but this is a lot more than a few. Keep tax low, so people can still buy things and a busy shop can hire.'}]},
 older:{goals:['tax','kids'],measure:{tax:'tax',kids:'kidsgap'},
  say:{tax:'The town pays for what people need now, and people keep the rest.',kids:'When a small child does need looking after, there is somewhere safe.'},
  wish:{who:'priya',text:'I don’t mind paying my share. I just want to see it do somebody some good.'},
  pair:[{who:'fay',text:'I hate to see money wasted. But my Pip was safe in the childcare room while I worked. Keep it open with a few staff, because good teachers are hard to find again once they go.'},
   {who:'inez',text:'I hate to see money wasted. I loved the childcare room when it was noisy, but now it is nearly empty. Close it, be proud of it, and open it again if children need it.'}]},
 rent:{goals:['home','tax'],measure:{home:'homerent',tax:'taxowed'},
  say:{home:'People can pay the rent on a good home and stay near their friends.',tax:'Taxes stay low, and the council can still pay its own staff on time.'},
  wish:{who:'mina',text:'I want to stay in my home, near my friends. I would also like to stop burning the toast.'},
  pair:[{who:'alma',text:'I want my neighbors to stay. I’m a landlord, and the rent is how I mend the roof and the pipes. Let us settle it between us, and build more homes if we are short of them.'},
   {who:'cal',text:'I want my neighbors to stay. The rent is going up and my pay is not. Set a fair limit now, so nobody has to pack while we wait for things to get better.'}]},
 center:{goals:['kids','tax'],measure:{kids:'kidsstart',tax:'tax'},
  say:{kids:'A good start for every child.',tax:'People keep as much of their pay as they can while they wait to see if it works.'},
  wish:{who:'inez',text:'I want every child who walks into my school to feel ready for it. Every single one.'},
  pair:[{who:'fay',text:'A good start matters most of all. For Pip, that is a full cupboard and a mom who isn’t worn out. Leave families more of their pay now, while children are small.'},
   {who:'ray',text:'A good start matters most of all. My shop didn’t make money in its first week, and children take a lot longer. Put the money in now, be patient, and help parents early.'}]},
 elder:{goals:['care','tax'],measure:{care:'care',tax:'tax'},
  say:{care:'Older people get the help they need, and their helpers get some rest.',tax:'People keep as much of their pay as they can, even as the town grows older.'},
  wish:{who:'alma',text:'I want to stay in my own home. And I want my friends to come up for chess, not to carry my shopping.'},
  pair:[{who:'ruth',text:'Nobody should be left alone. I love helping Alma, but I’m getting on too, and I have a bookshop to run. Send someone whose job it is, so I can just be her friend.'},
   {who:'walt',text:'Nobody should be left alone. The best help comes from someone who knows how you like your tea. Let us take turns on those stairs, and let people keep the pay they earned.'}]},
 closing:{goals:['learn','work'],measure:{learn:'learn',work:'work'},
  say:{learn:'People can learn what the new jobs need.',work:'People have a job to go to while the town changes.'},
  wish:{who:'jo',text:'I serve breakfast at the hotel. I want to get good at something new, and still pay the rent while I learn.'},
  pair:[{who:'dot',text:'Everyone should get a chance to move up. Somebody had to show me how to flip a pancake. Evening classes do that for a whole town, and a skill is yours to keep.'},
   {who:'mika',text:'Everyone should get a chance to move up. I’ve learned a lot at work and from borrowed books. Leave us more of our pay, and let each of us pick our own way.'}]},
 years:{goals:[],measure:{},say:{},
  wish:{who:'kit',text:'When I am big, I want to live here. I want all my friends to live here too.'},
  pair:[{who:'cal',text:'I want Kit to have a good life here. Leave people the money and the room to try things, and they will build something no town meeting would have thought of.'},
   {who:'alma',text:'I want Kit to have a good life here. I have seen good years and bad ones. Put a little in together when times are good, and there is help when they are not.'}]}
};
// HELPS[program][who] = [goal ids it is meant to help]. 'none' is leaving it alone. HELPS.tax is keyed by the rate.
// This is what its supporters hope for, not what happens. People who would leave a thing alone want the same goal, so it comes first and tax second.
const LOW=['tax','kids','work','learn']; // more pay kept: supper, customers for the shops, money to learn with. Not care: nothing in the town links low tax to help for older people
export const HELPS={
 care:{all:['kids','work'],need:['kids','work'],strict:['work','kids'],rota:['kids','work','tax'],none:['kids','tax']},
 cash:{all:['kids','home'],need:['kids','home'],strict:['work','kids'],none:['kids','tax']},
 jobs:{all:['work'],need:['work'],strict:['work'],none:['work','tax']},
 train:{all:['learn','work'],need:['learn','work'],strict:['learn','work'],none:['learn','tax']},
 rent:{all:['home'],need:['home'],strict:['home'],none:['home','tax']}, // left alone, rent is meant to pay for repairs and new homes
 build:{all:['home'],need:['home'],strict:['home','work'],allow:['home','tax'],none:['home','tax']},
 clinic:{all:['care','kids'],need:['care','kids'],strict:['care','kids'],none:['care','tax']},
 center:{all:['kids'],need:['kids'],strict:['kids'],none:['kids','tax']},
 elder:{all:['care'],need:['care'],strict:['care'],rota:['care','tax'],none:['care','tax']}, // left alone, friends really do take turns, and come on most days
 food:{all:['kids'],need:['kids'],strict:['kids'],none:['kids','work','tax']}, // left alone, shops can keep their shelves full and their staff on
 fare:{all:['work','care'],need:['work','care'],strict:['work'],none:['work','tax']},
 fair:{all:['care','work'],none:['work','tax']},
 tax:{0:LOW,5:LOW,7:LOW,8:LOW,10:['tax','kids','work'],15:['kids','care','learn'],20:['kids','care','learn','work'],50:['kids','care','learn','work']}
};
// TAXWHY[rate] = one short reason somebody would choose it. Every rate gets one, and both ways of thinking get the same kind of sentence.
const KEEP='Families keep more of their pay for food and bills.', SHARE='The town has more money to spend on help.';
export const TAXWHY={0:KEEP,5:KEEP,7:KEEP,8:KEEP,10:'Families keep most of their pay, and the town has some to spend.',15:SHARE,20:SHARE,50:SHARE};
// SHAPE[flat or step] = {name, why, short}. Two ways to share the same tax. Both get a reason of the same kind, and both are meant to help the same goals.
export const SHAPE={
 flat:{name:'Same rate for all',short:'same rate for all',why:'Everyone gives the same share, and extra work is never taxed at a higher rate.'},
 step:{name:'More from higher pay',short:'more from higher pay',why:'Homes with less keep more of their pay, and homes with more to spare put in more.'}};
// WORKWHY = {title, lines}: shown the first time a player opens the work number. Why a few people are looking for work even in good times.
export const WORKWHY={title:'Why is somebody always looking for work?',lines:['Even in good times, a few people are between jobs. Jobs end. People move to town. Some need other hours, or want a change.','Finding the right job takes weeks. Somebody has to post it, people apply, and one of them is picked.','So a few people looking is normal. When many people are looking, or the same person looks for a long time, something else is going on.']};
// JOKES: the rainbow door chapter tells one at each meeting, in this order, so none is told twice.
export const JOKES=['Kit measured the school door with a ruler. The door has not grown. Kit has.','Pip has asked the council for a bigger puddle.','Sol says the sky is the same height as last year. Sol checked.','Theo collects bus tickets. There are so many now that they have their own chair.','Tess had a birthday, and is telling everyone the new number.','Inez drew the honest graph again, on a longer piece of paper.'];
// GUESS[chapter id]: the opening question, worded so that it makes sense whatever is chosen. The others use the one in chapters.mjs.
export const GUESS={
 nora:'Compare this town with a childcare room and without one. After two seasons, whose home gains the most money from the room?',
 winter:'If only homes short of money get help, how many of them will miss out by the end of the chapter because they never fill in the form?',
 center:'A child’s start in life gets a score out of 100. If the family center opens for everyone, how much higher will scores be after one year than with no center?',
 elder:'If everyone over 75 gets help, how will the cost in the third year compare with the first?'
};
// The last chapter: which goals can be picked, and how each is counted
export const PICK={title:'What matters most to you?',
 lead:'Everyone in Alderbank wants all of these. Pick the three you care about most. There is no score and no right answer. At the end, we will look at your three first, and then at the rest.',
 ids:['kids','work','learn','home','tax','care'],
 measure:{kids:'kids',work:'worklive',learn:'learn',home:'homerent',tax:'tax',care:'care'}};
