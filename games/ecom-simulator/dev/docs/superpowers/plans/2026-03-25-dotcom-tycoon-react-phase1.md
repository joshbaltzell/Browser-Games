{% raw %}

# dotcom Tycoon — Phase 1 Implementation Plan (React + TypeScript)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a playable vertical slice — the garage-to-small-business sim covering Era 1 (1994–1999) with turn-based gameplay, basic competitors, the Netscape-era UI aesthetic, all running in the browser.

**Architecture:** Pure TypeScript simulation engine (no React dependency) processes game state each tick. React UI layer renders panels and subscribes to state changes via Zustand store. CSS custom properties on root element swap the entire theme per era. All game data (products, channels, events) lives in typed JSON data files.

**Tech Stack:** React 18, TypeScript, Vite, Zustand (state management), Vitest (testing), CSS Modules with custom properties for era theming.

---

## File Structure

```
EcomSimulator/
├── package.json
├── tsconfig.json
├── vite.config.ts
├── index.html
├── public/
├── src/
│   ├── main.tsx                          # React entry point
│   ├── App.tsx                           # Root component, routing
│   ├── App.module.css                    # Root layout styles
│   │
│   ├── engine/                           # Pure TS simulation — NO React imports
│   │   ├── GameState.ts                  # Game state interface + factory
│   │   ├── SimulationEngine.ts           # Tick processing pipeline
│   │   ├── CompetitorSystem.ts           # AI competitor decisions
│   │   ├── EventSystem.ts               # Scripted + random events
│   │   ├── types.ts                      # Shared types: Product, Employee, Campaign, etc.
│   │   └── constants.ts                  # Game-wide constants
│   │
│   ├── data/                             # Game content (JSON-like TS files)
│   │   ├── productsEra1.ts               # Era 1 product catalog
│   │   ├── channelsEra1.ts               # Era 1 marketing channels
│   │   ├── staffRoles.ts                 # Available hire roles
│   │   ├── techUpgradesEra1.ts           # Website features
│   │   └── eventsEra1.ts                 # Scripted + random events
│   │
│   ├── store/                            # Zustand store bridging engine ↔ UI
│   │   └── gameStore.ts                  # Game state store + actions
│   │
│   ├── components/                       # React UI components
│   │   ├── MainMenu/
│   │   │   ├── MainMenu.tsx
│   │   │   └── MainMenu.module.css
│   │   ├── GameScreen/
│   │   │   ├── GameScreen.tsx            # Main layout: HUD + panel area
│   │   │   └── GameScreen.module.css
│   │   ├── HUD/
│   │   │   ├── HUD.tsx                   # Top bar: cash, year, week, nav
│   │   │   └── HUD.module.css
│   │   ├── panels/
│   │   │   ├── OperationsPanel.tsx       # Products, inventory, restocking
│   │   │   ├── MarketingPanel.tsx        # Channels, campaigns
│   │   │   ├── StaffPanel.tsx            # Hiring, employees
│   │   │   ├── FinancePanel.tsx          # Revenue, expenses, goals
│   │   │   ├── TechnologyPanel.tsx       # Website upgrades
│   │   │   └── panels.module.css         # Shared panel styles
│   │   ├── EventPopup/
│   │   │   ├── EventPopup.tsx            # Modal for event choices
│   │   │   └── EventPopup.module.css
│   │   ├── TurnSummary/
│   │   │   ├── TurnSummary.tsx           # End-of-turn results
│   │   │   └── TurnSummary.module.css
│   │   └── CompetitorTicker/
│   │       ├── CompetitorTicker.tsx       # Scrolling news bar
│   │       └── CompetitorTicker.module.css
│   │
│   ├── themes/                           # Era CSS themes
│   │   ├── era1-netscape.css             # 90s Netscape: gray, 3D borders, Times New Roman
│   │   └── base.css                      # Shared CSS custom properties + reset
│   │
│   └── utils/
│       └── saveLoad.ts                   # localStorage save/load
│
└── tests/
    ├── engine/
    │   ├── GameState.test.ts
    │   ├── SimulationEngine.test.ts
    │   ├── CompetitorSystem.test.ts
    │   └── EventSystem.test.ts
    └── integration/
        └── fullGameLoop.test.ts
```

---

### Task 1: Project Scaffolding

**Files:**
- Create: `EcomSimulator/package.json`
- Create: `EcomSimulator/tsconfig.json`
- Create: `EcomSimulator/vite.config.ts`
- Create: `EcomSimulator/index.html`
- Create: `EcomSimulator/src/main.tsx`
- Create: `EcomSimulator/src/App.tsx`

- [ ] **Step 1: Initialize project with Vite**

```bash
cd EcomSimulator
npm create vite@latest . -- --template react-ts
```

If the directory is not empty, Vite may prompt — choose to overwrite or ignore existing files. The `dotcom-tycoon/` Godot folder can be removed or ignored.

- [ ] **Step 2: Install dependencies**

```bash
cd EcomSimulator
npm install zustand
npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom
```

- [ ] **Step 3: Configure Vitest in vite.config.ts**

```typescript
// vite.config.ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: [],
  },
})
```

- [ ] **Step 4: Add test script to package.json**

Add to the `"scripts"` section:
```json
"test": "vitest run",
"test:watch": "vitest"
```

- [ ] **Step 5: Replace App.tsx with minimal shell**

```tsx
// src/App.tsx
import { useState } from 'react'

function App() {
  const [screen, setScreen] = useState<'menu' | 'game'>('menu')

  return (
    <div id="app">
      {screen === 'menu' ? (
        <div>
          <h1>dotcom Tycoon</h1>
          <button onClick={() => setScreen('game')}>New Game</button>
        </div>
      ) : (
        <div>Game Screen (coming soon)</div>
      )}
    </div>
  )
}

export default App
```

- [ ] **Step 6: Verify it runs**

```bash
npm run dev
```

Open http://localhost:5173 — should see "dotcom Tycoon" with a "New Game" button.

- [ ] **Step 7: Initialize git and commit**

```bash
cd EcomSimulator
rm -rf dotcom-tycoon  # Remove old Godot project
git init
echo "node_modules/\ndist/\n.DS_Store" > .gitignore
git add -A
git commit -m "chore: scaffold React + TypeScript + Vite project"
```

---

### Task 2: Type Definitions

**Files:**
- Create: `src/engine/types.ts`
- Create: `src/engine/constants.ts`

- [ ] **Step 1: Create shared types**

```typescript
// src/engine/types.ts

export interface Product {
  id: string
  name: string
  category: string
  buyCost: number
  sellPrice: number
  storageCostPerUnit: number
  demandBase: number
  weight: number
  stock: number
  totalSold: number
}

export interface Employee {
  id: string
  name: string
  role: string
  salaryWeekly: number
  effectiveness: number
  hiredTurn: number
  isManager: boolean
  managesDepartment: string
}

export interface Campaign {
  id: string
  channelId: string
  channelName: string
  weeklyBudget: number
  durationWeeks: number
  weeksRemaining: number
  impressions: number
  clicks: number
  conversions: number
  totalSpent: number
  isActive: boolean
  impressionsPerWeek: number
  clickRate: number
}

export interface Competitor {
  id: string
  name: string
  strategy: 'aggressive' | 'steady'
  cash: number
  revenueWeekly: number
  marketShare: number
  warehouseCount: number
  staffCount: number
  adSpendWeekly: number
  growthRate: number
  riskTolerance: number
  visibleName: string
  visibleMarketShare: number
  lastKnownAction: string
}

export interface GameEvent {
  id: string
  title: string
  description: string
  flavorText: string
  year: number
  isScripted: boolean
  choices: EventChoice[]
}

export interface EventChoice {
  id: string
  text: string
  effects: Record<string, number | boolean>
}

export interface ChannelData {
  id: string
  name: string
  description: string
  costPerWeek: number
  baseImpressions: number
  baseClickRate: number
  unlockYear: number
  flavorText: string
}

export interface StaffRoleData {
  id: string
  name: string
  role: string
  salaryWeekly: number
  baseEffectiveness: number
  description: string
  isManager: boolean
}

export interface TechUpgrade {
  id: string
  name: string
  description: string
  cost: number
  devWeeks: number
  qualityBoost: number
  conversionBoost: number
  prerequisite: string | null
  flavorText: string
  isDefault?: boolean
}

export interface TickReport {
  ordersReceived: number
  ordersFulfilled: number
  ordersFailed: number
  revenue: number
  expenses: number
  competitorActions: CompetitorAction[]
  events: GameEvent[]
  bankrupt: boolean
  goalReached: boolean
}

export interface CompetitorAction {
  competitor: string
  action: string
  description: string
}

export interface FinancialEntry {
  turn: number
  amount: number
  source: string
}
```

- [ ] **Step 2: Create constants**

```typescript
// src/engine/constants.ts

export const WEEKS_PER_YEAR = 52
export const STARTING_CASH = 5000
export const STARTING_YEAR = 1994
export const STARTING_WEEK = 1
export const ERA1_START_YEAR = 1994
export const ERA1_END_YEAR = 1999
export const ERA1_REVENUE_TARGET = 10000 // $10K/month
export const MAX_STAFF_ERA1 = 10
export const PLAYER_FULFILLMENT_RATE = 5 // orders/week player can pack alone
export const BASE_ORGANIC_TRAFFIC = 10 // visitors/week with no marketing
export const BASE_CONVERSION_RATE = 0.02 // 2% of visitors buy
export const BASE_WEBSITE_QUALITY = 0.1 // 0.0 to 1.0
export const NUM_COMPETITORS_ERA1 = 2
export const RANDOM_EVENT_CHANCE = 0.08 // 8% per tick
export const RANDOM_EVENT_COOLDOWN = 10 // turns between repeat
```

- [ ] **Step 3: Commit**

```bash
git add src/engine/types.ts src/engine/constants.ts
git commit -m "feat: add TypeScript type definitions and game constants"
```

---

### Task 3: Game State

**Files:**
- Create: `src/engine/GameState.ts`
- Create: `tests/engine/GameState.test.ts`

- [ ] **Step 1: Write failing tests**

```typescript
// tests/engine/GameState.test.ts
import { describe, it, expect } from 'vitest'
import { createGameState, recordRevenue, recordExpense, resetWeeklyTotals, advanceWeek, getMonthlyRevenue, serializeState, deserializeState } from '../../src/engine/GameState'
import { STARTING_CASH, STARTING_YEAR, STARTING_WEEK } from '../../src/engine/constants'

describe('GameState', () => {
  it('creates with starting values', () => {
    const state = createGameState()
    expect(state.cash).toBe(STARTING_CASH)
    expect(state.currentYear).toBe(STARTING_YEAR)
    expect(state.currentWeek).toBe(STARTING_WEEK)
    expect(state.turnNumber).toBe(0)
    expect(state.products).toEqual([])
    expect(state.employees).toEqual([])
  })

  it('tracks revenue and expenses', () => {
    const state = createGameState()
    recordRevenue(state, 500, 'sales')
    recordExpense(state, 200, 'shipping')
    expect(state.totalRevenue).toBe(500)
    expect(state.totalExpenses).toBe(200)
    expect(state.weeklyRevenue).toBe(500)
    expect(state.weeklyExpenses).toBe(200)
    expect(state.cash).toBe(STARTING_CASH + 500 - 200)
  })

  it('resets weekly totals but keeps lifetime totals', () => {
    const state = createGameState()
    recordRevenue(state, 500, 'sales')
    recordExpense(state, 200, 'shipping')
    resetWeeklyTotals(state)
    expect(state.weeklyRevenue).toBe(0)
    expect(state.weeklyExpenses).toBe(0)
    expect(state.totalRevenue).toBe(500)
  })

  it('advances week and rolls over year', () => {
    const state = createGameState()
    state.currentWeek = 52
    advanceWeek(state)
    expect(state.currentWeek).toBe(1)
    expect(state.currentYear).toBe(STARTING_YEAR + 1)
    expect(state.turnNumber).toBe(1)
  })

  it('calculates monthly revenue from last 4 turns', () => {
    const state = createGameState()
    recordRevenue(state, 100, 'sales')
    advanceWeek(state)
    recordRevenue(state, 200, 'sales')
    advanceWeek(state)
    expect(getMonthlyRevenue(state)).toBeGreaterThan(0)
  })

  it('round-trips through serialization', () => {
    const state = createGameState()
    state.cash = 7500
    state.currentYear = 1996
    state.companyName = 'TestCo'
    const json = serializeState(state)
    const restored = deserializeState(json)
    expect(restored.cash).toBe(7500)
    expect(restored.currentYear).toBe(1996)
    expect(restored.companyName).toBe('TestCo')
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npx vitest run tests/engine/GameState.test.ts
```
Expected: FAIL — module not found

- [ ] **Step 3: Implement GameState**

```typescript
// src/engine/GameState.ts
import { Product, Employee, Campaign, Competitor, FinancialEntry } from './types'
import {
  STARTING_CASH, STARTING_YEAR, STARTING_WEEK,
  BASE_WEBSITE_QUALITY, WEEKS_PER_YEAR,
} from './constants'

export interface GameState {
  cash: number
  currentYear: number
  currentWeek: number
  turnNumber: number
  companyName: string

  totalRevenue: number
  totalExpenses: number
  weeklyRevenue: number
  weeklyExpenses: number
  revenueHistory: FinancialEntry[]
  expenseHistory: FinancialEntry[]

  products: Product[]
  employees: Employee[]
  campaigns: Campaign[]
  competitors: Competitor[]

  totalOrdersReceived: number
  totalOrdersFulfilled: number
  totalOrdersFailed: number
  customerSatisfaction: number
  brandAwareness: number
  marketShare: number
  websiteQuality: number
  websiteFeatures: string[]

  currentEra: number
  unlockedChannels: string[]
  triggeredEvents: string[]
}

export function createGameState(companyName = 'My Store'): GameState {
  return {
    cash: STARTING_CASH,
    currentYear: STARTING_YEAR,
    currentWeek: STARTING_WEEK,
    turnNumber: 0,
    companyName,
    totalRevenue: 0,
    totalExpenses: 0,
    weeklyRevenue: 0,
    weeklyExpenses: 0,
    revenueHistory: [],
    expenseHistory: [],
    products: [],
    employees: [],
    campaigns: [],
    competitors: [],
    totalOrdersReceived: 0,
    totalOrdersFulfilled: 0,
    totalOrdersFailed: 0,
    customerSatisfaction: 0.5,
    brandAwareness: 0,
    marketShare: 0,
    websiteQuality: BASE_WEBSITE_QUALITY,
    websiteFeatures: ['basic_html_site'],
    currentEra: 1,
    unlockedChannels: [],
    triggeredEvents: [],
  }
}

export function recordRevenue(state: GameState, amount: number, source: string): void {
  state.cash += amount
  state.weeklyRevenue += amount
  state.totalRevenue += amount
  state.revenueHistory.push({ turn: state.turnNumber, amount, source })
}

export function recordExpense(state: GameState, amount: number, source: string): void {
  state.cash -= amount
  state.weeklyExpenses += amount
  state.totalExpenses += amount
  state.expenseHistory.push({ turn: state.turnNumber, amount, source })
}

export function resetWeeklyTotals(state: GameState): void {
  state.weeklyRevenue = 0
  state.weeklyExpenses = 0
}

export function advanceWeek(state: GameState): void {
  state.currentWeek += 1
  if (state.currentWeek > WEEKS_PER_YEAR) {
    state.currentWeek = 1
    state.currentYear += 1
  }
  state.turnNumber += 1
}

export function getMonthlyRevenue(state: GameState): number {
  const cutoff = state.turnNumber - 4
  return state.revenueHistory
    .filter(e => e.turn >= cutoff)
    .reduce((sum, e) => sum + e.amount, 0)
}

export function serializeState(state: GameState): string {
  return JSON.stringify(state)
}

export function deserializeState(json: string): GameState {
  return JSON.parse(json) as GameState
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npx vitest run tests/engine/GameState.test.ts
```
Expected: All 6 tests PASS

- [ ] **Step 5: Commit**

```bash
git add src/engine/GameState.ts tests/engine/GameState.test.ts
git commit -m "feat: add GameState with financial tracking and serialization"
```

---

### Task 4: Era 1 Game Data

**Files:**
- Create: `src/data/productsEra1.ts`
- Create: `src/data/channelsEra1.ts`
- Create: `src/data/staffRoles.ts`
- Create: `src/data/techUpgradesEra1.ts`
- Create: `src/data/eventsEra1.ts`

- [ ] **Step 1: Create product catalog**

```typescript
// src/data/productsEra1.ts
import { Product } from '../engine/types'

export const productsEra1: Omit<Product, 'stock' | 'totalSold'>[] = [
  { id: 'books_general', name: 'General Books', category: 'books', buyCost: 3, sellPrice: 8.99, storageCostPerUnit: 0.05, demandBase: 15, weight: 1 },
  { id: 'cds_music', name: 'Music CDs', category: 'cds', buyCost: 4, sellPrice: 12.99, storageCostPerUnit: 0.03, demandBase: 10, weight: 0.3 },
  { id: 'vhs_tapes', name: 'VHS Tapes', category: 'media', buyCost: 5, sellPrice: 14.99, storageCostPerUnit: 0.06, demandBase: 8, weight: 0.5 },
  { id: 'software_boxed', name: 'Boxed Software', category: 'software', buyCost: 15, sellPrice: 39.99, storageCostPerUnit: 0.08, demandBase: 4, weight: 1.5 },
  { id: 'electronics_accessories', name: 'Computer Accessories', category: 'electronics', buyCost: 8, sellPrice: 24.99, storageCostPerUnit: 0.10, demandBase: 5, weight: 1 },
  { id: 'toys_games', name: 'Board Games & Toys', category: 'toys', buyCost: 6, sellPrice: 19.99, storageCostPerUnit: 0.12, demandBase: 6, weight: 2 },
]
```

- [ ] **Step 2: Create marketing channels**

```typescript
// src/data/channelsEra1.ts
import { ChannelData } from '../engine/types'

export const channelsEra1: ChannelData[] = [
  { id: 'word_of_mouth', name: 'Word of Mouth', description: 'Tell friends and family. Free but slow.', costPerWeek: 0, baseImpressions: 20, baseClickRate: 0.15, unlockYear: 1994, flavorText: 'You mention your website at every dinner party.' },
  { id: 'newspaper_classifieds', name: 'Newspaper Classifieds', description: 'Small ads in the local paper.', costPerWeek: 25, baseImpressions: 200, baseClickRate: 0.02, unlockYear: 1994, flavorText: 'FOR SALE: Everything. Visit us on the World Wide Web!' },
  { id: 'local_radio', name: 'Local Radio Spot', description: '30-second ad on local AM/FM radio.', costPerWeek: 75, baseImpressions: 500, baseClickRate: 0.01, unlockYear: 1994, flavorText: 'Visit w-w-w dot yourco dot com. That\'s three w\'s!' },
  { id: 'yellow_pages', name: 'Yellow Pages Listing', description: 'Annual listing in the phone book.', costPerWeek: 15, baseImpressions: 100, baseClickRate: 0.03, unlockYear: 1994, flavorText: 'Let your fingers do the walking... to your website.' },
  { id: 'banner_ads', name: 'Web Banner Ads', description: 'Blinking GIF banners on popular websites.', costPerWeek: 50, baseImpressions: 1000, baseClickRate: 0.05, unlockYear: 1996, flavorText: 'CLICK HERE!!! You are the 1,000,000th visitor!!!' },
  { id: 'aol_keywords', name: 'AOL Keywords', description: 'Reserve a keyword on America Online.', costPerWeek: 100, baseImpressions: 800, baseClickRate: 0.04, unlockYear: 1997, flavorText: 'AOL Keyword: YOURCO. You\'ve got mail... and orders!' },
]
```

- [ ] **Step 3: Create staff roles**

```typescript
// src/data/staffRoles.ts
import { StaffRoleData } from '../engine/types'

export const staffRoles: StaffRoleData[] = [
  { id: 'warehouse_worker', name: 'Warehouse Worker', role: 'warehouse', salaryWeekly: 300, baseEffectiveness: 0.6, description: 'Packs and ships orders. ~20 orders/week.', isManager: false },
  { id: 'web_developer', name: 'Web Developer', role: 'developer', salaryWeekly: 600, baseEffectiveness: 0.5, description: 'Improves your website. Better site = higher conversion.', isManager: false },
  { id: 'marketer', name: 'Marketing Person', role: 'marketer', salaryWeekly: 450, baseEffectiveness: 0.5, description: 'Improves campaign performance.', isManager: false },
  { id: 'copywriter', name: 'Copywriter', role: 'copywriter', salaryWeekly: 400, baseEffectiveness: 0.5, description: 'Writes ad copy. Better copy = higher conversion.', isManager: false },
  { id: 'customer_service', name: 'Customer Service Rep', role: 'cs', salaryWeekly: 250, baseEffectiveness: 0.6, description: 'Handles complaints. Improves satisfaction.', isManager: false },
]
```

- [ ] **Step 4: Create tech upgrades**

```typescript
// src/data/techUpgradesEra1.ts
import { TechUpgrade } from '../engine/types'

export const techUpgradesEra1: TechUpgrade[] = [
  { id: 'basic_html_site', name: 'Basic HTML Website', description: 'A simple homepage with product listings.', cost: 0, devWeeks: 0, qualityBoost: 0, conversionBoost: 0, prerequisite: null, flavorText: 'Welcome to my website! Under construction...', isDefault: true },
  { id: 'product_pages', name: 'Individual Product Pages', description: 'Each product gets its own page.', cost: 200, devWeeks: 2, qualityBoost: 0.1, conversionBoost: 0.02, prerequisite: 'basic_html_site', flavorText: 'Now with individual pages!' },
  { id: 'shopping_cart', name: 'Shopping Cart', description: 'Customers can add multiple items.', cost: 500, devWeeks: 3, qualityBoost: 0.15, conversionBoost: 0.03, prerequisite: 'product_pages', flavorText: 'Add to Cart! Revolutionary technology.' },
  { id: 'search_bar', name: 'Search Functionality', description: 'Let customers find products.', cost: 300, devWeeks: 2, qualityBoost: 0.1, conversionBoost: 0.02, prerequisite: 'product_pages', flavorText: 'Search our catalog of dozens of products!' },
  { id: 'secure_checkout', name: 'SSL Secure Checkout', description: 'Customers trust you with their credit card.', cost: 800, devWeeks: 4, qualityBoost: 0.2, conversionBoost: 0.05, prerequisite: 'shopping_cart', flavorText: 'This site is SECURE. Your credit card is safe. Probably.' },
  { id: 'hit_counter', name: 'Hit Counter', description: 'Show off visitor count. Very 1996.', cost: 0, devWeeks: 0, qualityBoost: 0, conversionBoost: 0, prerequisite: 'basic_html_site', flavorText: 'You are visitor #000047!' },
]
```

- [ ] **Step 5: Create events**

```typescript
// src/data/eventsEra1.ts
import { GameEvent } from '../engine/types'

export const scriptedEventsEra1: GameEvent[] = [
  {
    id: 'amazon_launches', title: 'Amazon.com Launches!', year: 1995, isScripted: true,
    description: 'A company called Amazon has started selling books online from a garage in Seattle.',
    flavorText: "Seattle Times: 'Wall Street Skeptical of Online Bookstore'",
    choices: [
      { id: 'ignore', text: "They're just selling books. No threat.", effects: {} },
      { id: 'study', text: "Study their approach — learn what they're doing right.", effects: { brandAwareness: 0.02, websiteQuality: 0.05 } },
    ],
  },
  {
    id: 'google_founded', title: 'Google: A New Search Engine', year: 1998, isScripted: true,
    description: 'Two Stanford students have launched a search engine called Google.',
    flavorText: "'Why would anyone need another search engine?' — AltaVista user",
    choices: [
      { id: 'submit_site', text: 'Submit your site to Google immediately. ($50)', effects: { cash: -50, brandAwareness: 0.05 } },
      { id: 'wait', text: 'Wait and see. AltaVista works fine.', effects: {} },
    ],
  },
  {
    id: 'ebay_grows', title: 'eBay Auction Fever', year: 1997, isScripted: true,
    description: "eBay's auction model is exploding. Some of your customers are going there instead.",
    flavorText: "'Beanie Babies sell for $5,000 on eBay'",
    choices: [
      { id: 'list_on_ebay', text: 'List some products on eBay too.', effects: { brandAwareness: 0.03, weeklyRevenueBonus: 100 } },
      { id: 'stay_independent', text: "Stay focused on your own site.", effects: { websiteQuality: 0.03 } },
    ],
  },
]

export const randomEventsEra1: GameEvent[] = [
  {
    id: 'viral_product', title: 'Surprise Bestseller!', year: 0, isScripted: false,
    description: 'One of your products was mentioned on a popular TV show. Orders are flooding in!',
    flavorText: "'And you can get it online at...'",
    choices: [
      { id: 'rush_restock', text: 'Rush order more stock. ($500)', effects: { cash: -500, stockBoost: 50 } },
      { id: 'sell_out', text: 'Sell what you have and ride the wave.', effects: { customerSatisfaction: -0.05 } },
    ],
  },
  {
    id: 'shipping_disaster', title: 'Lost Shipment!', year: 0, isScripted: false,
    description: 'The postal service lost a batch of your outgoing orders.',
    flavorText: "'Where is my package?!' — 15 angry emails",
    choices: [
      { id: 'reship_free', text: 'Reship everything for free. ($200)', effects: { cash: -200, customerSatisfaction: 0.05 } },
      { id: 'blame_usps', text: 'Apologize and blame the post office.', effects: { customerSatisfaction: -0.08 } },
    ],
  },
  {
    id: 'competitor_price_war', title: 'Price War!', year: 0, isScripted: false,
    description: 'A competitor has slashed prices. Your sales are dipping.',
    flavorText: "'Online retailer promises lowest prices — guaranteed!'",
    choices: [
      { id: 'match_prices', text: 'Match their prices. Hurts margins.', effects: { marginModifier: -0.15, customerSatisfaction: 0.03 } },
      { id: 'focus_service', text: 'Compete on service instead.', effects: { websiteQuality: 0.05, brandAwareness: 0.02 } },
    ],
  },
  {
    id: 'server_outage', title: 'Website Down!', year: 0, isScripted: false,
    description: 'Your web host had an outage. Site was down for 2 days.',
    flavorText: 'ERROR 503: Service Unavailable',
    choices: [
      { id: 'upgrade_hosting', text: 'Upgrade to better hosting. ($150/week)', effects: { weeklyExpense: 150, websiteQuality: 0.1 } },
      { id: 'accept_risk', text: 'Hope it doesn\'t happen again.', effects: { customerSatisfaction: -0.05 } },
    ],
  },
  {
    id: 'employee_quits', title: 'Employee Quits!', year: 0, isScripted: false,
    description: 'One of your employees got a better offer at a dot-com startup.',
    flavorText: "'Sorry boss, they offered stock options!'",
    choices: [
      { id: 'counter_offer', text: 'Counter-offer with a 30% raise.', effects: { salaryIncreasePercent: 30 } },
      { id: 'let_go', text: 'Wish them well.', effects: { loseRandomEmployee: 1 } },
    ],
  },
]
```

- [ ] **Step 6: Commit**

```bash
git add src/data/
git commit -m "feat: add Era 1 game data — products, channels, staff, tech, events"
```

---

### Task 5: Simulation Engine

**Files:**
- Create: `src/engine/SimulationEngine.ts`
- Create: `tests/engine/SimulationEngine.test.ts`

- [ ] **Step 1: Write failing tests**

```typescript
// tests/engine/SimulationEngine.test.ts
import { describe, it, expect } from 'vitest'
import { processTick } from '../../src/engine/SimulationEngine'
import { createGameState } from '../../src/engine/GameState'
import { STARTING_YEAR } from '../../src/engine/constants'

describe('SimulationEngine', () => {
  it('advances week on tick', () => {
    const state = createGameState()
    const oldWeek = state.currentWeek
    processTick(state)
    expect(state.currentWeek).toBe(oldWeek + 1)
    expect(state.turnNumber).toBe(1)
  })

  it('deducts salaries for employees', () => {
    const state = createGameState()
    state.employees.push({
      id: 'e1', name: 'Test', role: 'warehouse', salaryWeekly: 300,
      effectiveness: 0.6, hiredTurn: 0, isManager: false, managesDepartment: '',
    })
    const startingCash = state.cash
    processTick(state)
    expect(state.cash).toBeLessThan(startingCash)
  })

  it('generates orders when products have stock', () => {
    const state = createGameState()
    state.products.push({
      id: 'books', name: 'Books', category: 'books', buyCost: 3,
      sellPrice: 8.99, storageCostPerUnit: 0.05, demandBase: 15,
      weight: 1, stock: 100, totalSold: 0,
    })
    state.brandAwareness = 0.5
    state.websiteQuality = 0.5
    processTick(state)
    expect(state.totalOrdersReceived).toBeGreaterThan(0)
  })

  it('rolls year after week 52', () => {
    const state = createGameState()
    state.currentWeek = 52
    processTick(state)
    expect(state.currentWeek).toBe(1)
    expect(state.currentYear).toBe(STARTING_YEAR + 1)
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npx vitest run tests/engine/SimulationEngine.test.ts
```
Expected: FAIL

- [ ] **Step 3: Implement SimulationEngine**

```typescript
// src/engine/SimulationEngine.ts
import { GameState, recordRevenue, recordExpense, resetWeeklyTotals, advanceWeek } from './GameState'
import { TickReport } from './types'
import { BASE_ORGANIC_TRAFFIC, BASE_CONVERSION_RATE, PLAYER_FULFILLMENT_RATE } from './constants'

export function processTick(state: GameState): TickReport {
  const report: TickReport = {
    ordersReceived: 0, ordersFulfilled: 0, ordersFailed: 0,
    revenue: 0, expenses: 0, competitorActions: [], events: [],
    bankrupt: false, goalReached: false,
  }

  resetWeeklyTotals(state)

  const orders = generateOrders(state)
  report.ordersReceived = orders.length
  state.totalOrdersReceived += orders.length

  const fulfillment = fulfillOrders(state, orders)
  report.ordersFulfilled = fulfillment.fulfilled
  report.ordersFailed = fulfillment.failed
  state.totalOrdersFulfilled += fulfillment.fulfilled
  state.totalOrdersFailed += fulfillment.failed

  processCampaigns(state)
  paySalaries(state)
  payStorageCosts(state)

  report.revenue = state.weeklyRevenue
  report.expenses = state.weeklyExpenses

  advanceWeek(state)
  return report
}

interface Order {
  productId: string
  sellPrice: number
  buyCost: number
  weight: number
}

function generateOrders(state: GameState): Order[] {
  const orders: Order[] = []
  const traffic = calculateTraffic(state)
  const conversion = calculateConversionRate(state)
  const numBuyers = Math.floor(traffic * conversion)

  for (let i = 0; i < numBuyers; i++) {
    const product = pickProductByDemand(state)
    if (product && product.stock > 0) {
      orders.push({
        productId: product.id,
        sellPrice: product.sellPrice,
        buyCost: product.buyCost,
        weight: product.weight,
      })
    }
  }
  return orders
}

function calculateTraffic(state: GameState): number {
  let traffic = BASE_ORGANIC_TRAFFIC
  traffic *= (1 + state.brandAwareness * 5)

  for (const campaign of state.campaigns) {
    if (campaign.isActive) {
      traffic += campaign.impressionsPerWeek * campaign.clickRate
    }
  }
  return traffic
}

function calculateConversionRate(state: GameState): number {
  let rate = BASE_CONVERSION_RATE
  rate += state.websiteQuality * 0.05

  for (const emp of state.employees) {
    if (emp.role === 'copywriter') {
      rate += emp.effectiveness * 0.01
    }
  }
  return Math.max(0.001, Math.min(rate, 0.5))
}

function pickProductByDemand(state: GameState): typeof state.products[0] | null {
  const inStock = state.products.filter(p => p.stock > 0)
  if (inStock.length === 0) return null

  const totalDemand = inStock.reduce((sum, p) => sum + p.demandBase, 0)
  if (totalDemand === 0) return null

  let roll = Math.random() * totalDemand
  for (const p of inStock) {
    roll -= p.demandBase
    if (roll <= 0) return p
  }
  return inStock[0]
}

function fulfillOrders(state: GameState, orders: Order[]): { fulfilled: number; failed: number } {
  const capacity = calculateFulfillmentCapacity(state)
  let fulfilled = 0
  let failed = 0

  for (let i = 0; i < orders.length; i++) {
    if (fulfilled >= capacity) {
      failed += orders.length - i
      break
    }

    const order = orders[i]
    const product = state.products.find(p => p.id === order.productId)
    if (product && product.stock > 0) {
      product.stock -= 1
      product.totalSold += 1
      const shippingCost = order.weight * 2
      recordRevenue(state, order.sellPrice, 'sales')
      recordExpense(state, order.buyCost, 'cogs')
      recordExpense(state, shippingCost, 'shipping')
      fulfilled += 1
    }
  }
  return { fulfilled, failed }
}

function calculateFulfillmentCapacity(state: GameState): number {
  let capacity = PLAYER_FULFILLMENT_RATE
  for (const emp of state.employees) {
    if (emp.role === 'warehouse') {
      capacity += Math.floor(20 * emp.effectiveness)
    }
  }
  return capacity
}

function processCampaigns(state: GameState): void {
  for (const campaign of state.campaigns) {
    if (campaign.isActive) {
      recordExpense(state, campaign.weeklyBudget, 'marketing')
      campaign.totalSpent += campaign.weeklyBudget
      campaign.weeksRemaining -= 1
      if (campaign.weeksRemaining <= 0) {
        campaign.isActive = false
      }
    }
  }

  const totalSpend = state.campaigns
    .filter(c => c.isActive)
    .reduce((sum, c) => sum + c.weeklyBudget, 0)
  state.brandAwareness = Math.min(1, state.brandAwareness + totalSpend * 0.0001)
}

function paySalaries(state: GameState): void {
  for (const emp of state.employees) {
    recordExpense(state, emp.salaryWeekly, 'salaries')
  }
}

function payStorageCosts(state: GameState): void {
  for (const p of state.products) {
    const cost = p.stock * p.storageCostPerUnit
    if (cost > 0) {
      recordExpense(state, cost, 'storage')
    }
  }
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npx vitest run tests/engine/SimulationEngine.test.ts
```
Expected: All 4 tests PASS

- [ ] **Step 5: Commit**

```bash
git add src/engine/SimulationEngine.ts tests/engine/SimulationEngine.test.ts
git commit -m "feat: implement SimulationEngine — orders, fulfillment, expenses"
```

---

### Task 6: Competitor System

**Files:**
- Create: `src/engine/CompetitorSystem.ts`
- Create: `tests/engine/CompetitorSystem.test.ts`

- [ ] **Step 1: Write failing tests**

```typescript
// tests/engine/CompetitorSystem.test.ts
import { describe, it, expect } from 'vitest'
import { initializeCompetitors, processCompetitorTick, recalculateMarketShare, getAdCostModifier } from '../../src/engine/CompetitorSystem'
import { createGameState } from '../../src/engine/GameState'
import { NUM_COMPETITORS_ERA1 } from '../../src/engine/constants'

describe('CompetitorSystem', () => {
  it('initializes correct number of competitors', () => {
    const state = createGameState()
    initializeCompetitors(state)
    expect(state.competitors.length).toBe(NUM_COMPETITORS_ERA1)
  })

  it('competitors have names and strategies', () => {
    const state = createGameState()
    initializeCompetitors(state)
    for (const comp of state.competitors) {
      expect(comp.name).toBeTruthy()
      expect(['aggressive', 'steady']).toContain(comp.strategy)
    }
  })

  it('market share sums to approximately 1', () => {
    const state = createGameState()
    initializeCompetitors(state)
    recalculateMarketShare(state)
    const total = state.marketShare + state.competitors.reduce((s, c) => s + c.marketShare, 0)
    expect(total).toBeGreaterThan(0.95)
    expect(total).toBeLessThan(1.05)
  })

  it('ad cost modifier is >= 1 with competitors', () => {
    const state = createGameState()
    initializeCompetitors(state)
    expect(getAdCostModifier(state)).toBeGreaterThanOrEqual(1)
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npx vitest run tests/engine/CompetitorSystem.test.ts
```

- [ ] **Step 3: Implement CompetitorSystem**

```typescript
// src/engine/CompetitorSystem.ts
import { GameState } from './GameState'
import { Competitor, CompetitorAction } from './types'
import { NUM_COMPETITORS_ERA1 } from './constants'

const COMPETITOR_NAMES = [
  'NetMart', 'ClickShop', 'WebBazaar', 'DigiGoods', 'eSupply',
  'ByteStore', 'CyberMall', 'MegaShop Online', 'QuickCart', 'ValueWeb',
]

const STRATEGIES: ('aggressive' | 'steady')[] = ['aggressive', 'steady']

export function initializeCompetitors(state: GameState): void {
  const shuffled = [...COMPETITOR_NAMES].sort(() => Math.random() - 0.5)

  for (let i = 0; i < NUM_COMPETITORS_ERA1; i++) {
    const strategy = STRATEGIES[i % STRATEGIES.length]
    const comp: Competitor = {
      id: `comp_${i}`,
      name: shuffled[i],
      strategy,
      cash: 3000 + Math.random() * 5000,
      revenueWeekly: 50 + Math.random() * 150,
      marketShare: 0.05 + Math.random() * 0.1,
      warehouseCount: 1,
      staffCount: 1 + Math.floor(Math.random() * 3),
      adSpendWeekly: 20 + Math.random() * 60,
      growthRate: strategy === 'steady' ? 0.02 : 0.05,
      riskTolerance: strategy === 'steady' ? 0.3 : 0.7,
      visibleName: shuffled[i],
      visibleMarketShare: 0,
      lastKnownAction: '',
    }
    state.competitors.push(comp)
  }
  recalculateMarketShare(state)
}

export function processCompetitorTick(state: GameState): CompetitorAction[] {
  const actions: CompetitorAction[] = []
  for (const comp of state.competitors) {
    const action = simulateCompetitorTurn(comp)
    if (action) actions.push(action)
  }
  recalculateMarketShare(state)
  return actions
}

function simulateCompetitorTurn(comp: Competitor): CompetitorAction | null {
  const growth = comp.revenueWeekly * comp.growthRate * (0.5 + Math.random())
  comp.revenueWeekly += growth
  comp.cash += comp.revenueWeekly - comp.adSpendWeekly - comp.staffCount * 250

  if (comp.strategy === 'aggressive' && comp.cash > 2000) {
    comp.adSpendWeekly *= 1.02
  }

  if (comp.strategy === 'steady' && comp.cash > 5000 && Math.random() < 0.1) {
    comp.staffCount += 1
    comp.lastKnownAction = `${comp.name} hired more staff`
    return { competitor: comp.name, action: 'hired_staff', description: comp.lastKnownAction }
  }

  if (Math.random() < 0.15) {
    const actions = [
      { action: 'marketing_push', description: `${comp.name} launched a big advertising campaign` },
      { action: 'price_cut', description: `${comp.name} slashed prices on popular items` },
      { action: 'new_product', description: `${comp.name} expanded into a new product category` },
    ]
    const picked = actions[Math.floor(Math.random() * actions.length)]
    comp.lastKnownAction = picked.description
    return { competitor: comp.name, ...picked }
  }

  return null
}

export function recalculateMarketShare(state: GameState): void {
  const totalRevenue = state.weeklyRevenue + state.competitors.reduce((s, c) => s + c.revenueWeekly, 0)

  if (totalRevenue <= 0) {
    const equalShare = 1 / (state.competitors.length + 1)
    state.marketShare = equalShare
    for (const comp of state.competitors) {
      comp.marketShare = equalShare
      comp.visibleMarketShare = Math.round(comp.marketShare * 100) / 100
    }
    return
  }

  state.marketShare = state.weeklyRevenue / totalRevenue
  for (const comp of state.competitors) {
    comp.marketShare = comp.revenueWeekly / totalRevenue
    comp.visibleMarketShare = Math.round(comp.marketShare * 100) / 100
  }
}

export function getAdCostModifier(state: GameState): number {
  const totalSpend = state.competitors.reduce((s, c) => s + c.adSpendWeekly, 0)
  return 1 + (totalSpend / 100) * 0.05
}
```

- [ ] **Step 4: Run tests, verify pass, commit**

```bash
npx vitest run tests/engine/CompetitorSystem.test.ts
git add src/engine/CompetitorSystem.ts tests/engine/CompetitorSystem.test.ts
git commit -m "feat: implement CompetitorSystem — AI behavior, market share"
```

---

### Task 7: Event System

**Files:**
- Create: `src/engine/EventSystem.ts`
- Create: `tests/engine/EventSystem.test.ts`

- [ ] **Step 1: Write failing tests**

```typescript
// tests/engine/EventSystem.test.ts
import { describe, it, expect } from 'vitest'
import { checkForEvents, applyEffects, createEventState } from '../../src/engine/EventSystem'
import { createGameState } from '../../src/engine/GameState'
import { STARTING_CASH } from '../../src/engine/constants'
import { scriptedEventsEra1, randomEventsEra1 } from '../../src/data/eventsEra1'

describe('EventSystem', () => {
  it('fires scripted event at correct year', () => {
    const state = createGameState()
    const eventState = createEventState(scriptedEventsEra1, randomEventsEra1)
    state.currentYear = 1995
    const events = checkForEvents(state, eventState)
    expect(events.some(e => e.id === 'amazon_launches')).toBe(true)
  })

  it('scripted event only fires once', () => {
    const state = createGameState()
    const eventState = createEventState(scriptedEventsEra1, randomEventsEra1)
    state.currentYear = 1995
    checkForEvents(state, eventState)
    const events2 = checkForEvents(state, eventState)
    expect(events2.some(e => e.id === 'amazon_launches')).toBe(false)
  })

  it('applies cash and brandAwareness effects', () => {
    const state = createGameState()
    applyEffects(state, { cash: -50, brandAwareness: 0.05 })
    expect(state.cash).toBe(STARTING_CASH - 50)
    expect(state.brandAwareness).toBe(0.05)
  })

  it('random events can fire', () => {
    const state = createGameState()
    const eventState = createEventState(scriptedEventsEra1, randomEventsEra1)
    let anyFired = false
    for (let i = 0; i < 200; i++) {
      const events = checkForEvents(state, eventState)
      if (events.length > 0) { anyFired = true; break }
    }
    expect(anyFired).toBe(true)
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npx vitest run tests/engine/EventSystem.test.ts
```

- [ ] **Step 3: Implement EventSystem**

```typescript
// src/engine/EventSystem.ts
import { GameState } from './GameState'
import { GameEvent } from './types'
import { RANDOM_EVENT_CHANCE, RANDOM_EVENT_COOLDOWN } from './constants'

export interface EventState {
  scriptedEvents: GameEvent[]
  randomEvents: GameEvent[]
  randomCooldowns: Record<string, number>
}

export function createEventState(scripted: GameEvent[], random: GameEvent[]): EventState {
  return {
    scriptedEvents: scripted,
    randomEvents: random,
    randomCooldowns: {},
  }
}

export function checkForEvents(state: GameState, eventState: EventState): GameEvent[] {
  const triggered: GameEvent[] = []

  // Scripted events
  for (const event of eventState.scriptedEvents) {
    if (state.triggeredEvents.includes(event.id)) continue
    if (event.year === state.currentYear) {
      triggered.push(event)
      state.triggeredEvents.push(event.id)
    }
  }

  // Random events
  if (Math.random() < RANDOM_EVENT_CHANCE && eventState.randomEvents.length > 0) {
    const shuffled = [...eventState.randomEvents].sort(() => Math.random() - 0.5)
    for (const event of shuffled) {
      const cooldownKey = `random_${event.id}`
      const lastTurn = eventState.randomCooldowns[cooldownKey] ?? -100
      if (state.turnNumber - lastTurn >= RANDOM_EVENT_COOLDOWN) {
        triggered.push(event)
        eventState.randomCooldowns[cooldownKey] = state.turnNumber
        break
      }
    }
  }

  return triggered
}

export function applyEffects(state: GameState, effects: Record<string, number | boolean>): void {
  for (const [key, value] of Object.entries(effects)) {
    switch (key) {
      case 'cash':
        state.cash += value as number
        break
      case 'brandAwareness':
        state.brandAwareness = Math.min(1, Math.max(0, state.brandAwareness + (value as number)))
        break
      case 'customerSatisfaction':
        state.customerSatisfaction = Math.min(1, Math.max(0, state.customerSatisfaction + (value as number)))
        break
      case 'websiteQuality':
        state.websiteQuality = Math.min(1, Math.max(0, state.websiteQuality + (value as number)))
        break
      case 'marginModifier':
        for (const p of state.products) {
          p.sellPrice *= (1 + (value as number))
        }
        break
      case 'weeklyRevenueBonus':
        state.cash += value as number
        state.weeklyRevenue += value as number
        state.totalRevenue += value as number
        break
      case 'stockBoost':
        if (state.products.length > 0) {
          const p = state.products[Math.floor(Math.random() * state.products.length)]
          p.stock += value as number
        }
        break
      case 'loseRandomEmployee':
        if (value && state.employees.length > 0) {
          state.employees.pop()
        }
        break
      case 'salaryIncreasePercent':
        if (state.employees.length > 0) {
          const emp = state.employees[state.employees.length - 1]
          emp.salaryWeekly *= (1 + (value as number) / 100)
        }
        break
    }
  }
}

export function applyChoice(state: GameState, eventState: EventState, eventId: string, choiceId: string): void {
  const allEvents = [...eventState.scriptedEvents, ...eventState.randomEvents]
  const event = allEvents.find(e => e.id === eventId)
  if (!event) return
  const choice = event.choices.find(c => c.id === choiceId)
  if (!choice) return
  applyEffects(state, choice.effects)
}
```

- [ ] **Step 4: Run tests, verify pass, commit**

```bash
npx vitest run tests/engine/EventSystem.test.ts
git add src/engine/EventSystem.ts tests/engine/EventSystem.test.ts
git commit -m "feat: implement EventSystem — scripted and random events with cooldowns"
```

---

### Task 8: Zustand Game Store

**Files:**
- Create: `src/store/gameStore.ts`
- Create: `src/utils/saveLoad.ts`

- [ ] **Step 1: Create save/load utility**

```typescript
// src/utils/saveLoad.ts
import { serializeState, deserializeState, GameState } from '../engine/GameState'

const SAVE_PREFIX = 'dotcom_save_'
const AUTOSAVE_KEY = SAVE_PREFIX + 'autosave'

export function saveGame(state: GameState, slot = 'autosave'): void {
  const key = SAVE_PREFIX + slot
  const data = {
    version: 1,
    timestamp: new Date().toISOString(),
    state: serializeState(state),
  }
  localStorage.setItem(key, JSON.stringify(data))
}

export function loadGame(slot = 'autosave'): GameState | null {
  const key = SAVE_PREFIX + slot
  const raw = localStorage.getItem(key)
  if (!raw) return null
  try {
    const data = JSON.parse(raw)
    return deserializeState(data.state)
  } catch {
    return null
  }
}

export function getSaveSlots(): { slot: string; exists: boolean; timestamp?: string; companyName?: string; year?: number }[] {
  const slots = []
  for (let i = 1; i <= 3; i++) {
    const key = SAVE_PREFIX + `slot_${i}`
    const raw = localStorage.getItem(key)
    if (raw) {
      try {
        const data = JSON.parse(raw)
        const state = deserializeState(data.state)
        slots.push({ slot: `slot_${i}`, exists: true, timestamp: data.timestamp, companyName: state.companyName, year: state.currentYear })
      } catch {
        slots.push({ slot: `slot_${i}`, exists: false })
      }
    } else {
      slots.push({ slot: `slot_${i}`, exists: false })
    }
  }
  // Autosave
  const autoRaw = localStorage.getItem(AUTOSAVE_KEY)
  if (autoRaw) {
    try {
      const data = JSON.parse(autoRaw)
      const state = deserializeState(data.state)
      slots.push({ slot: 'autosave', exists: true, timestamp: data.timestamp, companyName: state.companyName, year: state.currentYear })
    } catch { /* ignore */ }
  }
  return slots
}

export function deleteSave(slot: string): void {
  localStorage.removeItem(SAVE_PREFIX + slot)
}
```

- [ ] **Step 2: Create Zustand store**

```typescript
// src/store/gameStore.ts
import { create } from 'zustand'
import { GameState, createGameState, getMonthlyRevenue } from '../engine/GameState'
import { processTick } from '../engine/SimulationEngine'
import { initializeCompetitors, processCompetitorTick } from '../engine/CompetitorSystem'
import { EventState, createEventState, checkForEvents, applyChoice } from '../engine/EventSystem'
import { scriptedEventsEra1, randomEventsEra1 } from '../data/eventsEra1'
import { TickReport, GameEvent, Product } from '../engine/types'
import { ERA1_REVENUE_TARGET } from '../engine/constants'
import { saveGame, loadGame } from '../utils/saveLoad'

interface GameStore {
  // State
  gameState: GameState | null
  eventState: EventState | null
  isGameActive: boolean
  currentPanel: string
  lastReport: TickReport | null
  pendingEvents: GameEvent[]
  showTurnSummary: boolean

  // Actions
  newGame: (companyName: string) => void
  loadSavedGame: (slot?: string) => boolean
  endTurn: () => void
  makeEventChoice: (eventId: string, choiceId: string) => void
  dismissEvent: () => void
  dismissTurnSummary: () => void
  setPanel: (panel: string) => void

  // Game actions
  addProduct: (productData: Omit<Product, 'stock' | 'totalSold'>, initialStock: number) => void
  restockProduct: (productId: string, quantity: number) => void
  hireEmployee: (roleData: { role: string; salaryWeekly: number; baseEffectiveness: number }) => void
  fireEmployee: (employeeId: string) => void
  startCampaign: (channelId: string, channelName: string, weeklyBudget: number, durationWeeks: number, baseImpressions: number, baseClickRate: number, costPerWeek: number) => void
  purchaseUpgrade: (upgradeId: string, cost: number, qualityBoost: number) => void
  saveCurrentGame: (slot?: string) => void
}

let employeeCounter = 0
const FIRST_NAMES = ['Alex', 'Sam', 'Jordan', 'Casey', 'Morgan', 'Taylor', 'Riley', 'Quinn', 'Avery', 'Jamie']
const LAST_NAMES = ['Smith', 'Johnson', 'Chen', 'Patel', 'Garcia', 'Kim', 'Brown', 'Wilson', 'Lee', 'Davis']

function randomName(): string {
  return FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)] + ' ' + LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)]
}

export const useGameStore = create<GameStore>((set, get) => ({
  gameState: null,
  eventState: null,
  isGameActive: false,
  currentPanel: 'operations',
  lastReport: null,
  pendingEvents: [],
  showTurnSummary: false,

  newGame: (companyName) => {
    const state = createGameState(companyName)
    initializeCompetitors(state)
    const eventState = createEventState(scriptedEventsEra1, randomEventsEra1)
    employeeCounter = 0
    set({ gameState: state, eventState, isGameActive: true, currentPanel: 'operations', pendingEvents: [], showTurnSummary: false })
  },

  loadSavedGame: (slot = 'autosave') => {
    const state = loadGame(slot)
    if (!state) return false
    const eventState = createEventState(scriptedEventsEra1, randomEventsEra1)
    set({ gameState: state, eventState, isGameActive: true })
    return true
  },

  endTurn: () => {
    const { gameState, eventState } = get()
    if (!gameState || !eventState) return

    const report = processTick(gameState)
    const compActions = processCompetitorTick(gameState)
    report.competitorActions = compActions

    const events = checkForEvents(gameState, eventState)
    report.events = events

    if (gameState.cash < -1000) {
      report.bankrupt = true
      set({ isGameActive: false })
    }

    if (getMonthlyRevenue(gameState) >= ERA1_REVENUE_TARGET) {
      report.goalReached = true
    }

    saveGame(gameState)

    set({
      gameState: { ...gameState },
      lastReport: report,
      pendingEvents: events.length > 0 ? [...events] : [],
      showTurnSummary: events.length === 0,
    })
  },

  makeEventChoice: (eventId, choiceId) => {
    const { gameState, eventState, pendingEvents } = get()
    if (!gameState || !eventState) return
    applyChoice(gameState, eventState, eventId, choiceId)
    const remaining = pendingEvents.slice(1)
    set({
      gameState: { ...gameState },
      pendingEvents: remaining,
      showTurnSummary: remaining.length === 0,
    })
  },

  dismissEvent: () => {
    const { pendingEvents } = get()
    const remaining = pendingEvents.slice(1)
    set({ pendingEvents: remaining, showTurnSummary: remaining.length === 0 })
  },

  dismissTurnSummary: () => set({ showTurnSummary: false }),

  setPanel: (panel) => set({ currentPanel: panel }),

  addProduct: (productData, initialStock) => {
    const { gameState } = get()
    if (!gameState) return
    const cost = productData.buyCost * initialStock
    if (gameState.cash < cost) return
    gameState.cash -= cost
    gameState.totalExpenses += cost
    gameState.products.push({ ...productData, stock: initialStock, totalSold: 0 })
    set({ gameState: { ...gameState } })
  },

  restockProduct: (productId, quantity) => {
    const { gameState } = get()
    if (!gameState) return
    const product = gameState.products.find(p => p.id === productId)
    if (!product) return
    const cost = product.buyCost * quantity
    if (gameState.cash < cost) return
    gameState.cash -= cost
    gameState.totalExpenses += cost
    product.stock += quantity
    set({ gameState: { ...gameState } })
  },

  hireEmployee: (roleData) => {
    const { gameState } = get()
    if (!gameState || gameState.employees.length >= 10) return
    employeeCounter++
    gameState.employees.push({
      id: `emp_${employeeCounter}`,
      name: randomName(),
      role: roleData.role,
      salaryWeekly: roleData.salaryWeekly,
      effectiveness: roleData.baseEffectiveness,
      hiredTurn: gameState.turnNumber,
      isManager: false,
      managesDepartment: '',
    })
    set({ gameState: { ...gameState } })
  },

  fireEmployee: (employeeId) => {
    const { gameState } = get()
    if (!gameState) return
    gameState.employees = gameState.employees.filter(e => e.id !== employeeId)
    set({ gameState: { ...gameState } })
  },

  startCampaign: (channelId, channelName, weeklyBudget, durationWeeks, baseImpressions, baseClickRate, costPerWeek) => {
    const { gameState } = get()
    if (!gameState) return
    const impressionsPerWeek = costPerWeek > 0
      ? Math.floor(baseImpressions * (weeklyBudget / costPerWeek))
      : baseImpressions
    gameState.campaigns.push({
      id: `camp_${gameState.campaigns.length + 1}`,
      channelId, channelName, weeklyBudget, durationWeeks,
      weeksRemaining: durationWeeks,
      impressions: 0, clicks: 0, conversions: 0, totalSpent: 0,
      isActive: true, impressionsPerWeek, clickRate: baseClickRate,
    })
    set({ gameState: { ...gameState } })
  },

  purchaseUpgrade: (upgradeId, cost, qualityBoost) => {
    const { gameState } = get()
    if (!gameState || gameState.cash < cost) return
    gameState.cash -= cost
    gameState.totalExpenses += cost
    gameState.websiteFeatures.push(upgradeId)
    gameState.websiteQuality = Math.min(1, gameState.websiteQuality + qualityBoost)
    set({ gameState: { ...gameState } })
  },

  saveCurrentGame: (slot = 'slot_1') => {
    const { gameState } = get()
    if (gameState) saveGame(gameState, slot)
  },
}))
```

- [ ] **Step 3: Commit**

```bash
git add src/store/gameStore.ts src/utils/saveLoad.ts
git commit -m "feat: add Zustand game store and localStorage save/load"
```

---

### Task 9: Era 1 CSS Theme

**Files:**
- Create: `src/themes/base.css`
- Create: `src/themes/era1-netscape.css`

- [ ] **Step 1: Create base CSS with custom properties**

```css
/* src/themes/base.css */
*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

:root {
  --bg-primary: #c0c0c0;
  --bg-secondary: #e0e0e0;
  --bg-content: #fffff0;
  --bg-titlebar: #000080;
  --text-primary: #000000;
  --text-secondary: #333333;
  --text-link: #0000ee;
  --text-titlebar: #ffffff;
  --border-color: #808080;
  --border-light: #ffffff;
  --border-dark: #404040;
  --btn-bg: #c0c0c0;
  --btn-hover: #d0d0d0;
  --btn-active: #a0a0a0;
  --success: #006600;
  --danger: #cc0000;
  --warning: #cc6600;
  --font-primary: 'Times New Roman', Times, serif;
  --font-mono: 'Courier New', Courier, monospace;
  --font-size-sm: 14px;
  --font-size-base: 18px;
  --font-size-lg: 22px;
  --font-size-xl: 28px;
  --radius: 0px;
}

body {
  font-family: var(--font-primary);
  font-size: var(--font-size-base);
  background: var(--bg-primary);
  color: var(--text-primary);
  min-height: 100vh;
}

button {
  font-family: var(--font-primary);
  font-size: var(--font-size-base);
  background: var(--btn-bg);
  color: var(--text-primary);
  border: 2px outset var(--border-light);
  padding: 6px 16px;
  cursor: pointer;
  border-radius: var(--radius);
}

button:hover {
  background: var(--btn-hover);
}

button:active {
  background: var(--btn-active);
  border-style: inset;
}

button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

input, select {
  font-family: var(--font-primary);
  font-size: var(--font-size-base);
  padding: 4px 8px;
  border: 2px inset var(--border-color);
  background: white;
  border-radius: var(--radius);
}
```

- [ ] **Step 2: Create Era 1 Netscape theme**

```css
/* src/themes/era1-netscape.css */

/* Era 1 is the default — base.css already defines the 90s look */
/* This file adds era-specific decorative styles */

.era1 .titlebar {
  background: linear-gradient(to right, #000080, #1084d0);
  color: white;
  padding: 4px 12px;
  font-size: var(--font-size-sm);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.era1 .addressbar {
  background: #f0f0f0;
  border: 1px inset #999;
  padding: 2px 8px;
  font-family: var(--font-mono);
  font-size: var(--font-size-sm);
  color: #333;
}

.era1 .toolbar {
  background: #e8e8e8;
  border-bottom: 1px solid #999;
  padding: 2px 6px;
  display: flex;
  gap: 4px;
}

.era1 .toolbar button {
  font-size: 12px;
  padding: 1px 8px;
  border: 1px outset #ccc;
  background: #d0d0d0;
}

.era1 .panel {
  background: var(--bg-content);
  border: 2px inset var(--border-color);
  padding: 12px;
}

.era1 .link {
  color: var(--text-link);
  text-decoration: underline;
  cursor: pointer;
}

.era1 .link:visited {
  color: #551a8b;
}

.era1 .separator {
  border: 1px inset #ccc;
  margin: 8px 0;
}

.era1 .status-bar {
  background: var(--bg-primary);
  border-top: 1px inset var(--border-color);
  padding: 2px 8px;
  font-size: 12px;
  color: #666;
}

.era1 .blink {
  animation: blink90s 1s step-end infinite;
}

@keyframes blink90s {
  50% { opacity: 0; }
}

.era1 .under-construction {
  background: #ffff00;
  color: #ff0000;
  font-weight: bold;
  padding: 2px 6px;
  border: 1px solid #ff0000;
  display: inline-block;
  font-size: var(--font-size-sm);
}
```

- [ ] **Step 3: Import themes in main.tsx**

Update `src/main.tsx`:
```tsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './themes/base.css'
import './themes/era1-netscape.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
```

- [ ] **Step 4: Commit**

```bash
git add src/themes/ src/main.tsx
git commit -m "feat: add Era 1 Netscape CSS theme — 90s gray, 3D borders, Times New Roman"
```

---

### Task 10: Main Menu Component

**Files:**
- Create: `src/components/MainMenu/MainMenu.tsx`
- Create: `src/components/MainMenu/MainMenu.module.css`

- [ ] **Step 1: Create MainMenu component**

```tsx
// src/components/MainMenu/MainMenu.tsx
import { useState } from 'react'
import { useGameStore } from '../../store/gameStore'
import { getSaveSlots } from '../../utils/saveLoad'
import styles from './MainMenu.module.css'

interface Props {
  onStartGame: () => void
}

export function MainMenu({ onStartGame }: Props) {
  const [showNewGame, setShowNewGame] = useState(false)
  const [companyName, setCompanyName] = useState('')
  const newGame = useGameStore(s => s.newGame)
  const loadSavedGame = useGameStore(s => s.loadSavedGame)

  const saves = getSaveSlots()
  const hasSaves = saves.some(s => s.exists)

  const handleStart = () => {
    newGame(companyName.trim() || 'My Store')
    onStartGame()
  }

  const handleLoad = () => {
    if (loadSavedGame('autosave')) {
      onStartGame()
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleStart()
  }

  return (
    <div className={`era1 ${styles.container}`}>
      <div className="titlebar">
        <span>Welcome to the World Wide Web</span>
        <span>Netscape Navigator 3.0</span>
      </div>
      <div className="addressbar">http://www.dotcom-tycoon.com</div>
      <div className={styles.content}>
        <h1 className={styles.title}>★ dotcom Tycoon ★</h1>
        <p className={styles.subtitle}>Build an ecommerce empire from garage to IPO</p>
        <p className={styles.hitCounter}>Visitors: 000001</p>

        <div className={styles.menu}>
          {!showNewGame ? (
            <>
              <button onClick={() => setShowNewGame(true)}>New Game</button>
              <button onClick={handleLoad} disabled={!hasSaves}>Load Game</button>
            </>
          ) : (
            <div className={styles.newGameForm}>
              <label>Name Your Company:</label>
              <input
                type="text"
                value={companyName}
                onChange={e => setCompanyName(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="My Store"
                autoFocus
              />
              <button onClick={handleStart}>🚀 Launch My Startup!</button>
              <button onClick={() => setShowNewGame(false)}>Back</button>
            </div>
          )}
        </div>

        <div className={styles.footer}>
          <span className="under-construction">🚧 UNDER CONSTRUCTION 🚧</span>
          <p>Best viewed at 800x600</p>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create MainMenu styles**

```css
/* src/components/MainMenu/MainMenu.module.css */
.container {
  max-width: 700px;
  margin: 60px auto;
  border: 2px outset #fff;
  background: var(--bg-primary);
}

.content {
  background: var(--bg-content);
  padding: 40px;
  text-align: center;
}

.title {
  font-size: 36px;
  color: #ff00ff;
  margin-bottom: 8px;
}

.subtitle {
  color: #666;
  margin-bottom: 4px;
  font-size: var(--font-size-base);
}

.hitCounter {
  font-family: var(--font-mono);
  font-size: 12px;
  color: #999;
  margin-bottom: 30px;
}

.menu {
  display: flex;
  flex-direction: column;
  gap: 12px;
  align-items: center;
}

.menu button {
  min-width: 250px;
  padding: 10px 20px;
  font-size: var(--font-size-lg);
}

.newGameForm {
  display: flex;
  flex-direction: column;
  gap: 12px;
  align-items: center;
}

.newGameForm input {
  width: 300px;
  padding: 8px 12px;
  font-size: var(--font-size-lg);
  text-align: center;
}

.newGameForm label {
  font-size: var(--font-size-lg);
  font-weight: bold;
}

.footer {
  margin-top: 40px;
  font-size: 12px;
  color: #888;
}

.footer p {
  margin-top: 8px;
}
```

- [ ] **Step 3: Commit**

```bash
git add src/components/MainMenu/
git commit -m "feat: add MainMenu with Netscape-era styling"
```

---

### Task 11: HUD Component

**Files:**
- Create: `src/components/HUD/HUD.tsx`
- Create: `src/components/HUD/HUD.module.css`

- [ ] **Step 1: Create HUD**

```tsx
// src/components/HUD/HUD.tsx
import { useGameStore } from '../../store/gameStore'
import styles from './HUD.module.css'

function formatMoney(amount: number): string {
  if (amount >= 1_000_000) return `${(amount / 1_000_000).toFixed(1)}M`
  if (amount >= 1_000) return `${(amount / 1_000).toFixed(1)}K`
  return amount.toFixed(2)
}

export function HUD() {
  const state = useGameStore(s => s.gameState)
  const setPanel = useGameStore(s => s.setPanel)
  const endTurn = useGameStore(s => s.endTurn)
  const saveCurrentGame = useGameStore(s => s.saveCurrentGame)
  const currentPanel = useGameStore(s => s.currentPanel)

  if (!state) return null

  const navItems = [
    { id: 'operations', label: '📦 Warehouse', },
    { id: 'marketing', label: '📢 Marketing' },
    { id: 'staff', label: '👥 Staff' },
    { id: 'finance', label: '💰 Finance' },
    { id: 'technology', label: '💻 Technology' },
  ]

  return (
    <div className={`era1 ${styles.hud}`}>
      <div className="titlebar">
        <span>📦 {state.companyName} — Netscape Navigator</span>
        <span>Year: {state.currentYear} | Week: {state.currentWeek}</span>
      </div>
      <div className={styles.statsBar}>
        <span>💰 Cash: ${formatMoney(state.cash)}</span>
        <span>📈 Revenue: ${formatMoney(state.weeklyRevenue)}/wk</span>
        <span>📊 Market Share: {(state.marketShare * 100).toFixed(1)}%</span>
      </div>
      <div className={styles.nav}>
        {navItems.map(item => (
          <button
            key={item.id}
            className={currentPanel === item.id ? styles.activeTab : ''}
            onClick={() => setPanel(item.id)}
          >
            {item.label}
          </button>
        ))}
        <div className={styles.spacer} />
        <button onClick={() => saveCurrentGame()}>💾 Save</button>
        <button className={styles.endTurnBtn} onClick={endTurn}>⏭ End Week</button>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create HUD styles**

```css
/* src/components/HUD/HUD.module.css */
.hud {
  border-bottom: 2px outset #fff;
}

.statsBar {
  background: var(--bg-secondary);
  padding: 6px 12px;
  display: flex;
  gap: 24px;
  font-size: var(--font-size-sm);
  font-weight: bold;
  border-bottom: 1px solid var(--border-color);
}

.nav {
  background: var(--bg-primary);
  padding: 4px 8px;
  display: flex;
  gap: 4px;
  align-items: center;
  flex-wrap: wrap;
}

.nav button {
  font-size: var(--font-size-sm);
  padding: 4px 12px;
}

.activeTab {
  background: var(--bg-content) !important;
  border-style: inset !important;
  font-weight: bold;
}

.spacer {
  flex: 1;
}

.endTurnBtn {
  background: #006600 !important;
  color: white !important;
  font-weight: bold;
  border-color: #004400 !important;
}

.endTurnBtn:hover {
  background: #008800 !important;
}
```

- [ ] **Step 3: Commit**

```bash
git add src/components/HUD/
git commit -m "feat: add HUD with Netscape chrome, stats bar, and navigation"
```

---

### Task 12: Game Panels (Operations, Marketing, Staff, Finance, Technology)

**Files:**
- Create: `src/components/panels/OperationsPanel.tsx`
- Create: `src/components/panels/MarketingPanel.tsx`
- Create: `src/components/panels/StaffPanel.tsx`
- Create: `src/components/panels/FinancePanel.tsx`
- Create: `src/components/panels/TechnologyPanel.tsx`
- Create: `src/components/panels/panels.module.css`

- [ ] **Step 1: Create shared panel styles**

```css
/* src/components/panels/panels.module.css */
.panel {
  background: var(--bg-content);
  border: 2px inset var(--border-color);
  padding: 16px;
  overflow-y: auto;
  max-height: calc(100vh - 160px);
}

.panelTitle {
  font-size: var(--font-size-lg);
  font-weight: bold;
  margin-bottom: 12px;
  border-bottom: 2px inset #ccc;
  padding-bottom: 8px;
}

.section {
  margin-bottom: 16px;
}

.sectionTitle {
  font-size: var(--font-size-base);
  font-weight: bold;
  margin-bottom: 8px;
  color: var(--text-secondary);
}

.row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 0;
  border-bottom: 1px solid #e0e0e0;
}

.rowLabel {
  flex: 1;
}

.rowValue {
  font-weight: bold;
  margin-left: 12px;
}

.emptyState {
  color: #888;
  font-style: italic;
  padding: 12px 0;
}

.flavorText {
  font-size: var(--font-size-sm);
  color: #888;
  font-style: italic;
  margin-top: 4px;
}

.separator {
  border: 1px inset #ccc;
  margin: 12px 0;
}

.success { color: var(--success); }
.danger { color: var(--danger); }
.warning { color: var(--warning); }
```

- [ ] **Step 2: Create OperationsPanel**

```tsx
// src/components/panels/OperationsPanel.tsx
import { useGameStore } from '../../store/gameStore'
import { productsEra1 } from '../../data/productsEra1'
import styles from './panels.module.css'

export function OperationsPanel() {
  const state = useGameStore(s => s.gameState)
  const addProduct = useGameStore(s => s.addProduct)
  const restockProduct = useGameStore(s => s.restockProduct)

  if (!state) return null

  const ownedIds = state.products.map(p => p.id)
  const available = productsEra1.filter(p => !ownedIds.includes(p.id))

  return (
    <div className={styles.panel}>
      <h2 className={styles.panelTitle}>📦 Warehouse & Inventory</h2>

      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Current Inventory</h3>
        {state.products.length === 0 ? (
          <p className={styles.emptyState}>No products yet! Add some from the catalog below.</p>
        ) : (
          state.products.map(p => (
            <div key={p.id} className={styles.row}>
              <span className={styles.rowLabel}>
                {p.name} — Stock: {p.stock} | Sold: {p.totalSold} | ${p.sellPrice.toFixed(2)}
              </span>
              <button onClick={() => restockProduct(p.id, 10)}>Restock (10)</button>
            </div>
          ))
        )}
      </div>

      <hr className={styles.separator} />

      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Product Catalog — Add to Your Store</h3>
        {available.map(p => (
          <div key={p.id} className={styles.row}>
            <span className={styles.rowLabel}>
              {p.name} — Buy: ${p.buyCost.toFixed(2)} | Sell: ${p.sellPrice.toFixed(2)} | Margin: ${(p.sellPrice - p.buyCost).toFixed(2)}
            </span>
            <button onClick={() => addProduct(p, 20)}>Add (20 units)</button>
          </div>
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Create MarketingPanel**

```tsx
// src/components/panels/MarketingPanel.tsx
import { useGameStore } from '../../store/gameStore'
import { channelsEra1 } from '../../data/channelsEra1'
import styles from './panels.module.css'

export function MarketingPanel() {
  const state = useGameStore(s => s.gameState)
  const startCampaign = useGameStore(s => s.startCampaign)

  if (!state) return null

  const activeCampaigns = state.campaigns.filter(c => c.isActive)
  const availableChannels = channelsEra1.filter(c => c.unlockYear <= state.currentYear)

  return (
    <div className={styles.panel}>
      <h2 className={styles.panelTitle}>📢 Marketing</h2>

      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Active Campaigns</h3>
        {activeCampaigns.length === 0 ? (
          <p className={styles.emptyState}>No active campaigns. Start one below!</p>
        ) : (
          activeCampaigns.map(c => (
            <div key={c.id} className={styles.row}>
              <span className={styles.rowLabel}>
                📢 {c.channelName} — ${c.weeklyBudget}/wk | {c.weeksRemaining} weeks left |
                CPC: ${c.totalSpent > 0 && c.clicks > 0 ? (c.totalSpent / c.clicks).toFixed(2) : '—'}
              </span>
            </div>
          ))
        )}
      </div>

      <hr className={styles.separator} />

      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Available Channels</h3>
        {availableChannels.map(ch => (
          <div key={ch.id} style={{ marginBottom: 16 }}>
            <div className={styles.row}>
              <span className={styles.rowLabel}>
                <strong>{ch.name}</strong> — {ch.description}
                {ch.costPerWeek > 0 ? ` ($${ch.costPerWeek}/week)` : ' (Free)'}
              </span>
              <button onClick={() => startCampaign(ch.id, ch.name, Math.max(ch.costPerWeek, 10), 4, ch.baseImpressions, ch.baseClickRate, ch.costPerWeek)}>
                Launch (4 weeks)
              </button>
            </div>
            <p className={styles.flavorText}>{ch.flavorText}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Create StaffPanel**

```tsx
// src/components/panels/StaffPanel.tsx
import { useGameStore } from '../../store/gameStore'
import { staffRoles } from '../../data/staffRoles'
import { MAX_STAFF_ERA1 } from '../../engine/constants'
import styles from './panels.module.css'

export function StaffPanel() {
  const state = useGameStore(s => s.gameState)
  const hireEmployee = useGameStore(s => s.hireEmployee)
  const fireEmployee = useGameStore(s => s.fireEmployee)

  if (!state) return null

  const atCap = state.employees.length >= MAX_STAFF_ERA1

  return (
    <div className={styles.panel}>
      <h2 className={styles.panelTitle}>👥 Staff ({state.employees.length}/{MAX_STAFF_ERA1})</h2>

      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Current Employees</h3>
        {state.employees.length === 0 ? (
          <p className={styles.emptyState}>It's just you for now. Hire some help!</p>
        ) : (
          state.employees.map(emp => (
            <div key={emp.id} className={styles.row}>
              <span className={styles.rowLabel}>
                👤 {emp.name} — {emp.role} | ${emp.salaryWeekly}/wk | {(emp.effectiveness * 100).toFixed(0)}% effective
              </span>
              <button onClick={() => fireEmployee(emp.id)}>Fire</button>
            </div>
          ))
        )}
      </div>

      <hr className={styles.separator} />

      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Hire</h3>
        {staffRoles.map(role => (
          <div key={role.id} style={{ marginBottom: 12 }}>
            <div className={styles.row}>
              <span className={styles.rowLabel}>
                <strong>{role.name}</strong> — ${role.salaryWeekly}/wk
              </span>
              <button onClick={() => hireEmployee(role)} disabled={atCap}>Hire</button>
            </div>
            <p className={styles.flavorText}>{role.description}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Step 5: Create FinancePanel**

```tsx
// src/components/panels/FinancePanel.tsx
import { useGameStore } from '../../store/gameStore'
import { getMonthlyRevenue } from '../../engine/GameState'
import { ERA1_REVENUE_TARGET } from '../../engine/constants'
import styles from './panels.module.css'

export function FinancePanel() {
  const state = useGameStore(s => s.gameState)
  if (!state) return null

  const monthlyRev = getMonthlyRevenue(state)
  const goalPct = Math.min(100, (monthlyRev / ERA1_REVENUE_TARGET) * 100)

  // Expense breakdown (last 4 weeks)
  const cutoff = state.turnNumber - 4
  const recentExpenses = state.expenseHistory.filter(e => e.turn >= cutoff)
  const byCategory: Record<string, number> = {}
  for (const e of recentExpenses) {
    byCategory[e.source] = (byCategory[e.source] || 0) + e.amount
  }

  return (
    <div className={styles.panel}>
      <h2 className={styles.panelTitle}>💰 Finance</h2>

      <div className={styles.section}>
        <div className={styles.row}><span>💰 Cash on Hand</span><span className={styles.rowValue}>${state.cash.toFixed(2)}</span></div>
        <div className={styles.row}><span>📈 This Week's Revenue</span><span className={`${styles.rowValue} ${styles.success}`}>${state.weeklyRevenue.toFixed(2)}</span></div>
        <div className={styles.row}><span>📉 This Week's Expenses</span><span className={`${styles.rowValue} ${styles.danger}`}>${state.weeklyExpenses.toFixed(2)}</span></div>
        <div className={styles.row}><span>📊 Net This Week</span><span className={styles.rowValue}>${(state.weeklyRevenue - state.weeklyExpenses).toFixed(2)}</span></div>
      </div>

      <hr className={styles.separator} />

      <div className={styles.section}>
        <div className={styles.row}><span>Total Revenue (All Time)</span><span className={styles.rowValue}>${state.totalRevenue.toFixed(2)}</span></div>
        <div className={styles.row}><span>Total Expenses (All Time)</span><span className={styles.rowValue}>${state.totalExpenses.toFixed(2)}</span></div>
        <div className={styles.row}><span>Lifetime Profit</span><span className={styles.rowValue}>${(state.totalRevenue - state.totalExpenses).toFixed(2)}</span></div>
      </div>

      <hr className={styles.separator} />

      <div className={styles.section}>
        <div className={styles.row}>
          <span>🎯 Monthly Revenue</span>
          <span className={styles.rowValue}>${monthlyRev.toFixed(2)}</span>
        </div>
        <div className={styles.row}>
          <span>🏆 Goal: ${ERA1_REVENUE_TARGET.toLocaleString()}/month</span>
          <span className={styles.rowValue}>{goalPct.toFixed(0)}%</span>
        </div>
      </div>

      {Object.keys(byCategory).length > 0 && (
        <>
          <hr className={styles.separator} />
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Expense Breakdown (Last 4 Weeks)</h3>
            {Object.entries(byCategory).sort((a, b) => b[1] - a[1]).map(([cat, amount]) => (
              <div key={cat} className={styles.row}>
                <span>{cat}</span>
                <span className={styles.rowValue}>${amount.toFixed(2)}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
```

- [ ] **Step 6: Create TechnologyPanel**

```tsx
// src/components/panels/TechnologyPanel.tsx
import { useGameStore } from '../../store/gameStore'
import { techUpgradesEra1 } from '../../data/techUpgradesEra1'
import styles from './panels.module.css'

export function TechnologyPanel() {
  const state = useGameStore(s => s.gameState)
  const purchaseUpgrade = useGameStore(s => s.purchaseUpgrade)

  if (!state) return null

  const owned = state.websiteFeatures
  const available = techUpgradesEra1.filter(u => !owned.includes(u.id) && !u.isDefault)

  return (
    <div className={styles.panel}>
      <h2 className={styles.panelTitle}>💻 Technology</h2>
      <p>Website Quality: {(state.websiteQuality * 100).toFixed(0)}%</p>

      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Current Features</h3>
        {owned.length === 0 ? (
          <p className={styles.emptyState}>Your site is basic HTML. Time to upgrade!</p>
        ) : (
          owned.map(id => {
            const u = techUpgradesEra1.find(t => t.id === id)
            return u ? <div key={id} className={styles.row}><span>✅ {u.name}</span></div> : null
          })
        )}
      </div>

      <hr className={styles.separator} />

      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Available Upgrades</h3>
        {available.map(u => {
          const prereqMet = !u.prerequisite || owned.includes(u.prerequisite) || u.prerequisite === 'basic_html_site'
          const canAfford = state.cash >= u.cost

          return (
            <div key={u.id} style={{ marginBottom: 16 }}>
              <div className={styles.row}>
                <span className={styles.rowLabel}>
                  <strong>{u.name}</strong> — ${u.cost} | {u.devWeeks} weeks
                </span>
                <button onClick={() => purchaseUpgrade(u.id, u.cost, u.qualityBoost)} disabled={!prereqMet || !canAfford}>
                  Develop
                </button>
              </div>
              <p className={styles.flavorText}>{u.description}</p>
              <p className={styles.flavorText}>{u.flavorText}</p>
              {!prereqMet && <p className={styles.danger} style={{ fontSize: 'var(--font-size-sm)' }}>⚠️ Requires: {u.prerequisite}</p>}
            </div>
          )
        })}
      </div>
    </div>
  )
}
```

- [ ] **Step 7: Commit**

```bash
git add src/components/panels/
git commit -m "feat: add all 5 game panels — Operations, Marketing, Staff, Finance, Technology"
```

---

### Task 13: Event Popup, Turn Summary, Competitor Ticker

**Files:**
- Create: `src/components/EventPopup/EventPopup.tsx`
- Create: `src/components/EventPopup/EventPopup.module.css`
- Create: `src/components/TurnSummary/TurnSummary.tsx`
- Create: `src/components/TurnSummary/TurnSummary.module.css`
- Create: `src/components/CompetitorTicker/CompetitorTicker.tsx`
- Create: `src/components/CompetitorTicker/CompetitorTicker.module.css`

- [ ] **Step 1: Create EventPopup**

```tsx
// src/components/EventPopup/EventPopup.tsx
import { useGameStore } from '../../store/gameStore'
import styles from './EventPopup.module.css'

export function EventPopup() {
  const pendingEvents = useGameStore(s => s.pendingEvents)
  const makeEventChoice = useGameStore(s => s.makeEventChoice)
  const dismissEvent = useGameStore(s => s.dismissEvent)

  if (pendingEvents.length === 0) return null

  const event = pendingEvents[0]

  return (
    <div className={styles.overlay}>
      <div className={`era1 ${styles.popup}`}>
        <div className="titlebar">
          <span>📰 Breaking News!</span>
        </div>
        <div className={styles.content}>
          <h2>{event.title}</h2>
          <p className={styles.description}>{event.description}</p>
          <p className={styles.flavor}>{event.flavorText}</p>
          <div className={styles.choices}>
            {event.choices.length > 0 ? (
              event.choices.map(choice => (
                <button key={choice.id} onClick={() => makeEventChoice(event.id, choice.id)}>
                  {choice.text}
                </button>
              ))
            ) : (
              <button onClick={dismissEvent}>OK</button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create EventPopup styles**

```css
/* src/components/EventPopup/EventPopup.module.css */
.overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.popup {
  max-width: 550px;
  width: 90%;
  border: 2px outset #fff;
}

.content {
  background: var(--bg-content);
  padding: 24px;
}

.content h2 {
  margin-bottom: 12px;
  font-size: var(--font-size-xl);
}

.description {
  margin-bottom: 12px;
  line-height: 1.5;
}

.flavor {
  font-style: italic;
  color: #666;
  margin-bottom: 20px;
  font-size: var(--font-size-sm);
}

.choices {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.choices button {
  text-align: left;
  padding: 10px 16px;
  font-size: var(--font-size-base);
}
```

- [ ] **Step 3: Create TurnSummary**

```tsx
// src/components/TurnSummary/TurnSummary.tsx
import { useGameStore } from '../../store/gameStore'
import styles from './TurnSummary.module.css'

export function TurnSummary() {
  const report = useGameStore(s => s.lastReport)
  const showTurnSummary = useGameStore(s => s.showTurnSummary)
  const dismiss = useGameStore(s => s.dismissTurnSummary)

  if (!report || !showTurnSummary) return null

  return (
    <div className={styles.overlay}>
      <div className={`era1 ${styles.popup}`}>
        <div className="titlebar"><span>📊 Week Summary</span></div>
        <div className={styles.content}>
          <p>📦 Orders received: {report.ordersReceived}</p>
          <p>✅ Orders fulfilled: {report.ordersFulfilled}</p>
          {report.ordersFailed > 0 && <p style={{ color: 'var(--danger)' }}>❌ Orders failed: {report.ordersFailed}</p>}
          <hr className="separator" />
          <p>💰 Revenue: ${report.revenue.toFixed(2)}</p>
          <p>💸 Expenses: ${report.expenses.toFixed(2)}</p>
          <p>📊 Net: ${(report.revenue - report.expenses).toFixed(2)}</p>

          {report.competitorActions.length > 0 && (
            <>
              <hr className="separator" />
              <p><strong>Competitor News:</strong></p>
              {report.competitorActions.map((a, i) => <p key={i}>• {a.description}</p>)}
            </>
          )}

          {report.bankrupt && <p style={{ color: 'var(--danger)', fontWeight: 'bold', marginTop: 12 }}>⚠️ BANKRUPTCY WARNING! Cash below -$1,000!</p>}
          {report.goalReached && <p style={{ color: 'var(--success)', fontWeight: 'bold', marginTop: 12 }}>🎉 GOAL REACHED! $10K/month revenue!</p>}

          <button onClick={dismiss} style={{ marginTop: 16 }}>Continue</button>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Create TurnSummary styles**

```css
/* src/components/TurnSummary/TurnSummary.module.css */
.overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.popup {
  max-width: 500px;
  width: 90%;
  border: 2px outset #fff;
}

.content {
  background: var(--bg-content);
  padding: 20px;
  line-height: 1.6;
}

.content button {
  width: 100%;
  padding: 8px;
  font-size: var(--font-size-base);
}
```

- [ ] **Step 5: Create CompetitorTicker**

```tsx
// src/components/CompetitorTicker/CompetitorTicker.tsx
import { useState, useEffect } from 'react'
import { useGameStore } from '../../store/gameStore'
import styles from './CompetitorTicker.module.css'

export function CompetitorTicker() {
  const state = useGameStore(s => s.gameState)
  const [index, setIndex] = useState(0)

  const items: string[] = []
  if (state) {
    for (const comp of state.competitors) {
      if (comp.lastKnownAction) items.push(comp.lastKnownAction)
    }
  }
  if (items.length === 0) items.push('The internet is growing... slowly.')

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex(prev => (prev + 1) % items.length)
    }, 4000)
    return () => clearInterval(timer)
  }, [items.length])

  return (
    <div className={styles.ticker}>
      📰 BREAKING: {items[index % items.length]}
    </div>
  )
}
```

- [ ] **Step 6: Create CompetitorTicker styles**

```css
/* src/components/CompetitorTicker/CompetitorTicker.module.css */
.ticker {
  background: var(--bg-primary);
  border-top: 2px inset var(--border-color);
  padding: 4px 12px;
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
```

- [ ] **Step 7: Commit**

```bash
git add src/components/EventPopup/ src/components/TurnSummary/ src/components/CompetitorTicker/
git commit -m "feat: add EventPopup, TurnSummary, and CompetitorTicker components"
```

---

### Task 14: Game Screen & App Wiring

**Files:**
- Create: `src/components/GameScreen/GameScreen.tsx`
- Create: `src/components/GameScreen/GameScreen.module.css`
- Modify: `src/App.tsx`

- [ ] **Step 1: Create GameScreen**

```tsx
// src/components/GameScreen/GameScreen.tsx
import { useGameStore } from '../../store/gameStore'
import { HUD } from '../HUD/HUD'
import { OperationsPanel } from '../panels/OperationsPanel'
import { MarketingPanel } from '../panels/MarketingPanel'
import { StaffPanel } from '../panels/StaffPanel'
import { FinancePanel } from '../panels/FinancePanel'
import { TechnologyPanel } from '../panels/TechnologyPanel'
import { EventPopup } from '../EventPopup/EventPopup'
import { TurnSummary } from '../TurnSummary/TurnSummary'
import { CompetitorTicker } from '../CompetitorTicker/CompetitorTicker'
import styles from './GameScreen.module.css'

const PANELS: Record<string, React.FC> = {
  operations: OperationsPanel,
  marketing: MarketingPanel,
  staff: StaffPanel,
  finance: FinancePanel,
  technology: TechnologyPanel,
}

export function GameScreen() {
  const currentPanel = useGameStore(s => s.currentPanel)
  const PanelComponent = PANELS[currentPanel] || OperationsPanel

  return (
    <div className={`era1 ${styles.screen}`}>
      <HUD />
      <div className={styles.content}>
        <PanelComponent />
      </div>
      <CompetitorTicker />
      <EventPopup />
      <TurnSummary />
    </div>
  )
}
```

- [ ] **Step 2: Create GameScreen styles**

```css
/* src/components/GameScreen/GameScreen.module.css */
.screen {
  display: flex;
  flex-direction: column;
  height: 100vh;
}

.content {
  flex: 1;
  overflow: hidden;
}
```

- [ ] **Step 3: Wire up App.tsx**

```tsx
// src/App.tsx
import { useState } from 'react'
import { MainMenu } from './components/MainMenu/MainMenu'
import { GameScreen } from './components/GameScreen/GameScreen'

function App() {
  const [screen, setScreen] = useState<'menu' | 'game'>('menu')

  return (
    <div id="app">
      {screen === 'menu' ? (
        <MainMenu onStartGame={() => setScreen('game')} />
      ) : (
        <GameScreen />
      )}
    </div>
  )
}

export default App
```

- [ ] **Step 4: Verify it runs**

```bash
npm run dev
```

Open http://localhost:5173. Click "New Game", enter a name, click "Launch My Startup!". Should see the full game screen with HUD, operations panel, and competitor ticker.

- [ ] **Step 5: Commit**

```bash
git add src/components/GameScreen/ src/App.tsx
git commit -m "feat: wire up GameScreen with all panels, events, and HUD"
```

---

### Task 15: Integration Test

**Files:**
- Create: `tests/integration/fullGameLoop.test.ts`

- [ ] **Step 1: Write integration test**

```typescript
// tests/integration/fullGameLoop.test.ts
import { describe, it, expect } from 'vitest'
import { createGameState, serializeState, deserializeState } from '../../src/engine/GameState'
import { processTick } from '../../src/engine/SimulationEngine'
import { initializeCompetitors, processCompetitorTick } from '../../src/engine/CompetitorSystem'
import { createEventState, checkForEvents } from '../../src/engine/EventSystem'
import { scriptedEventsEra1, randomEventsEra1 } from '../../src/data/eventsEra1'
import { NUM_COMPETITORS_ERA1 } from '../../src/engine/constants'

describe('Full Game Loop', () => {
  it('runs 10 turns without errors', () => {
    const state = createGameState()
    initializeCompetitors(state)
    const eventState = createEventState(scriptedEventsEra1, randomEventsEra1)

    state.products.push({
      id: 'books', name: 'Books', category: 'books', buyCost: 3,
      sellPrice: 8.99, storageCostPerUnit: 0.05, demandBase: 15,
      weight: 1, stock: 100, totalSold: 0,
    })

    for (let i = 0; i < 10; i++) {
      processTick(state)
      processCompetitorTick(state)
      checkForEvents(state, eventState)
    }

    expect(state.turnNumber).toBe(10)
    expect(state.currentWeek).toBe(11)
    expect(state.totalOrdersReceived).toBeGreaterThan(0)
    expect(state.totalRevenue).toBeGreaterThan(0)
    expect(state.competitors.length).toBe(NUM_COMPETITORS_ERA1)
  })

  it('round-trips game state through JSON', () => {
    const state = createGameState('TestCo')
    state.cash = 7777
    state.currentYear = 1996
    state.products.push({
      id: 'books', name: 'Books', category: 'books', buyCost: 3,
      sellPrice: 8.99, storageCostPerUnit: 0.05, demandBase: 15,
      weight: 1, stock: 50, totalSold: 25,
    })

    const json = serializeState(state)
    const restored = deserializeState(json)

    expect(restored.cash).toBe(7777)
    expect(restored.currentYear).toBe(1996)
    expect(restored.companyName).toBe('TestCo')
    expect(restored.products.length).toBe(1)
  })
})
```

- [ ] **Step 2: Run all tests**

```bash
npx vitest run
```
Expected: All tests PASS

- [ ] **Step 3: Commit**

```bash
git add tests/
git commit -m "test: add integration test — 10-turn game loop and save/load round-trip"
```

---

### Task 16: Final Polish & Verification

- [ ] **Step 1: Run dev server and play-test**

```bash
npm run dev
```

Open http://localhost:5173. Play through:
1. Click "New Game", name your company
2. Add a product from the catalog
3. Start a marketing campaign
4. Hire a warehouse worker
5. Click "End Week" 5 times
6. Check Finance panel for revenue
7. Verify events fire when reaching 1995+ (click End Week more)

- [ ] **Step 2: Run full test suite**

```bash
npx vitest run
```
Expected: All tests PASS

- [ ] **Step 3: Build for production**

```bash
npm run build
```
Expected: No errors, output in `dist/`

- [ ] **Step 4: Final commit**

```bash
git add -A
git commit -m "feat: Phase 1 complete — playable Era 1 with React + TypeScript"
```

{% endraw %}
