const { describe, it, beforeEach, assert, storage, game } = require('./harness')
const { useGameStore, createBlankSession, planWeek, createGameState, productsEra1 } = game

const add = (days, field) => days.reduce((sum, day) => sum + day[field], 0)

describe('the week playing out', () => {
  beforeEach(() => {
    storage.items.clear()
    useGameStore.setState(createBlankSession())
  })

  it('adds up to the report', () => {
    const state = createGameState()
    state.products = productsEra1.slice(0, 2).map((p) => ({ ...p }))
    const [a, b] = state.products
    for (let turn = 1; turn < 50; turn++) {
      state.turnNumber = turn
      const report = { traffic: turn * 7.3, productSales: { [a.id]: turn, [b.id]: 3 } }
      const days = planWeek(report, state)
      assert.equal(days.length, 7)
      assert.equal(add(days, 'visitors'), Math.round(report.traffic))
      assert.equal(add(days, 'units'), turn + 3)
      assert.ok(Math.abs(add(days, 'sales') - (turn * a.sellPrice + 3 * b.sellPrice)) < 0.01)
      assert.ok(days.every((day) => day.visitors >= 0))
    }
  })

  it('shows no visitors when the website is down', () => {
    const days = planWeek({ traffic: 90, productSales: {}, outage: {} }, createGameState())
    assert.equal(add(days, 'visitors'), 0)
  })

  it('plays before the report, unless switched off', () => {
    const store = () => useGameStore.getState()
    store().newGame('Test')
    store().dismissWelcome()
    game.finalizeTurn(useGameStore.getState, useGameStore.setState)
    assert.equal(store().showWeekPlay, true)
    store().finishWeekPlay()
    assert.equal(store().showTurnSummary, true)
    store().dismissTurnSummary()
    store().togglePlayWeeks()
    game.finalizeTurn(useGameStore.getState, useGameStore.setState)
    assert.equal(store().showWeekPlay, false)
  })
})
