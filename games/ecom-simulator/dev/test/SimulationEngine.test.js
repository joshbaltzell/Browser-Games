const { describe, it, expect } = require('./harness')
const { processTick, createGameState, STARTING_YEAR } = require('./harness').game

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
      id: 'e1',
      name: 'Test',
      role: 'warehouse',
      salaryWeekly: 300,
      effectiveness: 0.6,
      hiredTurn: 0,
      isManager: false,
      managesDepartment: '',
    })
    const startingCash = state.cash
    processTick(state)
    expect(state.cash).toBeLessThan(startingCash)
  })

  it('generates orders when products have stock', () => {
    const state = createGameState()
    state.products.push({
      id: 'books',
      name: 'Books',
      category: 'books',
      buyCost: 3,
      sellPrice: 8.99,
      baseSellPrice: 8.99,
      storageCostPerUnit: 0.05,
      demandBase: 15,
      weight: 1,
      stock: 100,
      totalSold: 0,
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

describe('traffic and trust visibility', () => {
  function makeStateWithProduct() {
    const state = createGameState()
    state.products.push({
      id: 'books',
      name: 'Books',
      category: 'books',
      buyCost: 3,
      sellPrice: 8.99,
      baseSellPrice: 8.99,
      storageCostPerUnit: 0.05,
      demandBase: 15,
      weight: 1,
      stock: 100,
      totalSold: 0,
      salesHistory: [],
    })
    state.brandAwareness = 0.5
    state.websiteQuality = 0.5
    return state
  }

  it('processTick returns traffic > 0 given base organic traffic', () => {
    const state = makeStateWithProduct()
    const report = processTick(state)
    expect(report.traffic).toBeGreaterThan(0)
  })

  it('processTick returns trustScore between 0 and 1', () => {
    const state = makeStateWithProduct()
    const report = processTick(state)
    expect(report.trustScore).toBeGreaterThanOrEqual(0)
    expect(report.trustScore).toBeLessThanOrEqual(1)
  })

  it('processTick returns conversionRate between 0 and 1', () => {
    const state = makeStateWithProduct()
    const report = processTick(state)
    expect(report.conversionRate).toBeGreaterThanOrEqual(0)
    expect(report.conversionRate).toBeLessThanOrEqual(1)
  })

  it('traffic is greater than BASE_ORGANIC_TRAFFIC when campaigns are active', () => {
    const state = makeStateWithProduct()
    state.campaigns.push({
      id: 'c1',
      channelId: 'banner_ads',
      channelName: 'Banner Ads',
      weeklyBudget: 100,
      durationWeeks: 4,
      weeksRemaining: 4,
      impressions: 0,
      clicks: 0,
      conversions: 0,
      totalSpent: 0,
      isActive: true,
      impressionsPerWeek: 5000,
      clickRate: 0.01,
    })
    const report = processTick(state)
    // With active campaign adding 50 clicks/week, traffic should exceed base
    const baseState = makeStateWithProduct()
    const baseReport = processTick(baseState)
    expect(report.traffic).toBeGreaterThan(baseReport.traffic)
  })
})

describe('turn diagnostics', () => {
  it('returns structured turn events and a no-products bottleneck', () => {
    const state = createGameState()
    const report = processTick(state)
    expect(report.turnEvents.length).toBeGreaterThan(0)
    expect(report.bottleneck?.type).toBe('no_products')
    expect(report.bottleneck?.actionPanel).toBe('operations')
    expect(report.turnEvents.some((e) => e.id.startsWith('no-sales-'))).toBe(true)
  })

  it('identifies fulfillment capacity as the top bottleneck when demand exceeds packing capacity', () => {
    const state = createGameState()
    state.products.push({
      id: 'books',
      name: 'Books',
      category: 'books',
      buyCost: 3,
      sellPrice: 8.99,
      baseSellPrice: 8.99,
      storageCostPerUnit: 0.05,
      demandBase: 15,
      weight: 1,
      stock: 1000,
      totalSold: 0,
      salesHistory: [],
    })
    state.brandAwareness = 1
    state.websiteQuality = 1
    state.customerSatisfaction = 1
    state.websiteFeatures.push('product_pages', 'shopping_cart', 'search_bar', 'secure_checkout')
    state.campaigns.push({
      id: 'c1',
      channelId: 'banner_ads',
      channelName: 'Banner Ads',
      weeklyBudget: 100,
      durationWeeks: 4,
      weeksRemaining: 4,
      impressions: 0,
      clicks: 0,
      conversions: 0,
      totalSpent: 0,
      isActive: true,
      impressionsPerWeek: 5000,
      clickRate: 0.2,
    })

    const report = processTick(state)
    expect(report.ordersFailed).toBeGreaterThan(0)
    expect(report.bottleneck?.type).toBe('fulfillment_capacity')
    expect(report.turnEvents.some((e) => e.type === 'fulfillment' && e.severity === 'bad')).toBe(true)
  })
})
