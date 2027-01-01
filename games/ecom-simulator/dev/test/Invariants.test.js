const { describe, it, expect } = require('./harness')
const {
  processTick,
  getMarketSize,
  createGameState,
  recordRevenue,
  recordExpense,
  STARTING_CASH,
  WEEKS_PER_YEAR,
  STARTING_YEAR,
  STARTING_WEEK,
} = require('./harness').game

// Engine invariants — properties that should hold across any sequence
// of valid operations. These are cheap to check and protect the load-
// bearing simulation math from accidental regressions.

describe('Engine invariants', () => {
  describe('record helpers preserve cash bookkeeping', () => {
    it('recordRevenue adds to cash, weeklyRevenue, totalRevenue, and revenueHistory', () => {
      const state = createGameState()
      const startCash = state.cash
      const startTotal = state.totalRevenue
      const startWeekly = state.weeklyRevenue
      const startHist = state.revenueHistory.length
      recordRevenue(state, 123, 'test')
      expect(state.cash).toBe(startCash + 123)
      expect(state.totalRevenue).toBe(startTotal + 123)
      expect(state.weeklyRevenue).toBe(startWeekly + 123)
      expect(state.revenueHistory.length).toBe(startHist + 1)
      expect(state.revenueHistory[startHist]).toMatchObject({ amount: 123, source: 'test' })
    })

    it('recordExpense subtracts from cash and accumulates totals', () => {
      const state = createGameState()
      const startCash = state.cash
      recordExpense(state, 50, 'rent')
      expect(state.cash).toBe(startCash - 50)
      expect(state.totalExpenses).toBe(50)
      expect(state.weeklyExpenses).toBe(50)
      expect(state.expenseHistory[0]).toMatchObject({ amount: 50, source: 'rent' })
    })

    it('cash equals STARTING_CASH + sum(revenueHistory) - sum(expenseHistory) when only record* helpers are used', () => {
      const state = createGameState()
      recordRevenue(state, 100, 'a')
      recordExpense(state, 30, 'b')
      recordRevenue(state, 250, 'c')
      recordExpense(state, 200, 'd')
      const revSum = state.revenueHistory.reduce((s, r) => s + r.amount, 0)
      const expSum = state.expenseHistory.reduce((s, e) => s + e.amount, 0)
      expect(state.cash).toBe(STARTING_CASH + revSum - expSum)
    })
  })

  describe('time advances monotonically', () => {
    it('turnNumber is strictly increasing across ticks', () => {
      const state = createGameState()
      const seen = []
      for (let i = 0; i < 10; i++) {
        processTick(state)
        seen.push(state.turnNumber)
      }
      for (let i = 1; i < seen.length; i++) {
        expect(seen[i]).toBeGreaterThan(seen[i - 1])
      }
    })

    it('week stays within 1..52 across a full year', () => {
      const state = createGameState()
      expect(state.currentWeek).toBe(STARTING_WEEK)
      expect(state.currentYear).toBe(STARTING_YEAR)
      for (let i = 0; i < WEEKS_PER_YEAR * 2; i++) {
        processTick(state)
        expect(state.currentWeek).toBeGreaterThanOrEqual(1)
        expect(state.currentWeek).toBeLessThanOrEqual(WEEKS_PER_YEAR)
      }
    })

    it('year rolls forward exactly once after WEEKS_PER_YEAR ticks from week 1', () => {
      const state = createGameState()
      const startYear = state.currentYear
      for (let i = 0; i < WEEKS_PER_YEAR; i++) processTick(state)
      expect(state.currentYear).toBe(startYear + 1)
      expect(state.currentWeek).toBe(1)
    })
  })

  describe('inventory invariants', () => {
    it('product stock never goes below zero through normal ticks', () => {
      const state = createGameState()
      // Seed a product. Simulate 30 weeks of organic demand at default
      // settings — orders should drain stock but never go negative.
      state.products.push({
        id: 'p1',
        name: 'Test Widget',
        cost: 5,
        sellPrice: 20,
        stock: 100,
        category: 'Books',
        totalSold: 0,
      })
      for (let i = 0; i < 30; i++) {
        processTick(state)
        for (const p of state.products) {
          expect(p.stock).toBeGreaterThanOrEqual(0)
        }
      }
    })
  })

  describe('campaign reach separation', () => {
    it('estimateTraffic is a pure read (does not mutate campaign clicks)', async () => {
      const { estimateTraffic } = require('./harness').game
      const state = createGameState()
      state.campaigns.push({
        id: 'c1',
        channelId: 'banner_ads',
        name: 'Test',
        cost: 100,
        weeksRemaining: 4,
        isActive: true,
        impressionsPerWeek: 100,
        clickRate: 0.05,
        clicks: 0,
      })
      const before = state.campaigns[0].clicks
      const t1 = estimateTraffic(state)
      const t2 = estimateTraffic(state)
      expect(t1).toBe(t2)
      expect(state.campaigns[0].clicks).toBe(before)
    })

    it('processTick records campaign clicks exactly once per tick', () => {
      const state = createGameState()
      state.currentYear = 2000 // the market stops growing here, so each week is alike
      state.campaigns.push({
        id: 'c1',
        channelId: 'banner_ads',
        name: 'Test',
        cost: 100,
        weeksRemaining: 4,
        isActive: true,
        impressionsPerWeek: 100,
        clickRate: 0.05,
        clicks: 0,
      })
      const expectedPerTick = 100 * 0.05 * getMarketSize(state) // no marketers → multiplier 1
      processTick(state)
      expect(state.campaigns[0].clicks).toBeCloseTo(expectedPerTick, 5)
      processTick(state)
      expect(state.campaigns[0].clicks).toBeCloseTo(expectedPerTick * 2, 5)
    })
  })
})
