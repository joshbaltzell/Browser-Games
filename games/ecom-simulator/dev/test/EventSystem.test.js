const { describe, it, expect } = require('./harness')
const {
  checkForEvents,
  applyEffects,
  createEventState,
  createGameState,
  STARTING_CASH,
  scriptedEventsEra1,
  randomEventsEra1,
} = require('./harness').game

describe('EventSystem', () => {
  it('fires scripted event at its real date', () => {
    const state = createGameState()
    const eventState = createEventState(scriptedEventsEra1, randomEventsEra1)
    state.currentYear = 1995
    state.currentWeek = 28
    expect(checkForEvents(state, eventState).some((e) => e.id === 'amazon_launches')).toBe(false)
    state.currentWeek = 29
    const events = checkForEvents(state, eventState)
    expect(events.some((e) => e.id === 'amazon_launches')).toBe(true)
  })

  it('scripted event only fires once', () => {
    const state = createGameState()
    const eventState = createEventState(scriptedEventsEra1, randomEventsEra1)
    state.currentYear = 1995
    state.currentWeek = 29
    checkForEvents(state, eventState)
    const events2 = checkForEvents(state, eventState)
    expect(events2.some((e) => e.id === 'amazon_launches')).toBe(false)
  })

  it('applies cash and brandAwareness effects', () => {
    const state = createGameState()
    applyEffects(state, { cash: -50, brandAwareness: 0.05 })
    expect(state.cash).toBe(STARTING_CASH - 50)
    expect(state.brandAwareness).toBe(0.05)
  })

  it('random events can fire', () => {
    const state = createGameState()
    const eventState = createEventState(scriptedEventsEra1, randomEventsEra1)
    let anyFired = false
    for (let i = 0; i < 200; i++) {
      const events = checkForEvents(state, eventState)
      if (events.length > 0) {
        anyFired = true
        break
      }
    }
    expect(anyFired).toBe(true)
  })
})

describe('POLISH-03 — event prerequisites', () => {
  it('employee_quits never fires when state.employees is empty', () => {
    const state = createGameState()
    expect(state.employees.length).toBe(0)
    const onlyQuits = randomEventsEra1.filter((e) => e.id === 'employee_quits')
    expect(onlyQuits.length).toBe(1)
    const eventState = createEventState([], onlyQuits)
    for (let i = 0; i < 500; i++) {
      const events = checkForEvents(state, eventState)
      expect(events.some((e) => e.id === 'employee_quits')).toBe(false)
    }
  })

  it('employee_quits is eligible when at least one employee exists', () => {
    const state = createGameState()
    state.currentYear = 1995
    state.employees.push({
      id: 'e1',
      name: 'Test',
      role: 'warehouse',
      salaryWeekly: 300,
      effectiveness: 0.5,
      hiredTurn: 0,
      isManager: false,
      managesDepartment: '',
    })
    const onlyQuits = randomEventsEra1.filter((e) => e.id === 'employee_quits')
    const eventState = createEventState([], onlyQuits)
    let fired = false
    for (let i = 0; i < 500; i++) {
      const events = checkForEvents(state, eventState)
      if (events.some((e) => e.id === 'employee_quits')) {
        fired = true
        break
      }
    }
    expect(fired).toBe(true)
  })
})
