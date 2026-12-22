# Common Hours: the Street stage

*Design for approval · December 21, 2026 · Builds on the [original design](2026-12-15-common-hours-design.md) and the paper town test in `games/common-hours/dev/spike-paper-town/`*

## What this is and why

A paper town where a small group of individuals live real economic lives: finding jobs, working, paying bills, shopping, raising children and having fun. You watch, tap anyone to see how they are doing, and nudge the town to see what changes.

Josh's words: "as much of a real economic simulator as possible." Activities should not be "just for the sake of being cute." Charm belongs in how something is done.

**The rule.** Every visible activity comes from a decision in the simulation, and tapping the person shows the reason.

**Goals**
- Every person has money, time, needs and reasons. Nothing they do is scripted.
- Every dollar comes from someone and goes to someone.
- Relative prices and wages are realistic, in small, friendly numbers.
- One change, such as a lost shift, can be followed from person to person.

**Not in this stage:** births, aging, deaths, marriage, moving house, new businesses, a second town, saving several towns, or languages other than English. These belong to the Town and Valley stages.

**It fails if** people look busy for no reason, the player needs a spreadsheet to follow it, or it claims to predict real towns.

## Approaches considered

| Approach | Trade-off |
|---|---|
| **1. Every person makes their own decisions. Josh picked this.** | Any person can be explained. Needs careful balancing and a small start. |
| 2. Simulate the whole economy and illustrate it with people | Handles big cities, but what you see on the street causes nothing. |
| 3. Keep scripted days and add money | Quickest, but nobody can lose a job, change plans or surprise you. |

## Tapping a person

Josh asked for: how their life is going, how much money they have, their income, their spending, and whether they are in debt. Example values:

```text
 NORA                          Hotel laundry · Kit's mum
 "Getting by, but one missed shift would hurt."

 HAS    $14 cash   $22 saved        OWES   $31 rent
                                           (9 days late)
 THIS MONTH
   Earned   $170    ████████████████
   Spent    $178    █████████████████      $8 short

 WHERE IT GOES                     HOW LIFE IS GOING
   Rent            $80  45%          Money    ▼ worried
   Groceries       $25  14%          Rest     ● tired
   Bills           $22  12%          Company  ▲ good
   Health          $20  11%
   Everything else $31  17%

 RIGHT NOW  Walking to Ray's for groceries
 BECAUSE    One day of food left. Payday was today.
 LATELY     Turned down Saturday's shift: nobody to watch Kit.
```

- **Summary line:** one plain sentence, chosen from the facts below it.
- **How life is going:** Money, Rest and Company, each with a word and a reason when tapped. There is no single happiness score.
- **More detail**, one tap deeper: income by source, each debt, rent as a share of income, how many days they could last without pay, and every payment this month.
- **Households:** shared bills and children's costs are shown for the household. A child's card shows their day and who is looking after them.
- **Shops** have a card too: sales, wages, rent, supplies, cash, and what is left for the owner.
- **Phone:** a bottom sheet. The first screen shows has, owes, earned, spent and right now.

A **town card** shows people looking for work, typical income, rent as a share of income, households behind on bills, and each shop's week.

## Money, in small numbers

**One town dollar stands for about 15 real ones.** A baker earns just under $10 a day. A month is four weeks (28 days). Amounts are stored in cents and shown rounded, with cents only for small prices.

| Job | US pay per hour | Town pay per day |
|---|---|---|
| Cashier | $15.83 | $8.50 |
| Hotel laundry, childcare, waiting tables, shop work | $16.78 to $17.03 | $9 |
| Baker, cook | $17.86 to $17.98 | $9.50 |
| Handyman | $23.84 | $12.50 |
| Bus driver | $28.39 | $15 |
| Teacher | $72,650 a year (average) | $18.50 |
| Nurse | $46.90 | $25 |

Hourly pay is the national median for May 2025, from the [Bureau of Labor Statistics](https://www.bls.gov/news.release/ocwage.t01.htm). Shop owners take no wage. They live on what is left over.

| Cost | Town price | Basis |
|---|---|---|
| Rent, small home | $80 a month | Survey: average rent spending divided by the share who rent |
| Utilities | $22 a month | Survey |
| Groceries | $12.50 a month per person | Survey |
| Health costs | $25 a month per household | Survey |
| Clothes | $6 a month | Survey |
| Eating out | about $12 a month | Survey. A diner meal is $1 (guess) |
| Fun | about $11 a month | Survey |
| Bus ride | $0.17 | Guess: a $2.50 fare |
| Childcare | $3.50 a day per child | Guess: one carer's pay, shared by several children |

Survey rows use the second-lowest fifth of US households in 2025, from the [Consumer Expenditure Survey](https://www.bls.gov/cex/tables/calendar-year/mean-item-share-average-standard-error/cu-income-quintiles-before-taxes-2025.xlsx).

**Does it hold together?** A baker living alone who works 20 days earns $190 a month and takes home $171 after a 10% tax (a guess). The costs above, with 40 bus rides, come to about $175. They have to skip a treat or two, or pick up a shift, which is the kind of tight but workable life we want. A parent on laundry pay comes up short without help, extra shifts or family care. Few people here have cars, so transport costs less than the US average.

## Who lives here

24 people: the 11 existing residents and 13 new ones. Names and jobs for new residents are proposals.

| Household | People | Starting situation |
|---|---|---|
| Nora | Nora, Kit (6) | Hotel laundry shifts. Needs care for Kit. |
| Len | Len | Pension. Can help with Kit, but gets tired. |
| Jo | Jo, Sol (9) | Older sister raising her brother. Hotel breakfast shifts. |
| Mika | Mika | Hotel laundry. Saves for books. |
| Fay | Fay, Pip (5) | Part-time at Ray's. Wants more hours. |
| Dot | Dot | Owns the diner. |
| Ray | Ray | Owns the grocery. |
| Alma | Alma | Owns the flats and rents them out. |
| Bruno | Bruno, Priya, Tess (15) | He owns the bakery. She is a nurse. |
| Walt | Walt, Inez, Theo (8) | Bus driver and teacher. Most secure household. |
| Mina | Mina | Cook at Dot's. |
| Ruth | Ruth | Owns the bookshop, which barely breaks even. |
| Omar | Omar | Town hall clerk. |
| Gus | Gus | Handyman. Income comes and goes. |
| Cal | Cal | Hotel porter with a credit card balance. |
| Lena | Lena | New in town, savings running down, looking for work. |
| Abe | Abe | Retired. Small pension, plenty of time. |

**Outside the town** is one labelled account for the hotel across the river, suppliers, utilities, health costs, the bank, pensions and the state. The town cannot be fully self-contained at this size, so the town card shows money coming in and going out.

## How people decide

**Each evening** a person plans tomorrow. Fixed commitments go in first: shifts, school, looking after children, sleep. Travel time counts, and nobody can be in two places at once. Then they fill the free time.

**For free time** they list what is possible, drop what they cannot afford, reach or fit in, and score the rest on need, cost, tiredness, company and personal taste. The winner, the runner-up and the reason are kept for the card. A little randomness is allowed, from a fixed seed so any town can be replayed.

**Spending order:** food, rent, utilities, health, travel to work, debts, clothes, then fun. People keep a cushion if they can. Personality changes how large.

**When money runs short,** in this order: skip treats, draw on savings, look for extra shifts, ask family or a close friend, use credit, pay a bill late. Credit is limited to about one month's pay, with about 1.7% interest a month (a guess).

**Rent** is due on day 1. After two missed months Alma decides between a payment plan and a formal notice, based on her own bills and the tenant's record. Nobody is evicted in this stage, because moving house comes later.

**Work.** Employers post shifts and jobs. People hear about them at the shop, from friends or on the noticeboard, apply if they can get there and have care, and the employer picks. Repeated missed shifts can cost someone a job.

**Children** need an adult, school or paid care at every moment. That care takes someone's real time.

**Shops** open, serve, restock, clean and close. Customers wait if there is a queue and leave if stock runs out. Each week the owner sets orders, hours and staffing from recent sales. Prices move by at most 5% a week. An owner who cannot pay everyone cuts their own pay first, then hours, then staff.

## What a day looks like

Ray opens at 6, carries out crates and serves the breakfast trade. Bags of shopping go home with real customers. Mid-morning he restocks. If the street is busy and the shop is quiet, he may juggle for a minute to draw people in, which gives a small, temporary boost in passers-by. After school there is a rush. At 6 he brings in the crates, counts the till and decides whether he can afford supper at Dot's.

Weekdays, Saturdays and Sundays differ. The clouds, geese, whale and UFO stay as they are: the sky is decoration, the street is not.

## What the player does

1. **Watch and follow.** This is the center of the game.
2. **Ask why.** Every person, shop and payment leads to its cause.
3. **Nudge.** Once a month the council votes: fund Saturday childcare, fund an earlier bus, or keep the money. These are the existing choices, priced to the new scale.
4. **Compare.** After a month, replay the same month with a different vote and see whose life changed.

**Time.** Normal speed is about 4 minutes a day and Fast is about 1 minute. **Next morning** and **Next week** jump ahead using exactly the same rules, then list what changed for the people you follow.

## How it is built

- **Simulation and picture stay separate.** The simulation is plain JavaScript with no drawing, so it can run quickly in tests. It works in five-minute steps and produces events. The paper town only shows them, and never decides an outcome.
- **One map** gives both sides the same walking times, so people arrive when the simulation says they do.
- **The paper town** is rebuilt cleanly from the test, keeping its art, camera and movement. It must still open by double-clicking.
- **Four Saturdays and Market Street** stay untouched until Josh chooses to replace them.
- **Art:** about 7 more sheets, roughly 45 cents, taking this game to 17 of its 20 images. New residents get three poses each. Existing residents gain carrying and working poses. Buildings gain a bakery and a clinic.
- **Phones:** follows the usual portrait, rotate and computer notices.

## Checks before calling it done

- Every payment balances to the cent, every day.
- The same seed gives the same town at every speed.
- Nobody is in two places, and no child is left without care.
- Twenty different towns, each run for a year, stay stable: no runaway wealth, and most shops survive.
- Household budgets stay near the survey: rent between 25% and 50% of income for most renters.
- Hardship is present but not universal. For reference, [16% of US adults](https://www.federalreserve.gov/publications/2026-economic-well-being-of-us-households-in-2025-economic-hardships.htm) did not pay all their bills in full in the month before the Federal Reserve's 2025 survey, and [12%](https://www.federalreserve.gov/publications/2026-economic-well-being-of-us-households-in-2025-savings-investments.htm) could not cover a $400 surprise by any means. The target range is 8% to 30% of households behind on something.
- Changing one vote produces differences that can be traced from payment to payment.
- Josh watches a day and can say why three people did what they did.

## Order of work

1. **The simulation, without pictures.** 24 people, one month, passing the money checks.
2. **Connect the paper town** with the existing art, plus the person card. Josh plays it here before any more art is bought.
3. **New art,** shop cards and the town card.
4. **The council vote** and month comparison.

## Calls made without asking Josh

- 24 residents rather than 30, to keep the art under the limit and everyone recognisable.
- The 15-to-1 money scale and the four-week month.
- No single happiness score.
- No evictions until moving house exists.
- Watching is the center and voting is a monthly nudge.
