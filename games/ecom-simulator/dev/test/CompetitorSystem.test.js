const { describe, it, expect } = require('./harness')
const {
  initializeCompetitors,
  recalculateMarketShare,
  getAdCostModifier,
  createGameState,
  NUM_COMPETITORS_ERA1,
} = require('./harness').game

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
