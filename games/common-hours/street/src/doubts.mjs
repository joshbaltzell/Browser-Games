// "Is that really true?" Each chapter's best objections, and an honest answer to each. Nothing here depends on what the player chose.
// An answer says what is right about the objection and what this town leaves out. Findings come from the cards in history.json or the review behind them.
export const VIEW={market:'Someone who trusts markets',spend:'Someone who would spend more',community:'Someone who leans on family and neighbors'};
// DOUBTS[chapter id] = [{view, says, answer}]
export const DOUBTS={
 nora:[
  {view:'community',says:'Some parents want to be at home with a small child. That is work too, and nobody in this town even asks them!',
   answer:'That is right. No parent here ever says they would rather stay home. In life, many would, or want something in between. In Quebec, low-fee childcare helped more mothers take jobs, but how the children did later is disputed.'},
  {view:'market',says:'Somebody on this street would happily mind three children on Saturdays for a fair fee. Why is it only the council or a kind friend?',
   answer:'Good question. Nobody here can start a paid Saturday service, though real neighbors do. Some parents could not afford the fee, and a free room might put that neighbor out of business. This town leaves all of that out.'}],
 payday:[
  {view:'spend',says:'One tax rate for everybody? And the landlord’s rent isn’t taxed at all! People with more should pay a bigger share.',
   answer:'That is how it works here: one rate on pay and shop profits, and no tax on rent or pensions. Many places ask a bigger share of bigger pay, which can go easier on homes with little. People disagree about how much is fair.'},
  {view:'market',says:'Once a program starts, the people it pays will fight to keep it. Here you can end one with a tap. No real council has it that easy!',
   answer:'True. Nobody here gets together to save a program. In real towns, people who would lose a lot often speak loudest, while those who would save a little stay quiet. That can keep poor programs going. It can also save good ones.'}],
 winter:[
  {view:'community',says:'On my street we would have a soup pot going, and a list of who to check on. Here nobody can start one!',
   answer:'True. Friends here lend money and share suppers, but each one acts alone. Nobody can set up a soup night. Real neighbors do, and it can cost very little. It does need someone to run it, and it can miss people with few friends.'},
  {view:'market',says:'Let people keep their pay and they can save for the snow. Tax it in the autumn, and the jar is empty before the cold comes.',
   answer:'Tax does come out of the same pay that fills the jar, and this town counts that. But some homes here have little left to save at any tax rate. What suits a home with savings may not suit the one next door.'}],
 slump:[
  {view:'spend',says:'Hard times are when a town should borrow, and pay it back in the good years. Why must the money be in the tin today?',
   answer:'The council here cannot borrow at all, so when the tin is empty its own staff wait for their pay. Many real towns cannot borrow for daily bills either. They can borrow to build, and national governments can send help in a slump.'},
  {view:'market',says:'When the guests stop coming, somebody tries something new. In this town nobody can open so much as a lemonade stand!',
   answer:'True. The same four shops are here from start to finish. Real slumps close some businesses and start others. And paying firms to keep staff is hard to judge: for Germany, one paper’s estimates run from about 80,000 to over 400,000 jobs saved.'}],
 older:[
  {view:'market',says:'You keep comparing us with Bellwick. But Bellwick collects tax and lets it pile up in a tin. A town that did less would give it back!',
   answer:'That is right. Bellwick runs no programs, but it keeps collecting tax, and what it does not spend stays in its tin. With a lower tax, homes there would keep more of their pay. Remember that when you compare the two towns.'},
  {view:'community',says:'This street used to raise its little ones together. Pay somebody else to do it for years, and people forget how.',
   answer:'This town cannot show that. Friends here never lose the habit of helping, however long a program runs. In real life the habit might fade. Or friends might be glad of a rest, and help in other ways.'}],
 rent:[
  {view:'market',says:'High rents are a big sign that says “build here!” Let owners build and they will. Why is only the council allowed to?',
   answer:'It is a real gap. No owner here can add a home. In Auckland, the city allowed more homes on most of its housing land. One team estimates that rents six years later would have been about 28% higher without that. It did take years.'},
  {view:'spend',says:'If homes were this cheap, every council would have built them already! The real thing takes a loan, and years of paying it back.',
   answer:'You are right. Homes here cost the council far less than real ones do, so building looks better than it should. Real towns often borrow to build and pay it back slowly. This council cannot borrow.'},
  {view:'community',says:'Alma lives on this very street. Let her sit down with her neighbors over a cup of tea, and find a rent they can all live with.',
   answer:'That cannot happen here, because rents follow one rule for everyone. Some real landlords do ask less of a good neighbor. Others do not. Under a cap, some stop renting: in San Francisco, landlords it covered cut their rental homes by 15%.'}],
 center:[
  {view:'spend',says:'But the money comes back! Children who start well grow up, earn more and pay tax themselves. You stopped before the best part.',
   answer:'The chapter does end early. In England, one team put the benefits of centers like this at about £2 for every £1 spent, and called that very uncertain. In this town a center can never do harm. In life, some early programs have disappointed.'},
  {view:'community',says:'What a small child needs most is a mom or dad with time for them, not a building with a rainbow on the door.',
   answer:'Parents matter here too. A child does better when a parent is rested and the home is not short of money. But no parent here can choose shorter hours just to be with a child. That is a real choice, left out here.'}],
 elder:[
  {view:'community',says:'Put a sign-up sheet on the hall door, and someone would climb those stairs every day. You let the council organize, but never us!',
   answer:'That is a real gap. Older people here ask only a few friends, and nobody can start a list. With more people taking turns, fewer days would likely go by with nobody. Real lists need an organizer, though, and they can fade.'},
  {view:'spend',says:'Why should Alma’s help depend on one small town’s tin? Let the whole country share the bill, like any other insurance.',
   answer:'That choice is not in this town, which pays its own way. Japan does it: people aged 40 and up pay in, and about 6.1 million used the care each month in 2024. It costs about 1.8% of everything the country earns.'}],
 closing:[
  {view:'market',says:'Everybody passes? In one season? I have seen people drop out in week three. And a certificate is not a job!',
   answer:'You are right. Everyone who takes a class here passes, and that is too good to be true. A review of about 200 studies found that job programs did little in the first year, and more after two. Real classes are slower and less certain.'},
  {view:'spend',says:'The hotel pays what it likes, because where else can people go? Set a lowest wage, so that a day’s work is worth doing.',
   answer:'You cannot choose that here, and workers cannot bargain together either. A lowest wage can raise pay. Set too high, it can cost people hours or jobs. Economists still argue about where that line is.'}],
 years:[
  {view:'market',says:'Take half of people’s pay, and plenty would work far less, or move over the bridge to Bellwick. Here nobody even packs a bag!',
   answer:'True. Nobody here can move away, and no shop can leave. People do work less when tax is very high, but many economists would expect a much bigger drop at 50% than this town shows. They disagree about how big.'},
  {view:'spend',says:'Low tax looks easy when nothing ever wears out. Where are the roads, the pipes and the leaky school roof?',
   answer:'Not here. This council’s only regular bill is pay for a teacher, a bus driver and a clerk, and a grant from outside covers much of it. Real towns have more to look after, so very low tax is harder there.'},
  {view:'community',says:'Fifteen years, and nobody got married, had a baby or moved to be near Grandma? Families are what hold a town together!',
   answer:'All of that is missing. Nobody here marries, has a baby, moves away or dies. So this town cannot show how tax, work or programs change families over the years, or what families do for a town that nothing else can.'}]
};
