const { describe, it, expect } = require('./harness')
const {
  createGameState,
  serializeState,
  deserializeState,
  processTick,
  initializeCompetitors,
  processCompetitorTick,
  createEventState,
  checkForEvents,
  scriptedEventsEra1,
  randomEventsEra1,
  NUM_COMPETITORS_ERA1,
} = require('./harness').game

describe('Full Game Loop', () => {
  it('runs 10 turns without errors', () => {
    const state = createGameState()
    initializeCompetitors(state)
    const eventState = createEventState(scriptedEventsEra1, randomEventsEra1)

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
      id: 'books',
      name: 'Books',
      category: 'books',
      buyCost: 3,
      sellPrice: 8.99,
      baseSellPrice: 8.99,
      storageCostPerUnit: 0.05,
      demandBase: 15,
      weight: 1,
      stock: 50,
      totalSold: 25,
    })

    const json = serializeState(state)
    const restored = deserializeState(json)

    expect(restored.cash).toBe(7777)
    expect(restored.currentYear).toBe(1996)
    expect(restored.companyName).toBe('TestCo')
    expect(restored.products.length).toBe(1)
  })
})
