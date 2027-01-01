const { describe, it, expect } = require('./harness')
const { createGameState, checkForEvents, createEventState } = require('./harness').game

function makeDatedEvent(id, year, week) {
  return {
    id,
    title: `Event ${id}`,
    description: 'test',
    flavorText: 'test',
    year,
    week,
    isScripted: true,
    choices: [{ id: 'ok', text: 'OK', effects: {} }],
  }
}

describe('DatedTriggers — GameEvent optional week gate', () => {
  it('fires when year matches and week is undefined (back-compat)', () => {
    const state = createGameState()
    state.currentYear = 1995
    state.currentWeek = 10
    const eventState = createEventState([makeDatedEvent('any_week', 1995)], [])
    const events = checkForEvents(state, eventState)
    expect(events.some((e) => e.id === 'any_week')).toBe(true)
  })

  it('fires when year AND week match exactly', () => {
    const state = createGameState()
    state.currentYear = 1995
    state.currentWeek = 29
    const eventState = createEventState([makeDatedEvent('jul16', 1995, 29)], [])
    const events = checkForEvents(state, eventState)
    expect(events.some((e) => e.id === 'jul16')).toBe(true)
  })

  it('does NOT fire when week is off by one', () => {
    const state = createGameState()
    state.currentYear = 1995
    state.currentWeek = 28
    const eventState = createEventState([makeDatedEvent('jul16', 1995, 29)], [])
    const events = checkForEvents(state, eventState)
    expect(events.some((e) => e.id === 'jul16')).toBe(false)
  })

  it('does NOT fire when year is wrong even if week matches', () => {
    const state = createGameState()
    state.currentYear = 1996
    state.currentWeek = 29
    const eventState = createEventState([makeDatedEvent('jul16', 1995, 29)], [])
    const events = checkForEvents(state, eventState)
    expect(events.some((e) => e.id === 'jul16')).toBe(false)
  })

  it('fires at most once — triggeredEvents dedupe honored', () => {
    const state = createGameState()
    state.currentYear = 1995
    state.currentWeek = 29
    const eventState = createEventState([makeDatedEvent('jul16', 1995, 29)], [])
    checkForEvents(state, eventState)
    const second = checkForEvents(state, eventState)
    expect(second.some((e) => e.id === 'jul16')).toBe(false)
  })
})
