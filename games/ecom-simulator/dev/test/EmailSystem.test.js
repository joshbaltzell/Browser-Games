const { describe, it, expect } = require('./harness')
const { checkForNewEmails, createEmailState, createGameState } = require('./harness').game

// Note: we cannot mutate the exported `mentorEmailTemplates` const directly.
// These tests exercise the real template set and check behavior of one
// known non-date email (welcome) to confirm the switch still routes
// non-date triggers correctly, then verify date-trigger behavior via
// the real templates added in Plan 09-02 (FLAV-02/03/01) once they exist.
// For this plan (foundation only), we verify the structural signal:
// calling checkForNewEmails for a year/week where no date template matches
// never throws, and the welcome email still fires at turn 0.

describe('EmailSystem — case "date" branch exists and does not break existing triggers', () => {
  it('welcome email still fires at turn 0 (non-date trigger regression check)', () => {
    const state = createGameState()
    const emailState = createEmailState()
    const emails = checkForNewEmails(state, emailState)
    expect(emails.some((e) => e.id === 'welcome')).toBe(true)
  })

  it('checkForNewEmails does not throw for arbitrary year/week', () => {
    const state = createGameState()
    state.currentYear = 1995
    state.currentWeek = 34
    const emailState = createEmailState()
    expect(() => checkForNewEmails(state, emailState)).not.toThrow()
  })
})

describe('EmailSystem — FLAV-02/03 dated emails', () => {
  it('win95_launch fires in week 34 of 1995', async () => {
    const { createEmailState, checkForNewEmails } = require('./harness').game
    const { createGameState } = require('./harness').game
    const state = createGameState()
    state.currentYear = 1995
    state.currentWeek = 34
    const emailState = createEmailState()
    const emails = checkForNewEmails(state, emailState)
    expect(emails.some((e) => e.id === 'win95_launch')).toBe(true)
  })

  it('win95_launch does NOT fire in week 33 of 1995', async () => {
    const { createEmailState, checkForNewEmails } = require('./harness').game
    const { createGameState } = require('./harness').game
    const state = createGameState()
    state.currentYear = 1995
    state.currentWeek = 33
    const emailState = createEmailState()
    const emails = checkForNewEmails(state, emailState)
    expect(emails.some((e) => e.id === 'win95_launch')).toBe(false)
  })

  it('win95_launch does NOT fire in week 34 of 1996', async () => {
    const { createEmailState, checkForNewEmails } = require('./harness').game
    const { createGameState } = require('./harness').game
    const state = createGameState()
    state.currentYear = 1996
    state.currentWeek = 34
    const emailState = createEmailState()
    const emails = checkForNewEmails(state, emailState)
    expect(emails.some((e) => e.id === 'win95_launch')).toBe(false)
  })

  it('amazon_opens fires in week 29 of 1995', async () => {
    const { createEmailState, checkForNewEmails } = require('./harness').game
    const { createGameState } = require('./harness').game
    const state = createGameState()
    state.currentYear = 1995
    state.currentWeek = 29
    const emailState = createEmailState()
    const emails = checkForNewEmails(state, emailState)
    expect(emails.some((e) => e.id === 'amazon_opens')).toBe(true)
  })

  it('amazon_opens does NOT fire in week 28 of 1995', async () => {
    const { createEmailState, checkForNewEmails } = require('./harness').game
    const { createGameState } = require('./harness').game
    const state = createGameState()
    state.currentYear = 1995
    state.currentWeek = 28
    const emailState = createEmailState()
    const emails = checkForNewEmails(state, emailState)
    expect(emails.some((e) => e.id === 'amazon_opens')).toBe(false)
  })

  it('neither FLAV email fires at the default 1994-week-1 start', async () => {
    const { createEmailState, checkForNewEmails } = require('./harness').game
    const { createGameState } = require('./harness').game
    const state = createGameState()
    const emailState = createEmailState()
    const emails = checkForNewEmails(state, emailState)
    expect(emails.some((e) => e.id === 'win95_launch')).toBe(false)
    expect(emails.some((e) => e.id === 'amazon_opens')).toBe(false)
  })
})

describe('EmailSystem — FLAV-01 Bob discontinuation', () => {
  it('bob_discontinuation fires at year 1996 week 12', async () => {
    const { createEmailState, checkForNewEmails } = require('./harness').game
    const { createGameState } = require('./harness').game
    const state = createGameState()
    state.currentYear = 1996
    state.currentWeek = 12
    const emailState = createEmailState()
    const emails = checkForNewEmails(state, emailState)
    expect(emails.some((e) => e.id === 'bob_discontinuation')).toBe(true)
  })

  it('bob_discontinuation does NOT fire at 1996 week 11', async () => {
    const { createEmailState, checkForNewEmails } = require('./harness').game
    const { createGameState } = require('./harness').game
    const state = createGameState()
    state.currentYear = 1996
    state.currentWeek = 11
    const emailState = createEmailState()
    const emails = checkForNewEmails(state, emailState)
    expect(emails.some((e) => e.id === 'bob_discontinuation')).toBe(false)
  })

  it('bob_discontinuation does NOT fire in 1995 week 12', async () => {
    const { createEmailState, checkForNewEmails } = require('./harness').game
    const { createGameState } = require('./harness').game
    const state = createGameState()
    state.currentYear = 1995
    state.currentWeek = 12
    const emailState = createEmailState()
    const emails = checkForNewEmails(state, emailState)
    expect(emails.some((e) => e.id === 'bob_discontinuation')).toBe(false)
  })
})
