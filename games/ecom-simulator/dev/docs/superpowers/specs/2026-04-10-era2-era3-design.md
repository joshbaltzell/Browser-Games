# Era 2 & Era 3 Design Spec

**Date:** 2026-04-10
**Status:** Approved (brainstorm complete)
**Scope:** Two new eras extending the game from 2000 to 2006, including visual themes, products, events, tech upgrades, marketing channels, and era goals.

---

## Overview

The game currently covers Era 1 (1994-1999) with Win 3.1 and Win 95 visual themes. This spec adds:

- **Era 2: The Dotcom Bust (2000-2002)** — Windows 98 theme
- **Era 3: Web 2.0 & Recovery (2003-2006)** — Windows XP theme

Each era introduces new products, events, tech upgrades, marketing channels, competitors, and a distinct economic goal. The player's experience should feel meaningfully different in each era — not just the same game with a new skin.

---

## Era 2: The Dotcom Bust (2000-2002)

### Theme: Windows 98

Visual changes from Win 95:
- **Teal desktop background** (#008080) — the iconic Win98 default
- **Refined bevels** — slightly flatter, less chunky than Win95
- **Same gradient titlebars** — nearly identical blue gradient to Win95
- **Quick Launch bar** in taskbar — small icon shortcuts next to Start
- **Outlook Express** replaces Eudora as the email client overlay
- **IE 5** replaces Netscape as the default browser overlay
- **Toolbar buttons** slightly flatter with subtle border changes
- **Solitaire** unlocks as a second mini-game (alongside Minesweeper)

Transition animation: Windows 98 Setup wizard (similar structure to the existing Win95 Setup, with Win98 branding and step text).

### Era Goal: Survival → Acquisition

Two-phase goal within the era:
1. **2000-2001: Survive** — Don't go bankrupt. The goal bar tracks cash runway ("Months of runway remaining" instead of revenue target). Revenue targets disappear — staying alive is the only metric.
2. **2002: Attract acquisition** — If you survived, larger companies start making offers. The era ends with an acquisition event. Offer price is based on revenue, brand trust, and tech adoption. The player can accept (score multiplier, era ends) or decline (continue into Era 3 independently).

### Products

**Carried from Era 1:**
- General Books (steady demand, the Amazon staple)
- Music CDs (declining — iPod effect hits in Era 3)
- Boxed Software (declining — digital downloads emerging)
- Computer Accessories (steady)
- Board Games & Toys (steady)

**Phased out:**
- VHS Tapes — demand drops to near-zero by 2001. Existing stock becomes a liability.

**New products:**
| Product | Wholesale | Suggested Retail | demandBase | Unlock Year | Notes |
|---------|-----------|-----------------|------------|-------------|-------|
| DVDs | $5 | $17.99 | 12 | 2000 | Replaces VHS. Demand surges when DVD Player Price Drop event fires. |
| MP3 Players | $40 | $99.99 | 3 | 2001 | High margin, low volume. Demand grows yearly. |
| Digital Cameras | $60 | $149.99 | 2 | 2000 | Very high margin, very low volume. Niche early adopter product. |
| PDAs (Palm Pilots) | $30 | $79.99 | 3 | 2000 | Moderate demand. Dies in Era 3 when smartphones emerge. |
| Software Downloads | $2 | $19.99 | 6 | 2001 | Digital product: no warehouse cost, no shipping. Lower demand but pure margin. |
| Digital Music | $0.50 | $0.99 | 8 | 2002 | Per-track pricing. Very high volume, very low margin. No warehouse cost. |

### Marketing Channels

**Carried from Era 1:** word_of_mouth, web_directory, link_exchange, email_newsletter (weakened by spam filters), banner_ads (declining effectiveness)

**Phased out or weakened:**
- newspaper_classifieds, local_radio, yellow_pages — demand drops, still available but poor ROI
- usenet_ads — effectively dead
- aol_keywords — still works but declining

**New channels:**
| Channel | Cost/Week | Impressions | Unlock Year | CTR | Notes |
|---------|-----------|-------------|-------------|-----|-------|
| Google AdWords | $75/week | 1500 | 2000 | 0.04 | PPC model. High targeting. Cost rises over time as competition increases. |
| Amazon Marketplace | $50/week + 15% rev | 2000 | 2001 | 0.03 | Guaranteed traffic but fees eat margins. Strategic tension: independence vs survival. |
| eBay Listings | $30/week + 10% rev | 800 | 2001 | 0.025 | Auction format. Good for clearing excess inventory. Variable pricing. |
| Popup Ads | $40/week | 1200 | 2000 | 0.01 | Cheap impressions but terrible CTR. Backlash event can reduce effectiveness further. |

### Tech Upgrades

| Upgrade | Cost | Dev Time | Effect | Unlock |
|---------|------|----------|--------|--------|
| PayPal Integration | $1,200 | 3 weeks | Trust +15%, conversion +8%. Reduces identity theft event impact. | After PayPal scripted event |
| Product Reviews | $600 | 2 weeks | Conversion +5%, but random negative review events can tank a product for 2 weeks. | 2001 |
| Inventory Management System | $800 | 3 weeks | Warehouse worker capacity +50% (handles ~60 orders instead of ~40). | 2000 |
| Email Automation | $500 | 2 weeks | Order confirmations + shipping notices. Trust +5%, repeat purchase rate +10%. | 2000 |
| Flash Animations | $300 | 1 week | Cosmetic. Slight conversion boost (+2%). Historically accurate waste of money. | After broadband event |
| Fraud Detection | $1,000 | 4 weeks | Reduces chargebacks by 80%. Lessens identity theft scare event impact. | 2001 |

### Scripted Events

| Event | Year | Effect |
|-------|------|--------|
| NASDAQ Crash | 2000 | VC funding freezes. If VC-backed: emergency board meeting — cut 30% costs or lose funding. Base traffic drops 20% industry-wide for 6 months. |
| Pets.com Shuts Down | 2000 | Flavor news event. Competitor "WebMart" may go bankrupt (50% chance), freeing market share. |
| PayPal Launches | 2001 | Unlocks PayPal Integration tech upgrade. Mentor email explains trust benefits. |
| Broadband Adoption | 2001-2002 | Base traffic increases 30% for all stores. Unlocks Flash Animations tech upgrade. |
| Google AdWords Launches | 2000 | Unlocks Google AdWords marketing channel. Early adopter bonus: 50% cheaper clicks for first 6 months. |
| Amazon Marketplace Opens | 2001 | Unlocks Amazon Marketplace channel. Mentor email explains the independence vs survival tradeoff. |
| eBay Goes Mainstream | 2001-2002 | Unlocks eBay Listings channel. Mentor email positions it as a way to liquidate excess inventory. |

### Random Events

| Event | Trigger | Effect |
|-------|---------|--------|
| Investor Demands Layoffs | VC-funded only | Must fire 50% of staff or lose VC funding. Choice event. |
| Failed Startup Fire Sale | Random | Can buy inventory at 70% off. One-time purchase opportunity. |
| Spam Filter Apocalypse | Random | Email newsletter CTR drops 60% for 8 weeks. |
| Identity Theft Scare | Random | Trust drops 10% industry-wide. SSL + PayPal + Fraud Detection reduces impact. |
| Pop-Up Ad Backlash | Random | Banner ad and popup ad effectiveness drops 40% for 6 weeks. |
| DVD Player Price Drop | Random | DVD demand surges 3x for 4 weeks. VHS demand drops to 0. |
| Cyber Monday Wave | Random, Q4 only | All product demand surges 2x for 3 weeks. Fulfillment failures spike without enough staff. |
| Web Host Goes Bankrupt | Random | Site down 1-2 weeks unless you pay $2,000 emergency migration. Zero revenue during downtime. |

### Staff Roles

Same 5 roles as Era 1 (Warehouse Worker, Web Developer, Marketer, Copywriter, Customer Service Rep) with the following changes:
- **Salary inflation:** All salaries increase ~20% from Era 1 levels
- **Max staff:** Increases from 10 to 15
- Staff carry over from Era 1 (player keeps their team)

### Competitors

**Carried from Era 1:** BooksOnline (aggressive price-cutter), NetShop (marketing-heavy)

**WebMart fate:** 50% chance of going bankrupt during Pets.com event. If it survives, it continues with reduced cash and market share. If it dies, its market share is redistributed.

**New competitor (if WebMart dies):**
| Name | Strategy | Products | Notes |
|------|----------|----------|-------|
| BargainByte | Steady, cost-focused | DVDs, Software Downloads, Digital Music | Born-in-the-bust survivor. Low prices, digital-first. Represents the new breed of lean e-commerce. |

---

## Era 3: Web 2.0 & Recovery (2003-2006)

### Theme: Windows XP "Luna"

Visual changes from Win 98 — this is the **big visual leap**:
- **Luna theme** — rounded corners, blue/green color scheme, no more flat grey
- **Bliss wallpaper** — the iconic green hill + blue sky desktop background
- **Rounded titlebars** — 8px border-radius on top corners, deeper blue gradient (#0a246a → #4a8bc7)
- **Colored window controls** — red/orange close button, blue minimize/maximize
- **Green Start button** — replaces grey Start with the iconic green pill shape
- **Blue gradient taskbar** — replaces flat grey
- **Toolbar hover effects** — buttons highlight blue on hover
- **Drop shadows on windows** — replaces hard bevels
- **Tahoma font** — cleaner, more readable than MS Sans Serif
- **Firefox** replaces IE as browser overlay (2004+)
- **Spider Solitaire** unlocks as mini-game

Transition animation: Windows XP Setup wizard (blue gradient background, product activation step, "Welcome to Windows XP" finish screen).

### Era Goal: Scale → IPO

The endgame:
1. **2003-2005: Empire building** — Grow revenue aggressively using Web 2.0 tools. Revenue target returns but at a much higher level (e.g., $100K/month).
2. **2006: IPO preparation** — Must hit composite metrics: revenue threshold, growth rate, customer base size, brand trust score, and tech adoption level. Meeting all criteria triggers the IPO event — the ultimate win condition for the game.

If the player was acquired in Era 2 (accepted the offer), they play Era 3 as a division of the larger company — different flavor text but same mechanics, with a larger starting cash pool.

### Products

**Carried from Era 2:**
- General Books (steady)
- DVDs (strong, starting to plateau)
- Computer Accessories (steady)
- Board Games & Toys (steady)
- MP3 Players (growing)
- Software Downloads (growing)
- Digital Music (growing fast)

**Phased out or declining:**
- Music CDs — demand craters after iPod/iTunes effect event
- PDAs — demand drops to near-zero (smartphones coming)
- Boxed Software — replaced by downloads
- Digital Cameras — commoditized, margins shrink

**New products:**
| Product | Wholesale | Suggested Retail | demandBase | Unlock Year | Notes |
|---------|-----------|-----------------|------------|-------------|-------|
| Video Games (PS2/Xbox) | $25 | $49.99 | 10 | 2003 | High demand, decent margin. Console cycle drives demand spikes. |
| Cell Phone Accessories | $3 | $14.99 | 15 | 2003 | Very high volume, low cost. The "impulse buy" product. |
| Home Electronics | $80 | $199.99 | 3 | 2004 | Flat screens, routers, networking gear. High margin, low volume. |
| eBooks | $1 | $9.99 | 5 | 2005 | Digital product. No warehouse cost. Growing slowly. |
| Streaming Subscriptions | $0 | $9.99/mo | 4 | 2006 | Recurring revenue. Each "sale" adds a subscriber who pays $9.99/month (4 weeks) indefinitely. ~5% monthly churn. No inventory cost. Revenue grows as subscriber base grows. |

### Marketing Channels

**Carried from Era 2:** Google AdWords (costs rising), Amazon Marketplace, eBay Listings, word_of_mouth, email_newsletter (recovering post-spam-filter)

**Phased out:** popup_ads (dead), newspaper_classifieds (dead), usenet_ads (dead)

**New channels:**
| Channel | Cost/Week | Impressions | Unlock Year | CTR | Notes |
|---------|-----------|-------------|-------------|-----|-------|
| MySpace Page | $0 (requires marketer staff) | 600 | 2003 | 0.03 | Free but viral potential. Random "MySpace viral" events possible. Requires staff member to maintain. |
| Company Blog | $0 (requires copywriter staff) | 400 | 2004 | 0.05 | Builds SEO and trust over time. Effectiveness grows each month it's active. Requires staff. |
| YouTube Product Videos | $100/week | 2000 | 2005 | 0.035 | Expensive to produce, massive reach. "Viral video" random events can spike it to 10x. |
| Affiliate Program | $0 + 8% rev | 1000 | 2004 | 0.02 | Others sell for you. Passive but fraud risk (see affiliate fraud event). Requires Affiliate Program tech upgrade. |
| SEO (organic) | $0 (requires SEO tech upgrade) | Scales with content | 2003 | N/A | Not a "channel" in the traditional sense. SEO tech upgrade + blog + time = growing organic traffic. |

### Tech Upgrades

| Upgrade | Cost | Dev Time | Effect | Unlock |
|---------|------|----------|--------|--------|
| SEO Optimization | $1,500 | 4 weeks | Organic traffic +40% and grows 2%/week. Major long-term investment. | After Google Becomes King event |
| Company Blog / CMS | $800 | 3 weeks | Trust +3%/month (compounds). Requires copywriter on staff. Feeds into SEO. | 2004 |
| AJAX Shopping Experience | $3,000 | 6 weeks | Conversion +15%. No page reloads. The big expensive upgrade of the era. | After AJAX Revolution event (2005) |
| Affiliate Program | $1,200 | 4 weeks | Enables affiliate marketing channel. Passive revenue stream. | 2004 |
| RSS Feed | $400 | 1 week | Subscribers get product updates. +5% repeat purchase rate. Low cost, steady value. | 2004 |
| Customer Accounts & Wishlists | $1,000 | 3 weeks | Repeat purchase rate +20%. Customers save items and come back. | 2003 |
| Analytics Dashboard | $800 | 2 weeks | Information upgrade: see traffic sources, product conversion rates, customer demographics. Helps player make better decisions. | 2003 |

### Scripted Events

| Event | Year | Effect |
|-------|------|--------|
| MySpace Explodes | 2003-2004 | Unlocks MySpace Page marketing channel. Social media arrives. |
| Facebook Launches | 2004 | Flavor news event only ("A college kid just launched something called 'The Facebook'..."). Foreshadows Era 4. No gameplay impact. |
| YouTube Launches | 2005 | Unlocks YouTube Product Videos channel. "Viral video" random events become possible. |
| Google IPOs at $85/share | 2004 | Tech confidence returns. VC funding reopens at stricter terms. AdWords costs increase 30%. |
| Amazon Prime Launches | 2005 | Customer satisfaction now factors in shipping speed. Players must invest in logistics or lose customers. If on Amazon Marketplace, Prime helps. |
| Blogging Goes Mainstream | 2003-2004 | Unlocks Company Blog/CMS tech upgrade. Mentor email explains content marketing. |
| Google Becomes King of Search | 2003 | Unlocks SEO Optimization tech upgrade. Mentor email: "If you're not on Google, you don't exist." |
| RSS & Web Feeds | 2004 | Unlocks RSS Feed tech upgrade. Low-key but useful. |
| AJAX Revolution | 2005 | Unlocks AJAX Shopping Experience tech upgrade. Mentor email about Gmail proving web apps can feel like desktop apps. |

### Random Events

| Event | Trigger | Effect |
|-------|---------|--------|
| Viral Product Review | Random | A blogger reviews a product — demand surges 4x for 3-4 weeks. Miss it if out of stock. |
| Phishing Attack | Random | Trust drops 8%. SSL + PayPal + Fraud Detection reduces impact. Can spend $500 on customer alert campaign to recover faster. |
| Free Shipping Wars | Random | Conversion rate drops 15% unless you offer free shipping (which costs margin). |
| Customer Review System | Random, after Product Reviews tech | Negative review tanks one product's sales by 50% for 2 weeks. Cost of doing business. |
| Google Algorithm Update | Random | SEO traffic either spikes +30% (if blog active) or drops -40% (if no blog/low quality). Rewards content investment. |
| iPod/iTunes Effect | Random, 2004+ | Physical CD demand drops 70%. Digital music demand surges 3x. Product transition moment. |
| Acquisition Offer | 2006, if not acquired in Era 2 | Offer based on revenue + trust + tech. Accept = score multiplier, game ends. Decline = continue to IPO. |
| Affiliate Marketing Fraud | Random, if affiliate program active | 40% of referrals are fake. Lose money on fraudulent commissions. Can invest in fraud detection or shut down program. |
| International Expansion | Random, 2005+ | Shipping partner offers international fulfillment. Opens new market: +30% traffic but more returns and customs issues. |

### Staff Roles

Same 5 roles with continued salary inflation (~40% above Era 1 levels). Max staff increases to 20.

New consideration: staff members now have **specialization bonuses**:
- Marketer managing MySpace/YouTube is more effective than one managing old channels
- Copywriter running the blog builds SEO faster
- Web Developer speeds up the expensive AJAX and analytics upgrades

### Competitors

Survivors from Era 2 continue. One new competitor enters:

| Name | Strategy | Products | Notes |
|------|----------|----------|-------|
| ClickCart | Aggressive, tech-first | Video Games, Electronics, Cell Accessories | Web 2.0 native. Uses all new marketing channels. Represents the well-funded post-bust startup. |

---

## Era Transition System Changes

### Constants

```
ERA2_START_YEAR = 2000
ERA2_END_YEAR = 2002
ERA3_START_YEAR = 2003
ERA3_END_YEAR = 2006
```

### ERA_TRANSITIONS Array

Add two new entries:
```
{ fromYear: 1999, toYear: 2000, label: 'Windows 98' }
{ fromYear: 2002, toYear: 2003, label: 'Windows XP' }
```

### Theme CSS Files

New files needed:
- `src/themes/win98.css` — Windows 98 overrides (teal desktop, refined bevels, flatter buttons)
- `src/themes/winxp.css` — Windows XP Luna overrides (rounded corners, gradients, drop shadows, Tahoma font)

### Data Files

New files needed:
- `src/data/productsEra2.ts`, `src/data/productsEra3.ts`
- `src/data/eventsEra2.ts`, `src/data/eventsEra3.ts`
- `src/data/channelsEra2.ts`, `src/data/channelsEra3.ts`
- `src/data/techUpgradesEra2.ts`, `src/data/techUpgradesEra3.ts`

### GameScreen Theme Switching

Currently: `const isWin95 = currentYear >= 1995`

Needs to become a multi-era check:
```
era1 (default) → win95 class (1995-1999) → win98 class (2000-2002) → winxp class (2003+)
```

### Mini-Games by Era

| Era | Games Available |
|-----|----------------|
| Era 1 (Win 3.1 / Win 95) | Minesweeper |
| Era 2 (Win 98) | Minesweeper + Solitaire |
| Era 3 (Win XP) | Minesweeper + Solitaire + Spider Solitaire |

---

## Out of Scope

- **Era 4 (2007-2010)** — Vista/7 theme, mobile, social commerce. Future spec.
- **Multiplayer** — Not planned.
- **New staff roles** — Same 5 roles across all eras (with salary inflation and specialization bonuses).
- **Save migration from Era 1** — Existing Era 1 saves continue to work; era progression is forward-only within a single game session.
