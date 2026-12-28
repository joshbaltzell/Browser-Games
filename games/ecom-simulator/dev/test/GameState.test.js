const { describe, it, expect } = require('./harness')
const {
  createGameState,
  recordRevenue,
  recordExpense,
  resetWeeklyTotals,
  advanceWeek,
  getMonthlyRevenue,
  serializeState,
  deserializeState,
  migrateV1,
  STARTING_CASH,
  STARTING_YEAR,
  STARTING_WEEK,
} = require('./harness').game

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

describe('GameState — Phase 9 fields (bobIconUnlocked, chainStates)', () => {
  it('createGameState initializes bobIconUnlocked to false', () => {
    const s = createGameState()
    expect(s.bobIconUnlocked).toBe(false)
  })

  it('createGameState initializes chainStates to empty object', () => {
    const s = createGameState()
    expect(s.chainStates).toEqual({})
  })

  it('migrateV1 defaults bobIconUnlocked to false for legacy saves', () => {
    const migrated = migrateV1({})
    expect(migrated.bobIconUnlocked).toBe(false)
  })

  it('migrateV1 defaults chainStates to {} for legacy saves', () => {
    const migrated = migrateV1({})
    expect(migrated.chainStates).toEqual({})
  })

  it('migrateV1 preserves existing bobIconUnlocked=true', () => {
    const migrated = migrateV1({ bobIconUnlocked: true })
    expect(migrated.bobIconUnlocked).toBe(true)
  })

  it('migrateV1 preserves existing chainStates', () => {
    const migrated = migrateV1({ chainStates: { yahoo_submission: { stage: 'submitted-once' } } })
    expect(migrated.chainStates.yahoo_submission).toEqual({ stage: 'submitted-once' })
  })

  it('migrateV1 rejects non-boolean bobIconUnlocked and defaults to false', () => {
    const migrated = migrateV1({ bobIconUnlocked: 'yes' })
    expect(migrated.bobIconUnlocked).toBe(false)
  })

  it('migrateV1 rejects array chainStates and defaults to {}', () => {
    const migrated = migrateV1({ chainStates: [] })
    expect(migrated.chainStates).toEqual({})
  })
})

describe('constants — Phase 9 Y2K costs', () => {
  it('Y2K_CONSULTANT_COST_NOW equals 50000', async () => {
    const { Y2K_CONSULTANT_COST_NOW } = require('./harness').game
    expect(Y2K_CONSULTANT_COST_NOW).toBe(50000)
  })

  it('Y2K_CONSULTANT_COST_LATER equals 150000', async () => {
    const { Y2K_CONSULTANT_COST_LATER } = require('./harness').game
    expect(Y2K_CONSULTANT_COST_LATER).toBe(150000)
  })
})
