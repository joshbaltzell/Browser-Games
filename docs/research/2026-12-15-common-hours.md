# Common Hours — what would make these cities believable?

Design research for a fictional population simulator, December 15, 2026. These are proposed tests. No simulation has been run or calibrated. The US surveys below give the first scenario a common reference point. The cities can have their own geography and history.

## The first council decision

Compare three versions of the same winter meeting. In one, Alderbank funds Saturday care. In the second it buys an early bus. In the third it keeps its money. Lock the same smartphone rollout, initial residents and outside demand across the three. Let job applications, staffing, visits, taxes and family decisions respond. Compare the first quarter before the next council decision. For a full-year test, use the same predeclared rule for later budget adjustments.

| Question | Check |
|---|---|
| Did families gain access to work? | Track all starting households with children, including those who never apply. Count additional paid hours and changes in cash after taxes, fares and care. Check the number of hotel shifts filled across the region. |
| Did time pass from one person to another? | Compare parents' time with children, relatives' unpaid care, provider hours, drivers' hours and routines people chose to keep. Include a family that benefited without earning more. |
| Who paid and who gained? | For each city reconcile the contract payments, outstanding promises and changes in tax receipts. Count intercity transfers once. A payment to a local driver is a cost to the operator and income to the driver. |
| Did everyone have a voice? | Compare households reporting a problem with households whose schedules reveal the same barrier. Test a meeting held during a shift against written submissions open all week. |

Define a missed opportunity as one person and one known open shift they wanted but couldn't take. Save all barriers and count the opportunity once. Report vacant shifts separately. Three parents could all lack care for the same job, and a fourth person could still fill it. Use the same definition for last year's figures, the budget promise and the review.

## Three checks with numbers

Use a separate reference run with a roughly comparable population, prices, period and technology schedule. Combine many simulated regions before comparing small groups. Keep the free-play world free to diverge.

| Check | Real-world reference | How to use it |
|---|---|---|
| Does buying a phone take time to catch on? | Among US adults, 83% owned a mobile phone of some kind and 35% owned a smartphone in May 2011. Smartphone ownership was 67% in April 2015 and 81% in February 2019. [Pew mobile survey series](https://www.pewresearch.org/internet/fact-sheet/mobile/) | Set initial ownership and tune affordability using the early period. Reserve 2015 and 2019 to check the shape of adoption. Count smartphone owners inside the mobile total. Record ownership separately from minutes used. |
| Does caring for a child change the day? | In 2019 adults living with a child under six averaged 2.2 hours per day of primary care of household children. Where the youngest was 6–17, the average was 48 minutes. [BLS American Time Use Survey, 2019](https://www.bls.gov/news.release/archives/atus_06252020.htm) | Measure all adults in each household type, including those who did no care that day. Include weekends. Fit the younger group first. Check the older group separately. Keep supervision while cooking as an overlapping responsibility, so the clock still sums to 24 hours. |
| Are budgets plausible across household types? | In 2019 housing was 32.8% of average US consumer expenditures. The shares for married couples with children and one-parent units with a child under 18 were 30.7% and 35.7%. [BLS Consumer Expenditures, table B](https://www.bls.gov/news.release/archives/cesan_09092020.htm) | Compare total housing spending divided by total spending for the corresponding group, including the same expense categories. Keep rent divided by income as a separate game statistic. If the model covers only renters or omits expenses, use a compatible subset of [CE tables](https://www.bls.gov/cex/tables.htm) or mark the comparison unavailable. |

Decide tolerances before looking at the reserved results. Log the model version, targets used for fitting, differences on the reserved checks and the simulated range. A miss is useful. For example, if smartphone uptake matches but families never cancel service after a job loss, look at how the monthly bill competes with groceries.

## Check the changes between snapshots

- **Households.** The [Census Survey of Income and Program Participation](https://www.census.gov/programs-surveys/sipp.html) follows people over time. Use matched months to examine job loss, changes in income, who moves in together and how long it takes to find work. Matching the number of people employed can hide a world where everyone switches jobs every month.
- **Generations.** Use [Census historical fertility tables](https://www.census.gov/data/tables/time-series/demo/fertility/his-cps.html) to check births by age and lifetime childlessness over many runs. Match age bands and denominators. Track birth timing separately from completed family size. A five-year delay can look like a collapse if the run stops too soon.
- **The pandemic.** The [BLS pandemic labor supplement](https://www.bls.gov/cps/effects-of-the-coronavirus-covid-19-pandemic.htm) covers May 2020 through September 2022. Distinguish people working remotely because of the pandemic from everyone already working at home. Compare missed work and remote work by occupation in a historical scenario. Use a separate scenario to vary school closures or income support.

## What psychology and network research can tell us

**Being alone and feeling lonely can diverge.** [Hawkley and Cacioppo](https://pubmed.ncbi.nlm.nih.gov/20652462/) discuss perceived social isolation. Record the number of interactions, the people someone trusts enough to ask for help, and the gap between wanted and experienced connection separately. Our formula for that gap is a design hypothesis. Avoid clinical labels.

**A person can use the same app in very different ways.** [Allcott and colleagues](https://www.aeaweb.org/articles?id=10.1257/aer.20190658) studied four weeks of Facebook deactivation around a US election. Time shifted to several activities, including solitary TV and seeing friends and family. In a model experiment, disable just the feed, retain messages and track where the minutes go. The study cannot supply a universal effect for all ages, platforms or decades.

**Information and care travel along different relationships.** [Rajkumar and colleagues](https://pubmed.ncbi.nlm.nih.gov/36107999/) tested changes in professional network recommendations on LinkedIn. The job results varied with tie strength and industry. Give an acquaintance the chance to bring unfamiliar job news. Separately model whether that person would watch a child. Test how much changes when referrals are removed but public listings remain.

## How to challenge a result

Take the claim *mobile access helps parents work more*. Preselect parents employed in shift work at the fork. Follow those same people, including movers and those who lose jobs. Count paid hours, unpaid care supplied by others, missed routines and disposable cash after service fees. Compare the whole region too. One parent's extra shift may simply be another worker's lost shift.

1. Run an identical pair with no change. Histories should match exactly.
2. Enable access in one branch. Count offers sent, seen in time, feasible, accepted and worked. Identify which step changed.
3. To isolate the channel from the bill, take a new snapshot after adoption, just before a monthly billing cycle. For one month, keep the same subscribers and service plans in all four runs. Cross mobile shift alerts on or off with the next service bill charged or waived. Keep desktop listings, calls and texts available. Compare alerts at the same price, then prices at the same alert setting. Clearly mark the temporary subscription constraint. The main experiment still lets people buy, drop or share service freely.
4. Change how readily employers offer late shifts and how willing relatives are to provide care. If either choice reverses the result, show the reversal.
5. Report the distribution of paired differences across independent starting worlds. The spread describes variation inside the model. It cannot establish a real-world causal effect.

Keep an [ODD model description](https://www.jasss.org/23/2/7.html) with each released rule set. Record entities, update order, starting conditions, inputs and decision rules. For each adjustable value, record its unit, source or rationale, plausible range and whether it is measured, fitted or speculative.

## A result worth investigating

Suppose the city average shows stronger friendships after a social platform launches. Three different stories could fit that result.

| Possible explanation | What to examine |
|---|---|
| Friends who moved apart resumed contact. | Follow pairs who already knew each other at launch. Check reciprocal conversations, visits and offers of help after a move. |
| Highly connected people joined first. | Compare members and nonmembers **before** launch. Compare the same starting population across worlds regardless of who joined. |
| Less connected people moved to the other city. | Calculate the change for today's residents, for the original residents wherever they now live, and for both cities together. Report deaths separately. |

Show an example pair, the count of similar pairs and a counterexample if one exists. Measure concrete exchanges separately from the simulator's own relationship score. A rule that rewards messages will mechanically raise that score when people message more. Whether anyone shows up when asked for help is a better second question.
