# Era-Authentic Browser & OS Overhaul

**Date:** 2026-04-05
**Status:** Approved

## Overview

Overhaul the game's visual theme to authentically represent Windows 3.1 (pre-1995) and Windows 95 (post-1995) computing environments. The browser chrome transitions from Netscape Navigator to Internet Explorer when the player reaches 1995. The store's web content also gets a visual refresh to reflect the era upgrade. Includes Minesweeper authenticity fixes and UAT bug fixes.

## Goals

- Make pre-1995 UI feel authentically Win 3.1 — flat, chunky, no gradients
- Make the Win 95 upgrade moment feel dramatic through visual contrast
- Switch browser chrome from Netscape Navigator to Internet Explorer at 1995
- Refresh store content styling post-1995 for a "hired a web designer" feel
- Fix remaining UAT bugs (newsgroup badge count, dev shortcut, transition message)

## Section 1: Win 3.1 Base Theme (Pre-1995)

### OS Chrome

- Flat solid `#000080` title bars — no gradients anywhere
- Centered window titles
- Window controls: dash (system menu) on left, down-arrow (minimize) on right — no X close button
- 4-layer chunky beveled borders on all buttons, panels, inputs: `inset 1px 1px 0 #fff, inset -1px -1px 0 #000, inset 2px 2px 0 #dfdfdf, inset -2px -2px 0 #808080`
- Zero border-radius everywhere
- Teal `#008080` desktop background visible in margins

### Netscape Navigator Chrome

- Title format: `Netscape - [Store Name]`
- Menu bar: File, Edit, View, Go, Bookmarks, Options, Directory, Help (with underlined accelerator keys)
- Icon toolbar row: Back, Forward, Home, Reload, Images, Open, Print, Find, Stop
- `Netsite:` label + URL input bar showing store URL
- Quick links row: What's New!, What's Cool!, Net Search, Net Directory, Newsgroups
  - Quick links can route to in-game features (e.g., Newsgroups opens the newsgroup reader)
- Netscape "N" throbber in top-right corner — animates on End Week (simulating page load)
- Chunky beveled toolbar buttons matching Win 3.1 style

### Store Content (Inside Browser)

- Basic early-web HTML look — simple text, blue underlined links, minimal formatting
- Tables with visible borders for product listings
- "Under Construction" GIF-style banners (existing feature)
- Gray backgrounds on content sections
- Feels like a 1994 website

### Minesweeper

- Seven-segment CSS LCD counters (pure CSS, no font — 7 rectangles per digit toggling on/off, dim red `#300000` for off segments, bright red `#ff0000` for on segments)
- Pixel art SVG smiley face (13x13 grid, yellow face, black pixel eyes/smile) with states: playing, clicking, dead, won
- Win 3.1 window chrome: dash button left, down-arrow right, centered title "Minesweeper"
- Menu bar: Game, Help (underlined accelerator on first letter, no gap between underline and word)
- Chunky grid numbers: 16px bold, anti-aliasing disabled (`-webkit-font-smoothing: none`), 22px cells
- Zero gap between cells, inset border around entire grid
- Smiley button: raised bevel, clickable to reset game

## Section 2: Win 95 Transition Moment

### Trigger

Player's game advances into 1995 (year transition detected in `endTurn`)

### Transition Screen

- Full-screen overlay
- Message: **"Welcome to 1995! Let's upgrade your computers."**
- Styled as Win95 setup wizard: two-panel layout with left branding panel (blue gradient, Windows logo, progress steps) and right content panel (gray background, progress bar)
- Progress bar fills as "installing" completes
- Dismisses after ~6 seconds

### On Dismiss

- `currentYear` advances to 1995 (via `dismissWindowsTransition` in gameStore.ts)
- `.win95` class activates on root element
- All CSS transitions apply simultaneously — entire UI transforms
- Browser chrome swaps from Netscape to IE

## Section 3: Win 95 + IE Theme (Post-1995)

### OS Chrome

- Gradient title bars: `linear-gradient(to right, #000080, #1084d0)`
- Left-aligned window titles
- Min/max/close buttons (_, ▢, ✕) on right side of title bar
- Flatter 2-layer bevels: `inset 1px 1px 0 #fff, inset -1px -1px 0 #808080`
- Taskbar at bottom: Start button (4-color logo) + active window title + year/clock display

### Internet Explorer Chrome (Replaces Netscape)

- Title format: `Store Name - Microsoft Internet Explorer`
- Menu bar: File, Edit, View, Go, Favorites, Help (no underlined accelerators)
- Icon toolbar: Back, Forward, Stop, Refresh, Home, Search, Favorites, Print, Mail
- `Address:` bar with yellow-highlighted URL (replacing `Netsite:`)
- IE spinning "e" logo in top-right (replaces Netscape N throbber)
- `Links` label on right side of address bar
- Toolbar icons have a flatter, more polished look than Netscape's chunky ones

### Store Content Refresh (Inside Browser)

- Cleaner layout — less raw-HTML feel, more structured
- Lighter backgrounds, better spacing
- Product listings in cleaner card-style grids instead of HTML tables
- Subtle improvements that feel like the store hired a web designer
- Still era-appropriate — no modern CSS, but noticeably better than the 1994 look

## Section 4: Bug Fixes (Bundled)

### Newsgroup Badge Count

Badge shows incorrect unread count (e.g., 4 when only 3 unread). Fix the count logic to match actual unread posts.

### Dev Mode Shortcut

Replace keyboard shortcut with hidden click target: click the year/title text on the main menu 5 times to reveal the dev panel. Works on all platforms, zero keyboard conflicts.

### Transition Message

Change from generic text to: "Welcome to 1995! Let's upgrade your computers."

## Section 5: Nostalgia Details

### Hourglass Cursor During End Week

When the game processes a turn, swap cursor to Win 3.1 hourglass (`cursor: wait`). In Win 95 mode, use arrow+hourglass (`cursor: progress`). Reverts when turn processing completes.

### Netscape Status Bar Messages During End Week

The status bar at the bottom cycles through authentic Netscape loading messages while processing a turn:
1. `"Looking up host www.yourstore.com..."`
2. `"Contacting www.yourstore.com..."`
3. `"Transferring data from www.yourstore.com..."`
4. `"Document: Done."`

Messages cycle with ~500ms intervals during the turn processing animation.

### "Best Viewed In" Badge

A small badge at the bottom of the store content area:
- Pre-1995: "Best viewed in Netscape Navigator"
- Post-1995: "Best viewed in Internet Explorer"
Styled as the classic 88x31 pixel web badge (CSS recreation, not an actual image).

### CRT Scanline Overlay

A very subtle CSS overlay on the entire game screen simulating CRT monitor horizontal lines: `repeating-linear-gradient(transparent, transparent 1px, rgba(0,0,0,0.03) 1px, rgba(0,0,0,0.03) 2px)`. Almost invisible but atmospheric. Applied via a pseudo-element on the game container.

### Win 95 Transition Progress Bar Lies

The progress bar during the Win 95 install transition uses non-linear timing to mimic the real experience:
- 0-50%: steady crawl (3 seconds)
- 50-80%: stalls, then jumps (1 second)
- 80-95%: long painful stall (1.5 seconds)
- 95-100%: instant jump, finish

### Desktop Icons in Win 95 Mode

When Win 95 activates, desktop icons appear in the left margin of the game screen:
- **My Computer** — clickable, shows "System Properties" popup (Pentium 133MHz, 16MB RAM, 1.2GB HDD)
- **Network Neighborhood** — decorative
- **Inbox** — clickable, opens email client
- **Recycle Bin** — clickable, shows recently discontinued products or "empty"
- **The Internet** — clickable, opens website preview
- **Online Services** — decorative

Icons are small pixel-art style (32x32 CSS recreations) with text labels below, stacked vertically.

### Netscape "N" Meteor Shower Throbber

The Netscape throbber in the top-right isn't just a spinning N — it shows an N with animated pixel "stars" falling behind it (the iconic Netscape loading animation). Uses CSS keyframe animation with small white dots moving diagonally across a dark background behind the N. Activates during End Week processing.

### "You've Got Mail!" Email Toast

When mentor emails arrive, the notification toast text changes from the current generic message to "You've Got Mail!" — the iconic AOL notification phrase.

## Out of Scope

- Era 2+ changes (Win 98, XP, etc.) — future milestones
- New game mechanics — visual/chrome changes only, panels keep same functionality
- New content — same products, events, emails, just reskinned
- Zero-inventory warning before ending week (noted from UAT, deferred)
- Weekly vs monthly goal UX confusion (noted from UAT, deferred)
- Keyboard shortcuts firing through modals (noted from UAT, deferred)

## Architecture Notes

### File Structure

- `src/themes/base.css` — Win 3.1 base theme (needs overhaul: remove gradients, fix titlebars)
- `src/themes/era1-netscape.css` — Netscape Navigator chrome (major rework to match reference)
- `src/themes/win95.css` — Win 95 OS theme (already exists, needs refinement)
- `src/themes/era1-ie.css` — NEW: Internet Explorer chrome for post-1995
- `src/components/GameScreen/GameScreen.tsx` — Conditional rendering: Netscape chrome vs IE chrome based on `currentYear`
- `src/components/Minesweeper/` — CSS + TSX overhaul per V3 design
- `src/components/WindowsTransition/` — Updated message and transition logic
- `src/store/gameStore.ts` — dismissWindowsTransition year advancement (already fixed), dev mode shortcut removal
- `src/components/MainMenu/MainMenu.tsx` — Replace keyboard shortcut with click-target dev mode

### Theme Switching

The `.era1` class on the root element controls the browser chrome. Post-1995:
- `.win95` class activates OS-level changes (titlebars, bevels, taskbar)
- Browser chrome component swaps from `NetscapeChrome` to `IEChrome` based on `currentYear >= 1995`
- Store content panels receive an additional class (e.g., `.modern-store`) for the refreshed layout

### Seven-Segment LCD Component

Small React component that maps digits 0-9 to segment on/off patterns. Reusable for Minesweeper mine counter and timer. Each digit is 7 CSS rectangles positioned absolutely within a container.
