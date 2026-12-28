const { describe, it, beforeEach, assert, storage, game } = require('./harness')
const {
  useGameStore,
  createBlankSession,
  advanceTutorial,
  nextTutorialStep,
  getTutorialTarget,
  isTutorialLocked,
  readSaveText,
} = game

const store = () => useGameStore.getState()
const step = () => store().tutorialStep

function playWeek() {
  store().endTurn()
  while (store().pendingEvents.length > 0) store().dismissEvent()
}

function start() {
  store().newGame('Book Barn')
  store().dismissWelcome({ tutorial: true })
}

function followSteps(product) {
  store().addProduct(product, 20)
  nextTutorialStep() // "Price looks good"
  const ad = game.channelsEra1.find((c) => c.id === 'newspaper_classifieds')
  store().startCampaign(
    ad.id,
    ad.name,
    ad.costPerWeek,
    4,
    ad.baseImpressions,
    ad.baseClickRate,
    ad.costPerWeek,
  )
  const pages = game.techUpgradesEra1.find((u) => u.id === 'product_pages')
  store().purchaseUpgrade(pages.id, pages.cost, pages.qualityBoost, pages.devWeeks)
}

useGameStore.subscribe(advanceTutorial)

describe('tutorial', () => {
  beforeEach(() => {
    storage.items.clear()
    useGameStore.setState(createBlankSession())
  })

  it('leads to a first sale within four weeks, whatever product is picked', () => {
    for (const product of game.productsEra1) {
      for (let run = 0; run < 30; run++) {
        storage.items.clear()
        start()
        followSteps(product)
        assert.equal(step(), 'endWeek')
        let weeks = 0
        while (step() !== 'done' && weeks < 10) {
          playWeek()
          weeks++
        }
        assert.ok(weeks <= 4, `${product.name} took ${weeks} weeks`)
      }
    }
  })

  it('points at the screen to open, then at the button on it', () => {
    start()
    assert.equal(getTutorialTarget(store()), 'catalog')
    store().addProduct(game.productsEra1[0], 20)
    assert.equal(getTutorialTarget(store()), 'price')
    nextTutorialStep()
    assert.equal(getTutorialTarget(store()), 'nav-marketing')
    store().setPanel('marketing')
    assert.equal(getTutorialTarget(store()), 'newspaper_classifieds')
  })

  it('does not count free Word of Mouth as the ad', () => {
    start()
    store().addProduct(game.productsEra1[0], 20)
    nextTutorialStep()
    store().startCampaign('word_of_mouth', 'Word of Mouth', 0, 4, 20, 0.15, 0)
    assert.equal(step(), 'advertise')
  })

  it('can be skipped, and picks up where it left off after reopening', () => {
    store().newGame('Expert')
    store().dismissWelcome()
    assert.equal(step(), null)
    start()
    store().addProduct(game.productsEra1[0], 20)
    store().saveCurrentGame()
    assert.equal(
      readSaveText(storage.getItem(`dotcom_save_${store().saveSlot}`)).session.tutorialStep,
      'price',
    )
  })

  it('locks the other controls until the first sale, then lets go', () => {
    start()
    assert.equal(isTutorialLocked(store()), true)
    followSteps(game.productsEra1[0])
    while (step() !== 'done') playWeek()
    assert.equal(isTutorialLocked(store()), false)
  })

  it('unlocks if the first sale never comes, so nobody gets stuck', () => {
    start()
    followSteps(game.productsEra1[0])
    store().adjustPrice(game.productsEra1[0].id, 9999)
    for (let i = 0; i < 3; i++) playWeek()
    assert.equal(isTutorialLocked(store()), true)
    playWeek()
    assert.equal(step(), 'firstSale')
    assert.equal(isTutorialLocked(store()), false)
  })

  it('unlocks when skipped', () => {
    start()
    game.skipTutorial()
    assert.equal(isTutorialLocked(store()), false)
  })
})
