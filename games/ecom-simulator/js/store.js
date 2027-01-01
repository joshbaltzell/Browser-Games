/*
 * store.js - the current business and everything a player can do to it.
 *
 *   useGameStore((s) => s.something)     read a value inside a screen
 *   useGameStore.getState().endTurn()    do something
 */

function createStore(init) {
  let state
  const listeners = []
  const get = () => state
  const set = (changes) => {
    state = { ...state, ...changes }
    for (const listener of listeners) listener(state)
    redraw()
  }
  const use = (pick) => pick(state)
  use.getState = get
  use.setState = set
  use.subscribe = (listener) => listeners.push(listener)
  state = init(set, get)
  return use
}

// FB-03: compute the year-end report card payload after advanceWeek has
// rolled currentYear forward. Called from endTurn when
// report.yearRolledOver is true. Kept in the store layer (not the
// engine) so the engine stays framework-agnostic.
function buildYearEndPayload(state) {
  // State has already had advanceWeek called on it, so currentYear is
  // the NEW year; the year that just ended is currentYear - 1.
  const yearEnded = state.currentYear - 1

  // Annual totals: last 52 turns (turnNumber has also been advanced).
  const cutoffTurn = state.turnNumber - WEEKS_PER_YEAR
  const annualRevenue = state.revenueHistory
    .filter((e) => e.turn >= cutoffTurn)
    .reduce((sum, e) => sum + e.amount, 0)
  const annualExpenses = state.expenseHistory
    .filter((e) => e.turn >= cutoffTurn)
    .reduce((sum, e) => sum + e.amount, 0)

  // Annual orders: delta against last year's snapshot. First year shows
  // all-time orders (acceptable — snapshot defaults to 0).
  const annualOrders = state.totalOrdersFulfilled - (state.lastYearOrdersSnapshot ?? 0)

  // Top-performing channel: highest total clicks across all campaigns
  // ever run. Campaigns don't carry per-year click history in v1.1, so
  // this is an all-time leader (accepted simplification per plan).
  let topChannelName = '(none)'
  let topChannelClicks = 0
  for (const c of state.campaigns) {
    if (c.clicks > topChannelClicks) {
      topChannelClicks = c.clicks
      topChannelName = c.channelName
    }
  }

  return {
    year: yearEnded,
    annualRevenue,
    annualExpenses,
    annualOrders,
    topChannelName,
    topChannelClicks,
    flashback: getFlashbackForYear(yearEnded),
  }
}

const FIRST_NAMES = ['Alex', 'Sam', 'Jordan', 'Casey', 'Morgan', 'Taylor', 'Riley', 'Quinn', 'Avery', 'Jamie']
const LAST_NAMES = ['Smith', 'Johnson', 'Chen', 'Patel', 'Garcia', 'Kim', 'Brown', 'Wilson', 'Lee', 'Davis']

function randomName() {
  return (
    FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)] +
    ' ' +
    LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)]
  )
}

// Counts up from the highest number in use, so two people never share an id
// after a saved game is reopened.
function nextEmployeeId(employees) {
  const numbers = employees.map((e) => parseInt(e.id.slice(4), 10) || 0)
  return `emp_${Math.max(0, ...numbers) + 1}`
}

function getVolumeDiscount(quantity) {
  for (const tier of VOLUME_DISCOUNT_TIERS) {
    if (quantity >= tier.minQty) return tier.discount
  }
  return 0
}

// finalizeTurn runs processTick and all post-tick logic (competitor tick,
// bankruptcy, goal check, email polling, era transition, year-end payload,
// save). Called directly from endTurn when no events fire, or deferred from
// makeEventChoice / dismissEvent when pendingEvents drains.
function finalizeTurn(get, set) {
  const { gameState, emailState, emails, tickEvents } = get()
  if (!gameState) {
    set({ isProcessing: false })
    return
  }

  const report = processTick(gameState)
  const compActions = processCompetitorTick(gameState)
  report.competitorActions = compActions

  // Attach the events that fired at the start of this tick so TurnSummary
  // can display them alongside the report even though the modals already
  // resolved.
  report.events = tickEvents

  if (gameState.goalReachedTurn === null && getMonthlyRevenue(gameState) >= ERA1_REVENUE_TARGET) {
    report.goalReached = true
    gameState.goalReachedTurn = gameState.turnNumber
  }

  if (gameState.cash >= 0) gameState.acceptedDebt = null

  // Check for new mentor emails after the tick
  const newEmails = checkForNewEmails(gameState, emailState, report.ordersFailed)

  // V13-FB-04: the Bob desktop icon appears when Bob LAUNCHED (March 1995)
  // and is removed when it was DISCONTINUED (March 1996). Retires the
  // earlier D-12 decision (icon persists for rest of game) — the historical
  // inversion was jarring once players noticed it.
  if (newEmails.some((e) => e.id === 'bob_launch')) {
    gameState.bobIconUnlocked = true
  }
  if (newEmails.some((e) => e.id === 'bob_discontinuation')) {
    gameState.bobIconUnlocked = false
  }

  // Phase 9: seed any chain whose trigger date arrived this tick,
  // then advance any active chain cadence (Yahoo reminders, Y2K
  // escalation, deferred invoice, Jan 2000 reply).
  const seededEmails = initChains(gameState, gameState.chainStates)
  const tickedEmails = tickChains(gameState, gameState.chainStates)

  const updatedInbox = [...emails, ...newEmails, ...seededEmails, ...tickedEmails]
  const unreadCount = updatedInbox.filter((e) => !e.read).length
  const hasNewEmails = newEmails.length > 0 || seededEmails.length > 0 || tickedEmails.length > 0

  // Era boundary detection (FUN-04)
  const { triggeredTransitions } = get()
  let transitionLabel = ''
  for (const t of ERA_TRANSITIONS) {
    if (hasReached(gameState, t) && !triggeredTransitions.includes(t.label)) {
      transitionLabel = t.label
      break
    }
  }

  // Year-end report card (FB-03): processTick.advanceWeek has already
  // incremented currentYear; build the payload for the year that just
  // ended and freeze the snapshot for next year's delta calc.
  let yearEndPayload = null
  if (report.yearRolledOver) {
    yearEndPayload = buildYearEndPayload(gameState)
    gameState.lastYearOrdersSnapshot = gameState.totalOrdersFulfilled
  }

  set({
    gameState: { ...gameState },
    emailState: { ...emailState },
    emails: updatedInbox,
    unreadCount,
    lastReport: report,
    showGameOver: report.bankrupt,
    showOutOfMoney: !report.bankrupt && shouldAskAboutMoney(gameState),
    pendingEvents: [],
    tickEvents: [],
    showTurnSummary: true, // waits behind the week playing out
    showWeekPlay: get().playWeeks,
    pendingEmailNotification: hasNewEmails,
    showWindowsTransition: transitionLabel !== '',
    pendingTransitionLabel: transitionLabel,
    triggeredTransitions:
      transitionLabel !== '' ? [...triggeredTransitions, transitionLabel] : triggeredTransitions,
    showYearEnd: yearEndPayload !== null,
    yearEndPayload,
    isProcessing: false,
  })
  get().saveCurrentGame({ notice: true })
}

// True while a window is waiting for an answer, so a stray key press can't end
// another week behind it.
function isBusy(session) {
  return (
    session.pendingEvents.length > 0 ||
    session.showTurnSummary ||
    session.showOutOfMoney ||
    session.showYearEnd ||
    session.showWindowsTransition ||
    session.showWelcome ||
    session.showGameOver
  )
}

// A fresh sheet: used before the first game and between games, so nothing leaks
// from one business into the next.
function createBlankSession() {
  return {
    saveSlot: null, // which slot this business saves to; null means it is not saved
    saveFailed: false,
    saveNotice: 0, // goes up by one each time the "Saved" message should show
    gameState: null,
    eventState: null,
    emailState: createEmailState(),
    emails: [],
    unreadCount: 0,
    showEmailClient: false,
    showNewsReader: false,
    showWebsitePreview: false,
    readPostIds: [],
    isGameActive: false,
    currentPanel: 'operations',
    lastReport: null,
    pendingEvents: [],
    // Events that fired at the start of the week being finished, kept so the
    // week summary can list them once the player has answered.
    tickEvents: [],
    showTurnSummary: false,
    showNoMarketingWarning: false,
    showWelcome: false,
    playWeeks: true, // play out each week before its report
    showWeekPlay: false,
    tutorialStep: null, // id of the current step in tutorial.js, or null
    showGameOver: false,
    showOutOfMoney: false,
    showMinesweeper: false,
    foundBugIds: [],
    activeBugs: [],
    pendingEmailNotification: false,
    isProcessing: false,
    showWindowsTransition: false,
    pendingTransitionLabel: '',
    triggeredTransitions: [],
    showYearEnd: false,
    yearEndPayload: null,
    showRoverOverlay: false,
  }
}

const useGameStore = createStore((set, get) => ({
  ...createBlankSession(),

  dismissYearEnd: () => set({ showYearEnd: false, yearEndPayload: null }),
  showRover: () => set({ showRoverOverlay: true }),
  dismissRover: () => set({ showRoverOverlay: false }),

  requestEndTurn: () => {
    const { gameState } = get()
    if (!gameState || isBusy(get())) return
    const hasActiveCampaigns = gameState.campaigns.some((c) => c.isActive)
    if (!hasActiveCampaigns) {
      set({ showNoMarketingWarning: true })
    } else {
      get().endTurn()
    }
  },

  confirmEndTurn: () => {
    set({ showNoMarketingWarning: false })
    get().endTurn()
  },

  cancelEndTurn: () => set({ showNoMarketingWarning: false }),

  dismissWelcome: ({ tutorial = false } = {}) =>
    set({ showWelcome: false, tutorialStep: tutorial ? TUTORIAL_STEPS[0].id : null }),
  dismissGameOver: () => get().exitToMenu(),
  dismissEmailNotification: () => set({ pendingEmailNotification: false }),
  dismissWindowsTransition: () => {
    set({ showWindowsTransition: false, pendingTransitionLabel: '' })
  },

  newGame: (companyName) => {
    const saveSlot = findFreeSlot()
    const state = createGameState(companyName)
    initializeCompetitors(state)
    const eventState = createEventState(scriptedEventsEra1, randomEventsEra1)
    const emailState = createEmailState()

    // Send welcome email immediately
    const welcomeEmails = checkForNewEmails(state, emailState)
    const unreadCount = welcomeEmails.length

    set({
      ...createBlankSession(),
      saveSlot,
      // With no slot the game still runs, and the player is warned.
      saveFailed: !saveSlot,
      gameState: state,
      eventState,
      emailState,
      emails: welcomeEmails,
      unreadCount,
      isGameActive: true,
      showWelcome: true,
    })
    get().saveCurrentGame()
  },

  // For trying out later years. Not saved.
  startTestGame: (year) => {
    const state = createGameState('Test Store')
    state.currentYear = Math.max(ERA1_START_YEAR, Math.min(ERA1_END_YEAR, year))
    state.currentWeek = 1
    initializeCompetitors(state)
    const eventState = createEventState(scriptedEventsEra1, randomEventsEra1)
    const emailState = createEmailState()
    set({ ...createBlankSession(), gameState: state, eventState, emailState, isGameActive: true })
  },

  loadSavedGame: (slot) => {
    const save = readSaveText(readSlot(slot) || '')
    if (!save) return false
    const { eventCooldowns, sentEmailIds, ...session } = save.session
    const eventState = createEventState(scriptedEventsEra1, randomEventsEra1)
    eventState.randomCooldowns = eventCooldowns || {}
    set({
      ...createBlankSession(),
      ...session,
      eventState,
      emailState: { sentEmailIds, inbox: [] },
      unreadCount: session.emails.filter((e) => !e.read).length,
      saveSlot: slot,
      isGameActive: true,
    })
    return true
  },

  endTurn: () => {
    const { gameState, eventState, pendingEvents } = get()
    if (!gameState || !eventState || pendingEvents.length > 0) return

    set({ isProcessing: true })

    // 08-04 FB-02 fix: check events BEFORE processTick so their effects
    // (especially websiteOutage setting websiteDown) apply to the week
    // that is about to be simulated, not the week after.
    // Surprises wait until the tutorial has led to a first sale.
    const events = isTutorialLocked(get()) ? [] : checkForEvents(gameState, eventState)

    if (events.length > 0) {
      // Defer the tick until all player choices resolve. finalizeTurn runs
      // from makeEventChoice / dismissEvent once pendingEvents drains. We
      // stash the events so TurnSummary can display them alongside the
      // report that gets built after the tick.
      set({
        tickEvents: events,
        gameState: { ...gameState },
        eventState: { ...eventState },
        pendingEvents: events,
        showTurnSummary: false,
        isProcessing: false,
      })
      return
    }

    // No events: run the week immediately.
    finalizeTurn(get, set)
  },

  makeEventChoice: (eventId, choiceId) => {
    const { gameState, eventState, pendingEvents } = get()
    if (!gameState || !eventState) return
    applyChoice(gameState, eventState, eventId, choiceId)
    const remaining = pendingEvents.slice(1)
    if (remaining.length === 0) {
      // Last event resolved — now run the deferred tick with all effects
      // applied (FB-02 outage timing fix). finalizeTurn issues its own set.
      set({
        gameState: { ...gameState },
        pendingEvents: [],
        isProcessing: true,
      })
      finalizeTurn(get, set)
    } else {
      set({
        gameState: { ...gameState },
        pendingEvents: remaining,
      })
    }
  },

  advanceChain: (chainId, choiceId) => {
    const { gameState, emails } = get()
    if (!gameState) return
    const replyEmail = applyChainChoice(gameState, gameState.chainStates, chainId, choiceId)
    const updatedInbox = replyEmail ? [...emails, replyEmail] : emails
    set({
      gameState: { ...gameState },
      emails: updatedInbox,
      unreadCount: updatedInbox.filter((e) => !e.read).length,
    })
  },

  dismissEvent: () => {
    const { pendingEvents } = get()
    const remaining = pendingEvents.slice(1)
    if (remaining.length === 0) {
      set({ pendingEvents: [], isProcessing: true })
      finalizeTurn(get, set)
    } else {
      set({ pendingEvents: remaining })
    }
  },

  dismissTurnSummary: () => set({ showTurnSummary: false, showWeekPlay: false }),
  finishWeekPlay: () => set({ showWeekPlay: false }),
  togglePlayWeeks: () => set({ playWeeks: !get().playWeeks }),

  setPanel: (panel) => set({ currentPanel: panel }),

  markEmailRead: (emailId) => {
    const { emails } = get()
    const updated = emails.map((e) => (e.id === emailId ? { ...e, read: true } : e))
    set({ emails: updated, unreadCount: updated.filter((e) => !e.read).length })
  },

  toggleEmailClient: () => {
    const { showEmailClient } = get()
    set({ showEmailClient: !showEmailClient })
  },

  toggleNewsReader: () => {
    const { showNewsReader } = get()
    set({ showNewsReader: !showNewsReader })
  },

  toggleWebsitePreview: () => {
    const { showWebsitePreview } = get()
    const opening = !showWebsitePreview
    set({ showWebsitePreview: opening })
    if (opening) get().generateActiveBugs()
  },

  toggleMinesweeper: () => set({ showMinesweeper: !get().showMinesweeper }),

  markPostRead: (postId) => {
    const { readPostIds } = get()
    if (!readPostIds.includes(postId)) {
      set({ readPostIds: [...readPostIds, postId] })
    }
  },

  reportBug: (bugId) => {
    const { gameState, foundBugIds } = get()
    if (!gameState || foundBugIds.includes(bugId)) return
    const updatedIds = [...foundBugIds, bugId]
    gameState.customerSatisfaction = Math.min(1, (gameState.customerSatisfaction ?? 0.5) + 0.02)
    set({
      foundBugIds: updatedIds,
      gameState: { ...gameState },
    })
  },

  generateActiveBugs: () => {
    const { foundBugIds } = get()
    const available = websiteBugs.filter((b) => {
      if (foundBugIds.includes(b.id)) {
        return Math.random() < b.returnChance
      }
      return true
    })
    const count = Math.floor(Math.random() * 4) // 0, 1, 2, or 3
    const shuffled = available.sort(() => Math.random() - 0.5)
    set({ activeBugs: shuffled.slice(0, count).map((b) => b.id) })
  },

  addProduct: (productData, initialStock) => {
    const { gameState } = get()
    if (!gameState) return
    const cost = productData.buyCost * initialStock
    if (gameState.cash < cost) return
    recordPurchase(gameState, cost, 'stock')
    gameState.products.push({
      ...productData,
      baseSellPrice: productData.baseSellPrice ?? productData.sellPrice,
      stock: initialStock,
      totalSold: 0,
      salesHistory: [],
    })
    set({ gameState: { ...gameState } })
  },

  adjustPrice: (productId, newPrice) => {
    const { gameState } = get()
    if (!gameState) return
    const product = gameState.products.find((p) => p.id === productId)
    if (!product) return
    product.sellPrice = Math.max(0, Math.min(HIGHEST_PRICE, Math.round(newPrice * 100) / 100))
    set({ gameState: { ...gameState } })
  },

  restockProduct: (productId, quantity) => {
    const { gameState } = get()
    if (!gameState) return
    const product = gameState.products.find((p) => p.id === productId)
    if (!product) return
    const discount = getVolumeDiscount(quantity)
    const cost = Math.round(product.buyCost * quantity * (1 - discount) * 100) / 100
    if (gameState.cash < cost) return
    recordPurchase(gameState, cost, 'stock')
    product.stock += quantity
    set({ gameState: { ...gameState } })
  },

  hireEmployee: (roleData) => {
    const { gameState } = get()
    if (!gameState || gameState.employees.length >= MAX_STAFF_ERA1 || gameState.cash < 0) return
    gameState.employees.push({
      id: nextEmployeeId(gameState.employees),
      name: randomName(),
      role: roleData.role,
      salaryWeekly: roleData.salaryWeekly,
      effectiveness: roleData.baseEffectiveness,
      hiredTurn: gameState.turnNumber,
      isManager: false,
      managesDepartment: '',
    })
    set({ gameState: { ...gameState } })
  },

  fireEmployee: (employeeId) => {
    const { gameState } = get()
    if (!gameState) return
    gameState.employees = gameState.employees.filter((e) => e.id !== employeeId)
    set({ gameState: { ...gameState } })
  },

  startCampaign: (
    channelId,
    channelName,
    weeklyBudget,
    durationWeeks,
    baseImpressions,
    baseClickRate,
    costPerWeek,
  ) => {
    const { gameState } = get()
    if (!gameState || (weeklyBudget > 0 && gameState.cash < 0)) return

    // Enforce per-channel campaign cap
    const activeSameChannel = gameState.campaigns.filter(
      (c) => c.channelId === channelId && c.isActive,
    ).length
    if (activeSameChannel >= MAX_CAMPAIGNS_PER_CHANNEL) return // silently reject

    const impressionsPerWeek =
      costPerWeek > 0 ? Math.floor(baseImpressions * (weeklyBudget / costPerWeek)) : baseImpressions
    gameState.campaigns.push({
      id: `camp_${channelId}_${gameState.campaigns.length + 1}`,
      channelId,
      channelName,
      weeklyBudget,
      durationWeeks,
      weeksRemaining: durationWeeks,
      impressions: 0,
      clicks: 0,
      conversions: 0,
      totalSpent: 0,
      isActive: true,
      impressionsPerWeek,
      clickRate: baseClickRate,
    })
    set({ gameState: { ...gameState } })
  },

  stopCampaign: (campaignId) => {
    const { gameState } = get()
    const campaign = gameState?.campaigns.find((c) => c.id === campaignId)
    if (!campaign) return
    campaign.isActive = false
    set({ gameState: { ...gameState } })
  },

  // One of getWaysOut(), chosen when money runs out.
  takeWayOut: (way) => {
    const { gameState } = get()
    if (!gameState || !getWaysOut(gameState).includes(way)) return
    if (way === 'investor') get().acceptFunding(getAvailableFunding(gameState).id)
    if (way === 'clearance') {
      recordRevenue(gameState, getClearanceValue(gameState), 'clearance')
      for (const product of gameState.products) product.stock = 0
    }
    if (way === 'cutCosts') {
      gameState.employees = []
      for (const campaign of gameState.campaigns) campaign.isActive = false
    }
    const isSettled = way === 'cutCosts' || way === 'keepGoing' || !isOutOfMoney(gameState)
    if (isSettled) gameState.acceptedDebt = gameState.cash < 0 ? gameState.cash : null
    const isOver = !isSettled && isBankrupt(gameState)
    set({ gameState: { ...gameState }, showOutOfMoney: !isSettled && !isOver, showGameOver: isOver })
  },

  closeStore: () => set({ showOutOfMoney: false, showGameOver: true }),

  purchaseUpgrade: (upgradeId, cost, qualityBoost, devWeeks) => {
    const { gameState } = get()
    if (!gameState || gameState.cash < cost) return
    recordPurchase(gameState, cost, 'website')
    if (devWeeks === 0) {
      // Instant completion (e.g. Hit Counter)
      if (!gameState.websiteFeatures.includes(upgradeId)) {
        gameState.websiteFeatures.push(upgradeId)
      }
      gameState.websiteQuality = Math.min(1, gameState.websiteQuality + qualityBoost)
    } else {
      // Queue the upgrade for dev work
      gameState.devQueue.push({ upgradeId, weeksRemaining: devWeeks, totalWeeks: devWeeks })
    }
    set({ gameState: { ...gameState } })
  },

  reorderDevQueue: (fromIndex, toIndex) => {
    const { gameState } = get()
    if (!gameState) return
    const queue = [...gameState.devQueue]
    if (fromIndex < 0 || fromIndex >= queue.length) return
    if (toIndex < 0 || toIndex >= queue.length) return
    const [item] = queue.splice(fromIndex, 1)
    queue.splice(toIndex, 0, item)
    gameState.devQueue = queue
    set({ gameState: { ...gameState } })
  },

  // Saves right now. The game also saves itself, so this is only needed at the
  // end of a week, on the way out, or when the player asks.
  saveCurrentGame: ({ notice = false } = {}) => {
    const { saveSlot, saveFailed, saveNotice } = get()
    if (!saveSlot) return
    const ok = writeSlot(saveSlot, makeSaveText(getSession()))
    markSaved()
    if (saveFailed === ok || (ok && notice)) {
      set({ saveFailed: !ok, saveNotice: ok && notice ? saveNotice + 1 : saveNotice })
    }
  },

  downloadBackup: () => {
    const { gameState } = get()
    if (gameState) downloadBackup(makeSaveText(getSession()), gameState.companyName)
  },

  exitToMenu: () => {
    get().saveCurrentGame()
    set(createBlankSession())
  },

  acceptFunding: (roundId) => {
    const { gameState } = get()
    if (!gameState) return

    const round = fundingRoundsEra1.find((r) => r.id === roundId)
    if (!round) return

    // Prevent accepting the same round twice
    if (gameState.fundingRounds.some((r) => r.roundId === roundId)) return

    if (!qualifiesForRound(gameState, round)) return
    const monthlyRevenue = getMonthlyRevenue(gameState)

    // Apply funding
    gameState.cash += round.amount
    gameState.totalFundingReceived += round.amount // VC capital tracked separately from sales

    // Record round
    gameState.fundingRounds.push({
      roundId: round.id,
      amount: round.amount,
      equityGiven: round.equityPercent,
      turnAccepted: gameState.turnNumber,
    })

    // Update equity and VC growth expectations (take the highest target)
    gameState.totalEquityGiven = Math.min(99, gameState.totalEquityGiven + round.equityPercent)
    if (round.growthExpectation > gameState.vcGrowthTarget) {
      gameState.vcGrowthTarget = round.growthExpectation
    }

    // Set/reset quarterly check (12 turns out)
    if (gameState.vcCheckTurn === 0) {
      gameState.vcCheckTurn = gameState.turnNumber + 12
      gameState.vcMissedQuarters = 0
      gameState.lastVcCheckRevenue = monthlyRevenue
    }

    set({ gameState: { ...gameState } })
  },
}))

// ---- Saving ----

// The parts of the store that go into a save (see SAVED_FIELDS).
function getSession() {
  const state = useGameStore.getState()
  return {
    ...state,
    eventCooldowns: state.eventState ? state.eventState.randomCooldowns : {},
    sentEmailIds: state.emailState.sentEmailIds,
  }
}

let lastSaved = null // the store as it was at the last save
let saveTimer = null

function markSaved() {
  lastSaved = useGameStore.getState()
  clearTimeout(saveTimer)
  saveTimer = null
}

function saveIfWaiting() {
  if (saveTimer !== null) useGameStore.getState().saveCurrentGame()
}

// Saves shortly after anything worth keeping changes, and at once if the player
// closes the tab or switches away from it. A tab with nothing new never writes,
// so an old one left open cannot overwrite newer progress.
function startAutosave() {
  useGameStore.subscribe((state) => {
    if (!state.saveSlot || saveTimer !== null) return
    if (lastSaved && SAVED_FIELDS.every((field) => state[field] === lastSaved[field])) return
    saveTimer = setTimeout(saveIfWaiting, 400)
  })
  window.addEventListener('pagehide', saveIfWaiting)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') saveIfWaiting()
  })
}
