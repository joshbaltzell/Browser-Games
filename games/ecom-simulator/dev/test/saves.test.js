const { describe, it, beforeEach, afterEach, assert, storage, game, vi } = require('./harness')
const { useGameStore, createBlankSession, listSaves, readSaveText, makeSaveText, getSession, SAVED_FIELDS } =
  game

const store = () => useGameStore.getState()
// What a reopened game must match. JSON has no `undefined`, so compare as JSON.
const saved = () =>
  JSON.parse(JSON.stringify(Object.fromEntries(SAVED_FIELDS.map((f) => [f, getSession()[f]]))))

function playWeek() {
  store().endTurn()
  while (store().pendingEvents.length > 0) store().dismissEvent()
}

function closeAndReopen(slot = 'slot_1') {
  useGameStore.setState(createBlankSession())
  assert.equal(store().loadSavedGame(slot), true)
}

describe('saves', () => {
  beforeEach(() => {
    storage.items.clear()
    storage.full = false
    useGameStore.setState(createBlankSession())
  })
  afterEach(() => vi.restoreAllMocks())

  it('brings back everything, including the inbox', () => {
    store().newGame('Book Barn')
    store().addProduct(game.productsEra1[0], 20)
    for (let i = 0; i < 57; i++) playWeek() // into 1995, when Yahoo! writes
    const before = saved()
    assert.ok(before.emails.length > 1)
    assert.ok(
      before.emails.some((e) => e.chainId),
      'has an email waiting for a reply',
    )
    closeAndReopen()
    assert.deepEqual(saved(), before)
    assert.equal(store().unreadCount, before.emails.filter((e) => !e.read).length)
  })

  it('reopens with a news event still waiting, and finishes the week once', () => {
    store().newGame('Book Barn')
    vi.spyOn(Math, 'random').mockReturnValue(0.001)
    store().endTurn()
    assert.ok(store().pendingEvents.length > 0)
    store().saveCurrentGame()
    closeAndReopen()
    assert.ok(store().pendingEvents.length > 0)
    while (store().pendingEvents.length > 0) store().dismissEvent()
    assert.equal(store().gameState.turnNumber, 1)
    assert.ok(store().lastReport.events.length > 0)
  })

  it('never gives two people the same id after reopening', () => {
    store().newGame('Book Barn')
    const role = { role: 'warehouse', salaryWeekly: 1, baseEffectiveness: 0.5 }
    store().hireEmployee(role)
    store().hireEmployee(role)
    store().saveCurrentGame()
    closeAndReopen()
    store().hireEmployee(role)
    assert.equal(new Set(store().gameState.employees.map((e) => e.id)).size, 3)
  })

  it('keeps each business in its own slot and carries nothing over', () => {
    store().newGame('First')
    store().markPostRead('some-post')
    playWeek()
    store().exitToMenu()
    store().newGame('Second')
    assert.deepEqual(store().readPostIds, [])
    store().exitToMenu()
    assert.deepEqual(
      listSaves().map((s) => [s.slot, s.companyName]),
      [
        ['slot_1', 'First'],
        ['slot_2', 'Second'],
      ],
    )
  })

  it('keeps playing and warns when the browser refuses to save', () => {
    store().newGame('Book Barn')
    storage.full = true
    playWeek()
    assert.equal(store().gameState.turnNumber, 1)
    assert.equal(store().saveFailed, true)
    storage.full = false
    playWeek()
    assert.equal(store().saveFailed, false)
  })

  it('shows the game over screen when a business goes bankrupt, also after reopening', () => {
    store().newGame('Doomed')
    store().gameState.cash = -50
    // While an investor's offer is open, the game does not count as lost.
    store().gameState.fundingRounds = game.fundingRoundsEra1.map((r) => ({ roundId: r.id }))
    playWeek()
    assert.equal(store().isGameActive, true)
    assert.equal(store().showGameOver, true)
    closeAndReopen()
    assert.equal(store().showGameOver, true)
    store().dismissGameOver()
    assert.equal(store().isGameActive, false)
    assert.equal(listSaves()[0].bankrupt, true)
  })

  it('refuses damaged files and lists a damaged save instead of hiding it', () => {
    for (const text of [
      '',
      'nope',
      '{}',
      'null',
      '{"app":"ecom-simulator","version":2,"session":{"gameState":{}}}',
    ]) {
      assert.equal(readSaveText(text), null)
    }
    storage.setItem('dotcom_save_slot_1', 'garbage')
    assert.deepEqual(listSaves(), [{ slot: 'slot_1', damaged: true }])
    store().newGame('Safe')
    assert.equal(storage.getItem('dotcom_save_slot_1'), 'garbage')
    assert.equal(store().saveSlot, 'slot_2')
  })

  it('stays small after six years of busy trading', () => {
    store().newGame('Megastore')
    const state = store().gameState
    store().addProduct(game.productsEra1[0], 1)
    Object.assign(state, { websiteQuality: 1, brandAwareness: 1, customerSatisfaction: 1 })
    state.websiteFeatures.push('secure_checkout', 'shopping_cart', 'product_pages')
    for (let i = 0; i < 10; i++)
      store().hireEmployee({ role: 'warehouse', salaryWeekly: 1, baseEffectiveness: 1 })
    store().startCampaign('ads', 'Ads', 1, 400, 4000, 0.02, 1)
    for (let i = 0; i < 6 * 52; i++) {
      store().gameState.products[0].stock = 100000
      store().gameState.cash = 1e6
      playWeek()
    }
    const size = makeSaveText(getSession()).length
    assert.ok(
      store().gameState.totalOrdersFulfilled > 2500,
      `only ${store().gameState.totalOrdersFulfilled} orders`,
    )
    assert.ok(size < 400000, `save is ${size} characters`)
    console.log(`orders ${store().gameState.totalOrdersFulfilled}, save size ${size}`)
  })

  it('opens a save made before newer fields existed', () => {
    store().newGame('Old Barn')
    const record = JSON.parse(storage.items.get('dotcom_save_slot_1'))
    record.session.gameState.acceptedDebt = undefined
    record.session.gameState.goalReachedTurn = undefined
    storage.items.set('dotcom_save_slot_1', JSON.stringify(record))
    closeAndReopen()
    assert.equal(store().gameState.acceptedDebt, null)
    assert.equal(store().gameState.goalReachedTurn, null)
  })

  it('survives an absurd price, and repairs a save that already broke', () => {
    store().newGame('Big Numbers')
    store().addProduct(game.productsEra1[0], 1)
    const id = game.productsEra1[0].id
    store().adjustPrice(id, 1e308)
    assert.ok(Number.isFinite(store().gameState.products[0].sellPrice))
    store().saveCurrentGame()
    closeAndReopen()
    assert.equal(store().gameState.products[0].sellPrice, game.HIGHEST_PRICE)

    const record = JSON.parse(storage.items.get('dotcom_save_slot_1'))
    record.session.gameState.products[0].sellPrice = null
    storage.items.set('dotcom_save_slot_1', JSON.stringify(record))
    closeAndReopen()
    assert.equal(store().gameState.products[0].sellPrice, game.productsEra1[0].baseSellPrice)
  })
})
