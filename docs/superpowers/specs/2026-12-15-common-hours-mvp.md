# Common Hours · Four Saturdays

*Proposed first playtest for the [full game](2026-12-15-common-hours-design.md).*

**Can one council vote make a player care about five residents enough to replay the month?** Aim for a five-minute game. A five-year simulation with 50 residents can wait until this choice works.

## Play it on paper first

Read just this section to a player. Cover the results table.

> The Bellwick hotel has started sending shifts to workers' phones. On Saturday mornings there's often an empty chair at Dot's. Three people from Alderbank have come to the council.
>
> **Nora** — “I get the alert in time. If Dad's busy, I still can't go. Who'll watch Kit?”
>
> **Len** — “I love Saturdays with my grandson. I miss the people at my gardening club, too.”
>
> **Jo** — “I can do the early shift. The first bus gets me there fifty minutes late.”

The town has **$960 for four Saturdays**. Open the school for childcare, run an earlier bus, or keep the money. Each service costs $240 per Saturday. Pick one and name the person you hope it'll help.

Before the vote, let the player ask who currently works at the hotel. Mika usually covers shifts Nora can't take. That information must be discoverable even though Mika didn't attend the meeting.

## One screen and one decision

1. Use the [handcrafted neighborhood](../../../games/common-hours/assets/alderbank.webp) as a still backdrop. The diner opens residents' requests. The school and bus stop show the two proposals. Bellwick appears as a destination on the timetable.
2. Vote once. Advance one Saturday at a time. Show who boarded, who watched Kit and who worked. Use names and simple markers. Tap a person for a one-sentence explanation based on the actual decision.
3. After four Saturdays, show a receipt and a changed routine. Offer **Try another vote**. Reuse the same starting month and show differences from the previous run. No branching saves.

## Rules that earn their place

- **One employer.** The offscreen hotel offers two four-hour shifts each Saturday at $18 an hour. Each has one opening. Only Jo is qualified for the 7 am shift. Nora and Mika want the 8 am shift.
- **One technology.** Nora gets a mobile alert before Mika checks the desktop board. The hotel gives the first feasible applicant the job. Mika is always available for the 8 am shift. In a developer check, reverse their notification order. The earlier applicant should win without changing anybody's pay rate or personality.
- **One travel constraint.** The ordinary bus gets workers to the hotel at 7:50 am. The extra run arrives at 6:50 am. Seats are plentiful. Keep the ordinary route in all versions.
- **One relationship with memory.** Nora uses the school first if it's open. Otherwise Len helps unless he helped last Saturday. He starts rested. Watching Kit costs him that week's club visit. When neither option works, Nora stays with Kit. The care room opens at 7 am and closes at 1 pm. Nora can drop off before the ordinary bus and return at 12:40 pm.
- **One budget.** This short trial replaces the full design's annual contract. Assume reliable outside providers. Charge the city once per service day, even if a place goes unused. Keep hotel wages, public spending and unpaid care separate. All prices and behaviors are illustrative.

## Pencil-and-paper answer key

These are expected outcomes under the rules above. Derive the assignments from the rules in the game. Hard-coding the totals would defeat the test.

| Vote | Nora's shifts | Mika's shifts | Jo's shifts | Hotel wages | Len's club visits | City funds left |
|---|---:|---:|---:|---:|---:|---:|
| Keep the money | 2 | 2 | 0 | $288 | 2 | $960 |
| Saturday childcare | 4 | 0 | 0 | $288 | 4 | $0 |
| Earlier bus | 2 | 2 | 4 | $576 | 2 | $0 |

**The reveal.** Childcare gives Nora $144 more and Len two mornings back. Mika loses $144. The hotel fills the same four shifts. The bus fills four additional shifts, all for Jo. Show each person's change before the totals. These figures cover the hotel's payroll only. They say nothing about overall economic returns on either service.

## Decide whether to build more

Try this with five people. As a working target, at least four should be able to explain one benefit and one cost without prompting. At least three should choose another vote on their own. Use these targets to spot usability problems.

- **If nobody notices Mika**, make the existing worker easier to find before adding residents.
- **If the vote feels too obvious**, try one variation on paper. Let Mika work only the first and third Saturdays. Now the other two shifts go unfilled without school care. Test whether players recognize when childcare increases the number of shifts filled.
- **If players want to change course**, add a second vote after week two. Let them redirect the remaining $480. Keep the same people and rules.

| Effort estimate for one developer | Hours |
|---|---:|
| Paper trial and revisions | 2–4 |
| Deterministic rules and checks | 6–10 |
| One browser screen, explanations and replay | 12–18 |
| Playtesting and fixes | 4–8 |
| **Total using the existing still art** | **24–40** |

Defer walking animations, 3D rendering, procedural residents, dynamic markets, taxes, aging, births, city expansion, other technologies and long-term saves. This trial tests the appeal of governing through personal stories. The next technical challenge is whether similar stories emerge from a larger population.
