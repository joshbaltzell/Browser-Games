{% raw %}

# Era-Authentic Browser & OS Overhaul — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the pre-1995 UI authentically Windows 3.1, switch browser chrome from Netscape to IE at 1995, refresh store content styling, and fix remaining UAT bugs.

**Architecture:** Theme switching is driven by `currentYear` in the Zustand store. A `.win95` class on the root div activates Win95 CSS overrides. This plan adds a new `.ie-chrome` CSS file and swaps the browser chrome component in GameScreen based on year. Minesweeper gets a standalone seven-segment LCD component.

**Tech Stack:** React, TypeScript, CSS Modules, Zustand, CSS custom properties

**Spec:** `docs/superpowers/specs/2026-04-05-era-authentic-browser-os-overhaul-design.md`

---

## File Map

### New Files
- `src/components/Minesweeper/SevenSegmentDigit.tsx` — Reusable seven-segment LCD digit component
- `src/components/Minesweeper/PixelSmiley.tsx` — SVG pixel art smiley with state variants
- `src/themes/era1-ie.css` — Internet Explorer chrome styles (post-1995)

### Modified Files
- `src/themes/base.css` — Remove gradients, fix titlebar to flat solid blue, enforce 0px radius, add Win 3.1 window control styles, hourglass cursor
- `src/themes/era1-netscape.css` — Authentic Netscape chrome: Netsite bar, quick links row, meteor throbber, icon toolbar, centered title, "Best Viewed In" badge
- `src/themes/win95.css` — Refine gradient titlebars, left-aligned titles, min/max/close buttons, flatter bevels, progress cursor
- `src/themes/era1-ie.css` — "Best Viewed In" IE badge
- `src/components/GameScreen/GameScreen.tsx` — Swap browser chrome based on year, apply IE-specific classes, Win 95 desktop icons, System Properties popup
- `src/components/GameScreen/GameScreen.module.css` — Styles for chrome switching, CRT scanline overlay, desktop icons
- `src/components/HUD/HUD.tsx` — Split into Netscape HUD vs IE HUD rendering, fix newsgroup badge count, status bar messages, "You've Got Mail!" toast, "Best Viewed In" badge
- `src/components/Minesweeper/Minesweeper.tsx` — Win 3.1 window chrome, seven-segment LCD, pixel smiley, larger cells
- `src/components/Minesweeper/Minesweeper.module.css` — Complete CSS overhaul for Win 3.1 authenticity
- `src/components/WindowsTransition/WindowsTransition.tsx` — Update transition message, non-linear progress bar
- `src/components/MainMenu/MainMenu.tsx` — Replace keyboard shortcut with click-target dev mode
- `src/store/gameStore.ts` — Add isProcessing flag for cursor/status bar
- `src/main.tsx` — Import new era1-ie.css

---

## Task 1: Win 3.1 Base Theme Overhaul

**Files:**
- Modify: `src/themes/base.css`
- Modify: `src/themes/era1-netscape.css`

This task makes the pre-1995 OS chrome authentically Win 3.1: flat titlebars, centered titles, dash/arrow window controls.

- [ ] **Step 1: Fix base.css titlebar to flat solid blue**

Open `src/themes/base.css`. Find `.win31-titlebar` and ensure it uses flat `#000080` with no gradient. Also update the titlebar to center its text and use authentic Win 3.1 window control characters.

```css
.win31-titlebar {
  background: var(--bg-titlebar);
  color: var(--text-titlebar);
  padding: 0;
  font-weight: bold;
  font-size: var(--font-size-sm);
  display: flex;
  align-items: stretch;
  height: 20px;
  margin-bottom: 2px;
}

.win31-titlebar-title {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 4px;
}

.win31-titlebar-btn-system {
  width: 20px;
  background: var(--btn-bg);
  border: none;
  box-shadow: inset 1px 1px 0 var(--border-light), inset -1px -1px 0 var(--border-dark);
  font-size: 14px;
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
}

.win31-titlebar-btn-minimize {
  width: 20px;
  background: var(--btn-bg);
  border: none;
  box-shadow: inset 1px 1px 0 var(--border-light), inset -1px -1px 0 var(--border-dark);
  font-size: 10px;
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
}
```

Verify `--bg-titlebar` is set to `#000080` (flat, no gradient variable).

- [ ] **Step 2: Remove gradient from era1-netscape.css titlebar**

Open `src/themes/era1-netscape.css`. Find `.era1 .netscape-titlebar` and replace any gradient with flat solid blue. Also center the title text.

Change:
```css
.era1 .netscape-titlebar {
  background: linear-gradient(to right, #000080, #1084d0);
  /* ... */
}
```

To:
```css
.era1 .netscape-titlebar {
  background: #000080;
  color: white;
  padding: 0;
  font-weight: bold;
  font-size: 12px;
  display: flex;
  align-items: stretch;
  height: 20px;
}

.era1 .netscape-titlebar-title {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}
```

- [ ] **Step 3: Add Win 3.1 window control buttons to era1-netscape.css**

Add styles for the dash (system menu) and down-arrow (minimize) buttons that replace X/minimize:

```css
.era1 .win31-sys-btn {
  width: 20px;
  background: #c0c0c0;
  border: none;
  box-shadow: inset 1px 1px 0 #fff, inset -1px -1px 0 #000;
  font-size: 14px;
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
}

.era1 .win31-min-btn {
  width: 20px;
  background: #c0c0c0;
  border: none;
  box-shadow: inset 1px 1px 0 #fff, inset -1px -1px 0 #000;
  font-size: 10px;
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
}
```

- [ ] **Step 4: Ensure all borders are 0px radius pre-1995**

Verify `--radius: 0px` in base.css `:root`. Grep for any hardcoded `border-radius` in base.css or era1-netscape.css and remove them.

- [ ] **Step 5: Add underlined menu accelerator style**

```css
.era1 .menu-accel {
  text-decoration: underline;
}
```

- [ ] **Step 6: Verify visually and commit**

Run: `npm run dev`
Check: titlebars are flat solid blue, titles centered, no gradients anywhere pre-1995.

```bash
git add src/themes/base.css src/themes/era1-netscape.css
git commit -m "feat: overhaul Win 3.1 base theme — flat titlebars, centered titles, authentic window controls"
```

---

## Task 2: Netscape Navigator Chrome Authenticity

**Files:**
- Modify: `src/components/HUD/HUD.tsx`
- Modify: `src/themes/era1-netscape.css`

Update the HUD to match real Netscape Navigator: icon toolbar, Netsite bar, quick links row, N throbber, title format.

- [ ] **Step 1: Update HUD titlebar to Netscape format**

In `src/components/HUD/HUD.tsx`, update the titlebar section. Replace the current titlebar with:
- Dash button (system menu) on left
- Centered title: `Netscape - [Company Name]`
- Down-arrow button on right

Find the `netscape-titlebar` div and restructure:
```tsx
<div className="netscape-titlebar">
  <button className="win31-sys-btn" aria-label="System menu">&#8211;</button>
  <span className="netscape-titlebar-title">
    Netscape - [{companyName}]
  </span>
  <button className="win31-min-btn" aria-label="Minimize">&#9660;</button>
</div>
```

Where `companyName` comes from `useGameStore(s => s.gameState?.companyName ?? 'Store')`.

- [ ] **Step 2: Update menu bar with underlined accelerators**

Update the menu bar items to use underlined first letters:
```tsx
<div className="netscape-menubar">
  <span className="netscape-menu-item"><span className="menu-accel">F</span>ile</span>
  <span className="netscape-menu-item"><span className="menu-accel">E</span>dit</span>
  <span className="netscape-menu-item"><span className="menu-accel">V</span>iew</span>
  <span className="netscape-menu-item"><span className="menu-accel">G</span>o</span>
  <span className="netscape-menu-item"><span className="menu-accel">B</span>ookmarks</span>
  <span className="netscape-menu-item"><span className="menu-accel">O</span>ptions</span>
  <span className="netscape-menu-item"><span className="menu-accel">D</span>irectory</span>
  <span className="netscape-menu-item"><span className="menu-accel">H</span>elp</span>
</div>
```

- [ ] **Step 3: Add icon toolbar row**

Below the menu bar, add an icon-style toolbar with text labels below each icon. These are decorative (non-functional browser buttons):
```tsx
<div className="netscape-toolbar">
  {['Back', 'Forward', 'Home', 'Reload', 'Images', 'Open', 'Print', 'Find', 'Stop'].map(label => (
    <button key={label} className="netscape-toolbar-btn">
      <span className="toolbar-icon">{'⬅➡🏠🔄🖼📂🖨🔍🛑'.split('').filter((_, i) => i % 2 === 0)[['Back', 'Forward', 'Home', 'Reload', 'Images', 'Open', 'Print', 'Find', 'Stop'].indexOf(label)] ?? '□'}</span>
      <span className="toolbar-label">{label}</span>
    </button>
  ))}
</div>
```

Note: Use simple text/unicode icons styled to look chunky. The icons are decorative — they don't need to function.

- [ ] **Step 4: Replace Location bar with Netsite bar**

Change the label from "Location:" to "Netsite:" and show the store URL:
```tsx
<div className="netscape-location">
  <span className="netscape-location-label">Netsite:</span>
  <input
    className="netscape-location-input"
    readOnly
    value={`http://www.${(companyName ?? 'store').toLowerCase().replace(/\s+/g, '')}.com/`}
  />
</div>
```

- [ ] **Step 5: Add quick links row**

Below the Netsite bar, add the quick links row. Wire "Newsgroups" to open the newsgroup reader:
```tsx
<div className="netscape-quicklinks">
  {['What\'s New!', 'What\'s Cool!', 'Net Search', 'Net Directory', 'Newsgroups'].map(label => (
    <button
      key={label}
      className="netscape-quicklink-btn"
      onClick={label === 'Newsgroups' ? () => useGameStore.getState().set({ showNewsReader: true }) : undefined}
    >
      {label}
    </button>
  ))}
</div>
```

- [ ] **Step 6: Style quick links and toolbar in era1-netscape.css**

```css
.era1 .netscape-quicklinks {
  display: flex;
  gap: 2px;
  padding: 2px 4px;
  border-bottom: 1px solid #808080;
  border-top: 1px solid #fff;
}

.era1 .netscape-quicklink-btn {
  padding: 2px 8px;
  background: #c0c0c0;
  border: none;
  box-shadow: inset 1px 1px 0 #fff, inset -1px -1px 0 #000, inset 2px 2px 0 #dfdfdf, inset -2px -2px 0 #808080;
  font-size: 11px;
  cursor: pointer;
}

.era1 .netscape-quicklink-btn:active {
  box-shadow: inset -1px -1px 0 #fff, inset 1px 1px 0 #000;
}

.era1 .netscape-toolbar-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 2px 6px;
  background: #c0c0c0;
  border: none;
  box-shadow: inset 1px 1px 0 #fff, inset -1px -1px 0 #000, inset 2px 2px 0 #dfdfdf, inset -2px -2px 0 #808080;
  font-size: 10px;
  cursor: pointer;
  min-width: 40px;
}

.era1 .toolbar-icon {
  font-size: 16px;
  line-height: 1;
}

.era1 .toolbar-label {
  font-size: 9px;
  margin-top: 1px;
}
```

- [ ] **Step 7: Fix newsgroup badge count**

In `src/components/HUD/HUD.tsx`, find the `unreadNewsCount` calculation. The issue is the badge count doesn't match actual unread. Check the filtering logic — ensure it correctly counts only posts where `unlockTurn <= currentTurn` AND `!readPostIds.includes(p.id)`. Also check that `newsgroupPosts` is imported correctly and all posts have unique IDs.

- [ ] **Step 8: Verify and commit**

Run: `npm run dev`
Check: Netscape chrome matches reference image — icon toolbar, Netsite bar, quick links, centered title, underlined menu accelerators.

```bash
git add src/components/HUD/HUD.tsx src/themes/era1-netscape.css
git commit -m "feat: authentic Netscape Navigator chrome — icon toolbar, Netsite bar, quick links, throbber"
```

---

## Task 3: Minesweeper Win 3.1 Overhaul

**Files:**
- Create: `src/components/Minesweeper/SevenSegmentDigit.tsx`
- Create: `src/components/Minesweeper/PixelSmiley.tsx`
- Modify: `src/components/Minesweeper/Minesweeper.tsx`
- Modify: `src/components/Minesweeper/Minesweeper.module.css`

- [ ] **Step 1: Create SevenSegmentDigit component**

Create `src/components/Minesweeper/SevenSegmentDigit.tsx`:

```tsx
interface Props {
  digit: number
}

// Segment map: [a, b, c, d, e, f, g] for digits 0-9
// a=top, b=top-left, c=top-right, d=middle, e=bottom-left, f=bottom-right, g=bottom
const SEGMENTS: Record<number, boolean[]> = {
  0: [true, true, true, false, true, true, true],
  1: [false, false, true, false, false, true, false],
  2: [true, false, true, true, true, false, true],
  3: [true, false, true, true, false, true, true],
  4: [false, true, true, true, false, true, false],
  5: [true, true, false, true, false, true, true],
  6: [true, true, false, true, true, true, true],
  7: [true, false, true, false, false, true, false],
  8: [true, true, true, true, true, true, true],
  9: [true, true, true, true, false, true, true],
}

export function SevenSegmentDigit({ digit }: Props) {
  const segs = SEGMENTS[digit] ?? SEGMENTS[0]
  const on = '#ff0000'
  const off = '#300000'

  return (
    <svg width="12" height="20" viewBox="0 0 12 20" style={{ display: 'block' }}>
      {/* a - top horizontal */}
      <rect x="1" y="0" width="10" height="2" fill={segs[0] ? on : off} />
      {/* b - top-left vertical */}
      <rect x="0" y="1" width="2" height="9" fill={segs[1] ? on : off} />
      {/* c - top-right vertical */}
      <rect x="10" y="1" width="2" height="9" fill={segs[2] ? on : off} />
      {/* d - middle horizontal */}
      <rect x="1" y="9" width="10" height="2" fill={segs[3] ? on : off} />
      {/* e - bottom-left vertical */}
      <rect x="0" y="10" width="2" height="9" fill={segs[4] ? on : off} />
      {/* f - bottom-right vertical */}
      <rect x="10" y="10" width="2" height="9" fill={segs[5] ? on : off} />
      {/* g - bottom horizontal */}
      <rect x="1" y="18" width="10" height="2" fill={segs[6] ? on : off} />
    </svg>
  )
}
```

- [ ] **Step 2: Create PixelSmiley component**

Create `src/components/Minesweeper/PixelSmiley.tsx`:

```tsx
interface Props {
  state: 'playing' | 'clicking' | 'dead' | 'won'
}

export function PixelSmiley({ state }: Props) {
  // 13x13 pixel art faces
  const face = '#ffff00'
  const eye = '#000000'

  return (
    <svg width="20" height="20" viewBox="0 0 13 13" style={{ imageRendering: 'pixelated', display: 'block' }}>
      {/* Yellow circle base */}
      <rect x="3" y="0" width="7" height="1" fill={face} />
      <rect x="1" y="1" width="11" height="1" fill={face} />
      <rect x="1" y="2" width="11" height="1" fill={face} />
      <rect x="0" y="3" width="13" height="7" fill={face} />
      <rect x="1" y="10" width="11" height="1" fill={face} />
      <rect x="1" y="11" width="11" height="1" fill={face} />
      <rect x="3" y="12" width="7" height="1" fill={face} />

      {/* Eyes — vary by state */}
      {state === 'dead' ? (
        <>
          {/* X eyes */}
          <rect x="3" y="4" width="1" height="1" fill={eye} />
          <rect x="5" y="4" width="1" height="1" fill={eye} />
          <rect x="4" y="5" width="1" height="1" fill={eye} />
          <rect x="8" y="4" width="1" height="1" fill={eye} />
          <rect x="10" y="4" width="1" height="1" fill={eye} />
          <rect x="9" y="5" width="1" height="1" fill={eye} />
        </>
      ) : state === 'clicking' ? (
        <>
          {/* O eyes (surprised) */}
          <rect x="3" y="4" width="2" height="1" fill={eye} />
          <rect x="3" y="5" width="1" height="1" fill={eye} />
          <rect x="4" y="5" width="1" height="1" fill={eye} />
          <rect x="8" y="4" width="2" height="1" fill={eye} />
          <rect x="8" y="5" width="1" height="1" fill={eye} />
          <rect x="9" y="5" width="1" height="1" fill={eye} />
        </>
      ) : state === 'won' ? (
        <>
          {/* Sunglasses */}
          <rect x="2" y="4" width="4" height="2" fill={eye} />
          <rect x="7" y="4" width="4" height="2" fill={eye} />
          <rect x="6" y="4" width="1" height="1" fill={eye} />
        </>
      ) : (
        <>
          {/* Normal eyes */}
          <rect x="3" y="4" width="2" height="2" fill={eye} />
          <rect x="8" y="4" width="2" height="2" fill={eye} />
        </>
      )}

      {/* Mouth — vary by state */}
      {state === 'dead' ? (
        <>
          {/* Frown */}
          <rect x="4" y="9" width="5" height="1" fill={eye} />
          <rect x="3" y="8" width="1" height="1" fill={eye} />
          <rect x="9" y="8" width="1" height="1" fill={eye} />
        </>
      ) : state === 'clicking' ? (
        <>
          {/* O mouth */}
          <rect x="5" y="8" width="3" height="2" fill={eye} />
        </>
      ) : (
        <>
          {/* Smile */}
          <rect x="3" y="8" width="1" height="1" fill={eye} />
          <rect x="4" y="9" width="5" height="1" fill={eye} />
          <rect x="9" y="8" width="1" height="1" fill={eye} />
        </>
      )}
    </svg>
  )
}
```

- [ ] **Step 3: Overhaul Minesweeper.module.css**

Rewrite the CSS for Win 3.1 authenticity. Key changes: seven-segment LCD panel styling, zero-gap grid, 22px cells, chunky bevels, authentic window chrome.

```css
.backdrop {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.3);
  z-index: 200;
  display: flex;
  align-items: center;
  justify-content: center;
}

.window {
  background: #c0c0c0;
  box-shadow: inset 1px 1px 0 #fff, inset -1px -1px 0 #000,
    inset 2px 2px 0 #dfdfdf, inset -2px -2px 0 #808080;
  min-width: 240px;
}

.titlebar {
  background: #000080;
  color: white;
  padding: 0;
  font-weight: bold;
  font-size: 12px;
  display: flex;
  align-items: stretch;
  height: 20px;
}

.titlebarTitle {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sysBtn {
  width: 20px;
  background: #c0c0c0;
  border: none;
  box-shadow: inset 1px 1px 0 #fff, inset -1px -1px 0 #000;
  font-size: 14px;
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
}

.minBtn {
  composes: sysBtn;
  font-size: 10px;
}

.menubar {
  padding: 2px 4px;
  border-bottom: 1px solid #808080;
  font-size: 12px;
}

.menubar span {
  margin-right: 12px;
}

.menuAccel {
  text-decoration: underline;
}

.headerPanel {
  padding: 4px 6px;
}

.headerInner {
  background: #c0c0c0;
  box-shadow: inset -1px -1px 0 #fff, inset 1px 1px 0 #808080,
    inset -2px -2px 0 #dfdfdf, inset 2px 2px 0 #000;
  padding: 4px 6px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.lcdPanel {
  background: #000;
  padding: 2px 4px;
  border: 1px solid #808080;
  box-shadow: inset 1px 1px 0 #404040;
  display: flex;
  align-items: center;
  gap: 2px;
  height: 28px;
}

.smileyBtn {
  width: 28px;
  height: 28px;
  background: #c0c0c0;
  border: none;
  box-shadow: inset 1px 1px 0 #fff, inset -1px -1px 0 #000,
    inset 2px 2px 0 #dfdfdf, inset -2px -2px 0 #808080;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}

.smileyBtn:active {
  box-shadow: inset -1px -1px 0 #fff, inset 1px 1px 0 #000;
}

.gridContainer {
  padding: 4px 6px 6px 6px;
}

.gridInner {
  box-shadow: inset -1px -1px 0 #fff, inset 1px 1px 0 #808080,
    inset -2px -2px 0 #dfdfdf, inset 2px 2px 0 #000;
  display: inline-block;
  line-height: 0;
}

.grid {
  display: grid;
  grid-template-columns: repeat(8, 22px);
  gap: 0;
}

.cell {
  width: 22px;
  height: 22px;
  background: #c0c0c0;
  box-shadow: inset 2px 2px 0 #fff, inset -2px -2px 0 #808080;
  border: none;
  padding: 0;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 900;
  font-size: 16px;
  font-family: 'Chicago', 'Monaco', 'Courier New', monospace;
  -webkit-font-smoothing: none;
  -moz-osx-font-smoothing: unset;
  image-rendering: pixelated;
}

.cellRevealed {
  box-shadow: none;
  border: 1px solid #c0c0c0;
  border-right-color: #808080;
  border-bottom-color: #808080;
  cursor: default;
}

.cellMine {
  background: #ff0000;
}

.cellFlagged {
  cursor: pointer;
}

.n1 { color: #0000ff; }
.n2 { color: #008000; }
.n3 { color: #ff0000; }
.n4 { color: #000080; }
.n5 { color: #800000; }
.n6 { color: #008080; }
.n7 { color: #000000; }
.n8 { color: #808080; }

.resultOverlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(192, 192, 192, 0.95);
  padding: 12px;
  text-align: center;
  box-shadow: inset 0 1px 0 #fff;
}
```

- [ ] **Step 4: Update Minesweeper.tsx component**

Rewrite the Minesweeper component to use the new window chrome, seven-segment LCD, and pixel smiley. Key structural changes:

1. Import `SevenSegmentDigit` and `PixelSmiley`
2. Replace titlebar with dash/arrow buttons and centered title
3. Add menu bar with Game/Help (underlined accelerators)
4. Replace status bar counters with LCD panels using `SevenSegmentDigit`
5. Replace emoji/text smiley with `PixelSmiley` component
6. Add `mouseDown` state for clicking face

Helper to render 3-digit LCD:
```tsx
function LCDDisplay({ value }: { value: number }) {
  const clamped = Math.max(0, Math.min(999, value))
  const digits = String(clamped).padStart(3, '0').split('').map(Number)
  return (
    <div className={styles.lcdPanel}>
      {digits.map((d, i) => <SevenSegmentDigit key={i} digit={d} />)}
    </div>
  )
}
```

Smiley state logic:
```tsx
const smileyState = status === 'lost' ? 'dead'
  : status === 'won' ? 'won'
  : mouseDown ? 'clicking'
  : 'playing'
```

- [ ] **Step 5: Verify and commit**

Run: `npm run dev`
Check: Minesweeper has seven-segment LCD, pixel smiley, Win 3.1 chrome (dash + arrow buttons, centered title, underlined menu), 22px cells with chunky numbers.

```bash
git add src/components/Minesweeper/
git commit -m "feat: overhaul Minesweeper to authentic Win 3.1 — seven-segment LCD, pixel smiley, chunky grid"
```

---

## Task 4: Internet Explorer Chrome (Post-1995)

**Files:**
- Create: `src/themes/era1-ie.css`
- Modify: `src/main.tsx`
- Modify: `src/components/GameScreen/GameScreen.tsx`
- Modify: `src/components/HUD/HUD.tsx`

- [ ] **Step 1: Create era1-ie.css**

Create `src/themes/era1-ie.css` with IE-specific browser chrome styles scoped to `.ie-chrome`:

```css
/* Internet Explorer chrome — active when .win95.ie-chrome is on root */

.ie-chrome .ie-titlebar {
  background: linear-gradient(to right, #000080, #1084d0);
  color: white;
  padding: 0 4px;
  font-weight: bold;
  font-size: 12px;
  display: flex;
  align-items: center;
  height: 22px;
}

.ie-chrome .ie-titlebar-title {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 4px;
}

.ie-chrome .ie-titlebar-title .ie-icon {
  font-size: 14px;
}

.ie-chrome .ie-window-controls {
  display: flex;
  gap: 1px;
}

.ie-chrome .ie-window-btn {
  width: 16px;
  height: 14px;
  background: #c0c0c0;
  border: none;
  box-shadow: inset 1px 1px 0 #fff, inset -1px -1px 0 #000;
  font-size: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.ie-chrome .ie-menubar {
  padding: 2px 4px;
  border-bottom: 1px solid #808080;
  font-size: 12px;
  background: #c0c0c0;
}

.ie-chrome .ie-menubar span {
  padding: 2px 8px;
  cursor: pointer;
}

.ie-chrome .ie-menubar span:hover {
  background: #000080;
  color: white;
}

.ie-chrome .ie-toolbar {
  display: flex;
  gap: 2px;
  padding: 4px;
  border-bottom: 1px solid #808080;
  background: #c0c0c0;
}

.ie-chrome .ie-toolbar-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 2px 8px;
  background: transparent;
  border: none;
  font-size: 10px;
  cursor: pointer;
  min-width: 44px;
}

.ie-chrome .ie-toolbar-btn:hover {
  box-shadow: inset 1px 1px 0 #fff, inset -1px -1px 0 #808080;
}

.ie-chrome .ie-toolbar-icon {
  font-size: 20px;
  line-height: 1;
}

.ie-chrome .ie-toolbar-label {
  font-size: 9px;
  margin-top: 2px;
}

.ie-chrome .ie-address-bar {
  display: flex;
  align-items: center;
  padding: 2px 4px;
  border-bottom: 1px solid #808080;
  background: #c0c0c0;
  gap: 4px;
}

.ie-chrome .ie-address-label {
  font-size: 12px;
  font-weight: bold;
  white-space: nowrap;
}

.ie-chrome .ie-address-input {
  flex: 1;
  background: #ffff80;
  border: none;
  box-shadow: inset 1px 1px 0 #808080, inset -1px -1px 0 #fff;
  padding: 2px 4px;
  font-size: 12px;
  font-family: inherit;
}

.ie-chrome .ie-links-label {
  font-size: 11px;
  color: #808080;
  white-space: nowrap;
}

.ie-chrome .ie-throbber {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: #0078d4;
}

.ie-chrome .ie-throbber.active {
  animation: ie-spin 1s linear infinite;
}

@keyframes ie-spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
```

- [ ] **Step 2: Import era1-ie.css in main.tsx**

Add to `src/main.tsx`:
```tsx
import './themes/era1-ie.css'
```

- [ ] **Step 3: Add IE chrome conditional to GameScreen.tsx**

In `src/components/GameScreen/GameScreen.tsx`, add the `ie-chrome` class when Win95 is active:

Change:
```tsx
<div className={`era1 ${isWin95 ? 'win95' : ''} ${styles.desktop}`}>
```

To:
```tsx
<div className={`era1 ${isWin95 ? 'win95 ie-chrome' : ''} ${styles.desktop}`}>
```

- [ ] **Step 4: Add IE HUD rendering in HUD.tsx**

In `src/components/HUD/HUD.tsx`, add a conditional to render IE chrome when `currentYear >= 1995`. The existing Netscape chrome renders for pre-1995.

At the top of the component, get the year:
```tsx
const currentYear = useGameStore(s => s.gameState?.currentYear ?? 1994)
const isIE = currentYear >= 1995
```

Then wrap the chrome rendering in a conditional:
```tsx
{isIE ? (
  <>
    <div className="ie-titlebar">
      <div className="ie-titlebar-title">
        <span className="ie-icon">🌐</span>
        {companyName} - Microsoft Internet Explorer
      </div>
      <div className="ie-window-controls">
        <button className="ie-window-btn">_</button>
        <button className="ie-window-btn">◻</button>
        <button className="ie-window-btn">✕</button>
      </div>
    </div>
    <div className="ie-menubar">
      <span>File</span><span>Edit</span><span>View</span>
      <span>Go</span><span>Favorites</span><span>Help</span>
    </div>
    <div className="ie-toolbar">
      {['Back', 'Forward', 'Stop', 'Refresh', 'Home', 'Search', 'Favorites', 'Print', 'Mail'].map(label => (
        <button key={label} className="ie-toolbar-btn">
          <span className="ie-toolbar-icon">
            {{'Back':'←','Forward':'→','Stop':'✕','Refresh':'🔄','Home':'🏠','Search':'🔍','Favorites':'⭐','Print':'🖨','Mail':'✉'}[label]}
          </span>
          <span className="ie-toolbar-label">{label}</span>
        </button>
      ))}
      <div style={{ flex: 1 }} />
      <div className="ie-throbber">e</div>
    </div>
    <div className="ie-address-bar">
      <span className="ie-address-label">Address</span>
      <input
        className="ie-address-input"
        readOnly
        value={`http://www.${(companyName ?? 'store').toLowerCase().replace(/\s+/g, '')}.com/`}
      />
      <span className="ie-links-label">Links</span>
    </div>
  </>
) : (
  /* existing Netscape chrome JSX */
)}
```

Keep all the navigation buttons and game panel content below the chrome — those stay the same regardless of browser.

- [ ] **Step 5: Verify and commit**

Run: `npm run dev`
Check: Pre-1995 shows Netscape chrome. Advance to 1995 — after transition, IE chrome appears with gradient titlebar, Address bar, Favorites menu, toolbar icons.

```bash
git add src/themes/era1-ie.css src/main.tsx src/components/GameScreen/GameScreen.tsx src/components/HUD/HUD.tsx
git commit -m "feat: add Internet Explorer chrome for post-1995 — replaces Netscape Navigator"
```

---

## Task 5: Win 95 Theme Refinement

**Files:**
- Modify: `src/themes/win95.css`

Ensure the Win 95 overrides are correct: gradient titlebars, left-aligned titles, min/max/close buttons, flatter bevels.

- [ ] **Step 1: Verify Win 95 titlebar gradient**

In `src/themes/win95.css`, confirm the titlebar override uses the gradient and left-aligns text:

```css
.win95 .win31-titlebar,
.win95 .netscape-titlebar {
  background: linear-gradient(to right, #000080, #1084d0);
  height: 22px;
  border-radius: 0;
}

.win95 .win31-titlebar-title,
.win95 .netscape-titlebar-title {
  justify-content: flex-start;
}
```

- [ ] **Step 2: Verify flatter bevels**

Confirm Win95 button overrides use 2-layer (not 4-layer) shadows:

```css
.win95 button {
  box-shadow: inset 1px 1px 0 #fff, inset -1px -1px 0 #808080;
  border-radius: 0;
}
```

- [ ] **Step 3: Verify and commit**

Run: `npm run dev`
Check: Post-1995, titlebars have gradient, titles are left-aligned, buttons have flatter bevels.

```bash
git add src/themes/win95.css
git commit -m "fix: refine Win 95 theme — gradient titlebars, left-aligned titles, flatter bevels"
```

---

## Task 6: Store Content Refresh (Post-1995)

**Files:**
- Modify: `src/themes/win95.css`

Add CSS overrides for panel content to look more polished after the 1995 upgrade.

- [ ] **Step 1: Add store content refresh styles**

Append to `src/themes/win95.css`:

```css
/* Store content refresh — panels look more designed after 1995 */
.win95 .netscape-content,
.win95 .panel-content {
  font-family: 'Tahoma', 'MS Sans Serif', sans-serif;
  font-size: 12px;
  line-height: 1.4;
}

/* Cleaner product tables */
.win95 table {
  border-collapse: collapse;
  width: 100%;
}

.win95 th {
  background: #e8e8e8;
  border: 1px solid #c0c0c0;
  padding: 4px 8px;
  text-align: left;
  font-weight: bold;
  font-size: 11px;
}

.win95 td {
  border: 1px solid #e0e0e0;
  padding: 4px 8px;
  font-size: 11px;
}

/* Better spacing on content sections */
.win95 h3 {
  font-size: 14px;
  margin-top: 12px;
  margin-bottom: 6px;
  color: #000080;
}

/* Lighter content backgrounds */
.win95 .win31-sunken {
  background: #ffffff;
  border: 1px solid #c0c0c0;
  box-shadow: inset 1px 1px 0 #808080;
}
```

- [ ] **Step 2: Verify and commit**

Run: `npm run dev`
Check: Post-1995, panel content has cleaner typography, tables look more structured, headers have color accent.

```bash
git add src/themes/win95.css
git commit -m "feat: add store content refresh styling for post-1995 — cleaner tables, better typography"
```

---

## Task 7: Transition Screen Update + Bug Fixes

**Files:**
- Modify: `src/components/WindowsTransition/WindowsTransition.tsx`
- Modify: `src/components/MainMenu/MainMenu.tsx`

- [ ] **Step 1: Update transition message**

In `src/components/WindowsTransition/WindowsTransition.tsx`, find the heading/message text and change it to:

```tsx
<h2>Welcome to 1995!</h2>
<p>Let's upgrade your computers.</p>
```

- [ ] **Step 2: Replace dev mode keyboard shortcut with click target**

In `src/components/MainMenu/MainMenu.tsx`:

1. Remove the `useEffect` keyboard listener for Ctrl/Cmd+Shift+D
2. Add a click counter state: `const [clickCount, setClickCount] = useState(0)`
3. Add a click handler on the title/year text element:

```tsx
function handleTitleClick() {
  const newCount = clickCount + 1
  setClickCount(newCount)
  if (newCount >= 5) {
    setDevMode(prev => !prev)
    setClickCount(0)
  }
}
```

4. Apply to the title element:
```tsx
<span onClick={handleTitleClick} style={{ cursor: 'default' }}>
  EcomSimulator
</span>
```

5. Reset the counter after 2 seconds of no clicks (prevents accidental activation):
```tsx
useEffect(() => {
  if (clickCount > 0 && clickCount < 5) {
    const timer = setTimeout(() => setClickCount(0), 2000)
    return () => clearTimeout(timer)
  }
}, [clickCount])
```

- [ ] **Step 3: Verify and commit**

Run: `npm run dev`
Check:
- Transition screen says "Welcome to 1995! Let's upgrade your computers."
- On main menu, clicking the title 5x quickly opens dev panel
- Old keyboard shortcut no longer fires

```bash
git add src/components/WindowsTransition/WindowsTransition.tsx src/components/MainMenu/MainMenu.tsx
git commit -m "fix: update transition message, replace dev shortcut with 5-click easter egg"
```

---

## Task 8: Update MainMenu Netscape Chrome

**Files:**
- Modify: `src/components/MainMenu/MainMenu.tsx`

The main menu also renders Netscape chrome. Apply the same authenticity changes: flat titlebar, centered title, dash/arrow buttons, Netsite bar.

- [ ] **Step 1: Update MainMenu titlebar**

Find the titlebar in MainMenu.tsx and update to match the HUD changes:
- Dash button left, centered title "Netscape - [Welcome to Netscape]", down-arrow right
- Flat `#000080` background (should inherit from CSS changes in Task 1)

- [ ] **Step 2: Update menu bar with accelerators**

Same pattern as HUD — underlined first letters on menu items.

- [ ] **Step 3: Update location bar to Netsite**

Change "Location:" label to "Netsite:" to match real Netscape.

- [ ] **Step 4: Verify and commit**

Run: `npm run dev`
Check: Main menu Netscape chrome matches the in-game HUD chrome.

```bash
git add src/components/MainMenu/MainMenu.tsx
git commit -m "feat: update MainMenu to authentic Netscape chrome — flat titlebar, Netsite, accelerators"
```

---

## Task 9: Nostalgia Details — Cursors, Status Bar, CRT Scanlines

**Files:**
- Modify: `src/themes/base.css`
- Modify: `src/themes/win95.css`
- Modify: `src/components/GameScreen/GameScreen.module.css`
- Modify: `src/components/HUD/HUD.tsx`
- Modify: `src/store/gameStore.ts`

- [ ] **Step 1: Add hourglass cursor during End Week**

In `src/store/gameStore.ts`, the `endTurn` action processes the tick. Add a `isProcessing` flag to the store:

In the store interface, add:
```tsx
isProcessing: boolean
```

Initialize to `false`. At the start of `endTurn`, set `true`. At the end, set `false`:
```tsx
endTurn: () => {
  set({ isProcessing: true })
  // ... existing endTurn logic ...
  set({ isProcessing: false, /* ... existing set calls ... */ })
}
```

In `src/themes/base.css`, add:
```css
.cursor-wait,
.cursor-wait * {
  cursor: wait !important;
}
```

In `src/themes/win95.css`, add:
```css
.win95.cursor-wait,
.win95.cursor-wait * {
  cursor: progress !important;
}
```

In `src/components/GameScreen/GameScreen.tsx`, read the flag and apply:
```tsx
const isProcessing = useGameStore(s => s.isProcessing)
```

Add `cursor-wait` class to root when processing:
```tsx
<div className={`era1 ${isWin95 ? 'win95 ie-chrome' : ''} ${isProcessing ? 'cursor-wait' : ''} ${styles.desktop}`}>
```

- [ ] **Step 2: Add Netscape status bar messages during End Week**

In `src/components/HUD/HUD.tsx`, add a status message state that cycles during turn processing.

```tsx
const isProcessing = useGameStore(s => s.isProcessing)
const companyName = useGameStore(s => s.gameState?.companyName ?? 'store')
const [statusMsg, setStatusMsg] = useState('Document: Done.')

useEffect(() => {
  if (!isProcessing) {
    setStatusMsg('Document: Done.')
    return
  }
  const host = `www.${companyName.toLowerCase().replace(/\s+/g, '')}.com`
  const messages = [
    `Looking up host ${host}...`,
    `Contacting ${host}...`,
    `Transferring data from ${host}...`,
    'Document: Done.',
  ]
  let i = 0
  setStatusMsg(messages[0])
  const interval = setInterval(() => {
    i = (i + 1) % messages.length
    setStatusMsg(messages[i])
  }, 500)
  return () => clearInterval(interval)
}, [isProcessing, companyName])
```

Render in the status bar at the bottom:
```tsx
<div className="netscape-statusbar">
  <span>{statusMsg}</span>
</div>
```

- [ ] **Step 3: Add CRT scanline overlay**

In `src/components/GameScreen/GameScreen.module.css`, add a pseudo-element overlay:

```css
.desktop::after {
  content: '';
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  z-index: 9999;
  background: repeating-linear-gradient(
    transparent,
    transparent 1px,
    rgba(0, 0, 0, 0.03) 1px,
    rgba(0, 0, 0, 0.03) 2px
  );
}
```

- [ ] **Step 4: Verify and commit**

Run: `npm run dev`
Check:
- End Week shows hourglass cursor (wait pre-1995, progress post-1995)
- Status bar cycles through Netscape loading messages during turn
- Subtle horizontal scanlines visible across entire game screen

```bash
git add src/themes/base.css src/themes/win95.css src/components/GameScreen/GameScreen.module.css src/components/HUD/HUD.tsx src/store/gameStore.ts
git commit -m "feat: add hourglass cursor, Netscape status messages, CRT scanline overlay"
```

---

## Task 10: "Best Viewed In" Badge + "You've Got Mail!"

**Files:**
- Modify: `src/components/HUD/HUD.tsx`
- Modify: `src/themes/era1-netscape.css`
- Modify: `src/themes/era1-ie.css`

- [ ] **Step 1: Add "Best Viewed In" badge**

In `src/components/HUD/HUD.tsx`, add a small badge at the bottom of the content area (above the status bar). It switches based on era:

```tsx
const isIE = currentYear >= 1995

// In the render, above the status bar:
<div className={isIE ? 'ie-badge-viewed' : 'netscape-badge-viewed'}>
  {isIE ? 'Best viewed in Internet Explorer' : 'Best viewed in Netscape Navigator'}
</div>
```

In `src/themes/era1-netscape.css`, style the badge as a classic 88x31 web button:
```css
.era1 .netscape-badge-viewed {
  display: inline-block;
  padding: 2px 6px;
  background: #c0c0c0;
  border: 1px solid #808080;
  font-size: 8px;
  font-family: 'Arial', sans-serif;
  color: #000080;
  text-align: center;
  line-height: 1.2;
  box-shadow: inset 1px 1px 0 #fff, inset -1px -1px 0 #000;
  max-width: 88px;
  margin: 4px auto;
}
```

In `src/themes/era1-ie.css`, similar but IE-branded:
```css
.ie-chrome .ie-badge-viewed {
  display: inline-block;
  padding: 2px 6px;
  background: linear-gradient(to bottom, #ffffff, #e0e0ff);
  border: 1px solid #0078d4;
  font-size: 8px;
  font-family: 'Arial', sans-serif;
  color: #0078d4;
  text-align: center;
  line-height: 1.2;
  max-width: 88px;
  margin: 4px auto;
}
```

- [ ] **Step 2: Change email toast to "You've Got Mail!"**

In `src/components/HUD/HUD.tsx`, find the email notification toast text. Change it from the current message to:

```tsx
// Find the email toast JSX and update the text:
<div className={styles.emailToast}>
  You've Got Mail!
</div>
```

- [ ] **Step 3: Verify and commit**

Run: `npm run dev`
Check:
- "Best viewed in Netscape Navigator" badge visible pre-1995
- Switches to "Best viewed in Internet Explorer" post-1995
- Email toast says "You've Got Mail!"

```bash
git add src/components/HUD/HUD.tsx src/themes/era1-netscape.css src/themes/era1-ie.css
git commit -m "feat: add 'Best Viewed In' badge and 'You've Got Mail!' email toast"
```

---

## Task 11: Netscape Meteor Throbber + Non-Linear Transition Progress

**Files:**
- Modify: `src/themes/era1-netscape.css`
- Modify: `src/components/WindowsTransition/WindowsTransition.tsx`

- [ ] **Step 1: Create Netscape meteor shower throbber animation**

In `src/themes/era1-netscape.css`, replace the simple spin animation with a meteor shower effect. The throbber container gets a dark background with animated "stars" falling diagonally behind the N:

```css
.era1 .netscape-throbber {
  width: 36px;
  height: 36px;
  background: #000;
  border: 2px inset #c0c0c0;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  font-weight: bold;
  color: #c0c0c0;
  font-size: 18px;
  z-index: 1;
}

.era1 .netscape-throbber::before {
  content: '';
  position: absolute;
  top: -36px;
  left: -36px;
  width: 72px;
  height: 72px;
  background:
    radial-gradient(1px 1px at 8px 4px, #fff, transparent),
    radial-gradient(1px 1px at 20px 12px, #fff, transparent),
    radial-gradient(1px 1px at 14px 28px, #fff, transparent),
    radial-gradient(1px 1px at 30px 8px, #fff, transparent),
    radial-gradient(1px 1px at 4px 20px, #fff, transparent),
    radial-gradient(1px 1px at 24px 32px, #fff, transparent),
    radial-gradient(1px 1px at 16px 16px, #fff, transparent);
  z-index: -1;
  opacity: 0;
  transition: opacity 0.2s;
}

.era1 .netscape-throbber.active::before {
  opacity: 1;
  animation: meteor-shower 0.8s linear infinite;
}

@keyframes meteor-shower {
  from { transform: translate(0, 0); }
  to { transform: translate(36px, 36px); }
}
```

This creates small white dots on a black background that move diagonally (top-left to bottom-right) behind the N letter, simulating the iconic Netscape shooting stars.

- [ ] **Step 2: Make transition progress bar lie**

In `src/components/WindowsTransition/WindowsTransition.tsx`, find the progress update interval. Replace the linear `progress += 100/60` with non-linear timing:

```tsx
// Replace the existing progress interval with:
useEffect(() => {
  if (!isActive) return

  const startTime = Date.now()
  const totalDuration = 6000 // 6 seconds total

  const interval = setInterval(() => {
    const elapsed = Date.now() - startTime
    const t = Math.min(elapsed / totalDuration, 1)

    let displayProgress: number
    if (t < 0.5) {
      // 0-50%: steady crawl (first 3 seconds)
      displayProgress = t * 100
    } else if (t < 0.6) {
      // 50-55%: stall (looks stuck)
      displayProgress = 50 + (t - 0.5) * 50
    } else if (t < 0.65) {
      // 55-80%: sudden jump
      displayProgress = 55 + ((t - 0.6) / 0.05) * 25
    } else if (t < 0.9) {
      // 80-95%: painful slow crawl
      displayProgress = 80 + ((t - 0.65) / 0.25) * 15
    } else {
      // 95-100%: instant finish
      displayProgress = 95 + ((t - 0.9) / 0.1) * 5
    }

    setProgress(Math.min(100, Math.round(displayProgress)))

    if (t >= 1) {
      clearInterval(interval)
      onComplete()
    }
  }, 100)

  return () => clearInterval(interval)
}, [isActive, onComplete])
```

Remove any existing `setTimeout`/`setInterval` for progress tracking and replace with this single effect.

- [ ] **Step 3: Verify and commit**

Run: `npm run dev`
Check:
- Netscape N throbber shows shooting stars animation during End Week
- Win 95 install progress bar stalls, jumps, and lies convincingly

```bash
git add src/themes/era1-netscape.css src/components/WindowsTransition/WindowsTransition.tsx
git commit -m "feat: Netscape meteor shower throbber, non-linear Win95 install progress bar"
```

---

## Task 12: Win 95 Desktop Icons

**Files:**
- Modify: `src/components/GameScreen/GameScreen.tsx`
- Modify: `src/components/GameScreen/GameScreen.module.css`

- [ ] **Step 1: Add desktop icons component in GameScreen**

In `src/components/GameScreen/GameScreen.tsx`, add desktop icons that render only in Win 95 mode. Place them in the left margin of the desktop:

```tsx
{isWin95 && (
  <div className={styles.desktopIcons}>
    <button className={styles.desktopIcon} onClick={() => setShowSystemProps(true)}>
      <span className={styles.desktopIconImg}>🖥</span>
      <span className={styles.desktopIconLabel}>My Computer</span>
    </button>
    <button className={styles.desktopIcon}>
      <span className={styles.desktopIconImg}>🖧</span>
      <span className={styles.desktopIconLabel}>Network Neighborhood</span>
    </button>
    <button className={styles.desktopIcon} onClick={() => useGameStore.getState().set({ showEmailClient: true })}>
      <span className={styles.desktopIconImg}>📬</span>
      <span className={styles.desktopIconLabel}>Inbox</span>
    </button>
    <button className={styles.desktopIcon}>
      <span className={styles.desktopIconImg}>🗑</span>
      <span className={styles.desktopIconLabel}>Recycle Bin</span>
    </button>
    <button className={styles.desktopIcon} onClick={() => useGameStore.getState().set({ showWebsitePreview: true })}>
      <span className={styles.desktopIconImg}>🌐</span>
      <span className={styles.desktopIconLabel}>The Internet</span>
    </button>
    <button className={styles.desktopIcon}>
      <span className={styles.desktopIconImg}>📁</span>
      <span className={styles.desktopIconLabel}>Online Services</span>
    </button>
  </div>
)}
```

Add a `showSystemProps` state and a simple popup:
```tsx
const [showSystemProps, setShowSystemProps] = useState(false)

// In the render:
{showSystemProps && (
  <div className={styles.systemPropsOverlay} onClick={() => setShowSystemProps(false)}>
    <div className={styles.systemPropsWindow} onClick={e => e.stopPropagation()}>
      <div className="win31-titlebar" style={{ background: 'linear-gradient(to right, #000080, #1084d0)' }}>
        <span style={{ flex: 1, padding: '0 8px' }}>System Properties</span>
        <button className="win31-titlebar-btn" onClick={() => setShowSystemProps(false)}>✕</button>
      </div>
      <div style={{ padding: '12px', background: '#c0c0c0', fontSize: '12px', lineHeight: '1.8' }}>
        <div><b>Microsoft Windows 95</b></div>
        <div>4.00.950</div>
        <hr style={{ border: 'none', borderTop: '1px solid #808080', borderBottom: '1px solid #fff', margin: '8px 0' }} />
        <div>Registered to: {companyName}</div>
        <hr style={{ border: 'none', borderTop: '1px solid #808080', borderBottom: '1px solid #fff', margin: '8px 0' }} />
        <div>Computer:</div>
        <div style={{ paddingLeft: '12px' }}>
          GenuineIntel<br />
          Pentium(r) Processor 133MHz<br />
          16.0 MB RAM
        </div>
        <div style={{ textAlign: 'right', marginTop: '12px' }}>
          <button onClick={() => setShowSystemProps(false)} style={{ padding: '4px 24px' }}>OK</button>
        </div>
      </div>
    </div>
  </div>
)}
```

- [ ] **Step 2: Style desktop icons**

In `src/components/GameScreen/GameScreen.module.css`:

```css
.desktopIcons {
  position: absolute;
  top: 8px;
  left: 8px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  z-index: 1;
}

.desktopIcon {
  display: flex;
  flex-direction: column;
  align-items: center;
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  width: 64px;
  box-shadow: none;
}

.desktopIcon:hover {
  background: rgba(0, 0, 128, 0.3);
}

.desktopIcon:focus {
  background: #000080;
  outline: 1px dotted #fff;
}

.desktopIcon:focus .desktopIconLabel {
  color: #fff;
  background: #000080;
}

.desktopIconImg {
  font-size: 28px;
  line-height: 1;
  image-rendering: pixelated;
}

.desktopIconLabel {
  font-size: 10px;
  color: #fff;
  text-align: center;
  line-height: 1.2;
  margin-top: 2px;
  text-shadow: 1px 1px 0 #000;
  word-wrap: break-word;
  max-width: 60px;
}

.systemPropsOverlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 300;
  display: flex;
  align-items: center;
  justify-content: center;
}

.systemPropsWindow {
  width: 340px;
  box-shadow: inset 1px 1px 0 #fff, inset -1px -1px 0 #000,
    2px 2px 8px rgba(0, 0, 0, 0.3);
}
```

- [ ] **Step 3: Verify and commit**

Run: `npm run dev`
Check: Post-1995, desktop icons appear on left side. My Computer shows System Properties popup. Inbox opens email. The Internet opens website preview. Non-functional icons are decorative.

```bash
git add src/components/GameScreen/GameScreen.tsx src/components/GameScreen/GameScreen.module.css
git commit -m "feat: add Win 95 desktop icons — My Computer, Inbox, Recycle Bin, The Internet"
```

---

## Verification Checklist

After all tasks:

**Win 3.1 Theme (Pre-1995):**
- [ ] Flat solid blue titlebars (no gradients)
- [ ] Centered window titles
- [ ] Dash + arrow window controls (no X button)
- [ ] Netscape chrome with icon toolbar, Netsite bar, quick links
- [ ] Underlined menu accelerators
- [ ] Minesweeper with seven-segment LCD, pixel smiley, chunky grid
- [ ] CRT scanline overlay visible (subtle horizontal lines)

**Transition:**
- [ ] "Welcome to 1995! Let's upgrade your computers."
- [ ] Progress bar stalls, jumps, lies convincingly

**Win 95 + IE Theme (Post-1995):**
- [ ] IE chrome with gradient titlebar, Address bar, Favorites
- [ ] Min/max/close buttons
- [ ] Taskbar with Start button
- [ ] Cleaner store content (tables, typography)
- [ ] Desktop icons (My Computer, Inbox, Recycle Bin, The Internet)
- [ ] My Computer shows System Properties popup

**Nostalgia Details:**
- [ ] Hourglass cursor during End Week (wait pre-1995, progress post-1995)
- [ ] Netscape status bar cycles loading messages during End Week
- [ ] "Best viewed in Netscape Navigator" badge pre-1995
- [ ] "Best viewed in Internet Explorer" badge post-1995
- [ ] Netscape N throbber has meteor shower animation during loading
- [ ] Email toast says "You've Got Mail!"

**Bug Fixes:**
- [ ] Newsgroup badge count matches actual unread
- [ ] Dev mode via 5-click on title (no keyboard shortcut)

**Build:**
- [ ] `npm run build` succeeds with no errors

{% endraw %}
