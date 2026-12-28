const { describe, it, expect, vi, beforeEach, afterEach } = require('./harness')
const { useGameStore, createBlankSession } = require('./harness').game

// 08-04 gap-closure — regression suite for FB-02 outage timing and FB-03
// top channel ranking. Drives the Zustand store end-to-end.
//
// FB-02 before: endTurn ran processTick THEN checkForEvents, so an outage
// event's websiteDown flag landed on the NEXT week's tick.
// FB-02 after:  endTurn runs checkForEvents FIRST, defers processTick
// until the player resolves the modal, then finalizeTurn runs the tick
// with websiteDown already set so orders short-circuit in the SAME week.
//
// FB-03 before: campaign.clicks was always 0, so topChannelName always
// returned '(none)' at year-end.
// FB-03 after:  calculateTraffic accumulates campaign.clicks per tick, so
// the year-end payload ranks by real campaign activity.

describe('event timing order (08-04 FB-02 fix)', () => {
  beforeEach(() => {
    useGameStore.setState(createBlankSession())
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('outage event is applied in the SAME week it fires', () => {
    useGameStore.getState().newGame('OutageTimingTest')
    const state = useGameStore.getState().gameState

    // Seed products + stock so orders would normally generate
    state.cash = 10000
    state.products.push({
      id: 'books',
      name: 'Books',
      category: 'books',
      buyCost: 3,
      sellPrice: 8.99,
      baseSellPrice: 8.99,
      storageCostPerUnit: 0.05,
      demandBase: 15,
      weight: 1,
      stock: 100,
      totalSold: 0,
      salesHistory: [],
    })
    state.brandAwareness = 0.5
    state.websiteQuality = 0.5
    state.customerSatisfaction = 0.7
    const satisfactionBefore = state.customerSatisfaction

    // Replace randomEvents with a single deterministic outage so whichever
    // event fires is ours. The choice's effect sets websiteDown via
    // applyEffects → processTick picks it up on the deferred tick.
    const outageEvent = {
      id: 'test_outage_event',
      title: 'Outage!',
      year: 0,
      isScripted: false,
      description: 'Test outage',
      flavorText: '',
      choices: [
        {
          id: 'accept',
          text: 'Accept',
          effects: { websiteOutage: { cause: 'Integration test outage' } },
        },
      ],
    }
    useGameStore.getState().eventState.randomEvents = [outageEvent]
    useGameStore.getState().eventState.scriptedEvents = []

    // Force Math.random low enough to pass RANDOM_EVENT_CHANCE (0.08)
    // consistently. Use a stub that returns 0.001 so both the chance roll
    // and the shuffle land deterministically.
    vi.spyOn(Math, 'random').mockReturnValue(0.001)

    const weekBefore = state.currentWeek
    useGameStore.getState().endTurn()

    // After endTurn with events queued, pendingEvents is populated but
    // processTick has NOT run — tick is deferred.
    const mid = useGameStore.getState()
    expect(mid.pendingEvents.length).toBeGreaterThan(0)
    expect(mid.pendingEvents[0].id).toBe('test_outage_event')
    expect(mid.gameState.currentWeek).toBe(weekBefore)

    // Pick the outage choice — this applies websiteOutage effect and then
    // runs finalizeTurn, which calls processTick with websiteDown set.
    useGameStore.getState().makeEventChoice('test_outage_event', 'accept')

    const after = useGameStore.getState()

    // Tick has now run: currentWeek advanced by exactly 1.
    expect(after.gameState.currentWeek).toBe(weekBefore + 1)

    // The report shows the outage block — orders short-circuited THIS week.
    expect(after.lastReport).not.toBeNull()
    expect(after.lastReport.outage).toBeDefined()
    expect(after.lastReport.outage.cause).toBe('Integration test outage')
    expect(after.lastReport.ordersReceived).toBe(0)
    expect(after.lastReport.revenue).toBe(0)

    // Satisfaction dropped by the outage (same week, not next).
    expect(after.gameState.customerSatisfaction).toBeLessThan(satisfactionBefore)

    // websiteDown auto-recovered after the tick (D-05 single-week hit).
    expect(after.gameState.websiteDown).toBe(false)
  })

  it('top channel ranks by cumulative campaign clicks after a full year', () => {
    useGameStore.getState().newGame('TopChannelTest')
    const state = useGameStore.getState().gameState

    // Give the player plenty of runway and seed a Word of Mouth campaign
    // that will run for the full year.
    state.cash = 100000
    state.campaigns.push({
      id: 'camp_wom',
      channelId: 'wom',
      channelName: 'Word of Mouth',
      weeklyBudget: 50,
      durationWeeks: 60,
      weeksRemaining: 60,
      impressions: 0,
      clicks: 0,
      conversions: 0,
      totalSpent: 0,
      isActive: true,
      impressionsPerWeek: 500,
      clickRate: 0.02,
    })

    // Fast-forward 52 weeks. endTurn now defers on events, so drain
    // pendingEvents after each call.
    for (let i = 0; i < 52; i++) {
      useGameStore.getState().endTurn()
      while (useGameStore.getState().pendingEvents.length > 0) {
        useGameStore.getState().dismissEvent()
      }
    }

    const store = useGameStore.getState()
    // Year rollover happened — payload is populated.
    expect(store.yearEndPayload).not.toBeNull()
    expect(store.yearEndPayload.topChannelName).toBe('Word of Mouth')
    expect(store.yearEndPayload.topChannelClicks).toBeGreaterThan(0)

    // Engine state cross-check: the campaign's clicks match what the
    // payload reports.
    expect(store.gameState.campaigns[0].clicks).toBeGreaterThan(0)
  })
})
