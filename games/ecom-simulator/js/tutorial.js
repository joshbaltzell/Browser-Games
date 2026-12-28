/*
 * tutorial.js - walks a new player through their first few weeks, and holds the
 * plain-language help shown around the business manager.
 *
 * The player does each step in the real game. A step ends when isDone says so, or
 * when the player presses its button. The route matters: a store that only uses
 * Word of Mouth never makes a sale, so the steps include a paid ad and Product
 * Pages (dev/test/tutorial.test.js checks that this still leads to a sale).
 *
 * Until the first sale, only the control a step points at works. Skip tutorial and
 * the window's close button always work.
 */

const TUTORIAL_STEPS = [
  {
    id: 'stock',
    panel: 'operations',
    target: 'catalog',
    title: 'Pick something to sell',
    text: 'Choose a product below and buy 20 to start. You pay for stock now, and earn it back when it sells.',
    isDone: (state) => state.products.length > 0,
  },
  {
    id: 'price',
    panel: 'operations',
    target: 'price',
    title: 'Set your price',
    text: 'Use + and − to change what shoppers pay. A lower price brings in more buyers but earns less on each sale. The starting price is fine for now.',
    button: 'Price looks good',
  },
  {
    id: 'advertise',
    panel: 'marketing',
    target: 'newspaper_classifieds',
    title: 'Tell people you exist',
    openText: 'Nobody knows your store is here yet. Click Marketing to fix that.',
    text: 'Launch Newspaper Classifieds for $25 a week. You can try the other kinds of ads after your first sale.',
    isDone: (state) => state.campaigns.some((c) => c.weeklyBudget > 0),
  },
  {
    id: 'website',
    panel: 'technology',
    target: 'product_pages',
    title: 'Look trustworthy',
    openText: "It's 1994, and shoppers are nervous about buying online. Click Tech to improve your site.",
    text: 'Queue Product Pages for $200, so shoppers can see what they are buying. They take two weeks to build.',
    isDone: (state) =>
      state.websiteFeatures.includes('product_pages') ||
      state.devQueue.some((item) => item.upgradeId === 'product_pages'),
  },
  {
    id: 'endWeek',
    target: 'endWeek',
    title: 'Open for business',
    text: "Press End Week to run your store for seven days. You'll get a report, but don't expect a sale right away.",
    isDone: (state) => state.turnNumber > 0,
  },
  {
    id: 'firstSale',
    target: 'endWeek',
    title: 'Wait for your first customer',
    text: 'Keep pressing End Week. The first sale usually comes around week 3, once Product Pages are finished.',
    lateText:
      'Still no sales? Everything is unlocked now. Start a new ad, and check that your price is close to the market.',
    isDone: (state) => state.totalOrdersFulfilled > 0,
  },
  {
    id: 'done',
    title: 'You made your first sale!',
    text: 'Now do it again, bigger: restock, adjust prices, advertise and improve your site. When you\'re stuck, read "Main bottleneck" in the weekly report. It says what to fix next.',
    button: 'Got it',
  },
]

// One line at the top of each screen saying what it is for.
const PANEL_HINTS = {
  operations: 'Choose what to sell, set your prices, and restock before you run out.',
  marketing:
    'Pay to bring more visitors to your store. Each campaign runs for four weeks, or until you stop it.',
  staff: 'Hire help. You can pack 12 orders a week alone, so get warehouse workers when orders pile up.',
  finance: 'See where your money goes and how many weeks of cash you have left.',
  technology: 'Improve your website. More trust means more visitors buy.',
  customers: 'See what shoppers think of your store and what stops them from buying.',
  funding: 'Take money from investors in exchange for a share of the company.',
  competitors: 'See what your rivals are up to. You can ignore this at first.',
}

// The first sale takes three weeks at most when the steps are followed. After
// this many, everything unlocks so the player can fix whatever went wrong.
const TUTORIAL_UNLOCK_WEEK = 4

function getTutorialStep(session) {
  return TUTORIAL_STEPS.find((step) => step.id === session.tutorialStep) || null
}

// Moves past every step the player has already done.
function advanceTutorial() {
  const session = useGameStore.getState()
  const step = getTutorialStep(session)
  if (step && step.isDone && session.gameState && step.isDone(session.gameState)) nextTutorialStep()
}

function nextTutorialStep() {
  const index = TUTORIAL_STEPS.indexOf(getTutorialStep(useGameStore.getState()))
  const next = TUTORIAL_STEPS[index + 1]
  useGameStore.setState({ tutorialStep: next ? next.id : null })
}

function skipTutorial() {
  useGameStore.setState({ tutorialStep: null })
}

function isTutorialLate(session) {
  return session.tutorialStep === 'firstSale' && session.gameState.turnNumber >= TUTORIAL_UNLOCK_WEEK
}

// True while only the current step's control should work.
function isTutorialLocked(session) {
  const step = getTutorialStep(session)
  return !!step && step.id !== 'done' && !!session.gameState && !isTutorialLate(session)
}

const TUTORIAL_ALLOWED =
  '.tutorial-point, .tutorial-guide, .win31-titlebar-btn-close, .hud-dialogOverlay, .hud-outageBanner'

// Stops presses on anything the current step doesn't need. It runs before the
// button's own handler, so no screen has to know about the tutorial. Windows
// that open over the business manager, such as the weekly report, still work.
function blockDuringTutorial(event) {
  if (!isTutorialLocked(useGameStore.getState())) return
  const control = event.target.closest('button, input, select, a, .hud-menuItem')
  if (!control || !control.closest('.screen-gameWindow, .screen-desktopIcons')) return
  if (control.closest(TUTORIAL_ALLOWED)) return
  event.preventDefault()
  event.stopPropagation()
  if (event.type === 'click') showTutorialTarget()
}

function showTutorialTarget() {
  const element = document.querySelector('.tutorial-point')
  if (element && element.scrollIntoView) element.scrollIntoView({ block: 'nearest' })
}

// Which button the current step points at: first the one that opens the right
// screen, then the one to press there.
function getTutorialTarget(session) {
  const step = getTutorialStep(session)
  if (!step) return null
  if (step.panel && step.panel !== session.currentPanel) return `nav-${step.panel}`
  return step.target || null
}

// Add to a className to let the tutorial point at that element.
function pointAt(name) {
  return useGameStore(getTutorialTarget) === name ? ' tutorial-point' : ''
}

// The strip above each screen: the current step, or what the screen is for.
function Guide() {
  const step = useGameStore(getTutorialStep)
  const target = useGameStore(getTutorialTarget)
  const panel = useGameStore((s) => s.currentPanel)
  const isLate = useGameStore(isTutorialLate)

  useEffect(() => {
    if (target) showTutorialTarget()
  }, [target])

  if (!step) return h('p', { className: 'tutorial-hint' }, PANEL_HINTS[panel])

  const needsOtherScreen = step.openText && target !== step.target
  const text = needsOtherScreen ? step.openText : isLate ? step.lateText : step.text

  return h(
    'div',
    { className: 'tutorial-guide', role: 'status' },
    h(
      'span',
      { className: 'tutorial-count' },
      `${TUTORIAL_STEPS.indexOf(step) + 1} of ${TUTORIAL_STEPS.length}`,
    ),
    h('div', { className: 'tutorial-text' }, h('strong', null, step.title), h('p', null, text)),
    step.button && h('button', { onClick: nextTutorialStep }, step.button),
    step.id !== 'done' && h('button', { className: 'tutorial-skip', onClick: skipTutorial }, 'Skip tutorial'),
  )
}

// Shown before a new game and from Help > How to Play.
function HowToPlay() {
  return h(
    Fragment,
    null,
    h('p', null, h('strong', null, 'Each week, you decide:')),
    h(
      'ul',
      { className: 'tutorial-list' },
      h('li', null, h('strong', null, 'What to sell'), ' and at what price (Inventory)'),
      h('li', null, h('strong', null, 'How to get noticed'), ' with ads (Marketing)'),
      h('li', null, h('strong', null, 'How to earn trust'), ' with a better website (Tech)'),
    ),
    h('p', null, 'Then press ', h('strong', null, 'End Week'), ' to see what sold.'),
    h(
      'p',
      null,
      h('strong', null, 'Your goal: '),
      `$${ERA1_REVENUE_TARGET.toLocaleString('en-US')} in sales in one month. Most stores need a few years to get there. If you run out of money, the bank will ask what you want to do.`,
    ),
  )
}
