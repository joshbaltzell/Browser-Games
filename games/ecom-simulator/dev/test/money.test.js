const { describe, it, beforeEach, afterEach, assert, game, vi, storage } = require('./harness')
const { useGameStore, createBlankSession, productsEra1, scriptedEventsEra1, randomEventsEra1 } = game

const store = () => useGameStore.getState()
const state = () => store().gameState
const book = productsEra1.find((p) => p.id === 'books_general')

function buyersAt(price) {
  const s = game.createGameState()
  s.products.push({ ...book, sellPrice: price, baseSellPrice: 10, stock: 10000, salesHistory: [] })
  return game.generateOrders(s, 10000, 0.05).length
}

describe('money', () => {
  beforeEach(() => {
    storage.items.clear()
    useGameStore.setState(createBlankSession())
    store().newGame('Test')
    store().dismissWelcome()
  })
  afterEach(() => vi.restoreAllMocks())

  it('charges for stock once, when it is bought', () => {
    const before = state().cash
    store().addProduct(book, 20)
    assert.equal(state().cash, before - 20 * book.buyCost)
    const product = state().products[0]
    const report = { productSales: {}, costOfGoods: 0 }
    const cash = state().cash
    const { id, sellPrice, buyCost, weight } = product
    game.fulfillOrders(state(), [{ productId: id, sellPrice, buyCost, weight }], report)
    assert.ok(Math.abs(state().cash - (cash + sellPrice - weight * game.SHIPPING_PER_POUND)) < 1e-9)
  })

  it('every change in cash is in the books', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5)
    const start = state().cash
    store().addProduct(book, 50)
    store().purchaseUpgrade('product_pages', 200, 0.1, 2)
    for (let i = 0; i < 20; i++) {
      store().endTurn()
      while (store().pendingEvents.length > 0) store().dismissEvent()
    }
    const s = state()
    assert.ok(Math.abs(s.cash - (start + s.totalRevenue - s.totalExpenses)) < 0.01)
  })

  it('loses buyers as the price rises, with no limit', () => {
    const [half, usual, dear, silly] = [5, 10, 15, 500].map(buyersAt)
    assert.ok(half > usual && usual > dear && dear > 0)
    assert.equal(silly, 0)
  })

  it('makes the usual price a better earner than a very low or high one', () => {
    const profitAt = (price) => buyersAt(price) * game.getUnitProfit({ ...book, sellPrice: price })
    assert.ok(profitAt(10) > profitAt(6))
    assert.ok(profitAt(10) > profitAt(20))
  })

  it('offers ways out instead of leaving the player stuck in debt', () => {
    store().addProduct(book, 20)
    state().cash = -300
    assert.deepEqual(game.getWaysOut(state()), ['investor', 'clearance', 'keepGoing'])
    useGameStore.setState({ showOutOfMoney: true })
    store().takeWayOut('clearance')
    assert.equal(state().cash, -300 + (20 * book.buyCost) / 2)
    assert.equal(store().showOutOfMoney, true)
    store().takeWayOut('investor')
    assert.ok(state().cash > 0)
    assert.equal(store().showOutOfMoney, false)
  })

  it('ends the game when there is nothing left to try', () => {
    state().cash = -300
    state().fundingRounds = game.fundingRoundsEra1.map((r) => ({ roundId: r.id }))
    assert.equal(game.isBankrupt(state()), true)
  })

  it('asks about debt once, then again only if it gets much worse', () => {
    store().addProduct(book, 20)
    state().cash = -300
    useGameStore.setState({ showOutOfMoney: true })
    store().takeWayOut('keepGoing')
    assert.equal(game.shouldAskAboutMoney(state()), false)
    state().cash = -1400
    assert.equal(game.shouldAskAboutMoney(state()), true)
  })

  it('cannot end a week behind an open window', () => {
    const turn = state().turnNumber
    useGameStore.setState({ showOutOfMoney: true })
    store().requestEndTurn()
    assert.equal(state().turnNumber, turn)
  })

  it('stops an ad and its bill', () => {
    store().startCampaign('newspaper_classifieds', 'Paper', 25, 4, 500, 0.01, 25)
    store().stopCampaign(state().campaigns[0].id)
    assert.equal(state().campaigns[0].isActive, false)
  })
})

describe('the calendar', () => {
  it('switches to Windows 95 in August 1995, not January', () => {
    const s = game.createGameState()
    s.currentYear = 1995
    s.currentWeek = 33
    assert.equal(game.hasWindows95(s), false)
    s.currentWeek = 34
    assert.equal(game.hasWindows95(s), true)
  })

  it('has a date for every scripted event', () => {
    for (const event of scriptedEventsEra1) assert.ok(event.year && event.week, event.id)
  })

  it('only offers seasonal events in season, for things you sell', () => {
    const rush = randomEventsEra1.find((e) => e.title === 'Holiday Book Rush!')
    const s = game.createGameState()
    s.products.push({ category: 'books' })
    s.currentWeek = 20
    assert.equal(game.eventPrerequisitesMet(s, rush), false)
    s.currentWeek = 48
    assert.equal(game.eventPrerequisitesMet(s, rush), true)
    s.products = []
    assert.equal(game.eventPrerequisitesMet(s, rush), false)
  })
})
