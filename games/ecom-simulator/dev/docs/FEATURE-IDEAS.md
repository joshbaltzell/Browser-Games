# Feature Ideas — EcomSimulator

Running brainstorm of small, specific, era-flavored feature ideas.
This is a **curated pool**, not a roadmap. Items get promoted to `/gsd-plant-seed`, `/gsd-add-backlog`, or `/gsd-quick` only when we decide to build them.

**How to use:**
- Skim the categories. Delete what doesn't spark joy.
- To generate more, paste the prompt at the bottom of this file into Claude Code. It runs unattended — kick it off, come back in 10 minutes.
- New entries include a **Score: X/25** line across five dimensions (Fit, Specificity, Delight, Build efficiency, Teaching value). Higher = better candidate to build.
- Within each section, entries are ordered newest-score-first. Low-scoring or duplicate ideas are pruned by the generator before they reach the file.
- Each idea should be small (XS/S/M — ≤ a day), specific (a named mechanic, not a theme), and surprising / funny / historically rich / quietly useful.

**Starter entries marked `[example]` are illustrative and unscored — feel free to keep, edit, or delete.**

---

## Easter Eggs / Clickable Flavor

_Append new items at the top of this section._

### ILOVEYOU Worm Arrives in Eudora (May 4, 2000)
**Category:** easter-eggs
**Era:** 2000
**Score:** 24/25 — Fit:5 Spec:5 Delight:5 Build:4 Teach:5
**What:** On the week of May 4 2000, Eudora receives an email from a random NPC staffer: subject "ILOVEYOU", body "kindly check the attached LOVELETTER coming from me.", with a `LOVE-LETTER-FOR-YOU.TXT.vbs` attachment (double-extension icon: white doc with a tiny scroll). Clicking [Open] pops a fake VBScript console that "spreads" by silently inserting 50 copies of the same email into the inbox and overwriting every existing Eudora subject line with "ILOVEYOU" for the next turn. [Delete] does nothing. [Forward to staff] loses 1 trust. Once per save.
**Why it's fun / teaches:** The ILOVEYOU worm, written by Onel de Guzman in Manila and released May 4 2000, propagated via Outlook address books and caused an estimated $10B in damage across 45M machines in 10 days — the largest malware incident of the pre-broadband era. The double-extension trick (`.TXT.vbs`) is exactly how it snuck past users who had "hide known extensions" on.
**Size:** S

### MySpace "Tom Just Added You as a Friend"
**Category:** easter-eggs
**Era:** 2005
**Score:** 25/25 — Fit:5 Spec:5 Delight:5 Build:5 Teach:5
**What:** On first boot after the 2005 era transition, a modal appears showing the iconic Tom Anderson headshot (white t-shirt, turning back toward the camera, in front of a whiteboard) with the text "Tom just added you as a friend! :)". Single [OK] button. Persists as a "Tom" icon in the contacts panel of the browser overlay — clicking it just says "whats up :)".
**Why it's fun / teaches:** MySpace co-founder Tom Anderson auto-friended every new user from 2003 to ~2008 — he was, by count, the most-friended human in history. The photo (taken in a conference room by his co-founder) is the canonical 2005 social-web image.
**Size:** XS

### Twitter Fail Whale Replaces the Downtime Error Page
**Category:** easter-eggs
**Era:** 2008
**Score:** 25/25 — Fit:5 Spec:5 Delight:5 Build:5 Teach:5
**What:** When the shipped website-downtime event fires in 2008+, swap the broken-page image for Yiying Lu's original Fail Whale illustration — eight orange birds lifting a white whale in a net with "Twitter is over capacity" caption. Click the whale to refresh the downtime clock 10 seconds faster.
**Why it's fun / teaches:** Yiying Lu's "Lifting a Dreamer" (2008), repurposed as Twitter's Fail Whale, became the face of early-Twitter unreliability through 2008-2009. A perfect era-authentic wrapper on a mechanic the game already ships.
**Size:** XS

### Windows Vista UAC Prompt for Trivial Actions
**Category:** easter-eggs
**Era:** 2007
**Score:** 25/25 — Fit:5 Spec:5 Delight:5 Build:5 Teach:5
**What:** After the Win XP→Vista transition, every ~40th panel click triggers the dimmed-desktop UAC dialog: "Windows needs your permission to continue. [Allow] [Cancel]". Allow = nothing happens. Cancel = nothing happens. A tiny "[x] Don't warn me about panel clicks" checkbox that, when checked, sets UAC to off globally for the save.
**Why it's fun / teaches:** Windows Vista shipped UAC in Jan 2007 with a dimmed-screen confirmation for every privileged action — infamously over-triggered, parodied on SNL ("I'm a Mac"), and fixed in Win 7's slider. Captures the exact feeling that drove a generation to disable UAC entirely.
**Size:** XS

### "All Your Base Are Belong To Us" 404 Redirect
**Category:** easter-eggs
**Era:** 2001
**Score:** 24/25 — Fit:5 Spec:5 Delight:5 Build:4 Teach:5
**What:** Typing a competitor's domain into the fake browser URL bar has a 1-in-6 chance of returning a flash-green page with the GIF of CATS's "ALL YOUR BASE ARE BELONG TO US" text crawl, the mangled Zero Wing cutscene, and auto-redirecting back after 4 seconds.
**Why it's fun / teaches:** The "All Your Base" meme peaked Feb 2001 after a Something Awful thread went viral and the video hit Newgrounds — widely cited as the first true internet meme. The mistranslation is from SEGA's 1989 Zero Wing port. Culturally load-bearing.
**Size:** S

### about:mozilla — The Book of Mozilla Verse
**Category:** easter-eggs
**Era:** 2002–2005
**Score:** 24/25 — Fit:5 Spec:5 Delight:5 Build:4 Teach:5
**What:** After Mozilla 1.0 ships in-game (June 2002), typing `about:mozilla` in the browser URL bar returns a blood-red page with a verse from the Book of Mozilla: "And the beast shall come forth surrounded by a roiling cloud of vengeance. The house of the unbelievers shall be razed and they shall be scorched to the earth..." — 12:10 (Netscape 1.1 era), plus hidden verses for 3:31, 7:15, 8:20, 11:9 as subsequent tech upgrades ship.
**Why it's fun / teaches:** The Book of Mozilla is Netscape's earnest self-mythologizing Easter egg dating to Netscape 1.1 (1995), carried into Mozilla and Firefox through 2020. Perfect browser-war swagger relic.
**Size:** S

### Napster Dead-Cat Icon (July 2001)
**Category:** easter-eggs
**Era:** 2001
**Score:** 24/25 — Fit:5 Spec:5 Delight:4 Build:5 Teach:5
**What:** A small "Napster 2.0" (cat-with-headphones) icon quietly appears on the desktop in late 1999. It animates the cat bobbing to music. On July 11 2001, the icon silently gains a small red X and the cat goes still. Clicking the dead icon pops a terminal-style message: "SERVICE INJUNCTED. A&M RECORDS, INC. v. NAPSTER, INC. Please try an alternative, such as Kazaa (2001), Morpheus (2001), or Grokster (2001)."
**Why it's fun / teaches:** Napster's servers went dark July 11 2001 after the Ninth Circuit affirmed the A&M injunction; the copycats listed all launched that same year and were sued by 2004. A dated, timestamped moment that captures the first P2P extinction event.
**Size:** S

### Rickroll on 1-in-10 Competitor Bookmark Clicks
**Category:** easter-eggs
**Era:** 2007
**Score:** 24/25 — Fit:5 Spec:5 Delight:5 Build:4 Teach:5
**What:** After May 2007, clicking any competitor bookmark in the browser overlay has a 1-in-10 chance of opening a tiny YouTube-2007-styled player window that loads, shows the Rick Astley "Never Gonna Give You Up" intro frame, plays the opening bars, and displays "Never gonna give you up. [OK]" before closing. Once per save, hitting the rick redirects to a second-tier Easter egg with the full Never Gonna Give You Up lyric as fake page source.
**Why it's fun / teaches:** "Rickroll" started May 2007 on 4chan as a bait-and-switch on a GTA IV trailer link, peaking April Fools 2008 when YouTube rickrolled every homepage click. The most durable URL prank of the era.
**Size:** S

### CompuServe GO Command Prompt (Ctrl+G)
**Category:** easter-eggs
**Era:** 1994
**Score:** 23/25 — Fit:5 Spec:5 Delight:4 Build:4 Teach:5
**What:** Pressing Ctrl+G anywhere opens a tiny modal "GO ___" prompt styled like a CompuServe Information Manager field. Typing real 1994 GO-words (GO SHOPPING, GO WEATHER, GO CIS, GO BASIC) flashes an orange "Connection refused — you are not on CompuServe." Typing GO followed by the player's own store name flashes "Site not indexed on CompuServe. The World Wide Web may be an alternative."
**Why it's fun / teaches:** CompuServe's GO commands were the navigation model of the walled-garden era before URLs — its 3M subscribers in 1994 memorized them like phone numbers. The punchline is the quiet pivot: CompuServe thought the web was a feature, not a competitor.
**Size:** S

### BonziBuddy Purple Gorilla Offers to "Optimize Your Browser"
**Category:** easter-eggs
**Era:** 1999
**Score:** 24/25 — Fit:5 Spec:5 Delight:5 Build:4 Teach:5
**What:** Once per save, a purple gorilla in a red vest slides onto the desktop and offers to "optimize your web browser — FREE!" with a speech bubble. [Yes, optimize!] installs a fake "Bonzi Toolbar" that adds a permanent purple strip across the top of the website preview for the rest of the turn, subtracts 1 trust, and won't close until the player finds a tiny `x` hidden behind the gorilla's ear. [No, thanks] makes him say "Maybe next time!" and leave.
**Why it's fun / teaches:** BonziBuddy (1999–2004, from Joe & Jay Bonzi) was the canonical late-90s adware mascot — bundled search hijacker, pop-up machine, and data slurper disguised as a cheerful purple ape. Captures the exact moment "free download" meant "you're about to regret this."
**Size:** S

### Intel Inside Sticker with 4-Note Bong
**Category:** easter-eggs
**Era:** 1998
**Score:** 23/25 — Fit:5 Spec:5 Delight:4 Build:5 Teach:4
**What:** A chrome-effect "Intel Inside Pentium II" sticker sits in the bottom-right of the desktop wallpaper. Clicking it plays the iconic 4-note "bong" (D♭–D♭–G♭–D♭–A♭) and a tiny tooltip pops: "Pentium II 266 MHz · 64 MB RAM · $2,499." Once per session, the click also briefly desaturates the desktop like the TV ad cut.
**Why it's fun / teaches:** The Intel Inside jingle (composed 1994 by Walter Werzowa, $500M ad-co-op program by 1998) is probably the most-heard 5 seconds of audio of the decade. Pure warm recognition.
**Size:** XS

### Nokia 3310 Snake Widget (Konami Unlock)
**Category:** easter-eggs
**Era:** any (peak 1998)
**Score:** 22/25 — Fit:5 Spec:5 Delight:5 Build:3 Teach:4
**What:** Typing ↑↑↓↓←→←→BA anywhere spawns a draggable 84×48px monochrome LCD window rendered as a Nokia 3310 screen, with the actual Snake II game (walls, wrap-around, speed tiers). High score persists to localStorage. Reaching 100 drops a silent "Composer" icon on the desktop that lets the player bang out a 3-octave monophonic ringtone — plays once when a mentor email arrives.
**Why it's fun / teaches:** Snake debuted on the Nokia 6110 (1997) and became the pack-in of the Nokia 3310 (2000-ish) — the canonical "first game a billion people played." Ringtone Composer was real. Rewards curious keyboard mashers with something that keeps giving.
**Size:** M
**Iterates on:** "[example] Konami code unlocks a Snake clone on the desktop" (unscored → 22/25, improve)

### Pets.com Sock Puppet Walks Across the Desktop
**Category:** easter-eggs
**Era:** 1999
**Score:** 22/25 — Fit:5 Spec:4 Delight:5 Build:4 Teach:4
**What:** Once per in-game month, a small animated sock puppet holding a microphone strolls across the bottom of the desktop, stops, says one randomly selected line ("I'm not just a puppet, I'm a brand." / "We lose money on every sale but make it up in volume!"), then wanders offscreen. Clicking him mid-walk plays a second line and drops a "Pets.com" bookmark icon on the desktop that does nothing.
**Why it's fun / teaches:** Pets.com's sock puppet mascot (voiced by Michael Ian Black, debuted Feb 1999, aired the infamous Super Bowl XXXIV ad) became the single most recognizable face of dotcom excess — the company IPO'd Feb 2000 and liquidated Nov 2000, nine months later. Pure gallows-humor drive-by.
**Size:** S

### "Under Construction" GIF Appears on Tuesdays
**Category:** easter-eggs
**Era:** 1996
**Score:** 22/25 — Fit:5 Spec:4 Delight:4 Build:5 Teach:4
**What:** On Tuesday turns, the iconic animated hardhat+wrench "Under Construction" GIF appears on the website preview. Clicking it pops a tiny modal: "Your webmaster says: 'I'll get to it!'" No gameplay effect.
**Why it's fun / teaches:** The Under Construction GIF was so universal on 1996 websites it became shorthand for "the web is still being built." Pure warm nostalgia — a visual signature of the period.
**Size:** XS

### Right-click "View Source" on the Website Preview
**Category:** easter-eggs
**Era:** 1996
**Score:** 21/25 — Fit:5 Spec:4 Delight:4 Build:4 Teach:4
**What:** Right-clicking the website preview reveals a "View Source" option that opens a modal of era-period fake HTML — nested `<FONT COLOR="#FF00FF">`, `<CENTER>`, `<MARQUEE>`, `<BLINK>`, a four-level-deep layout `<TABLE>`, and a signature `<!-- Made with Notepad -->` comment. Scrollable, copy-selectable, inert.
**Why it's fun / teaches:** All real 1996 HTML — `<BLINK>` was Netscape-exclusive, `<MARQUEE>` IE-exclusive, `<FONT>` the only styling. Rewards curious clickers with period-authentic detail.
**Size:** S

### [example] Konami code unlocks a Snake clone on the desktop
**Category:** easter-eggs
**Era:** any
**What:** Typing ↑↑↓↓←→←→BA on any screen spawns a tiny "Nokia" Snake window the player can drag around and play while the sim ticks.
**Why it's fun:** Rewards the kind of player who tries inputs. Nokia 3310 Snake (1997) is a universal "first mobile game" reference.
**Size:** S

---

## Era-Authentic UI Quirks

_Append new items at the top of this section._

### NASDAQ Ticker Turns Red on March 10, 2000
**Category:** era-ui-quirks
**Era:** 2000
**Score:** 24/25 — Fit:5 Spec:5 Delight:4 Build:5 Teach:5
**What:** A thin desktop ticker widget ("NASDAQ COMPOSITE") appears at the top of the screen starting Jan 2000, scrolling a slowly-rising index number week by week. On the turn of March 10 2000 it hits 5048.62 in cheerful green. The following week it flips blood-red, starts ticking downward, and a small upward-arrow `▲` icon silently replaces itself with a downward `▼`. No mechanical effect — ambient mood. Right-click → "Hide ticker" dismisses it for the save.
**Why it's fun / teaches:** The NASDAQ Composite closed at its all-time dotcom-era peak of 5048.62 on March 10, 2000, then bled 78% of its value over the next 30 months, not recovering the level until April 2015. A single widget lets the player feel the turn happen in real time.
**Size:** S

### Marimba Castanet Push-Channel Installer
**Category:** era-ui-quirks
**Era:** 1997
**Score:** 22/25 — Fit:5 Spec:5 Delight:4 Build:4 Teach:4
**What:** Starting 1997, a modal appears: "Marimba Castanet wants to install a Tuner on your desktop. Keep 'channels' auto-updated to your PC — no more downloading!" [Install — free] drops a red maraca icon on the desktop plus three "channels" (CNN Interactive, The Motley Fool, PointCast Business) that each add a small blinking indicator when "new content arrives" every 4 turns. [Decline] dismisses for the save. Channels never contain anything; clicking them opens an empty window with "Channel content unavailable offline" in beveled 3D gray.
**Why it's fun / teaches:** Marimba (founded 1996 by Sun's Java-team alums Kim Polese, Arthur van Hoff, Sami Shaio) shipped Castanet as the "push" era's Java-based rival to PointCast — Wired famously put "PUSH!" on its March 1997 cover. IPO'd April 1999, pivoted to enterprise software, sold to BMC 2004. The empty channels are the point.
**Size:** S
**Iterates on:** "PointCast Push Channel Ticker" (21/25 → 22/25, related)

### Friendster Testimonial Request Spam
**Category:** era-ui-quirks
**Era:** 2003
**Score:** 23/25 — Fit:5 Spec:5 Delight:5 Build:4 Teach:4
**What:** Starting April 2003, Eudora inbox receives 1–2 weekly "Write me a testimonial!" requests routed through Friendster — from random NPCs the player has never met (`jessica_sd_2003`, `mike_from_burlingame`). Each expands to a purple/blue-bordered template with a 3-star smile-meter and a "How do you know this person?" dropdown (options: Dated, Worked Together, Met Randomly, From the Internet). Writing back does nothing; ignoring piles them up. After 10 ignored, one converts to an angry follow-up: "why won't you vouch for me, we met at Moscone."
**Why it's fun / teaches:** Friendster launched March 2003 and its testimonial system was the load-bearing social mechanic — people genuinely fought over whether "Met Randomly" was an insult. Jonathan Abrams's network hit 3M users in a year then collapsed under MySpace's weight. Teaches the pre-LinkedIn/Facebook experiment in quantified vouching.
**Size:** S

### Skype 1.0 "Call for FREE!" Download Prompt
**Category:** era-ui-quirks
**Era:** 2003
**Score:** 22/25 — Fit:5 Spec:4 Delight:4 Build:5 Teach:4
**What:** Starting Sept 2003, the website preview sprouts a persistent floating banner: "NEW! Call anyone, anywhere, FREE. Download Skype™ 1.0 (P2P voice)." Clicking opens a download dialog that progresses to 14% and stalls ("connecting to supernode…"). Dismissing collapses it to a tiny blue-and-white "S" in the taskbar that occasionally rings with no one on the other end. Three dismissals disable it for the save.
**Why it's fun / teaches:** Skype 1.0 Beta shipped August 2003 from the Kazaa team (Niklas Zennström, Janus Friis) as the first serious consumer VoIP — "supernode" P2P routing meant any idle Skype user's PC was quietly relaying strangers' calls, which eBay paid $2.6B for in 2005. The stalled download is the eternal 2003 broadband-trial experience.
**Size:** S

### Java Applet "Coffee Cup" Loading Spinner
**Category:** era-ui-quirks
**Era:** 1995–1997
**Score:** 23/25 — Fit:5 Spec:5 Delight:4 Build:5 Teach:4
**What:** Starting Jan 1996, the website preview shows a "Loading Java Applet..." banner with an animated steaming coffee cup for ~8 seconds before content renders. Occasionally fails with "Applet not initialized" and a tiny broken-cup icon; right-click → Reload Applet. Disable per-site via a "[x] Enable Java" checkbox in the preview toolbar.
**Why it's fun / teaches:** Netscape Navigator 2.0 (Mar 1996) introduced Java applet support; the coffee-cup-with-steam icon became the universal "Java is loading (slowly)" signifier through the late 90s. Makes every website preview feel authentically slow without costing real time.
**Size:** S

### Modem LED Widget with Redial
**Category:** era-ui-quirks
**Era:** 1994–1998
**Score:** 21/25 — Fit:5 Spec:5 Delight:4 Build:3 Teach:4
**What:** A persistent desktop widget showing a US Robotics Sportster-style LED panel (TD / RD / CD / SD). LEDs blink during turn processing; CD stays lit between turns to show "connected." Right-click → "Redial Connection" rerolls one pending random-event outcome, usable once per in-game year.
**Why it's fun / teaches:** US Robotics Sportster 14.4k/28.8k external modems (1993–1996) had the iconic 8-LED front panel that sat on every SMB desk. Gives the modem-speed setting persistent visual presence and a small agency lever.
**Size:** M
**Iterates on:** "Modem Speed Difficulty Setting" (20/25 → 21/25, related)

### Mosaic vs Netscape Browser-Pick at Boot (1994)
**Category:** era-ui-quirks
**Era:** 1994
**Score:** 22/25 — Fit:5 Spec:5 Delight:3 Build:4 Teach:5
**What:** On the first 1994 boot, a beige dialog asks "Which browser does your store recommend to customers?" with two radio options: **NCSA Mosaic 2.0** (free, University of Illinois, slower rendering) / **Netscape Navigator 1.0** (commercial, $39 from Mountain View, faster, supports cookies). Mosaic = -5% conversion forever. Netscape = -$39 one-time. A tiny footnote reads "Mosaic licensed to Spyglass and then to Microsoft, but that's next year's problem."
**Why it's fun / teaches:** Mosaic (1993, NCSA) was the first browser most people saw; Netscape Navigator 1.0 shipped Dec 1994 at $39 commercial. By Aug 1995 Netscape IPO'd at 150% pop. A single dated choice that foreshadows the whole browser wars arc.
**Size:** S

### "Best Viewed in Netscape Navigator 3.0" Badge (Toggle Tribalism)
**Category:** era-ui-quirks
**Era:** 1996
**Score:** 22/25 — Fit:5 Spec:4 Delight:4 Build:5 Teach:4
**What:** Website preview footer grows a small yellow-and-black "Best Viewed in Netscape Navigator 3.0" badge once the player ships any tech upgrade. Hovering shows "This will alienate ~12% of IE users." Clicking flips it to "Best Viewed in Microsoft Internet Explorer 3.0" (alienates Netscape users instead). A third click removes it entirely. Choice persists in save; effect is cosmetic until a competitor model wants it.
**Why it's fun / teaches:** Those badges were everywhere 1996–98 as Netscape 3 (Aug 1996) and IE 3 (Aug 1996) shipped within weeks. Forces the player to pick a side in the browser wars and see the cost of tribalism.
**Size:** XS

### "It looks like you're trying to lose money" Clippy
**Category:** era-ui-quirks
**Era:** 1997–1999
**Score:** 23/25 — Fit:5 Spec:5 Delight:5 Build:3 Teach:5
**What:** A contextual Clippy paperclip animates in from the corner once per week when the engine detects one of five specific anti-patterns: marketing campaigns active with zero stock ("It looks like you're running ads with zero inventory."), price 3× above market ("It looks like nobody's buying — want help with pricing?"), trust under 20 ("It looks like your customers hate you."), cash under $500 with no pending funding ("It looks like you're trying to lose money."), or hiring a marketer with no product to market. Two buttons: [Fix it for me — opens the relevant panel] / [Go away, Clippy] (closes with a wilt animation). Triggered at most once per session per anti-pattern.
**Why it's fun / teaches:** Office Assistant "Clippy" shipped in Office 97, voiced internally as aggressively helpful, universally despised, retired in Office 2007. Gives the player real useful nudges while the character mocks itself — same joke real users made in 1997.
**Size:** M
**Iterates on:** "[example] 'It looks like you're trying to lose money' assistant" (unscored → 23/25, improve)

### Hotmail Footer Auto-Appended to Every Outgoing Email
**Category:** era-ui-quirks
**Era:** 1998
**Score:** 24/25 — Fit:5 Spec:5 Delight:4 Build:5 Teach:5
**What:** Every email the player sends from the Eudora client gets a silent trailing line appended: `___________________________________________________________ Get Your Private, Free Email at http://www.hotmail.com`. The player can't remove it without buying the "Eudora Pro" upgrade ($39) in the tech panel. Recipients sometimes reply mocking the footer ("lol using hotmail?").
**Why it's fun / teaches:** That exact footer, added by Sabeer Bhatia and Jack Smith in Dec 1995, is the textbook case of viral marketing — grew Hotmail from 0 to 12M users by the time Microsoft paid $400M for it in Dec 1997. The fact that it was on every outgoing email is the whole lesson.
**Size:** S

### PointCast Push Channel Ticker
**Category:** era-ui-quirks
**Era:** 1996
**Score:** 21/25 — Fit:5 Spec:4 Delight:3 Build:4 Teach:5
**What:** A thin scrolling ticker along the top of the screen shows rotating push-channel "business news" ("ORACLE BETS BIG ON WEB" · "IOMEGA ZIP DRIVE SHIPMENTS UP 340%" · "CEO SAYS PUSH IS THE FUTURE OF THE INTERNET"). Always on, never advances game state — just ambient chatter.
**Why it's fun / teaches:** PointCast was the hype of 1996 — push-delivered news right to your desktop, predicted to be "the next browser." Burned ~$250M, offered $450M, sold for $7M in 1999. The ticker lets you stand inside a story that didn't last.
**Size:** S

### Web 2.0 Compliance Inspector
**Category:** era-ui-quirks
**Era:** 2005
**What:** A small glossy magnifier sticks to the cursor and live-scores every UI element it hovers over ("Rounded corners: +3. Gradient: +2. `Beta` badge: +5. Reflection: +2. Total: Web 2.0 Compliant ✓"). The inspector itself is styled in maximum Web 2.0 with a pulsing drop shadow. Players can score their own app.
**Why it's fun / teaches:** Peak 2005–2007 design language (O'Reilly's "Web 2.0" conference, del.icio.us, Digg) was unironically obsessed with gloss, reflections, and `Beta` forever. The joke is the tool judging itself.
**Size:** M

### Top 8 Replaces the Competitor Sidebar
**Category:** era-ui-quirks
**Era:** 2005
**What:** Competitor ticker/panel morphs into a MySpace-style "Top 8" — your three rivals plus five biggest customers rearrange into ranked slots the player can drag. Every time you demote someone, you get a passive-aggressive in-game email ("hey, noticed I'm #6 now, thought we were cool").
**Why it's fun / teaches:** MySpace Top 8 (2005) was socially loaded — friendship fights happened over slot rankings. Makes customer-relationship stakes visceral by borrowing a real 2005 social-anxiety pattern.
**Size:** M

### Gmail Invite Modal That Never Resolves
**Category:** era-ui-quirks
**Era:** 2005
**What:** On boot, a modal: "You have 1 Gmail invite left. Who deserves it?" with a ranked list of your staff by "invite-worthiness." Sending it pops a short thank-you animation. Clicking "Save for later" dismisses the modal permanently — there is no later. The invite count never refreshes.
**Why it's fun / teaches:** Gmail launched April 2004 and stayed invite-only deep into 2005 — invites traded on eBay for real money. Captures the weird scarcity cosplay of the era without giving the player anything useful.
**Size:** S

### Blog Commenters Argue on Every Sales Report
**Category:** era-ui-quirks
**Era:** 2005
**What:** Each weekly sales report grows a "Comments (4)" section with auto-generated regulars: `ThatGuy99`, `ecommerce_guru`, `AnonCoward`, `xXWebmasterXx`. They argue with each other about your pricing, never with you. One always signs off with ASCII art. Occasionally one rage-quits with "deleted: account holder removed this comment."
**Why it's fun / teaches:** Pre-Reddit, pre-moderation web was defined by unhinged blog comment sections (2005 was peak blog era before Twitter). The bit is that nothing they say matters to the sim — it's just ambient noise, like the real thing.
**Size:** M

### Firefox "Tip of the Day" Sidebar, Degrading
**Category:** era-ui-quirks
**Era:** 2005
**What:** A persistent Firefox-style sidebar widget labeled "Did you know?" rotates one of 50 tips per turn. Early: "Tabbed browsing can save time!" Turn 20: "Internet Explorer has 91% market share. This is statistically improbable." Turn 40: "Your ancestors did not evolve opposable thumbs to click two browsers simultaneously." Turn 52: empty widget with a single crying-fox icon.
**Why it's fun / teaches:** Firefox 1.0 shipped November 2004 and spent 2005 as the underdog against IE6. Mozilla really did ship tip-of-the-day sidebars. The progression from helpful → unhinged → defeated is the joke.
**Size:** S

### Clippit "Looks Like You're Losing Money" Nudge (trigger-gated)
**Category:** era-ui-quirks
**Era:** 1997–2003
**Score:** 23/25 — Fit:5 Spec:5 Delight:5 Build:3 Teach:5
**What:** At End Week, if the player meets ≥2 of {no active marketing, 0 sales last week, cash < $500, zero stock on any listed product}, an animated Clippit slides from the bottom-right with a speech bubble: "It looks like you're trying to lose money. Would you like help with [Buy Stock] [Run a Campaign] [Pretend I didn't notice]?" The first two buttons jump to the relevant panel. Max once per week; toggleable off in Options ("Use Office Assistant: [x]").
**Why it's fun / teaches:** Clippit / Office Assistant shipped in Office 97 (Nov 1996) and was universally beloved-then-hated — Microsoft finally killed it in Office 2007. Real Clippy heuristics also fired on weak signals; this parodies the pattern while being legitimately helpful to new players.
**Size:** M
**Iterates on:** "[example] 'It looks like you're trying to lose money' assistant" (unscored → 23/25, improve)

### [example] "It looks like you're trying to lose money" assistant
**Category:** era-ui-quirks
**Era:** 1997–2003
**What:** A Clippy-style animated paperclip pops up once per session with contextual un-help: "It looks like you're running ads with zero inventory. Would you like to: [Buy stock] [Pretend I didn't notice]?"
**Why it's fun:** Direct Office Assistant (Clippy, debuted 1997) parody. Gives the player actual useful nudges while the character mocks itself.
**Size:** M

---

## Teaching-the-History Mechanics

_Append new items at the top of this section._

### AOL–Time Warner Merger Mentor Email (Jan 10, 2000)
**Category:** teaching-history
**Era:** 2000
**Score:** 25/25 — Fit:5 Spec:5 Delight:5 Build:5 Teach:5
**What:** On the week of Jan 10 2000, a Dave Chen forward: "AOL just bought Time Warner. $165 BILLION in stock. Steve Case is chairman. They're calling it 'the deal that defines the internet age.' I'm forwarding this to future me." No reply, strictly flavor. A follow-up mentor email auto-fires three sim-years later (Jan 2003): "They just wrote down $99 billion on that merger. Largest corporate loss in U.S. history. Dotcom valuations were funny money all along." The follow-up only fires if the save reaches 2003; otherwise sits dormant.
**Why it's fun / teaches:** AOL announced the $165B all-stock acquisition of Time Warner on Jan 10 2000, 2 months before the NASDAQ peak — the single most symbolic deal of the dotcom era. Time Warner took a $99B goodwill write-down in Q1 2003, and by 2009 spun AOL back out. The gap between the two emails is the whole lesson.
**Size:** S

### Barron's "Burning Fast" Cover Story (March 20, 2000)
**Category:** teaching-history
**Era:** 2000
**Score:** 24/25 — Fit:5 Spec:5 Delight:5 Build:4 Teach:5
**What:** On the week of March 20 2000, a newsgroup post links to Jack Willoughby's Barron's cover story "Burning Fast": a ranked table of 207 dotcoms by months-of-cash-left. Clicking opens a styled in-game recreation listing real firms — Pilot Network Services (3 mo), drkoop.com (4 mo), Peapod (5 mo), salon.com (6 mo), CDNow (7 mo) — plus any of the player's AI rivals slotted in by their current burn rate. No decision. VCs in-game reference the article for the next 4 turns: "we read Barron's, show us a path to profitability."
**Why it's fun / teaches:** Jack Willoughby's March 20 2000 Barron's piece "Burning Fast" is widely credited as the match that lit the dotcom crash — 10 days later the NASDAQ began its 78% slide. The article's burn-rate methodology was the first time mainstream financial press ranked internet firms by how quickly they'd run out of cash. Dating the shift to a single magazine cover is the teach.
**Size:** S

### LinkedIn Early-Invite Email (May 5, 2003)
**Category:** teaching-history
**Era:** 2003
**Score:** 24/25 — Fit:5 Spec:5 Delight:4 Build:5 Teach:5
**What:** On the week of May 5, 2003, an email arrives from a former colleague: "Reid Hoffman (the PayPal guy) just launched this thing called LinkedIn — it's like a Rolodex that updates itself. I'd like to add you to my professional network." Three buttons: [Accept — builds "Network"] grants a small passive bonus of +3% hiring pool quality for the rest of the game; [Decline] does nothing; [What is a social network?] fires a Dave Chen reply two turns later trying and failing to explain the concept without using the word "Friendster."
**Why it's fun / teaches:** LinkedIn launched May 5, 2003 from Reid Hoffman's living room with 4,500 initial invites — it was the only 2003 social network to survive into the next decade because it chose boredom over dating. The canned "I'd like to add you to my professional network" line dates to the very first invites.
**Size:** S

### Craigslist Expands to 14 New Cities — Aug 2003
**Category:** teaching-history
**Era:** 2003
**Score:** 24/25 — Fit:5 Spec:5 Delight:4 Build:5 Teach:5
**What:** Summer 2003: a newsgroup post titled "craigslist just opened in my city — my newspaper is cooked" links to the freshly launched local list. One-time decision modal: [Post Classifieds on Craigslist — free] grants +4% weekly traffic for 12 weeks and removes the "Newspaper Classifieds" marketing channel option permanently (cheaper city paper stops taking small-shop ads). [Stay with Print Classifieds] keeps the newspaper channel but costs the free-traffic bump.
**Why it's fun / teaches:** Craig Newmark's list expanded from SF/NYC/Boston to 14 more U.S. cities in 2003 and is credited with vaporizing an estimated $5B/year in local-newspaper classified revenue by 2007. The trade-off is exactly what every SMB faced: free Craigslist reach meant the paid local paper couldn't afford to exist.
**Size:** S

### Windows 95 Launch Day — Aug 24, 1995 Upgrade Nudge
**Category:** teaching-history
**Era:** 1995
**Score:** 24/25 — Fit:5 Spec:5 Delight:5 Build:4 Teach:5
**What:** On the Aug 24 1995 turn, a Dave Chen email: "Microsoft just launched Windows 95. Stones' 'Start Me Up' for $3M in ads. People queued at midnight at CompUSA. Empire State lit red-yellow-green. Jay Leno hosted the launch." A staff upgrade offer pops: [Upgrade the office to Windows 95 — $500] unlocks a single cosmetic reskin of the desktop chrome (Start button, taskbar) that persists for the rest of Era 1. [Stay on 3.1] is free and has no mechanical penalty. One-time event.
**Why it's fun / teaches:** Microsoft launched Win 95 on Aug 24 1995 with a $300M campaign, paid $3M to license "Start Me Up," got Jay Leno to host the Redmond event, and turned the Empire State Building into a logo. Dated nostalgia beat that slots between NSFNet sunset and the real Win 3.1→95 transition animation already in the engine.
**Size:** S

### Pink Slip Party Flyer on alt.business.misc
**Category:** teaching-history
**Era:** 2001
**Score:** 24/25 — Fit:5 Spec:5 Delight:5 Build:4 Teach:5
**What:** A newsgroup post in Q1 2001 advertises the next Pink Slip Party at a bar in SoMa: "free drink for every two business cards, bring your layoff notice." The player can "attend" as a 1-week event — chance to poach a disgruntled senior engineer at 60% of their previous comp, OR walk away with a -3% trust "schadenfreude" hit picked up by the local tech press.
**Why it's fun / teaches:** Pink Slip Parties (first held San Francisco Dec 2000 at Bruno's, then NYC, Boston, Seattle through 2001-2002) were the literal networking events where laid-off dotcom workers met hiring startups over free drinks. Direct lesson in the 2001 labor-market reversal after the wage-spiral of 1999.
**Size:** S

### FuckedCompany.com Bookmark in the Browser
**Category:** teaching-history
**Era:** 2000–2002
**Score:** 23/25 — Fit:5 Spec:5 Delight:4 Build:4 Teach:5
**What:** A bookmark quietly appears in the browser after the first competitor failure. Clicking opens a dead-pool blotter styled in Philip Kaplan's real yellow-on-black HTML: weekly-updated cards for eToys (Feb 2001), Kozmo (April 2001), Webvan (July 2001), MVP.com, plus the player's own AI rivals as they collapse. Snarky one-liner per entry. No mechanical effect — a place to go watch the bust happen.
**Why it's fun / teaches:** FuckedCompany.com (run by Philip Kaplan 2000-2007) was the dotcom bust's unofficial obituary page. Reading it week-by-week teaches the 2001 shakeout better than any mentor email could.
**Size:** S

### Wikipedia Launch Mentor Email (Jan 15, 2001)
**Category:** teaching-history
**Era:** 2001
**Score:** 23/25 — Fit:5 Spec:5 Delight:4 Build:4 Teach:5
**What:** Dave Chen emails the day Wikipedia goes live: "Jimmy Wales just spun off the encyclopedia from Nupedia. Anyone can edit it. Check if we've got a page." Three replies: [Research it] adds +1 trust over 4 weeks as the player "cites Wikipedia" in marketing; [Ignore]; [Vandalize a competitor's page] triggers an "editor" reply one turn later noting the edit was reverted in 14 minutes and auto-adds a Wikipedia "conflict of interest" flag to the player's article.
**Why it's fun / teaches:** Wikipedia launched January 15, 2001 as a side project of the failed expert-driven Nupedia. The reversion speed and COI flag are real policies that shaped the site. Shows 2001 as a quiet pivot year, not just the crash.
**Size:** S

### NSFNet Backbone Sunset — April 1995 Notice
**Category:** teaching-history
**Era:** 1995
**Score:** 23/25 — Fit:5 Spec:5 Delight:3 Build:5 Teach:5
**What:** On the week of April 30 1995, an email from InterNIC arrives (narrative-only, no gameplay effect): "The NSFNet backbone has been decommissioned today. Commercial Internet traffic is now carried by UUNET, Sprint, MCI, and ANS. You may notice routing changes. Your .com registration is unaffected." One-line mentor reply from Dave Chen: "The web is officially a business now."
**Why it's fun / teaches:** The NSFNet T3 backbone was shut down April 30 1995 — the literal day commercial traffic became legal on the internet. Teaches the invisible precondition that made every later dotcom possible.
**Size:** XS

### WebRing Membership Invite
**Category:** teaching-history
**Era:** 1996
**Score:** 23/25 — Fit:5 Spec:5 Delight:4 Build:4 Teach:5
**What:** Email arrives from "WebRing Coordinator" inviting the player to join the "Small Business WebRing" — accepting bolts a 4-button nav strip ([< Prev] [Random] [List] [Next >]) onto the website preview footer with a rotating 16-color ring logo, and grants +5% traffic for 8 weeks as ring peers link back. A follow-up email 6 weeks in warns two ring neighbors are down ("404 Not Found — their GeoCities account expired"); the player chooses to stay in a degraded ring or petition the coordinator to re-weave it.
**Why it's fun / teaches:** WebRing.org (Sage Weil, 1995) was the pre-Google way to be findable — thousands of topic-specific rings where sites linked to their neighbors. GeoCities bought it in 1998, Yahoo! inherited it in 1999, and it limped on until 2001. Teaches pre-search-engine web discovery.
**Size:** S

### AOL Buys Netscape — Nov 24, 1998 Email Event
**Category:** teaching-history
**Era:** 1998
**Score:** 23/25 — Fit:5 Spec:5 Delight:3 Build:5 Teach:5
**What:** On the Nov 24 1998 turn, a one-off mentor email arrives: "AOL just bought Netscape for $4.2B in stock. Marc Andreessen is becoming AOL's CTO. Microsoft antitrust starts next week. What a year." Two reply buttons: [Switch my staff to Internet Explorer — free] / [Stay Netscape — loyalty]. Stay decision costs -$0 but quietly slows one tech upgrade by a week; switching removes the "Netscape" sticker from the staff dev panel. No other mechanical impact.
**Why it's fun / teaches:** AOL's Nov 24 1998 acquisition of Netscape closed an era — the browser wars' first casualty, on the same day the DOJ antitrust trial opened. Gives the player a dated, timestamped moment to stand inside.
**Size:** S

### Pets.com Poaches Your Marketing Lead
**Category:** teaching-history
**Era:** 1999
**Score:** 24/25 — Fit:5 Spec:5 Delight:5 Build:4 Teach:5
**What:** A resignation email from your top-paid marketing hire: "I got an offer from this new pet food site — stock options, signing bonus, they're airing a Super Bowl ad. Counter?" Keeping them requires a 40% raise OR a stock-grant promise (locked in as a balance-sheet liability that pays 0 if you hit IPO, full face value if you don't). Letting them go drops current-week conversion by 10% for 6 weeks.
**Why it's fun / teaches:** Pets.com raised $300M, spent $12M on a single Super Bowl ad, poached talent with inflated equity packages, and liquidated 9 months after IPO. Direct lesson in 1999 salary inflation and the real cost of "golden handcuffs" equity.
**Size:** S
**Iterates on:** "[example] Kozmo.com hiring email (Feb 1999)" (unscored → 24/25, improve)

### Webvan Poaches Your Warehouse Lead
**Category:** teaching-history
**Era:** 1999
**Score:** 24/25 — Fit:5 Spec:5 Delight:4 Build:5 Teach:5
**What:** Second resignation email, 4 weeks after the Pets.com one (or standalone if that didn't trigger): your fulfillment hire quits for "Webvan — they're building 26 automated warehouses, each one the size of 18 supermarkets, and they're paying double." Retention requires matching the raise. Decline and warehouse throughput drops until a replacement is hired.
**Why it's fun / teaches:** Webvan raised $800M, built $35M each for hyper-automated warehouses (Oakland first), went public Nov 1999 at $8B valuation, liquidated July 2001. A second, differently-flavored poaching event hammers the 1999 wage-spiral lesson without retreading pet food.
**Size:** S

### Super Bowl XXXIV Ad Slot Cold Call
**Category:** teaching-history
**Era:** 1999
**Score:** 24/25 — Fit:5 Spec:5 Delight:5 Build:4 Teach:5
**What:** Q4 1999 event: a media buyer calls offering a 30-second Super Bowl XXXIV slot for $2.2M (your entire cash pile, probably). Decision modal shows the other buyers on the slot sheet: Pets.com, LifeMinders, Computer.com, Kforce, Epidemic.com, Pixelon. Buying delivers a one-week traffic spike +300% then nothing. Declining fires a newsgroup post a month later ("that Super Bowl was a bloodbath for every dotcom that bought in").
**Why it's fun / teaches:** Super Bowl XXXIV (Jan 30, 2000) had 17 dotcom advertisers paying $2.2M per 30s. Within 24 months, 13 were bankrupt or acquired for scrap. The player gets to stand in the exact spot the bust happened from.
**Size:** M

### Yahoo! Directory Submission That Never Completes
**Category:** teaching-history
**Era:** 1996
**Score:** 24/25 — Fit:5 Spec:5 Delight:4 Build:5 Teach:5
**What:** Week 2 generates an email from Yahoo!: "Thank you for submitting YourCompany.com to Yahoo! Directory. Status: **Pending review**." Every 4 weeks, a reminder email arrives with the same unchanged status. Submitting a second form triggers: "Duplicate submission detected. Please allow 6-8 weeks for review." The status never resolves.
**Why it's fun / teaches:** Yahoo! Directory was THE authoritative web index in 1996 — Stanford grad students manually reviewed every single site. Real wait times stretched 3-6 months, and rejected sites could not appeal. Teaches the pre-Google reality that being findable on the web required human editorial gatekeeping.
**Size:** XS

### [example] Kozmo.com hiring email (Feb 1999)
**Category:** teaching-history
**Era:** 1999
**What:** A mentor/newsgroup email arrives from a former employee who "got a better offer at this new thing called Kozmo, they deliver a single Snickers bar in under an hour." One of your staff considers leaving; retaining them costs a raise.
**Why it teaches:** Kozmo.com raised $280M to deliver snacks in under an hour, collapsed in 2001. Real lesson about dotcom-era salary inflation and unsustainable unit economics.
**Size:** S

---

## Quality-of-Life Tweaks

_Append new items at the top of this section._

### Keybind Cheat Sheet Overlay (press ?)
**Category:** quality-of-life
**Era:** any
**Score:** 21/25 — Fit:5 Spec:5 Delight:3 Build:5 Teach:3
**What:** Pressing `?` anywhere opens a translucent overlay listing all current shortcuts: `E` End Week, `S` Save, `1-5` switch panels, `Esc` close modal, `Ctrl+G` CompuServe GO. Overlay is a Win 3.1-style beveled panel with a "Don't show on startup" checkbox. Closing is `?` or `Esc`. Discoverable via a `(?)` helper in the Peachtree status bar.
**Why it helps:** Players currently discover `E`-to-end-turn only if they read release notes. A single discoverable `?` surface unlocks every shortcut at once and is a Peachtree-era-authentic pattern (F1-help lineage).
**Size:** S
**Iterates on:** "[example] Keyboard shortcut \"E\" for End Week" (unscored → 21/25, improve)

### Pin HUD Metric to the Status Bar (right-click)
**Category:** quality-of-life
**Era:** any
**Score:** 20/25 — Fit:5 Spec:5 Delight:3 Build:4 Teach:3
**What:** Right-click any HUD metric (cash, revenue, trust, orders, satisfaction) → context menu with "Pin Description to Status Bar." Pinned metric's one-line definition shows in the bottom Peachtree-style sunken status cell; clicking the cell cycles between pinned metrics. Unpin via the same right-click menu. Persists across saves.
**Why it helps:** Current tooltips vanish on mouse-out, forcing new players to re-hover constantly. Promoting the description to the always-visible status bar matches the Peachtree redesign's information architecture (status bar = ambient context).
**Size:** S
**Iterates on:** "Right-click to Pin HUD Tooltips" (19/25 → 20/25, improve)

### Right-click to Pin HUD Tooltips
**Category:** quality-of-life
**Era:** any
**Score:** 19/25 — Fit:4 Spec:5 Delight:3 Build:4 Teach:3
**What:** Right-click any HUD metric (cash, revenue, trust, orders, satisfaction) to pin its explanation tooltip to a side tray that stays visible across turns. Click the pin icon again to unpin. Pinned metrics persist across saves.
**Why it helps:** Current tooltips disappear on mouse-out — new players have to re-hover to re-learn what each metric means. Pinning removes that friction without cluttering the default UI.
**Size:** S

### "E" to End Week with Double-Tap Confirmation
**Category:** quality-of-life
**Era:** any
**Score:** 21/25 — Fit:5 Spec:5 Delight:3 Build:5 Teach:3
**What:** Pressing `E` anywhere advances the week. If the existing "no marketing" warning applies, the first `E` flashes a status-bar toast ("No marketing this week — press E again to confirm") for 2 seconds; a second `E` within that window commits. Any other keypress cancels. Button tooltip updates to "(E)nd Week" on first hover. Disabled while any modal is open.
**Why it helps:** Late-game turns are a repeating 2-click rhythm; a single key cuts that friction while the double-tap preserves the existing warning's protective intent.
**Size:** XS
**Iterates on:** "[example] Keyboard shortcut 'E' for End Week" (unscored → 21/25, improve)

### Number Keys 1–7 Jump to Panels
**Category:** quality-of-life
**Era:** any
**Score:** 21/25 — Fit:5 Spec:5 Delight:3 Build:5 Teach:3
**What:** Keys 1–7 jump directly to Dashboard / Products / Marketing / Staff / Tech / Customers / Competitors. ESC returns to Dashboard. First hover on any toolbar icon shows its number in a tiny Peachtree-style underlined character (`P̲roducts` = 2). Disabled while any modal or mini-game window has focus.
**Why it helps:** Peachtree-era Windows apps universally bound Alt-letter mnemonics per menu; this borrows the same pattern without clashing with browser shortcuts. Removes the hunt-and-click that dominates panel switching.
**Size:** S

### [example] Keyboard shortcut "E" for End Week
**Category:** quality-of-life
**Era:** any
**What:** Pressing `E` anywhere in the game triggers End Week (with the existing "no marketing" warning still firing). Show the hint as "(E)nd Week" on the button tooltip on first hover.
**Why it's fun:** Late-game turns are the same 2-click rhythm every time; one key cuts friction in half.
**Size:** XS

---

## Mini-games / Side Activities

_Append new items at the top of this section._

### AIM Away Message Poetry Contest
**Category:** mini-games
**Era:** 2003
**Score:** 22/25 — Fit:5 Spec:5 Delight:4 Build:4 Teach:4
**What:** Double-clicking the yellow AIM running-man icon opens a Buddy List with 6 NPC staff online, each with an away message slot. The player composes away messages from a constrained word-bank (lyric fragments, em-dashes, `~` swirls, the song "Hey Ya!"). Each week, NPCs rate the player's message on a 1–5 "deep"/"emo"/"LOL" scale and the highest weekly rating grants a one-time +1 staff morale. Messages persist to localStorage as a vanity leaderboard.
**Why it's fun / teaches:** AIM (AOL Instant Messenger) peaked in 2003 at ~53M users; the away-message was the MySpace Top 8 of its day — a one-line status that everyone in your buddy list read and judged. Song-lyric away messages (Dashboard Confessional, Death Cab, OutKast) are a dated cultural snapshot.
**Size:** M
**Iterates on:** "Fax Inbox Triage (Win 3.1 WinFax Lite)" (20/25 → 22/25, related)

### Solitaire (Klondike) on the Win 3.1 Desktop
**Category:** mini-games
**Era:** 1994–1995
**Score:** 23/25 — Fit:5 Spec:5 Delight:5 Build:3 Teach:5
**What:** Double-click the "SOL.EXE" desktop icon for a faithful Windows 3.0 Klondike: draw-1 or draw-3 via Game > Options, actual 1990 Wes Cherry card physics, and the victory cascade animation that bounces every card off the bottom frame. Winning 3 games in one in-game week nudges +1 trust ("office morale boost"). High score (cumulative wins) persists across saves.
**Why it's fun / teaches:** Solitaire shipped in Windows 3.0 (May 1990), written by Wes Cherry as a Microsoft intern — paid nothing beyond his salary. It was explicitly bundled to teach millions of office workers how to use a mouse. This is canon.
**Size:** M

### SkiFree (Double-click the Snowflake Icon)
**Category:** mini-games
**Era:** 1994–1998
**Score:** 23/25 — Fit:5 Spec:5 Delight:5 Build:3 Teach:5
**What:** A snowflake icon opens a 320×240 window where a skier schusses down an infinite slope dodging trees, rocks, and snowboarders. After ~30 seconds the Abominable Snowmonster catches up and eats the player — unskippable, canonical. High score (yards before yeti) persists. Once per save, reaching 2,000 yards unlocks an Easter-egg icon revealing the "press F key to escape the monster" trick Chris Pirih confirmed decades later.
**Why it's fun / teaches:** SkiFree was Chris Pirih's 1991 side project bundled in the Microsoft Entertainment Pack 3 — the yeti became the most famous enemy in casual-PC-game history. Nostalgia nuclear weapon.
**Size:** M

### 3D Pinball: Space Cadet
**Category:** mini-games
**Era:** 1995–1998
**Score:** 23/25 — Fit:5 Spec:5 Delight:5 Build:3 Teach:5
**What:** Unlocked after the Win 3.1→95 transition. Double-click "PINBALL.EXE": a faithful cut of the Cinematronics Full Tilt! table with Z/? flippers, space-navy mission badges, and the actual "Try to Match" bonus round. High score persists. No in-sim effect.
**Why it's fun / teaches:** 3D Pinball: Space Cadet was stripped out of Full Tilt! Pinball (Maxis, 1995) and bundled with Windows 95 Plus! — it ran on every office PC through XP. Elite muscle memory for anyone under 40.
**Size:** M

### JezzBall (MEP 3)
**Category:** mini-games
**Era:** 1994–1998
**Score:** 23/25 — Fit:5 Spec:5 Delight:5 Build:3 Teach:5
**What:** Icon opens a black 400×300 playfield with 2–6 bouncing red balls. Click to extend walls horizontally/vertically; walls grow from the click point until they touch an edge, but if a ball hits a mid-growth wall, you lose a life. Clear 75% of the field to advance a level. High score persists; 10-level streak awards a silent desktop "Dima Pavlovsky" badge.
**Why it's fun / teaches:** JezzBall (Dima Pavlovsky, bundled in Microsoft Entertainment Pack 3, 1992) is the addictive deep cut — less famous than Solitaire but beloved by its devotees. Teaches a real weird 90s casual game almost nobody ports.
**Size:** M

### Gorillas.BAS (QBasic Monkey Island)
**Category:** mini-games
**Era:** 1994–1995
**Score:** 23/25 — Fit:5 Spec:5 Delight:5 Build:3 Teach:5
**What:** Double-click "GORILLA.BAS" to open a fake MS-DOS 5 QBasic window rendering the 1991 pack-in game: two gorillas on skyscrapers lob exploding bananas at each other, you adjust angle and velocity (numeric input!). 2-player hot-seat or vs a CPU opponent. Wind affects trajectory. Wins award nothing.
**Why it's fun / teaches:** Gorillas.BAS shipped with MS-DOS 5 (1991), written by Microsoft's own QBasic team as a showcase, and is the game every future programmer debugged by reading source. The numeric-input-only UI is the teaching moment — "this was a game once."
**Size:** M

### FreeCell Game #11982 (The Unsolvable Hand)
**Category:** mini-games
**Era:** 1995–1998
**Score:** 23/25 — Fit:5 Spec:5 Delight:5 Build:3 Teach:5
**What:** FreeCell icon opens a Win 95 port with the signature "Select Game..." dialog accepting 1–32,000. Most games load normally. #11982 (and, in a deep cut, #146692) loads with a hidden "THIS DEAL IS UNSOLVABLE" watermark that appears only after 3 minutes of failing attempts. Solving any 100 random deals unlocks an "Insider" badge.
**Why it's fun / teaches:** FreeCell shipped with Win for Workgroups 3.11 (1992), ported to Win 95; Microsoft initially claimed all 32,000 deals were solvable, then conceded after a 1994 distributed-solver project found #11982 unsolvable. Beautiful teachable moment in early crowdsourced computing.
**Size:** M

### Reversi on the Win 3.1 Start Menu
**Category:** mini-games
**Era:** 1994–1995
**Score:** 22/25 — Fit:5 Spec:5 Delight:4 Build:3 Teach:5
**What:** Start → Games → Reversi launches the 1990 Windows 1.0-vintage Othello clone with the actual "Beginner / Novice / Expert" AI difficulty from Windows 2.0. Chunky 8×8 board rendered in beveled Win 3.1 buttons; AI flips disks with a satisfying "click." Win-streak of 3 grants a cosmetic "Microsoft Entertainment Pack 1" flavor icon on the desktop.
**Why it's fun / teaches:** Reversi shipped with Windows 1.0 (Nov 1985) and carried through Win 3.1 — the longest-lived bundled game Microsoft ever retired. Deep cut that rewards OS history nerds.
**Size:** M

### Windows 98 Defrag "Help" Clicker
**Category:** mini-games
**Era:** 1998
**Score:** 22/25 — Fit:5 Spec:5 Delight:4 Build:3 Teach:5
**What:** After a 1998 tech upgrade, a "Defragment your disk" toast appears weekly. Clicking opens the classic DEFRAG.EXE window with the blue/green/red block grid. Clicking red "fragmented" blocks reshuffles them into green "consolidated" rows faster than the auto-defrag. A full manual defrag grants +5% order-processing speed for the next week (one-time per month).
**Why it's fun / teaches:** Windows 98 Defrag (the System Tools mainstay) had a visual block grid that office workers stared at for hours, convinced they were "helping." Teaches the era's FAT32-fragmentation anxiety without obsoleting any shipped mechanic.
**Size:** M

### Fax Inbox Triage (Win 3.1 WinFax Lite)
**Category:** mini-games
**Era:** 1994–1998
**Score:** 20/25 — Fit:4 Spec:5 Delight:4 Build:3 Teach:4
**What:** Double-clicking the "Fax" desktop icon opens a WinFax Lite-style window with 6 curled-paper thumbnails in an inbox list. Each fax has a 30-second "paper jam timer"; the player drags each into one of four folders (Supplier / Customer / Press / Shred) before the timer fills. All-correct-before-jam grants +2 trust and a one-time $200 cash bonus (found a missed check). Miss the timer and the next fax prints blank with a "TONER LOW" toast.
**Why it's fun / teaches:** WinFax PRO (Delrina, 1991–1997) was the ubiquitous 90s SMB fax software — the curled-page icon and blue inbox UI are era-signature. Forces players to read flavor text they'd otherwise skip, and gives the fax machine an actual reason to exist.
**Size:** M
**Iterates on:** "[example] Fax machine queue puzzle" (unscored → 20/25, improve)

### [example] Fax machine queue puzzle
**Category:** mini-games
**Era:** 1994–1998
**What:** Opening the "Fax" desktop icon gives a tiny puzzle: order 5 incoming faxes (supplier PO, customer complaint, press release, bank notice, chain letter) before the paper jams. Winning grants a small trust bump or cash bonus.
**Why it's fun:** Fax was unironically core to 90s SMBs. Forces the player to read flavor text they'd otherwise skip.
**Size:** M

---

## Content Additions

_New products, events, emails, newsgroup posts, NPC lines, staff archetypes. Append new items at the top._

### Pets.com Mascot Liquidation Obituary (Nov 7, 2000)
**Category:** content-additions
**Era:** 2000
**Score:** 24/25 — Fit:5 Spec:5 Delight:5 Build:4 Teach:5
**What:** On the week of Nov 7 2000, a somber Dave Chen forward: "Pets.com just announced liquidation. 9 months after IPO. The sock puppet sold for $125,000 to Bar None Inc. The Super Bowl ad was eleven months ago." Attached "pets.com" bookmark in the browser silently updates to show a liquidation auction page listing the mascot, 1M remaining kibble bags, and "one (1) slightly used $1.2M ad agency invoice." No mechanical effect. If the earlier Pets.com sock-puppet Easter egg has fired, he makes one final cameo crossing the desktop dragging a tiny suitcase.
**Why it's fun / teaches:** Pets.com announced liquidation on Nov 7 2000, 268 days after their $82M Feb IPO and 280 days after the Super Bowl XXXIV ad. The sock puppet was auctioned to Bar None (an auto-loan firm) for use in their ad campaigns. Capstones the existing Pets.com easter-egg entries with a dated ending.
**Size:** S

### Dotcom Super Bowl Bloodbath Recap — Feb 2000 Newsgroup
**Category:** content-additions
**Era:** 2000
**Score:** 23/25 — Fit:5 Spec:5 Delight:4 Build:4 Teach:5
**What:** Two weeks after Super Bowl XXXIV, a newsgroup thread appears on alt.business.misc: "anyone actually remember which dotcom aired which ad?" Replies list the real 17 advertisers and their $2.2M slots — Pets.com, Computer.com, LifeMinders, Epidemic.com, OnMoney, Kforce, HotJobs, OurBeginning.com, Agillion, Netpliance, E*TRADE, Monster, Oxygen, WebMD, Autotrader.com, LastMinuteTravel, Pixelon — with snarky one-liners per brand ("Pixelon's CEO was literally a fugitive, Jim Rosini aka Michael Fenne, IPO'd with a $16M 'iBash' concert anyway"). No gameplay effect. Thread updates quarterly with a "status check" reply naming which firms have gone bankrupt.
**Why it's fun / teaches:** 17 dotcoms paid ~$2.2M per 30-second slot for Super Bowl XXXIV (Jan 30, 2000). Within 24 months, 13 were bankrupt, acquired in fire-sale, or delisted. Pixelon's Michael Fenne was actually a convicted embezzler living under alias, which came out mid-burn. The recurring status reply gives the player a living obituary.
**Size:** S

### iTunes Music Store Opens — April 28, 2003 Mentor Email
**Category:** content-additions
**Era:** 2003
**Score:** 24/25 — Fit:5 Spec:5 Delight:4 Build:5 Teach:5
**What:** On the week of April 28 2003, a Dave Chen forward drops: "Apple just opened an online music store. $0.99 per song, $9.99 per album, DRM lets you burn 10 CDs. They sold 1M tracks in 6 days — only works with iPods and only on Mac right now." No decision, strictly flavor. A new "Music Store" bookmark appears in the browser that opens a period-styled pastel-blue UI listing 20 fake 2003 tracks at $0.99 each (all inert — clicking "Buy" pops "Requires QuickTime 6.2 for Windows — not yet released").
**Why it's fun / teaches:** The iTunes Music Store launched April 28, 2003 Mac-only at $0.99/track with FairPlay DRM; the Windows version didn't ship until Oct 16, 2003. The 1M-sales-in-6-days figure is Apple's real press release number. Canonical "Napster-but-legal" pivot point.
**Size:** S

### SCO vs IBM Lawsuit Thread — March 2003
**Category:** content-additions
**Era:** 2003
**Score:** 24/25 — Fit:5 Spec:5 Delight:4 Build:5 Teach:5
**What:** A newsgroup thread dated March 7 2003: "SCO JUST SUED IBM FOR $1 BILLION OVER LINUX?????" with four period-authentic replies — one lawyer-LARPing ("they claim Unix System V code is in the kernel, this is going to be discovery hell"), one conspiracy ("Microsoft is funding this, watch"), one rage ("I'm moving my store off RedHat, not taking the risk"), one shrug ("Darl McBride is bluffing, the code diff doesn't exist"). No gameplay effect — but if the player is running a "Linux server" tech upgrade, a one-line status tooltip adds "(legally contested, lol)."
**Why it's fun / teaches:** SCO Group filed its $1B (later $5B) suit against IBM on March 6, 2003, alleging Linux copied proprietary Unix System V code. Microsoft did quietly fund SCO via a $50M "licensing" payment in May 2003. The case dragged until SCO bankrupted in 2007 without producing the claimed code. Textbook 2003 FUD campaign.
**Size:** XS

### Second Life Virtual-Land Cold Pitch — June 2003
**Category:** content-additions
**Era:** 2003
**Score:** 24/25 — Fit:5 Spec:5 Delight:5 Build:4 Teach:5
**What:** A Linden Lab representative emails in Q3 2003: "Second Life is the 3D internet. Buy a virtual storefront on our grid for $1,250 setup + $195/month tier fee. Kraft, Adidas, and Wells Fargo are already scouting. This is the future of retail." Three buttons: [Buy the Island — $1,250] (spawns a cosmetic desktop icon of a blocky 3D storefront that visually degrades over 52 weeks from "new" to "grass-grown and empty"), [Decline], [Reply asking what a 'Linden Dollar' is] (triggers a 4-paragraph reply about the L$ exchange rate). No revenue from the purchase.
**Why it's fun / teaches:** Second Life opened to the public on June 23 2003; by 2006–07 real brands (IBM, Wells Fargo, Coca-Cola) spent millions on virtual storefronts that almost nobody visited. $1,250 + $195/mo is the real 2006 private-island tier pricing. A tight in-game lesson on "the metaverse" — twenty years before Zuckerberg made the word expensive.
**Size:** S

### Microsoft Bob Discontinuation Email — Early 1996
**Category:** content-additions
**Era:** 1995–1996
**Score:** 25/25 — Fit:5 Spec:5 Delight:5 Build:5 Teach:5
**What:** A short Dave Chen forward: "Microsoft just pulled 'Bob' off the shelves. Launched March 1995 at $99 — cartoon animals in a living room walk you through Windows. They sold maybe 30k copies. Melinda French was the product manager. Not every Microsoft thing lands." No decision, no mechanical effect. Attached "Bob" icon on the desktop is a Friendly House that, when double-clicked, opens a tiny window of "Rover the Dog" offering to help with your spreadsheet. The window is unskippable for 4 seconds.
**Why it's fun / teaches:** Microsoft Bob shipped March 1995, was discontinued early 1996 after poor sales, and is the ancestor of Clippy — Melinda French (later Gates) was the PM. Perfect 1995 mid-era bathos; the Rover reveal rewards curious clickers and seeds Clippy's later appearance.
**Size:** S

### alt.business.misc — "16 MILLION PAGES?? ALTAVISTA IS INSANE"
**Category:** content-additions
**Era:** 1995
**Score:** 24/25 — Fit:5 Spec:5 Delight:4 Build:5 Teach:5
**What:** A newsgroup thread dated Dec 15 1995 where an excited regular posts about Digital's new AltaVista search: "DEC's running it on a cluster of Alpha 8400s. Indexes SIXTEEN MILLION pages. I searched my own name and found three people. This is going to end Yahoo." Three replies: one dismisses it ("Yahoo has editors, that's the point"), one notes "it runs on that $2M VAX thing," one asks "what's an Alpha." No gameplay effect.
**Why it's fun / teaches:** AltaVista launched Dec 15 1995 at altavista.digital.com, indexing 16M pages on 10 DEC Alpha 8400 servers — an order of magnitude larger than anything before, and briefly the world's most-used search engine until Google ate its lunch in 1999. Lets the player stand in the moment full-text search first became a real thing.
**Size:** XS

### iPod Launch Newsgroup Thread — Oct 23, 2001
**Category:** content-additions
**Era:** 2001
**Score:** 25/25 — Fit:5 Spec:5 Delight:5 Build:5 Teach:5
**What:** A new thread appears on alt.business.misc titled "APPLE JUST LAUNCHED A $399 MP3 PLAYER??" with real, verbatim-style replies: "no wireless. less space than a nomad. lame." (the real CmdrTaco Slashdot comment), "this will flop like the Newton", "$399 for a hard drive in your pocket is insane who is this for", "the wheel is kinda cool tho", "apple is dead, why is dave forwarding this." No mechanical effect — strictly ambient.
**Why it's fun / teaches:** Apple announced the first iPod on October 23, 2001. CmdrTaco's Slashdot comment ("No wireless. Less space than a nomad. Lame.") is among the most-quoted wrong-takes in tech history. Gallows humor for the player who knows what's coming.
**Size:** XS

### Segway "I Have Seen It" Futurist Email — Dec 3, 2001
**Category:** content-additions
**Era:** 2001
**Score:** 24/25 — Fit:5 Spec:5 Delight:5 Build:4 Teach:5
**What:** Eudora inbox: email from "Strategic Horizons Consulting" on the day Segway is unveiled: "I've seen IT. Cities will be redesigned around IT. More important than the internet. Jeff Bezos and Steve Jobs both saw prototypes. I can get you a pre-release unit for the warehouse staff at $8,000." Three buttons: [Buy one — $8,000, 0 productivity effect] / [Decline] / [Forward to rivals] (triggers a flavor email 2 weeks later: "thanks, they ordered three"). Dave Chen's follow-up on either response: "Dean Kamen is a genius, but $5,000 scooters don't redesign cities."
**Why it's fun / teaches:** The Segway was unveiled December 3, 2001 after a year of Doerr/Bezos-fueled "IT" hype codenamed "Ginger." Sold ~30,000 units in its first five years against a 10,000-per-week projection. Canonical case study in futurist overreach.
**Size:** S

### Amazon.com Launches — July 16 1995 Mentor Email
**Category:** content-additions
**Era:** 1995
**Score:** 24/25 — Fit:5 Spec:5 Delight:4 Build:5 Teach:5
**What:** On the week of July 16 1995, a Dave Chen forward lands in Eudora: "Something called 'Amazon.com' opened in Seattle. Guy's running it out of his garage, sells books only. First customer order was 'Fluid Concepts and Creative Analogies' by Douglas Hofstadter. Unlimited catalog with no physical shelf — interesting angle." Two reply buttons: [Keep an eye on them] / [Books won't scale]. Declining marks a flag; three turns later Bezos appears in a follow-up newsgroup post with bigger numbers.
**Why it's fun / teaches:** Amazon opened July 16 1995 from Bezos's Bellevue garage; the first verified customer order was Hofstadter's book in April 1995 beta. A dated mentor moment that seeds the whole arc of the game.
**Size:** XS

### alt.business.misc — "Do I Need an InterNIC Domain or Is Prodigy Enough?"
**Category:** content-additions
**Era:** 1994
**Score:** 23/25 — Fit:5 Spec:5 Delight:3 Build:5 Teach:5
**What:** A newsgroup thread where a small-shop owner asks whether to pay InterNIC for `mystore.com` or just keep a Prodigy Shopping Network page. Replies split three ways: "DNS will outlast AOL/Prodigy/CompuServe combined," "Prodigy has 2M customers TODAY, nobody's on the 'web'," and one reply explaining what DNS is while getting it mostly wrong. Sig block: "sent from my 14.4 USR Sportster."
**Why it's fun / teaches:** In 1994 domain registration was free (NSF-subsidized via InterNIC); the Sept 1995 switch to $100/2yr was still ahead. Prodigy had 2M subscribers in 1994 and Shopping was its biggest feature — the "walled garden vs open web" bet was live and unresolved.
**Size:** XS

### alt.business.misc — "should we sell on napster??"
**Category:** content-additions
**Era:** 1999
**Score:** 24/25 — Fit:5 Spec:5 Delight:4 Build:5 Teach:5
**What:** A newsgroup thread posted Q4 1999 by an earnest n00b: "my cousin says we should do a 'partnership' with this Napster thing, it has 10 MILLION users in 6 months, he knows the Fanning kid through BU. any of you doing MP3 stuff?" Three replies: all-caps ("IT'S LITERALLY PIRACY"), visionary ("records labels are dinosaurs, this is 1984"), and a dated Dec 1999 ("metallica just filed paperwork to sue them, hard pass"). Pure ambient flavor, no effect.
**Why it's fun / teaches:** Napster launched June 1999 (Shawn Fanning, Northeastern dropout), hit 10M users within 9 months, Metallica sued April 2000, RIAA injunction July 2001. The thread captures the exact moment mainstream internet businesses had to decide whether to engage with something they couldn't legally touch.
**Size:** XS

### Amazon Associates Program Invitation
**Category:** content-additions
**Era:** 1996
**Score:** 22/25 — Fit:5 Spec:5 Delight:3 Build:4 Teach:5
**What:** Email arrives in July 1996 from "Amazon.com Associates": "Earn 8% commission on books you link to from your website — just sign up and paste our HTML snippet." Accepting adds a tiny "Amazon Books" widget to the website preview footer and trickles $5–$15/week in passive commission. Declining does nothing. The widget styling is deliberately ugly — light-blue-on-white Times New Roman with an "amazon.com BOOKS" wordmark.
**Why it's fun / teaches:** Amazon's Associates program launched July 1996 as the first modern affiliate program — by 1999 it had 350k partner sites. The pasted-HTML-snippet onboarding is exactly how real affiliate marketing was born.
**Size:** S

### alt.internet.commerce — "VERISIGN WANTS $400 FOR A CERT, IS THIS A SCAM?"
**Category:** content-additions
**Era:** 1996
**Score:** 24/25 — Fit:5 Spec:5 Delight:4 Build:5 Teach:5
**What:** A newsgroup thread where a small-shop owner posts a screed about VeriSign SSL certificate pricing: "$349/year for a Class 3. The cert expires in 365 days. That is more than my entire hosting bill. Does anyone actually check the padlock?" Three replies argue: one warns about cart abandonment without SSL, one suggests "just run your own CA lol" (a third replies with "you absolute lunatic"), a fourth points out the Netscape Commerce Server costs more than the cert. No gameplay effect.
**Why it's fun / teaches:** VeriSign (spun out of RSA, 1995) effectively monopolized the cert market through the 90s at real prices of $300–$500/year. SSL-2.0 shipped with Netscape Navigator 1.1 in Feb 1995; cart abandonment without HTTPS was a real measurable drag. Teaches both the era's padlock-trust ritual and the actual business cost.
**Size:** XS

### eWatch "Brand Monitoring" Cold-Call Email
**Category:** content-additions
**Era:** 1998
**Score:** 22/25 — Fit:5 Spec:4 Delight:4 Build:5 Teach:4
**What:** Eudora email from eWatch.com: "We are the FIRST Internet reputation monitoring service. Our team reads Usenet, AOL boards, and 3,500 websites around the clock so you don't have to. $995/month for weekly reports." Three buttons: [Subscribe] (cash drain, no benefit), [Reply "How?"] (follow-up confirms "yes, literal humans, 24/7, three shifts"), [Delete] (nothing). Recurs once per quarter with a 10% "loyalty discount" if ignored.
**Why it's fun / teaches:** eWatch launched 1995, sold to NameProtect in 2004 — the first real "brand monitoring" service, and genuinely did use human readers before crawler-based tools existed. Teaches a weirdly labor-intensive slice of the pre-Google web.
**Size:** S

### alt.business.misc — "GOOGLE??? WHAT KIND OF NAME IS THAT"
**Category:** content-additions
**Era:** 1998
**Score:** 24/25 — Fit:5 Spec:4 Delight:5 Build:5 Teach:5
**What:** A newsgroup thread dated Sept 1998 where a regular rants about "this new 'Google' search engine Stanford kids are running out of a Menlo Park garage — the name is a typo of 'googol' and the homepage is literally a blank white page with one text box. Nothing's going to beat AltaVista with a gimmick like that." Three replies: one defends it ("the results ARE better"), one mocks it ("sounds like Jeeves all over again"), one asks "what's a page rank." No gameplay effect.
**Why it's fun / teaches:** Google Inc. was incorporated Sept 4, 1998, in Susan Wojcicki's Menlo Park garage. Lets the player read period-authentic wrong-on-arrival takes in real time.
**Size:** XS

### eBay IPO — Sept 24 1998 Newsgroup Post
**Category:** content-additions
**Era:** 1998
**Score:** 23/25 — Fit:5 Spec:5 Delight:3 Build:5 Teach:5
**What:** A newsgroup post dated Sept 24 1998: "EBAY IPO'D TODAY. Priced at $18, closed at $47.38. That's a 163% pop on day one for a site where people sell Beanie Babies. I have questions." Two replies debate whether "auction sites" can ever make money and whether "Pierre something" (Pierre Omidyar) is a genius or lucky. Pure flavor.
**Why it's fun / teaches:** eBay's Sept 24 1998 IPO was the dotcom era's clearest "ok this is real" moment — Beanie Babies were 6.6% of their listings. Dated, verifiable, instantly evocative.
**Size:** XS

### Y2K Consultant Cold-Call Email
**Category:** content-additions
**Era:** 1999
**Score:** 24/25 — Fit:5 Spec:5 Delight:4 Build:5 Teach:5
**What:** Eudora inbox receives an email from "Millennium Compliance Partners LLC" offering Y2K remediation for $50,000 flat, "or $150,000 after October." Three reply buttons: [Pay Now] [Pay Later] [Ignore]. Ignoring triggers a follow-up email every 2 weeks, each more dire ("planes will fall from the sky"). On Jan 1 2000 turn, a dry mentor email arrives: "Well, that was uneventful." Paying or not has zero mechanical effect — only the follow-up emails change.
**Why it's fun / teaches:** The Y2K consulting industry billed an estimated $300B worldwide through 1999 on remediation that, for most small businesses, was unnecessary. The gag is that the player can't tell from inside 1999 whether it was a scam or a save — which is exactly the position real SMB owners were in.
**Size:** XS

### alt.business.misc — "IS BOO.COM GOING TO KILL US ALL?"
**Category:** content-additions
**Era:** 1999
**Score:** 24/25 — Fit:5 Spec:5 Delight:4 Build:5 Teach:5
**What:** A new newsgroup thread where a panicked small-shop owner posts about Boo.com: "they raised $135M, the site needs a 56k modem MINIMUM and still doesn't work, the founder flies Concorde to meetings, everyone at Forrester says fashion is the next big vertical. should i pivot?" Three replies argue it's the future / it's a disaster / it doesn't matter because we'll all be Amazon affiliates by next year. No gameplay effect, pure ambient anxiety.
**Why it's fun / teaches:** Boo.com (UK fashion, launched Nov 1999) burned $135M in 18 months, required a 56k modem to run its 3D Flash-heavy site while most users were on 28.8k, and liquidated May 2000 — the first big-ticket dotcom failure. Teaches by letting the player read about it in real time.
**Size:** XS

### alt.business.misc — "GEOCITIES NEIGHBORHOOD ASSIGNMENTS EXPLAINED"
**Category:** content-additions
**Era:** 1996
**Score:** 24/25 — Fit:5 Spec:5 Delight:4 Build:5 Teach:5
**What:** A new newsgroup post where a helpful regular lays out how to pick a GeoCities neighborhood: SiliconValley for tech, WallStreet for finance, Heartland for family, Yosemite for outdoors, HotSprings for health, etc. Explains how the zip-code-style "block numbers" work and how to become a "Community Leader" for more traffic. Structured like a real 1996 helpful-Usenet-stranger post.
**Why it's fun / teaches:** GeoCities (1994–2009) organized free home pages into 29 themed "neighborhoods" with numbered addresses — iconic 1996 web geography that taught a generation what a URL was. Direct in-game path to extra traffic and a small trust boost for choosing the right neighborhood for the player's products.
**Size:** XS

---

## Economy & Balance

_Tuning, progression tweaks, or new economic sub-mechanics. Append new items at the top._

### Post-Bust Wholesale Fire-Sale Windows (2001)
**Category:** economy-balance
**Era:** 2001
**Score:** 23/25 — Fit:5 Spec:5 Delight:4 Build:4 Teach:5
**What:** Through 2001, every ~6 weeks a "Liquidator" email offers one random SKU at -40% wholesale for 2 weeks, sourced from a named bankrupt dotcom's warehouse (eToys / Webvan / Kozmo / MVP.com). Quantity capped at 3× normal order size. Declining closes the window; accepting books the discount and tags the inventory with a "ex-Webvan" badge worth a one-time -2% trust on first sale ("nobody wants stock from the dead pool"). No mechanic replacement — pure additive event flavor.
**Why it's fun / teaches:** The 2001 liquidation boom was real — Gordon Brothers, Great American Group, and others cleared out bankrupt dotcom inventory through SMB channels at 30-60% off wholesale. Direct lesson in the "shakeout dividend" that funded the Era 3 recovery survivors.
**Size:** S

### InterNIC Domain Registration Fee ($100 biennial, starts Sept 1995)
**Category:** economy-balance
**Era:** 1994–1999
**Score:** 22/25 — Fit:5 Spec:5 Delight:3 Build:4 Teach:5
**What:** Starting the week of Sept 14 1995, InterNIC begins billing $100 every 2 years for the player's `.com` registration. Before that date, registration is free (NSF-subsidized). An invoice email arrives; [Pay $100] deducts cash, [Ignore] triggers a 30-day grace period then a -40% organic traffic penalty and a "domain parked" banner on the website preview until paid. Renewal repeats every 2 sim-years.
**Why it's fun / teaches:** InterNIC (Network Solutions contract) began charging $100/2yr on Sept 14 1995 — the first time anyone paid for a domain. Small but real recurring cost that anchors the player in a verifiable moment. Low risk of obsoleting shipped balance: additive cost, no mechanic replacement.
**Size:** S

### Monthly ISP Bill (Era-Priced, DSL Unlock 1998)
**Category:** economy-balance
**Era:** 1994–1999
**Score:** 22/25 — Fit:5 Spec:5 Delight:3 Build:4 Teach:5
**What:** A monthly $20 line item auto-deducts from cash as "Netcom Dial-up — $19.95/mo" (1994–97) or "EarthLink Unlimited — $21.95/mo" (1997+). A 1998 tech upgrade offers **DSL — $59/mo (PacBell/Bell Atlantic)**: lifts the `BASE_ORGANIC_TRAFFIC` ceiling +5% and removes the "modem busy" random event. Shown as its own row in the weekly cash-flow report so the cost is visible, not hidden in overhead.
**Why it's fun / teaches:** Real consumer ISP pricing — Netcom shipped flat-rate $19.95 in 1995, EarthLink at $21.95 in 1997, and PacBell DSL launched commercial consumer service in Dec 1998 at ~$49/mo. Keeps the era's always-on-vs-dial-up debate visible without a new system.
**Size:** S

---

## Code Quality (Small Wins)

_Small refactors, type-safety fixes, test coverage, perf nudges — scoped tight. "Extract magic number", not "migrate state library". Append new items at the top._

### Trim History Arrays at the Save Boundary (not the Engine)
**Category:** code-quality
**Era:** any
**Score:** 22/25 — Fit:5 Spec:5 Delight:3 Build:5 Teach:4
**What:** Complementary to the engine-side cap: add a `trimForSave(state)` helper in `src/utils/saveLoad.ts` that slices `history`/`log` arrays to `HISTORY_WINDOW_WEEKS_SAVED = 52` before JSON-stringify, and have `saveGame()` call it. Engine keeps its own (potentially larger) runtime window for mid-session charts; the save file stays small regardless. One Vitest: load-after-save preserves the last 52 entries and drops the rest.
**Why it helps:** Splits two concerns — the engine may want richer in-memory history for a sparkline component, but localStorage has a hard ~5MB ceiling per origin and every save-rewrite pays the JSON cost. Trimming only at the boundary lets the UI stay rich while localStorage stays lean.
**Size:** S
**Iterates on:** "Cap Unbounded `history` Arrays in `GameState`" (21/25 → 22/25, related)

### Cap Unbounded `history` Arrays in `GameState`
**Category:** code-quality
**Era:** any
**Score:** 21/25 — Fit:5 Spec:5 Delight:3 Build:4 Teach:4
**What:** CLAUDE.md flags "unbounded history arrays" as known tech debt. Introduce `HISTORY_WINDOW_WEEKS = 104` in `src/engine/constants.ts` and slice every `history`/`log` array in `processTick()` to the last N entries (revenue, trust, orders, etc.). Add one Vitest asserting array length never exceeds N after 200 simulated ticks. Zero gameplay change; bounds localStorage save bloat.
**Why it helps:** Unbounded arrays compound — a 5-year save can hit 260 entries per metric, silently bloating localStorage and every `{ ...gameState }` spread. A single constant + one slice per history field kills the class of bug.
**Size:** S

### Discriminated Union for `TickReport` (Ok vs Bankrupt)
**Category:** code-quality
**Era:** any
**Score:** 20/25 — Fit:5 Spec:5 Delight:3 Build:4 Teach:3
**What:** Split `TickReport` into `type TickReport = TickReportOk | TickReportBankrupt` with a `kind: 'ok' | 'bankrupt'` discriminator. Remove the `report.bankrupt` boolean check in the store; narrow via `switch`. Follow-up Vitest asserts `kind === 'bankrupt'` iff the `isBankrupt` compound condition is true.
**Why it helps:** The current `bankrupt?: boolean` optional lets callers forget to branch on it. A discriminated union makes the UI-layer unreachable-code checker (noFallthroughCasesInSwitch) do the work.
**Size:** S

### `satisfies Product[]` (and siblings) on Era-Data Modules
**Category:** code-quality
**Era:** any
**Score:** 20/25 — Fit:5 Spec:5 Delight:3 Build:5 Teach:3
**What:** Append `as const satisfies Product[]` to the array exports in `src/data/productsEra1.ts`, `eventsEra1.ts`, `mentorEmails.ts`, and `newsgroupPostsEra1.ts`. Preserves narrow literal types for IDs while still type-checking against the `Product` / `GameEvent` shape. Pure type-level change, no runtime impact.
**Why it helps:** Today the data files are typed as `Product[]` losing literal-ID inference; consumers can't exhaustively switch on a product ID. `satisfies` gives both guarantees at once — exact-match for the shape, literal-narrow for the values.
**Size:** XS

### Vitest: `isBankrupt` Compound-Condition Edge Cases
**Category:** code-quality
**Era:** any
**Score:** 20/25 — Fit:5 Spec:5 Delight:3 Build:5 Teach:2
**What:** Add a focused test file `tests/engine/isBankrupt.test.ts` covering the compound `cash ≤ 0 AND no sellable stock AND no qualifying funding remaining` branches: cash=0 w/ stock (not bankrupt), cash<0 w/ stock (not bankrupt), cash<0 w/o stock w/ VC round-2 available (not bankrupt), cash<0 w/o stock w/ no funding (bankrupt). CLAUDE.md calls this an engine subtlety explicitly.
**Why it helps:** The three-part bankruptcy check is the single most consequential predicate in the engine and it is currently untested at the edge. CLAUDE.md flags it as already confused with the UI's "-$1,000" warning label.
**Size:** S

### Extract MarketingCampaign Cap Enforcement to Pure Function
**Category:** code-quality
**Era:** any
**Score:** 20/25 — Fit:5 Spec:5 Delight:3 Build:5 Teach:2
**What:** Pull the per-channel campaign-cap check (shipped in ECON-06) out of wherever it's inline and into `canAddCampaign(channel, existing): { ok: true } | { ok: false, reason }` in `src/engine/MarketingSystem.ts`. Call it from both the store action and any UI precheck. One Vitest per rejection reason.
**Why it helps:** Same cap exists in two places (engine enforcement + UI tooltip); a pure function makes them impossible to drift. Pairs with the already-queued "Extract Campaign Cap Magic Number" entry below.
**Size:** S

### ESLint Rule: Ban Default Exports Project-Wide
**Category:** code-quality
**Era:** any
**Score:** 20/25 — Fit:5 Spec:5 Delight:3 Build:5 Teach:2
**What:** Add `import/no-default-export` (or the typescript-eslint equivalent) to `eslint.config.js` as an error. CLAUDE.md already mandates "Named exports only — no default exports anywhere" as a convention; lint should enforce it. Allowlist only `vite.config.ts` and `vitest.config.ts` (framework-required).
**Why it helps:** Current convention is enforced by code review; a lint rule removes the human cost. One-line config change, one repo scan to confirm no existing defaults.
**Size:** XS

### Vitest: Save/Load Round-Trip Preserves Email & Newsgroup State
**Category:** code-quality
**Era:** any
**Score:** 20/25 — Fit:5 Spec:5 Delight:3 Build:5 Teach:2
**What:** `tests/integration/savePersistence.test.ts` — construct a `GameState` with 3 read emails, 2 unread, 4 read newsgroup posts, 1 cooldown; serialize via `saveLoad.ts`; parse; assert the round-tripped state matches exactly. Covers the INFRA-02/03 shipped work as a regression net.
**Why it helps:** Email and newsgroup read-state were the two biggest save-load bugs in v1.0 (shipped fixes in Phase 1). A round-trip test locks in the fix and catches any future migration that drops a field.
**Size:** S

### Extract Campaign Cap Magic Number to `constants.ts`
**Category:** code-quality
**Era:** any
**Score:** 20/25 — Fit:5 Spec:5 Delight:2 Build:5 Teach:3
**What:** The `3`-campaigns-per-channel cap (shipped via ECON-06) is currently a hardcoded literal inside `MarketingSystem` — extract it to `MAX_ACTIVE_CAMPAIGNS_PER_CHANNEL` in `src/engine/constants.ts`, reference it from the engine *and* from the marketing-panel tooltip, and add one Vitest asserting the cap is enforced. Zero behavior change; single commit.
**Why it helps:** Magic literals shared between engine and UI drift — a tooltip saying "max 3" while the engine silently allows 4 is a real risk. Centralizing respects the `constants.ts`-for-balance convention in CLAUDE.md.
**Size:** XS

---

## Audio Flavor

_Era-authentic sound: dial-up handshake, Win startup jingles, keyboard clicks, modem noise. Append new items at the top._

### AOL "You've Got Mail!" on Mentor Email Arrival
**Category:** audio-flavor
**Era:** 1994–1999
**Score:** 23/25 — Fit:5 Spec:4 Delight:5 Build:4 Teach:5
**What:** When a new mentor email lands in the Eudora inbox, play Elwood Edwards's original "You've got mail!" sample (recorded 1989 for Quantum Link, carried into AOL 2.0 in 1994). Off by default in Options; unlocks as a hidden Easter egg after the player double-clicks the Eudora icon 5 times in one session. Cuts to "welcome" and "file's done" variants as secondary unlocks.
**Why it's fun / teaches:** The Elwood Edwards voice line is probably the most-recognized 3 seconds of audio the early web produced — AOL paid him $200 to record it. Cheap asset, massive recognition hit.
**Size:** S

### Brian Eno's "Microsoft Sound" on Win 3.1→95 Transition
**Category:** audio-flavor
**Era:** 1995
**Score:** 24/25 — Fit:5 Spec:5 Delight:5 Build:4 Teach:5
**What:** During the existing Windows 3.1→95 era transition animation (wired in `ERA_TRANSITIONS`), play the 6-second Brian Eno "Microsoft Sound" startup jingle — ascending chimes over a shimmering pad. Sound auto-plays only on first era transition per save; subsequent saves respect Options toggle. A one-line mentor email the next turn: "Did you hear that? They hired Brian Eno. BRIAN ENO."
**Why it's fun / teaches:** Microsoft commissioned Eno in 1994 to compose the Win 95 startup sound — he wrote 84 candidates on a Mac (then-famously joked about it), Microsoft picked one, and it played billions of times. Permanent sonic signature of the 1995 cultural shift.
**Size:** S

### AOL "You've Got Mail!" on First Unread Each Week
**Category:** audio-flavor
**Era:** 1994–1998
**Score:** 24/25 — Fit:5 Spec:5 Delight:5 Build:4 Teach:5
**What:** First time per in-game week the Eudora inbox gains an unread message, a ~1-second "You've Got Mail!" sample plays (Elwood Edwards, the 1989 AOL voice recording). Off by default, toggle in Options. Silently disabled after the 1999 transition — replaced by a short AOL 5.0 "welcome" ding to mark era drift.
**Why it's fun / teaches:** Elwood Edwards recorded "You've Got Mail!" for his wife's QuantumLink/AOL job in 1989 for $200; by 1998 it was heard ~27M times per day and became a Tom Hanks movie. The silent disable at era-flip teaches the same thing AOL's decline taught real users.
**Size:** S

### ICQ "Uh-Oh!" for Staff & Warehouse Alerts
**Category:** audio-flavor
**Era:** 1998
**Score:** 24/25 — Fit:5 Spec:5 Delight:5 Build:4 Teach:5
**What:** A short sampled ICQ "Uh oh!" (the unmistakable two-syllable male voice from Mirabilis's 1996 client) plays whenever a negative event fires — stock-out, trust drop, staff resignation, VC warning. Options toggle it off. Tiny green-and-white flower icon flashes in the system tray for the turn the alert fired. Pitch drops a half-step once the game enters 1999 ("AOL tuned it down after acquisition").
**Why it's fun / teaches:** The ICQ "Uh oh!" is probably the most recognizable notification sound of the 90s — Mirabilis shipped ICQ 1996, AOL bought them June 1998 for $287M. The pitch-drop gag rewards attentive players who notice the acquisition silently changed the sound.
**Size:** S

### Dial-up Modem Handshake on End Week
**Category:** audio-flavor
**Era:** 1994–1999
**Score:** 22/25 — Fit:5 Spec:4 Delight:4 Build:4 Teach:5
**What:** Pressing End Week plays a short (~2 second) dial-up handshake — the unmistakable V.32/V.34 screech at 14.4k/28.8k/33.6k frequencies. Sound asset defaults OFF in Options; toggleable on, OR permanently unlocked as a 1996 tech upgrade flavor bonus. Pitches slightly higher when the player has a faster modem.
**Why it's fun / teaches:** The handshake tones are unmistakable to anyone who used the web before 2000 — those frequencies are the real V-series protocol handshake. Turns every turn into an audible "we are connecting to the internet" ritual.
**Size:** S

---

## Replayability Systems

_Random seeds, daily challenges, difficulty modes, endless mode, unlockable starting conditions. Append new items at the top._

### Mid-Game Modem Upgrade Ladder
**Category:** replayability
**Era:** 1994–1999
**Score:** 22/25 — Fit:5 Spec:5 Delight:3 Build:4 Teach:5
**What:** Tech panel gains a "Your Modem" upgrade row showing the current modem-speed badge — clickable to buy the next tier at era-appropriate retail prices: **14.4k → 28.8k $299 (1995)**, **28.8k → 33.6k $199 (1996)**, **33.6k → 56k $149 (1998)**. Each tier bumps the `BASE_ORGANIC_TRAFFIC` modifier live and changes the HUD badge. Blocked if the year hasn't reached that tier's debut.
**Why it's fun / teaches:** Real street prices for USRobotics Sportster modems across the 90s. Pairs with the difficulty-selector starting modem — a hard-start player can climb out mid-run rather than being locked in for 52 weeks.
**Size:** S
**Iterates on:** "Modem Speed Difficulty Setting" (20/25 → 22/25, related)

### Dateline-Stamped Historical Start Scenarios
**Category:** replayability
**Era:** across-eras (Era 1 scope)
**Score:** 23/25 — Fit:5 Spec:5 Delight:4 Build:4 Teach:5
**What:** New Game screen adds a "Start Date" dropdown beside the Modem Speed selector — five dated scenarios, each preloading a specific opening week's flavor: **Aug 9, 1995 — Netscape IPO Week** (+$5k from a euphoric angel, harder VC standards), **Dec 15, 1995 — Pizza Hut Online Launch** (one rival already has a cart), **Feb 26, 1996 — AOL Goes Flat-Rate $19.95** (traffic +15% baseline), **May 15, 1997 — Amazon IPO Week** (book category saturated, -20% traffic to books), **Sept 4, 1998 — Google Incorporated** (tech-upgrade discovery rate +10%). Each scenario loads a custom welcome email explaining what just happened in the world.
**Why it's fun / teaches:** Each date is a real pivotal moment in web-commerce history. Lets replays feel like entering a different story rather than tuning a difficulty slider.
**Size:** M
**Iterates on:** "Modem Speed Difficulty Setting" (20/25 → 23/25, related)

### Modem Speed Difficulty Setting
**Category:** replayability
**Era:** 1994–1998
**Score:** 20/25 — Fit:4 Spec:5 Delight:3 Build:4 Teach:4
**What:** New Game screen offers a "Starting Modem Speed" selector styled as a modem's LED panel: **14.4k (Hard, -20% base traffic)** / **28.8k (Normal, baseline)** / **33.6k (Easy, +10%)** / **56k (Cruise, +20%)**. The selection persists as a modifier on `BASE_ORGANIC_TRAFFIC` and shows as a small "14.4k" badge in the HUD.
**Why it's fun / teaches:** Real modem speeds of the era — 14.4k peaked 1994, 28.8k became default 1995, 33.6k late 1996, 56k from 1998, broadband by ~2002. Lets replays of Era 1 feel meaningfully different without touching the simulation.
**Size:** S

---

## Generation Prompt

Paste this into Claude Code or a Claude Desktop Routine. Runs unattended — kick it off, come back in ~10 minutes. Requires filesystem access to this project directory.

~~~
Generate a batch of fresh feature ideas for EcomSimulator, iterate on a few existing ones, score everything, prune weak/duplicate/off-fit entries, and append the keepers to docs/FEATURE-IDEAS.md ranked best-first.

## Step 1 — Read (required)

- EcomSimulator/docs/FEATURE-IDEAS.md — every entry in every category (note scores, titles, and the last 2-3 batch anchors)
- EcomSimulator/.planning/PROJECT.md — "Validated" (don't propose shipped), "Out of Scope" (hard reject), "Constraints" (hard reject), "Active" (avoid stepping on in-flight work)
- EcomSimulator/.planning/REQUIREMENTS.md — anything marked [x] is shipped, don't re-propose

## Step 2 — Pick anchors and declare them at the top of your response

Deliberately pick anchors DIFFERENT from the last 2-3 batches already in the file.

- Era: 1994 / 1995 / 1996 / 1998 / 1999 / 2000 / 2001 / 2003 / 2005 / 2007 / 2009 / any-era / across-eras
- Batch shape: single (12 ideas, one category) / split (3 categories × 4 ideas) / mixed (5-10 categories × 1-2 ideas)
- Tone: dry-technical / unhinged-absurd / nostalgic-warm / satirical-bleak / earnest-educational / gallows-humor
- Category pool (pick per batch-shape rule):
  - easter-eggs — hidden clickables, secret codes, delights off the main loop
  - era-ui-quirks — authentic period UI patterns, usually affectionate parody
  - teaching-history — real events/companies/people as game beats
  - quality-of-life — cut friction in existing flows (shortcuts, better defaults, smart warnings)
  - mini-games — OS-era side activities reachable from desktop icons
  - content-additions — new products, events, emails, newsgroup posts, NPC lines, staff archetypes
  - economy-balance — tuning, progression tweaks, or new economic sub-mechanics
  - code-quality — small refactors/type fixes/test additions/perf nudges ONLY — not architectural rewrites
  - audio-flavor — era-authentic sound (dial-up handshake, Win 95 startup, keyboard click, modem noise)
  - replayability — randomization, daily seed, difficulty modes, endless mode, unlockable starts

## Step 3 — Pick 3-4 iteration targets from existing entries

Scan FEATURE-IDEAS.md for entries that could be iterated on. Priority order:
1. Starter entries marked `[example]` — unscored, lift them to properly-scored entries
2. Entries scored 17-20/25 — have potential, didn't quite crystallize
3. Any entry that could use a complementary follow-up to strengthen or extend it

For each target, pick iteration mode:
- improve — same mechanic, better specificity / tighter clickpath / stronger real-world reference. Intended to REPLACE the original (user will pick which to keep).
- related — different mechanic in the same creative territory that extends or strengthens the original. Both stack.

Skip top scorers (≥22/25) unless a genuinely novel follow-up suggests itself. Skip any idea that has already been pruned — they're gone.

## Step 4 — Generate 12 raw ideas fitting the anchors

Mix: **3-4 iterations (from Step 3) + 8-9 fresh ideas = 12 total.**

Each idea must be:
- Specific — named mechanic, concrete clickpath or file reference, real-world names where applicable
- Small — XS / S / M only, no L. ≤ 1 day of work.
- Surprising, funny, historically rich, OR quietly useful — if it reads generic, regenerate that slot
- Non-duplicate — not in Validated, not already in FEATURE-IDEAS.md (iterations are exempt; see Step 6)
- Constraint-safe — React + TS + Zustand + Vite only, static site, localStorage only, no server, no post-2010 content

## Step 5 — Score each idea (1-5 per dimension, 25 max)

| Dimension | 1 | 3 | 5 |
|---|---|---|---|
| Fit — respects stack, tone, era constraints | breaks a constraint | neutral | uniquely era-right |
| Specificity — named mechanic, clear UI | vague theme | one clear mechanic | mechanic + clickpath + real reference |
| Delight — funny, surprising, charming, or satisfying | bland | makes you smile | makes you laugh or pause |
| Build efficiency — payoff-to-effort | heavy for payoff | reasonable | tiny change, big delight |
| Teaching value — real-world hook | none | era-general | names specific company/event/person/product |

Scoring notes:
- code-quality and quality-of-life: Teaching defaults to 3 (no penalty for lacking a history hook)
- audio-flavor and easter-eggs: Teaching scores 4+ only when tied to a specific real sound or reference
- economy-balance: Fit weighs "respects existing balance" heavily — score 1 if it would obsolete a shipped mechanic
- Iterations: the new score MUST beat the original. If it doesn't, drop the iteration and generate a fresh idea in that slot instead.

## Step 6 — Prune

Drop any idea that:
- Scores < 15/25 overall
- Scores 1 in Fit (hard reject — violates a constraint)
- Duplicates another entry: same mechanic, same real-world reference already captured, or substantially overlapping clickpath
  - EXCEPTION: iteration entries tagged `Iterates on:` are explicitly allowed to overlap their target entry — that's the point
- Duplicates another idea in this batch (keep the higher-scoring one)
- Violates Out of Scope (multiplayer, server-side, mobile-first, post-2010, real payment processing, cloud saves)
- Would require rewriting a shipped Validated feature

Target 5-8 survivors. If fewer than 5 survive, silently generate 4 more raw ideas and rescore until ≥5 keepers. Do not lower the threshold.

## Step 7 — Rank and append to the file

Sort survivors by composite score (highest first). Within each destination section of FEATURE-IDEAS.md, insert the highest-scoring new entry at the TOP of that section (push existing entries down). Use this format:

### Title (punchy, specific)
**Category:** {category}
**Era:** {year / range / "any"}
**Score:** {X}/25 — Fit:F Spec:S Delight:D Build:B Teach:T
**What:** 1-2 sentences on the mechanic.
**Why it's fun / teaches / helps:** 1 sentence — name the real-world reference for history ideas.
**Size:** XS / S / M
**Iterates on:** "Original Title" ({original-score}/25 → {new-score}/25, {improve|related})

The `Iterates on:` line appears ONLY on iteration entries. Fresh entries omit it entirely.

## Step 8 — Return a compact summary (no extra prose)

Batch anchors: {era} × {shape} × {tone}
Generated: 12 (fresh: {F}, iterations: {I}) | Pruned: {N} | Kept: {M}

Kept (ranked):
1. "{title}" — {score}/25 — {category} {[ITERATES: "original"]}
2. "{title}" — {score}/25 — {category}
...

Pruned (top reasons):
- "{title}" — duplicate of "{existing title}"
- "{title}" — {score}/25 below threshold
- "{title}" — off-fit: {reason}
- "{title}" — iteration didn't beat original score, replaced with fresh idea

Do not commit. Do not ask follow-up questions mid-run. If any read target is missing, say so in one line and stop.
~~~

---

*Document created: 2026-04-17*
*Prompt upgraded 2026-04-17 (v2): added 25-point scoring rubric, pruning rules, 5 new categories, batch-shape anchor.*
*Prompt upgraded 2026-04-17 (v3): added iteration step — 3-4 of every 12 raw ideas must improve or extend an existing entry.*
