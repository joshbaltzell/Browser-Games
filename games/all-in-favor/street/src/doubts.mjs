// "Is that really true?" Each chapter's best objections, and an honest answer to each. Nothing here depends on what the player chose.
// An answer says what is right about the objection and what this town leaves out. Findings come from the cards in history.json or the review behind them.
export const VIEW={market:'Someone who trusts markets',spend:'Someone who would spend more',community:'Someone who leans on family and neighbors'};
// DOUBTS[chapter id] = [{view, says, answer}]
export const DOUBTS={
 nora:[
  {view:'community',says:'Some parents want to be at home with a small child. That is work too, and nobody in this town even asks them!',
   answer:'That is right. No parent here ever says they would rather stay home. In life, many would, or want something in between. In Quebec, low-fee childcare helped more mothers take jobs, but how the children did later is disputed.'},
  {view:'market',says:'Somebody in this town would happily look after three children on Saturdays for a fair fee. Why can it only be the council or a kind friend?',
   answer:'Good question. Nobody here can start a paid Saturday service, though real neighbors do. Some parents could not afford the fee, and a free room might put that neighbor out of business. This town leaves all of that out.'}],
 payday:[
  {view:'spend',says:'Tax only looks at pay and rent. A home with a big pile of savings pays nothing on it, while the neighbors are counting coins!',
   answer:'True. This council can choose to take a bigger share of higher pay, and of rent, but savings and pensions are never taxed. Some would call taxing them fair. Others would say that money was taxed when it was earned, and saving should be encouraged.'},
  {view:'market',says:'Once a program starts, the people it pays will fight to keep it. Here you can end one with a tap. No real council has it that easy!',
   answer:'True. Nobody here gets together to save a program. In real towns, people who would lose a lot often speak loudest, while those who would save a little stay quiet. That can keep poor programs going. It can also save good ones.'}],
 winter:[
  {view:'community',says:'On my street we would have a soup pot going, and a list of who to check on. Here nobody can start one!',
   answer:'True. Here, neighbors can only sign up to look after children or help older people, and not in this chapter. Friends lend money and share suppers one by one. A real soup night can cost little, but someone must run it, and it can miss lonely people.'},
  {view:'market',says:'Let people keep their pay and they can save for the snow. Tax that pay in the autumn, and the savings jar is empty before the cold comes.',
   answer:'Tax does come out of the same pay that fills the jar, and this town counts that. But some homes here have little left to save, whatever the tax is. What suits a home with savings may not suit the one next door.'}],
 slump:[
  {view:'spend',says:'Hard times are when a town should borrow, and pay it back in the good years. Why must the money be in the council tin today?',
   answer:'This council can borrow to build homes, but never for daily bills. When the tin is empty, its own staff wait for their pay. Many real towns have the same rule. National governments can borrow, and can send help in a slump.'},
  {view:'market',says:'When the guests stop coming, somebody tries something new. In this town nobody can open so much as a lemonade stand!',
   answer:'True. The same shops are here from start to finish. Real slumps close some businesses and start others. And paying businesses to keep staff is hard to judge: for Germany, one paper’s estimates run from about 80,000 to over 400,000 jobs saved.'}],
 older:[
  {view:'market',says:'Years go by, and the whole town stands still! Leave people more of their money, and shops and wages grow a little every year.',
   answer:'It is true that nothing here grows by itself. A person can earn more by learning or steady work, but the town never gets richer year by year. Real growth is slow, but it adds up. How much low tax helps it is argued over.'},
  {view:'community',says:'This street used to raise its little ones together. Pay somebody else to do it for years, and people forget how.',
   answer:'This town cannot show that. Here, neighbors who sign up for turns do get tired of it, but friends never lose the habit of helping just because a program took over. In real life it might fade. Or friends might be glad of a rest, and help in other ways.'}],
 rent:[
  {view:'market',says:'Owners here wait until rents are high, then add a home or two a year. Make building really easy, and they would race each other!',
   answer:'They might. Owners here start slowly, and stop once rents are back to normal. In Auckland, building permits per person roughly doubled in five years after the rules eased. One team estimates rents would have been about 28% higher without that change.'},
  {view:'spend',says:'A home stands for a lifetime, so why must the council pay it off in five years? Spread the cost, and far more could be built.',
   answer:'Five years is short. Real building loans often run for decades, which makes each payment smaller. It also means more interest in the end, and a bill for people who had no say. This town offers only the one short loan.'},
  {view:'community',says:'Alma lives on this very street. Let her sit down with her neighbors over a cup of tea, and find a rent they can all live with.',
   answer:'That cannot happen here, because rents follow one rule for everyone. Some real landlords do ask less of a good neighbor. Others do not. Under a cap, some stop renting: in San Francisco, landlords it covered cut their rental homes by 15%.'}],
 center:[
  {view:'spend',says:'But the money comes back! Children who start well grow up, earn more and pay tax themselves. You stopped before the best part.',
   answer:'The chapter does end early. In England, one team put the benefits of centers like this at about £2 for every £1 spent, but called that very uncertain. A center here can fall short, but never do harm. In life, some early programs have disappointed.'},
  {view:'community',says:'What a small child needs most is a mom or dad with time for them, not a building with a rainbow on the door.',
   answer:'Parents matter here too. A child does better when a parent is rested and the home is not short of money. But no parent here can choose shorter hours just to be with a child. That is a real choice, left out here.'}],
 elder:[
  {view:'community',says:'Take turns for a few years, and a street gets better at it! People make friends and more join in. Here, they only ever get tired of it.',
   answer:'That is fair. Here, taking turns brings people some company, but it also uses up their goodwill, and quiet days bring that back. It never leads to new friendships or a bigger circle. In real life it can. Or it can stop when the person running it does.'},
  {view:'spend',says:'Why should help for Alma, who is 82, depend on one small town’s tin? Let the whole country share the bill, like any other insurance.',
   answer:'That choice is not here: this help comes out of one town’s tin. Japan does it: people aged 40 and up pay in, and about 6.1 million used the care each month in 2024. It costs about 1.8% of everything the country earns.'}],
 closing:[
  {view:'market',says:'If the bicycle works wants skilled people, let it teach them and pay for it! Why should the whole town buy the classes?',
   answer:'It never does that here. It only hires people who already have a trade, from a class or from another job. Many real businesses do teach new staff. Others hold back, because someone they have trained can leave for a different job.'},
  {view:'spend',says:'The hotel pays what it likes, because where else can people go? Set a lowest wage, so that a day’s work is worth doing.',
   answer:'You cannot choose that here, and workers cannot bargain together either. A lowest wage can raise pay. Set too high, it can cost people hours or jobs. Economists still argue about where that line is.'}],
 years:[
  {view:'market',says:'Take half of people’s pay, and plenty would work far less, or move over the bridge to Bellwick. Here nobody even packs a bag!',
   answer:'True. Nobody here can move away, and no shop can leave. People here do work less when tax is very high. How much less they would work in real life is argued over, so take this town as one guess, not the answer.'},
  {view:'spend',says:'Low tax looks easy when nothing ever wears out. Where are the roads, the pipes and the leaky school roof?',
   answer:'Not here. Before it chooses anything, this council’s only bill is pay for a teacher, a bus driver and a clerk, and a grant from outside covers much of it. Real towns have more to look after, so very low tax is harder there.'},
  {view:'community',says:'Fifteen years, and nobody got married, had a baby or moved to be near Grandma? Families are what hold a town together!',
   answer:'All of that is missing. Nobody here marries, has a baby, moves away or dies. So this town cannot show how tax, work or programs change families over the years, or show the help that only families can give.'}]
};
