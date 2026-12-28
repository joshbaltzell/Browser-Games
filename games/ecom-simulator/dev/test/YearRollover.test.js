const { describe, it, expect } = require('./harness')
const { processTick, createGameState } = require('./harness').game

// FB-03 year-end report card (Plan 08-03). Locks in the engine-side flag:
// processTick sets report.yearRolledOver = true iff advanceWeek rolled
// state.currentYear forward during this tick. Everything else (payload
// computation, overlay rendering) lives in the store + React layer.

describe('processTick — yearRolledOver flag', () => {
  it('sets yearRolledOver: false on a normal week', () => {
    const state = createGameState('RolloverTest')
    const report = processTick(state)

    expect(report.yearRolledOver).toBe(false)
    // Sanity: week advanced but year didn't.
    expect(state.currentYear).toBe(1994)
    expect(state.currentWeek).toBe(2)
  })

  it('sets yearRolledOver: true when currentWeek rolls from 52 to 1', () => {
    const state = createGameState('RolloverTest')
    state.currentWeek = 52
    state.currentYear = 1994

    const report = processTick(state)

    expect(report.yearRolledOver).toBe(true)
    expect(state.currentYear).toBe(1995)
    expect(state.currentWeek).toBe(1)
  })

  it('sets yearRolledOver: false when currentWeek rolls from 5 to 6', () => {
    const state = createGameState('RolloverTest')
    state.currentWeek = 5
    state.currentYear = 1994

    const report = processTick(state)

    expect(report.yearRolledOver).toBe(false)
    expect(state.currentYear).toBe(1994)
    expect(state.currentWeek).toBe(6)
  })

  it('sets yearRolledOver: true on consecutive year boundaries — flag is not sticky', () => {
    const state = createGameState('RolloverTest')
    state.currentWeek = 52
    state.currentYear = 1995

    const first = processTick(state)
    expect(first.yearRolledOver).toBe(true)
    expect(state.currentYear).toBe(1996)
    expect(state.currentWeek).toBe(1)

    // A normal week right after rollover should reset the flag.
    const normal = processTick(state)
    expect(normal.yearRolledOver).toBe(false)

    // Jump forward to week 52 of 1996 and roll again.
    state.currentWeek = 52
    const second = processTick(state)
    expect(second.yearRolledOver).toBe(true)
    expect(state.currentYear).toBe(1997)
    expect(state.currentWeek).toBe(1)
  })
})

// FB-03 gap-closure (Plan 08-04): campaign.clicks was declared and initialized
// but never written to, so the year-end Top Channel ranking always returned
// "(none)". calculateTraffic now persists per-campaign cumulative clicks as
// it computes weekly traffic; these are the same values that feed into the
// traffic total, so the field is self-consistent.
describe('calculateTraffic — campaign.clicks accumulation (08-04 FB-03 fix)', () => {
  it('accumulates campaign.clicks across ticks for year-end ranking', () => {
    const state = createGameState('ClicksTest')
    state.campaigns.push({
      id: 'c1',
      channelId: 'wom',
      channelName: 'Word of Mouth',
      weeklyBudget: 0,
      durationWeeks: 10,
      weeksRemaining: 10,
      impressions: 0,
      clicks: 0,
      conversions: 0,
      totalSpent: 0,
      isActive: true,
      impressionsPerWeek: 1000,
      clickRate: 0.01,
    })

    processTick(state)
    const afterOne = state.campaigns[0].clicks
    expect(afterOne).toBeGreaterThan(0)

    processTick(state)
    const afterTwo = state.campaigns[0].clicks
    expect(afterTwo).toBeGreaterThan(afterOne)
  })

  it('does not accumulate clicks on inactive campaigns', () => {
    const state = createGameState('InactiveClicksTest')
    state.campaigns.push({
      id: 'c_inactive',
      channelId: 'wom',
      channelName: 'Word of Mouth',
      weeklyBudget: 0,
      durationWeeks: 10,
      weeksRemaining: 0,
      impressions: 0,
      clicks: 0,
      conversions: 0,
      totalSpent: 0,
      isActive: false,
      impressionsPerWeek: 1000,
      clickRate: 0.01,
    })

    processTick(state)
    expect(state.campaigns[0].clicks).toBe(0)
  })
})
