# Peachtree Desktop App Redesign — Implementation Plan

> **For agentic workers:** Execute task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace browser chrome (Netscape/IE) as the main game UI with a Peachtree Accounting-style Windows 3.1 desktop application. Browser becomes an overlay for website preview only. Add joke menus, website bug-finding mini-game, save/exit, and fix CSS issues.

**Architecture:** HUD.tsx gets a major rewrite — Peachtree-style titlebar, business menus, icon toolbar, and status bar replace the browser chrome. WebsitePreview component gets enhanced with browser chrome and bug mini-game. All existing panel logic stays the same.

---

## Task 1: HUD Rewrite — Peachtree Desktop App Chrome

**Files:**
- Rewrite: `src/components/HUD/HUD.tsx`
- Modify: `src/themes/base.css`

Replace the Netscape/IE browser chrome with a Peachtree-style business application.

**New HUD Structure:**
```
┌─────────────────────────────────────────────────────┐
│ – │  dotcom Tycoon — Business Manager          │ ▼ │  ← Win 3.1 titlebar
├─────────────────────────────────────────────────────┤
│ File  Edit  Maintain  Tasks  Reports  Window  Help  │  ← Menu bar
├─────────────────────────────────────────────────────┤
│ [📦Inventory][📢Marketing][👥Payroll][📒Ledger]    │
│ [💻Tech][👤Customers][💰Funding][🏪Rivals][⏭End Wk]│  ← Business toolbar
├─────────────────────────────────────────────────────┤
│ [📧Mail(2)] [🌐Web] [📰News(4)] [🏠MySite] [🎮]  │
│                                Cash: $15,000  1994  │  ← Quick-launch + info
├─────────────────────────────────────────────────────┤
│                                                     │
│               [Panel Content Area]                  │  ← Same panels as now
│                                                     │
├─────────────────────────────────────────────────────┤
│ Era 1 Goal: Revenue Growth ████████░░ $3.5K / $10K  │  ← Goal progress
├─────────────────────────────────────────────────────┤
│ 💰$15K │ 📈$500/wk │ 📦12 orders │ 😊72% │ Wk 3  │  ← Status cells
└─────────────────────────────────────────────────────┘
```

**Titlebar:** Win 3.1 style with dash button (left), centered "dotcom Tycoon — Business Manager", down-arrow (right). Uses existing `.win31-titlebar` CSS classes.

**Toolbar top row:** Icon buttons that replace current nav buttons. Each opens a panel:
- 📦 Inventory → operations panel
- 📢 Marketing → marketing panel  
- 👥 Payroll → staff panel
- 📒 Ledger → finance panel
- 💻 Tech → technology panel
- 👤 Customers → customers panel
- 💰 Funding → funding panel
- 🏪 Rivals → competitors panel
- ⏭ End Week → triggers endTurn

**Toolbar bottom row:** Quick-launch for overlay apps + live info:
- 📧 Mail (badge count) → opens email client
- 🌐 Web → opens website preview
- 📰 News (badge count) → opens news reader
- 🏠 My Site → opens website preview
- 🎮 Games → opens Minesweeper
- Right-aligned: Cash display + current year

**Status bar top:** Era goal with visual progress bar
**Status bar bottom:** Sunken metric cells (Cash, Revenue/wk, Orders, Satisfaction, Week)

**Key:** Remove ALL Netscape/IE chrome from HUD. No titlebar that says Netscape. No Netsite bar. No browser toolbar. No quick links. The menu bar and toolbar handle all navigation.

The menu bar items are defined but their dropdown contents come from Task 2.

Add base.css styles for the desktop app toolbar and status bar if needed.

---

## Task 2: Menu System — Functional + Joke Items

**Files:**
- Modify: `src/components/HUD/HUD.tsx` (add menu dropdowns)

**Menu definitions** (functional items are **bold** in the dropdown, joke items are normal weight):

**File:**
- New Startup Idea → joke popup: "Error: You already have a startup. Please fail at this one first."
- **Save Business** → calls saveCurrentGame()
- **Save As...** → opens save slot picker (if slots exist)
- Print on Dot Matrix → joke: "Error: LPT1 not found. Have you tried turning it off and on again?"
- **Exit to Menu** → navigates back to main menu

**Edit:**
- Undo Last Business Decision → "Error: If only it were that easy. Your investors have been notified."
- Cut Costs → "Error: You can't cut what you don't have."
- Copy Competitor's Strategy → "Error: Industrial espionage is not a feature of this software."
- Paste → "Error: You can only paste in Microsoft products."
- Find Customers → "Error: Have you tried marketing?"

**Maintain:**
- **Products & Inventory** → sets panel to 'operations'
- **Staff & Payroll** → sets panel to 'staff'
- **Technology Upgrades** → sets panel to 'technology'
- **Customer Records** → sets panel to 'customers'

**Tasks:**
- **Start Marketing Campaign** → sets panel to 'marketing'
- **Restock Inventory** → sets panel to 'operations'
- **Hire Employee** → sets panel to 'staff'
- **Accept Funding** → sets panel to 'funding'

**Reports:**
- **Weekly Sales Report** → sets panel to 'finance'
- **Customer Insights** → sets panel to 'customers'
- **Competitor Analysis** → sets panel to 'competitors'

**Window:**
- **Eudora Mail** → opens email client
- **Netscape Navigator** → opens website preview
- **Usenet Newsgroups** → opens news reader
- **Website Preview** → opens website preview
- **Minesweeper** → opens Minesweeper

**Help:**
- Help Topics → "Help is not available. Please consult your local bookstore's 'Internet For Dummies' section."
- Tip of the Day → random tip from a list of ~10 business tips
- About dotcom Tycoon → fake about dialog: version, registered to company name, serial number

**Joke popup component:** A simple Win 3.1 error dialog with an icon (⚠️), message text, and OK button. Reusable across all joke items.

---

## Task 3: Website Preview as Browser Overlay

**Files:**
- Modify: `src/components/WebsitePreview/WebsitePreview.tsx` (or create if needed)
- Modify: `src/components/WebsitePreview/WebsitePreview.module.css`

Move the Netscape/IE browser chrome INTO the WebsitePreview component. When the player opens "Web" or "My Site" from the toolbar, they see their store in a browser window overlay:

- Pre-1995: Netscape Navigator chrome (titlebar, menubar, Netsite bar, throbber)
- Post-1995: Internet Explorer chrome (titlebar, Address bar, toolbar)
- "Best Viewed In" badge at the bottom of the website content
- Close button to dismiss

The website preview shows the player's store as customers would see it. Basic HTML-style content with product listings, company info, etc.

---

## Task 4: Website Bug-Finding Mini-Game

**Files:**
- Modify: `src/components/WebsitePreview/WebsitePreview.tsx`
- Create: `src/data/websiteBugs.ts`

When viewing the website preview, random "bugs" appear on the page. The player can click them to file bug reports.

**Bug types** (defined in websiteBugs.ts):
```typescript
interface WebsiteBug {
  id: string
  name: string
  description: string
  visual: string // CSS class or inline style to apply
  developerExcuse: string
  trustBoost: number // typically 1-2
}
```

Example bugs:
- Broken image icon where product photo should be
- Text overlapping a button
- Link color is wrong (green instead of blue)
- "Under Construction" GIF in the header (shouldn't be there anymore)
- Price showing as "$NaN"
- Scrolling marquee going backwards
- Visitor counter showing negative numbers
- Background tile pattern misaligned

When clicked:
1. Highlight the bug area
2. Show popup: "🐛 Bug Report: [description]"
3. Developer response (random excuse):
   - "That's not a bug, it's a feature."
   - "It works on my machine."
   - "Must be a caching issue. Try Ctrl+F5."
   - "The intern pushed to production again."
   - "It looked fine in Netscape 2.0..."
   - "We'll fix it in the next sprint."
   - "Have you tried clearing your cookies?"
   - "That's a known issue. Low priority."
4. Trust score gets small boost (+1-2 points)
5. Bug disappears (but may return on future visits)

**Implementation:**
- Store tracks `foundBugIds: string[]` and `activeBugs: string[]`
- Each website visit, randomly select 0-3 bugs from the pool (excluding recently found ones)
- Some bugs have a "return chance" — they come back after a few weeks with the same developer excuse

---

## Task 5: Save/Exit + CSS Fixes

**Files:**
- Modify: `src/components/HUD/HUD.tsx` (save button in toolbar, exit in File menu)
- Modify: `src/components/GameScreen/GameScreen.tsx` (exit navigation)
- Various CSS fixes

**Save System:**
- File > Save Business calls existing `saveCurrentGame()` from store
- Save button in toolbar (floppy disk icon 💾) also saves
- Show "Saved" toast (existing behavior)

**Exit System:**
- File > Exit to Menu sets `isGameActive: false` and navigates to menu
- Confirm dialog: "Save before exiting?" with Save & Exit / Exit / Cancel

**CSS Fixes (bundled):**
- Fix menu accelerator letter spacing (if still present in new menus)
- Fix close button positioning on dialup screen and welcome overlay
- Remove "Best Viewed In" badge from HUD (moved to WebsitePreview in Task 3)
- Remove quick links row (replaced by toolbar)

---

## Task 6: Win95 Desktop App Upgrade

**Files:**
- Modify: `src/themes/win95.css`
- Modify: `src/components/GameScreen/GameScreen.tsx`

When 1995 hits:
- Desktop app gets gradient titlebars, flatter bevels
- Title changes to include the Windows flag icon style
- Taskbar appears at bottom
- Desktop icons appear (already implemented)
- Website Preview overlay switches from Netscape to IE chrome
- Menu "Netscape Navigator" changes to "Internet Explorer"

---

## Verification Checklist

- [ ] Game opens with Peachtree-style "dotcom Tycoon — Business Manager" window
- [ ] Menu bar: File, Edit, Maintain, Tasks, Reports, Window, Help
- [ ] Joke menu items show funny Win 3.1 error popups
- [ ] Functional menu items (bold) navigate to correct panels
- [ ] Toolbar top row: 8 business icons + End Week button
- [ ] Toolbar bottom row: Mail, Web, News, My Site, Games + cash/year
- [ ] Status bar shows era goal progress + metric cells
- [ ] File > Save Business saves the game
- [ ] File > Exit to Menu returns to main menu (with confirm)
- [ ] "Web" button opens Website Preview with Netscape chrome
- [ ] Website Preview has clickable bugs → bug report → developer excuse → trust boost
- [ ] "Best Viewed In" badge only in Website Preview
- [ ] No Netscape/IE chrome in the main game UI
- [ ] Win95 transition: desktop app gets gradient titlebars, IE in preview
- [ ] CRT scanlines still visible
- [ ] Hourglass cursor still works during End Week
- [ ] Build: `npm run build` succeeds
