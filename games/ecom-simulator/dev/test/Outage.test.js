const { describe, it, expect } = require('./harness')
const { processTick, createGameState, applyEffects, OUTAGE_SATISFACTION_DROP } = require('./harness').game

// FB-02 website downtime consequences (Plan 08-02).
// Covers: processTick short-circuit when websiteDown is set, satisfaction
// decrement, auto-recovery, campaign/salary/storage costs still firing,
// satisfaction-update guard on outage weeks, and the applyEffects handler
// for the new websiteOutage effect key.

function seedStoreWithStock() {
  const state = createGameState('OutageTest')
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
  // Boost traffic so counterfactual ordersLost is > 0 deterministically.
  state.brandAwareness = 0.5
  state.websiteQuality = 0.5
  state.customerSatisfaction = 0.7
  return state
}

describe('website outage — processTick behavior', () => {
  it('loses all orders for the week when websiteDown is set', () => {
    const state = seedStoreWithStock()
    state.websiteDown = true
    state.outageCause = 'Test outage cause'

    const report = processTick(state)

    expect(report.ordersReceived).toBe(0)
    expect(report.revenue).toBe(0)
    expect(report.outage).toBeDefined()
    expect(report.outage.cause).toBe('Test outage cause')
    expect(report.outage.trustDelta).toBe(-OUTAGE_SATISFACTION_DROP)
    expect(report.outage.ordersLost).toBeGreaterThan(0)
  })

  it('drops customerSatisfaction by OUTAGE_SATISFACTION_DROP during outage', () => {
    const state = seedStoreWithStock()
    state.customerSatisfaction = 0.7
    state.websiteDown = true
    state.outageCause = 'Test'

    processTick(state)

    // Expect exactly 0.7 - 0.10 = 0.60 (no normal satisfaction update applied).
    expect(state.customerSatisfaction).toBeCloseTo(0.6, 9)
  })

  it('auto-recovers on next tick — websiteDown + outageCause clear', () => {
    const state = seedStoreWithStock()
    state.websiteDown = true
    state.outageCause = 'Transient'

    processTick(state)

    expect(state.websiteDown).toBe(false)
    expect(state.outageCause).toBeUndefined()
  })

  it('still charges campaign costs during an outage week', () => {
    const state = seedStoreWithStock()
    state.websiteDown = true
    state.outageCause = 'Test'
    // Active campaign at $50/wk.
    state.campaigns.push({
      id: 'camp_test',
      channelId: 'banner',
      channelName: 'Banner Ad',
      weeklyBudget: 50,
      durationWeeks: 4,
      weeksRemaining: 4,
      impressions: 0,
      clicks: 0,
      conversions: 0,
      totalSpent: 0,
      isActive: true,
      impressionsPerWeek: 1000,
      clickRate: 0.01,
    })
    // Give the product some storage cost so we can see storage fire too.
    const beforeCash = state.cash

    const report = processTick(state)

    // Expenses must include at least the $50 campaign budget (plus storage).
    expect(report.expenses).toBeGreaterThanOrEqual(50)
    // Cash must have decreased (no revenue to offset the expenses).
    expect(state.cash).toBeLessThan(beforeCash)
    // Campaign's total spent tracking still updated.
    expect(state.campaigns[0].totalSpent).toBe(50)
    expect(state.campaigns[0].weeksRemaining).toBe(3)
  })

  it('does not apply the normal satisfaction update on an outage week', () => {
    const state = seedStoreWithStock()
    state.customerSatisfaction = 0.5
    state.websiteDown = true
    state.outageCause = 'Test'

    processTick(state)

    // If the normal satisfaction loop had run, orders.length === 0 would
    // make fulfillmentRate = 1.0 and apply SATISFACTION_GOOD_DELTA (+0.02).
    // We expect only the outage drop (-0.10): 0.5 - 0.10 = 0.40 exactly.
    expect(state.customerSatisfaction).toBeCloseTo(0.4, 9)
  })

  it('leaves websiteDown false and outage undefined on a normal tick', () => {
    const state = seedStoreWithStock()

    const report = processTick(state)

    expect(report.outage).toBeUndefined()
    expect(state.websiteDown).toBe(false)
    expect(state.outageCause).toBeUndefined()
  })
})

describe('applyEffects websiteOutage handler', () => {
  it('applyEffects websiteOutage sets websiteDown and outageCause', () => {
    const state = createGameState('ApplyEffectsTest')
    expect(state.websiteDown).toBe(false)
    expect(state.outageCause).toBeUndefined()

    applyEffects(state, { websiteOutage: { cause: 'Traffic flood attack' } })

    expect(state.websiteDown).toBe(true)
    expect(state.outageCause).toBe('Traffic flood attack')
  })

  it('applyEffects websiteOutage does not directly modify customerSatisfaction', () => {
    const state = createGameState('ApplyEffectsTest')
    state.customerSatisfaction = 0.65

    applyEffects(state, { websiteOutage: { cause: 'ISP outage' } })

    // Satisfaction drop happens in processTick, not in applyEffects — this
    // keeps the magnitude in one place and prevents double-hits if an
    // event chain somehow applies the effect twice in the same tick.
    expect(state.customerSatisfaction).toBe(0.65)
  })
})
