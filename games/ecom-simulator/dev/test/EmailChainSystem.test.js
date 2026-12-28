const { describe, it, expect } = require('./harness')
const {
  createGameState,
  initChains,
  tickChains,
  applyChainChoice,
  getChoicesForChainEmail,
  Y2K_CONSULTANT_COST_NOW,
  Y2K_CONSULTANT_COST_LATER,
} = require('./harness').game

describe('EmailChainSystem — Yahoo (FLAV-06)', () => {
  it('seeds at week 4 of 1995 and emits the initial submission email', () => {
    const state = createGameState()
    state.currentYear = 1995
    state.currentWeek = 4
    state.turnNumber = 1
    const chainStates = {}
    const emails = initChains(state, chainStates)
    expect(emails.length).toBeGreaterThanOrEqual(1)
    expect(emails.some((e) => e.subject.includes('Yahoo!'))).toBe(true)
    expect(chainStates.yahoo_submission).toBeDefined()
  })

  it('emits a reminder 4 weeks after seeding', () => {
    const state = createGameState()
    state.currentYear = 1995
    state.currentWeek = 4
    state.turnNumber = 1
    const chainStates = {}
    initChains(state, chainStates)
    // Advance 4 turns — same year, week 8, turnNumber=5
    state.currentWeek = 8
    state.turnNumber = 5
    const emails = tickChains(state, chainStates)
    expect(emails.some((e) => e.subject.includes('still pending'))).toBe(true)
  })

  it('does NOT emit at 3 weeks after seeding (cadence=4)', () => {
    const state = createGameState()
    state.currentYear = 1995
    state.currentWeek = 4
    state.turnNumber = 1
    const chainStates = {}
    initChains(state, chainStates)
    state.currentWeek = 7
    state.turnNumber = 4
    const emails = tickChains(state, chainStates)
    expect(emails.some((e) => e.subject.includes('still pending'))).toBe(false)
  })

  it('submit_again choice advances to duplicate branch', () => {
    const state = createGameState()
    state.currentYear = 1995
    state.currentWeek = 4
    state.turnNumber = 1
    const chainStates = {}
    initChains(state, chainStates)
    const result = applyChainChoice(state, chainStates, 'yahoo_submission', 'submit_again')
    expect(result).not.toBeNull()
    expect(result?.subject.toLowerCase()).toContain('duplicate')
    expect(chainStates.yahoo_submission.stage.startsWith('duplicate')).toBe(true)
  })
})

describe('EmailChainSystem — Y2K (FLAV-07)', () => {
  function seedY2K() {
    const state = createGameState()
    state.cash = 500000
    state.currentYear = 1999
    state.currentWeek = 3
    state.turnNumber = 261 // 5 years × 52 + 1
    const chainStates = {}
    const emails = initChains(state, chainStates)
    return { state, chainStates, emails }
  }

  it('seeds at week 3 of 1999 with cold_call email', () => {
    const { emails, chainStates } = seedY2K()
    expect(emails.some((e) => e.subject.includes('Y2K'))).toBe(true)
    expect(chainStates.y2k_consultant).toBeDefined()
  })

  it('pay_now deducts $50,000 and transitions to paid', () => {
    const { state, chainStates } = seedY2K()
    const startCash = state.cash
    applyChainChoice(state, chainStates, 'y2k_consultant', 'pay_now')
    expect(state.cash).toBe(startCash - Y2K_CONSULTANT_COST_NOW)
    expect(chainStates.y2k_consultant.stage).toBe('paid')
  })

  it('pay_later does NOT deduct immediately', () => {
    const { state, chainStates } = seedY2K()
    const startCash = state.cash
    applyChainChoice(state, chainStates, 'y2k_consultant', 'pay_later')
    expect(state.cash).toBe(startCash)
    expect(chainStates.y2k_consultant.stage.startsWith('deferred')).toBe(true)
  })

  it('deferred path auto-deducts $150,000 at week 40 of 1999', () => {
    const { state, chainStates } = seedY2K()
    applyChainChoice(state, chainStates, 'y2k_consultant', 'pay_later')
    const startCash = state.cash
    state.currentYear = 1999
    state.currentWeek = 40
    state.turnNumber = 298
    const emails = tickChains(state, chainStates)
    expect(state.cash).toBe(startCash - Y2K_CONSULTANT_COST_LATER)
    expect(emails.some((e) => e.subject.toLowerCase().includes('invoice'))).toBe(true)
    expect(chainStates.y2k_consultant.stage).toBe('paid')
  })

  it('ignore path fires escalation every 2 weeks with increasingly dire copy', () => {
    const { state, chainStates } = seedY2K()
    applyChainChoice(state, chainStates, 'y2k_consultant', 'ignore')
    const stage0 = chainStates.y2k_consultant.stage
    expect(stage0.startsWith('ignoring')).toBe(true)

    // +2 weeks → escalation_1 ("planes will fall from the sky")
    state.currentWeek = 5
    state.turnNumber = 263
    const e1 = tickChains(state, chainStates)
    expect(e1.some((e) => e.body.toLowerCase().includes('planes will fall'))).toBe(true)

    // +2 more weeks → escalation_2 ("ATMs")
    state.currentWeek = 7
    state.turnNumber = 265
    const e2 = tickChains(state, chainStates)
    expect(e2.some((e) => e.body.toLowerCase().includes('atm'))).toBe(true)
  })

  it('Jan 1 2000 reply fires for every terminal path', () => {
    const { state, chainStates } = seedY2K()
    applyChainChoice(state, chainStates, 'y2k_consultant', 'pay_now')
    // Advance to year 2000 week 1
    state.currentYear = 2000
    state.currentWeek = 1
    state.turnNumber = 365
    const emails = tickChains(state, chainStates)
    expect(emails.some((e) => e.body.includes('Well, that was uneventful.'))).toBe(true)
    expect(chainStates.y2k_consultant.stage).toBe('resolved')
  })

  it('Pay Now is rejected when cash is insufficient', () => {
    const { state, chainStates } = seedY2K()
    state.cash = 100 // way below $50,000
    const startCash = state.cash
    applyChainChoice(state, chainStates, 'y2k_consultant', 'pay_now')
    expect(state.cash).toBe(startCash) // no change
    // stage must NOT be 'paid' — guard rejected the choice
    expect(chainStates.y2k_consultant.stage).not.toBe('paid')
  })
})

describe('EmailChainSystem — getChoicesForChainEmail', () => {
  it('returns choices for a known chain email id', () => {
    const choices = getChoicesForChainEmail('y2k_consultant_cold_call_t261')
    expect(choices.length).toBe(3)
    expect(choices.some((c) => c.id === 'pay_now')).toBe(true)
    expect(choices.some((c) => c.id === 'pay_later')).toBe(true)
    expect(choices.some((c) => c.id === 'ignore')).toBe(true)
  })

  it('returns empty array for an unknown email id', () => {
    expect(getChoicesForChainEmail('random_email_id_12345')).toEqual([])
  })
})
