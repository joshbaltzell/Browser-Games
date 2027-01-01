// ===== WelcomeOverlay =====

function WelcomeOverlay() {
  const dismissWelcome = useGameStore((s) => s.dismissWelcome)

  return h(
    'div',
    { className: 'welcome-backdrop' },
    h(
      'div',
      { className: `win31-window welcome-dialog` },
      h(
        'div',
        { className: 'win31-titlebar' },
        h('span', { className: 'win31-titlebar-title' }, 'Welcome to EcomSimulator!'),
        h(
          'div',
          { className: 'win31-titlebar-buttons' },
          h(
            'button',
            { className: 'win31-titlebar-btn', onClick: () => dismissWelcome(), 'aria-label': 'Close' },
            '×',
          ),
        ),
      ),
      h(
        'div',
        { className: 'welcome-body' },
        h(
          'p',
          { className: 'welcome-premise' },
          "It's 1994, and you've just opened one of the first stores on the World Wide Web. This is your business manager: everything about the store is run from here.",
        ),
        h(HowToPlay, null),
        h(
          'div',
          { className: 'welcome-footer' },
          h('button', { className: 'welcome-goBtn', onClick: () => dismissWelcome() }, 'Skip tutorial'),
          h(
            'button',
            {
              className: 'welcome-goBtn',
              onClick: () => dismissWelcome({ tutorial: true }),
              autoFocus: true,
            },
            'Show me how →',
          ),
        ),
      ),
    ),
  )
}

// ===== EventPopup =====

function EventPopup() {
  const pendingEvents = useGameStore((s) => s.pendingEvents)
  const makeEventChoice = useGameStore((s) => s.makeEventChoice)
  const dismissEvent = useGameStore((s) => s.dismissEvent)

  if (pendingEvents.length === 0) return null

  const event = pendingEvents[0]

  return h(
    'div',
    { className: 'event-overlay' },
    h(
      'div',
      { className: `era1 event-popup` },
      h(
        'div',
        { className: 'win31-titlebar' },
        h('span', { className: 'win31-titlebar-title' }, '📰 Breaking News!'),
      ),
      h(
        'div',
        { className: 'event-content' },
        h('h2', null, event.title),
        h('p', { className: 'event-description' }, event.description),
        h('p', { className: 'event-flavor' }, event.flavorText),
        h(
          'div',
          { className: 'event-choices' },
          event.choices.length > 0
            ? event.choices.map((choice) =>
                h(
                  'button',
                  { key: choice.id, onClick: () => makeEventChoice(event.id, choice.id) },
                  choice.text,
                ),
              )
            : h('button', { onClick: dismissEvent }, 'OK'),
        ),
      ),
    ),
  )
}

// ===== OutOfMoney =====

// Asks what to do when cash runs out, so a player is never stuck in a business
// that can't buy, sell or end.
function OutOfMoney() {
  const state = useGameStore((s) => s.gameState)
  const takeWayOut = useGameStore((s) => s.takeWayOut)
  const closeStore = useGameStore((s) => s.closeStore)
  if (!state) return null

  const funding = getAvailableFunding(state)
  const labels = {
    investor: funding && [
      `Take $${funding.amount.toLocaleString('en-US')} from ${funding.vcName}`,
      `They get ${funding.equityPercent}% of your company.`,
    ],
    clearance: [
      `Sell all your stock for ${formatMoney(getClearanceValue(state))}`,
      'A clearance buyer pays half of what it cost you.',
    ],
    cutCosts: ['Let everyone go and stop your ads', 'You keep selling, with fewer bills each week.'],
    keepGoing: [
      'Keep going in the red',
      `The bank lets you owe up to $${DEBT_LIMIT.toLocaleString('en-US')}, but you can't hire or buy until you're above zero.`,
    ],
  }

  return h(
    'div',
    { className: 'event-overlay' },
    h(
      'div',
      { className: 'era1 event-popup' },
      h(
        'div',
        { className: 'win31-titlebar' },
        h('span', { className: 'win31-titlebar-title' }, 'First Local Bank'),
      ),
      h(
        'div',
        { className: 'event-content' },
        h('h2', null, "You're out of money"),
        h(
          'p',
          { className: 'event-description' },
          state.cash < 0
            ? `Your account is ${formatMoney(-state.cash)} overdrawn. What do you want to do?`
            : `You have ${formatMoney(state.cash)} and nothing left to sell. What do you want to do?`,
        ),
        h(
          'div',
          { className: 'event-choices' },
          getWaysOut(state).map((way) =>
            h(
              'button',
              { key: way, onClick: () => takeWayOut(way) },
              h('strong', null, labels[way][0]),
              h('div', { className: 'event-choiceNote' }, labels[way][1]),
            ),
          ),
          h(
            'button',
            { key: 'close', onClick: closeStore },
            h('strong', null, 'Close the store for good'),
            h('div', { className: 'event-choiceNote' }, 'This ends the game.'),
          ),
        ),
      ),
    ),
  )
}

// ===== TurnSummary =====

const PANEL_LABELS = {
  operations: 'Inventory',
  marketing: 'Marketing',
  staff: 'Payroll',
  finance: 'Ledger',
  technology: 'Tech',
  customers: 'Customers',
  funding: 'Funding',
  competitors: 'Rivals',
}

function TurnSummary() {
  const isLocked = useGameStore(isTutorialLocked)
  const report = useGameStore((s) => s.lastReport)
  const showTurnSummary = useGameStore((s) => s.showTurnSummary)
  const dismiss = useGameStore((s) => s.dismissTurnSummary)
  const state = useGameStore((s) => s.gameState)
  const setPanel = useGameStore((s) => s.setPanel)

  const showWeekPlay = useGameStore((s) => s.showWeekPlay)

  if (!report || !showTurnSummary) return null
  if (showWeekPlay) return h(WeekPlayer, null)
  const turnEvents = report.turnEvents ?? []

  function handleOpenPanel(panel) {
    setPanel(panel)
    dismiss()
  }

  return h(
    'div',
    { className: 'summary-overlay' },
    h(
      'div',
      { className: `era1 summary-popup` },
      h(
        'div',
        { className: 'win31-titlebar' },
        h('span', { className: 'win31-titlebar-title' }, '📊 Week Summary'),
      ),
      h(
        'div',
        { className: 'summary-content' },
        report.bottleneck &&
          h(
            'div',
            { className: `summary-bottleneck ${`summary-bottleneck_${report.bottleneck.type}` ?? ''}` },
            h('div', { className: 'summary-bottleneckHeader' }, 'Main bottleneck: ', report.bottleneck.title),
            h('p', null, report.bottleneck.description),
            h('p', { className: 'summary-bottleneckAction' }, report.bottleneck.action),
            report.bottleneck.actionPanel &&
              !isLocked &&
              h(
                'button',
                {
                  className: 'summary-panelActionBtn',
                  onClick: () => handleOpenPanel(report.bottleneck.actionPanel),
                },
                'Open ',
                PANEL_LABELS[report.bottleneck.actionPanel] ?? report.bottleneck.actionPanel,
              ),
          ),
        h('p', null, '📦 Orders received: ', report.ordersReceived),
        h('p', null, '✅ Orders fulfilled: ', report.ordersFulfilled),
        report.ordersFailed > 0 &&
          h('p', { style: { color: 'var(--danger)' } }, '❌ Too many to pack: ', report.ordersFailed),
        report.ordersSoldOut > 0 &&
          h('p', { style: { color: 'var(--danger)' } }, '❌ Sold out: ', report.ordersSoldOut),
        h('hr', { className: 'separator' }),
        h('p', null, h('strong', null, 'Store Traffic:')),
        h('p', null, '👥 Visitors: ', Math.round(report.traffic)),
        h('p', null, '🔒 Store Trust: ', Math.round(report.trustScore * 100), '%'),
        h(
          'p',
          null,
          '📈 ',
          report.ordersReceived > 0 ? 'Conversion Rate' : 'Potential Conversion',
          ':',
          ' ',
          (report.conversionRate * 100).toFixed(1),
          '%',
          report.ordersReceived === 0 &&
            report.traffic > 0 &&
            h(
              'span',
              { style: { color: 'var(--muted, #666)', fontSize: '0.85em' } },
              ' ',
              '(theoretical — no orders this week)',
            ),
        ),
        report.traffic > 0 &&
          report.ordersReceived === 0 &&
          !report.bottleneck &&
          h(
            'p',
            { style: { color: 'var(--warning, #b8860b)', fontSize: 'var(--font-size-sm)' } },
            report.trustScore < 0.3
              ? 'Low trust is scaring away customers. Add SSL, product pages, or a shopping cart to build credibility.'
              : report.conversionRate < 0.02
                ? 'Visitors are browsing but not buying. Improve website quality or hire a copywriter.'
                : 'You had visitors but no products in stock to sell them.',
          ),
        h('hr', { className: 'separator' }),
        h('p', null, '💰 Revenue: $', report.revenue.toFixed(2)),
        h('p', null, '💸 Running costs: $', report.expenses.toFixed(2)),
        report.stockSpent > 0 && h('p', null, '📦 Stock you bought: $', report.stockSpent.toFixed(2)),
        h('p', null, '📊 Net: ', formatMoney(report.revenue - report.expenses - (report.stockSpent ?? 0))),
        turnEvents.length > 0 &&
          h(
            Fragment,
            null,
            h('hr', { className: 'separator' }),
            h('p', null, h('strong', null, 'Why it happened:')),
            h(
              'div',
              { className: 'summary-eventLog' },
              turnEvents.map((event) =>
                h(
                  'div',
                  { key: event.id, className: `summary-turnEvent ${`summary-event_${event.severity}`}` },
                  h('div', { className: 'summary-eventTitle' }, event.title),
                  h('div', { className: 'summary-eventBody' }, event.body),
                ),
              ),
            ),
          ),
        report.outage &&
          h(
            Fragment,
            null,
            h('hr', { className: 'separator' }),
            h(
              'div',
              {
                style: {
                  background: '#ffeaea',
                  border: '2px inset #c40000',
                  padding: '8px 10px',
                  margin: '8px 0',
                },
              },
              h('p', { style: { margin: 0, fontWeight: 'bold', color: '#8b0000' } }, '⚠ Website Downtime'),
              h(
                'p',
                { style: { margin: '4px 0 0 0', fontSize: 'var(--font-size-sm)' } },
                'Cause: ',
                report.outage.cause,
              ),
              h(
                'p',
                { style: { margin: '2px 0 0 0', fontSize: 'var(--font-size-sm)' } },
                'Orders lost: ',
                h('strong', null, report.outage.ordersLost),
                ' — ',
                'Customer trust: ',
                h('strong', null, (report.outage.trustDelta * 100).toFixed(0), '%'),
              ),
            ),
          ),
        Object.keys(report.productSales).length > 0 &&
          h(
            Fragment,
            null,
            h('hr', { className: 'separator' }),
            h('p', null, h('strong', null, 'Sales Breakdown:')),
            h(
              'table',
              { style: { width: '100%', borderCollapse: 'collapse', fontSize: 'var(--font-size-sm)' } },
              h(
                'thead',
                null,
                h(
                  'tr',
                  { style: { borderBottom: '1px solid #ccc', textAlign: 'left' } },
                  h('th', { style: { padding: '2px 4px' } }, 'Product'),
                  h('th', { style: { padding: '2px 4px', textAlign: 'right' } }, 'Sold'),
                  h('th', { style: { padding: '2px 4px', textAlign: 'right' } }, 'Revenue'),
                  h('th', { style: { padding: '2px 4px', textAlign: 'right' } }, 'Stock Left'),
                ),
              ),
              h(
                'tbody',
                null,
                Object.entries(report.productSales)
                  .sort(([, a], [, b]) => b - a)
                  .map(([productId, unitsSold]) => {
                    const product = state?.products.find((p) => p.id === productId)
                    if (!product) return null
                    const lineRevenue = unitsSold * product.sellPrice
                    return h(
                      'tr',
                      { key: productId, style: { borderBottom: '1px solid #eee' } },
                      h('td', { style: { padding: '2px 4px' } }, product.name),
                      h('td', { style: { padding: '2px 4px', textAlign: 'right' } }, unitsSold),
                      h(
                        'td',
                        { style: { padding: '2px 4px', textAlign: 'right' } },
                        '$',
                        lineRevenue.toFixed(2),
                      ),
                      h('td', { style: { padding: '2px 4px', textAlign: 'right' } }, product.stock),
                    )
                  }),
              ),
            ),
          ),
        report.competitorActions.length > 0 &&
          h(
            Fragment,
            null,
            h('hr', { className: 'separator' }),
            h('p', null, h('strong', null, 'Competitor News:')),
            report.competitorActions.map((a, i) => h('p', { key: i }, '• ', a.description)),
          ),
        report.bankrupt &&
          h(
            'p',
            { style: { color: 'var(--danger)', fontWeight: 'bold', marginTop: 12 } },
            '⚠\uFE0F BANKRUPT! Out of cash, with nothing left to sell.',
          ),
        report.goalReached &&
          h(
            'p',
            { style: { color: 'var(--success)', fontWeight: 'bold', marginTop: 12 } },
            '🎉 GOAL REACHED! You sold $10,000 in a month!',
          ),
        h('button', { onClick: dismiss, style: { marginTop: 16 } }, 'Continue'),
      ),
    ),
  )
}

// ===== YearEndOverlay =====

// FB-03 year-end report card (Plan 08-03). Win 3.1 modal overlay shown
// at the start of week 1 of a new year after advanceWeek rolls the year
// forward. Mirrors the WelcomeOverlay pattern (win31-window +
// win31-titlebar chrome + .backdrop dimmer). Reads yearEndPayload from
// the store; store action dismissYearEnd clears both the flag and the
// frozen payload.

function YearEndOverlay() {
  const payload = useGameStore((s) => s.yearEndPayload)
  const dismissYearEnd = useGameStore((s) => s.dismissYearEnd)

  if (!payload) return null

  const net = payload.annualRevenue - payload.annualExpenses

  return h(
    'div',
    { className: 'yearend-backdrop' },
    h(
      'div',
      { className: `win31-window yearend-dialog` },
      h(
        'div',
        { className: 'win31-titlebar' },
        h('span', { className: 'win31-titlebar-title' }, 'Year-End Report — ', payload.year),
        h(
          'div',
          { className: 'win31-titlebar-buttons' },
          h(
            'button',
            { className: 'win31-titlebar-btn', onClick: dismissYearEnd, 'aria-label': 'Close' },
            '×',
          ),
        ),
      ),
      h(
        'div',
        { className: 'yearend-body' },
        h('h2', { className: 'yearend-yearHeader' }, payload.year, ' in Review'),
        h(
          'div',
          { className: 'yearend-summarySection' },
          h(
            'div',
            { className: 'yearend-summaryRow' },
            h('span', null, 'Annual Revenue'),
            h('strong', null, formatMoney(payload.annualRevenue)),
          ),
          h(
            'div',
            { className: 'yearend-summaryRow' },
            h('span', null, 'Annual Expenses'),
            h('strong', null, formatMoney(payload.annualExpenses)),
          ),
          h(
            'div',
            { className: 'yearend-summaryRow' },
            h('span', null, 'Net'),
            h('strong', { className: net >= 0 ? 'yearend-positive' : 'yearend-negative' }, formatMoney(net)),
          ),
          h(
            'div',
            { className: 'yearend-summaryRow' },
            h('span', null, 'Orders Fulfilled'),
            h('strong', null, payload.annualOrders),
          ),
          h(
            'div',
            { className: 'yearend-summaryRow' },
            h('span', null, 'Top Channel'),
            h(
              'strong',
              null,
              payload.topChannelName,
              payload.topChannelClicks > 0 &&
                ` (${Math.round(payload.topChannelClicks).toLocaleString('en-US')} clicks)`,
            ),
          ),
        ),
        payload.flashback &&
          h(
            Fragment,
            null,
            h('hr', { className: 'yearend-separator' }),
            h(
              'div',
              { className: 'yearend-flashbackSection' },
              h(
                'h3',
                { className: 'yearend-flashbackTitle' },
                'Industry Flashback: ',
                payload.year,
                payload.flashback.headline &&
                  h('span', { className: 'yearend-flashbackHeadline' }, ' — ', payload.flashback.headline),
              ),
              h(
                'ul',
                { className: 'yearend-flashbackList' },
                payload.flashback.bullets.map((b, i) => h('li', { key: i }, b)),
              ),
            ),
          ),
        h(
          'div',
          { className: 'yearend-footer' },
          h('button', { className: 'yearend-okBtn', onClick: dismissYearEnd }, 'OK'),
        ),
      ),
    ),
  )
}

// ===== GameOverScreen =====

function GameOverScreen() {
  const gameState = useGameStore((s) => s.gameState)
  const dismissGameOver = useGameStore((s) => s.dismissGameOver)

  if (!gameState) return null

  const weeksSurvived = gameState.turnNumber
  const peakRevenue = Math.max(0, ...gameState.revenueHistory.map((e) => e.amount))
  const totalSold = gameState.products.reduce((sum, p) => sum + p.totalSold, 0)

  return h(
    'div',
    { className: 'gameover-backdrop' },
    h(
      'div',
      { className: `win31-window gameover-screen` },
      h('div', { className: 'win31-titlebar' }, h('span', null, 'EcomSimulator')),
      h(
        'div',
        { className: 'gameover-body' },
        h('h1', { className: 'gameover-header' }, 'GAME OVER'),
        h('p', { className: 'gameover-subheader' }, gameState.companyName, ' has closed its doors.'),
        h('hr', null),
        h(
          'div',
          { className: 'gameover-stats' },
          h(
            'div',
            { className: 'gameover-statRow' },
            h('span', { className: 'gameover-statLabel' }, 'Weeks Survived'),
            h('span', { className: 'gameover-statValue' }, weeksSurvived),
          ),
          h(
            'div',
            { className: 'gameover-statRow' },
            h('span', { className: 'gameover-statLabel' }, 'Peak Weekly Revenue'),
            h('span', { className: 'gameover-statValue' }, formatMoney(peakRevenue)),
          ),
          h(
            'div',
            { className: 'gameover-statRow' },
            h('span', { className: 'gameover-statLabel' }, 'Total Products Sold'),
            h('span', { className: 'gameover-statValue' }, totalSold),
          ),
          h(
            'div',
            { className: 'gameover-statRow' },
            h('span', { className: 'gameover-statLabel' }, 'Final Cash'),
            h(
              'span',
              { className: `gameover-statValue${gameState.cash < 0 ? ' gameover-negative' : ''}` },
              formatMoney(gameState.cash),
            ),
          ),
        ),
        h('hr', null),
        h(
          'div',
          { className: 'gameover-footer' },
          h('button', { className: 'gameover-menuBtn', onClick: dismissGameOver }, '← Return to Menu'),
        ),
      ),
    ),
  )
}

// ===== WindowsTransition =====

const SETUP_FILES = [
  'Copying SETUP.EXE...',
  'Copying WIN.COM...',
  'Copying PROGMAN.EXE...',
  'Copying KERNEL32.DLL...',
  'Copying GDI32.DLL...',
  'Copying SHELL32.DLL...',
  'Copying COMMDLG.DLL...',
  'Copying MMSYSTEM.DLL...',
  'Copying MSVIDEO.DLL...',
  'Copying WINSOCK.DLL...',
]

const SETUP_STEPS = ['Collecting information', 'Copying Windows files', 'Finishing Setup']

function getActiveStep(progress) {
  if (progress < 33) return 0
  if (progress < 67) return 1
  return 2
}

function WindowsTransition({ label, onComplete }) {
  const [progress, setProgress] = useState(0)
  const [fileIndex, setFileIndex] = useState(0)
  const [timeRemaining, setTimeRemaining] = useState(6)

  useEffect(() => {
    const startTime = Date.now()
    const totalDuration = 6000
    const progressInterval = setInterval(() => {
      const elapsed = Date.now() - startTime
      const t = Math.min(elapsed / totalDuration, 1)
      let displayProgress
      if (t < 0.5) {
        displayProgress = t * 100 // 0-50%: steady crawl
      } else if (t < 0.6) {
        displayProgress = 50 + (t - 0.5) * 50 // stall at 50ish
      } else if (t < 0.65) {
        displayProgress = 55 + ((t - 0.6) / 0.05) * 25 // jump to 80
      } else if (t < 0.9) {
        displayProgress = 80 + ((t - 0.65) / 0.25) * 15 // painful crawl 80-95
      } else {
        displayProgress = 95 + ((t - 0.9) / 0.1) * 5 // instant finish
      }
      setProgress(Math.min(100, Math.round(displayProgress)))
      if (t >= 1) {
        clearInterval(progressInterval)
        onComplete()
      }
    }, 100)

    const fileInterval = setInterval(() => {
      setFileIndex((prev) => prev + 1)
    }, 800)

    const countdownInterval = setInterval(() => {
      setTimeRemaining((prev) => Math.max(0, prev - 1))
    }, 1000)

    return () => {
      clearInterval(progressInterval)
      clearInterval(fileInterval)
      clearInterval(countdownInterval)
    }
  }, [onComplete])

  const activeStep = getActiveStep(progress)

  return h(
    'div',
    { className: 'setup-overlay' },
    h(
      'div',
      { className: 'setup-dialog' },
      h('div', { className: 'setup-header' }, label, ' Setup'),
      h(
        'div',
        { className: 'setup-content' },
        h(
          'div',
          { className: 'setup-leftPanel' },
          h(
            'div',
            { className: 'setup-winLogo' },
            h('div', { className: 'setup-logoRed' }),
            h('div', { className: 'setup-logoGreen' }),
            h('div', { className: 'setup-logoBlue' }),
            h('div', { className: 'setup-logoYellow' }),
          ),
          h('div', { className: 'setup-brandText' }, label),
          h(
            'ul',
            { className: 'setup-stepList' },
            SETUP_STEPS.map((step, i) =>
              h(
                'li',
                { key: step, className: `setup-stepItem${i === activeStep ? ` setup-stepActive` : ''}` },
                i === activeStep ? '► ' : '  ',
                step,
              ),
            ),
          ),
        ),
        h(
          'div',
          { className: 'setup-rightPanel' },
          h('h2', { className: 'setup-installLine1' }, 'Installing Windows 95...'),
          progress >= 50 &&
            h('h2', { className: 'setup-installLine2' }, 'Installing Peachtree Complete Accounting 4.0...'),
          h(
            'div',
            { className: 'setup-progressBar' },
            h('div', { className: 'setup-progressFill', style: { width: `${Math.min(100, progress)}%` } }),
          ),
          h('p', { className: 'setup-fileStatus' }, SETUP_FILES[fileIndex % SETUP_FILES.length]),
          h(
            'p',
            { className: 'setup-timeRemaining' },
            'Estimated time remaining: ',
            Math.max(0, timeRemaining),
            ' second',
            timeRemaining !== 1 ? 's' : '',
          ),
          h('div', { className: 'setup-warning' }, h('strong', null, 'Do not turn off your computer.')),
        ),
      ),
    ),
  )
}

// ===== RoverOverlay =====

// FLAV-01: unskippable 4-second Rover-the-Dog overlay. Auto-dismisses
// via useEffect+setTimeout. No close button, no ESC handler — the
// skip-prevention is the joke (per D-13).

function RoverOverlay() {
  const dismissRover = useGameStore((s) => s.dismissRover)

  useEffect(() => {
    const timer = setTimeout(dismissRover, 4000)
    return () => clearTimeout(timer)
  }, [dismissRover])

  return h(
    'div',
    { className: 'bob-backdrop' },
    h(
      'div',
      { className: `win31-window bob-dialog` },
      h(
        'div',
        { className: 'win31-titlebar' },
        h('span', { className: 'win31-titlebar-title' }, 'Microsoft Bob — Rover'),
      ),
      h(
        'div',
        { className: 'bob-body' },
        h('div', { className: 'bob-rover', role: 'img', 'aria-label': 'Rover the Dog' }, '🐕'),
        h('p', { className: 'bob-speech' }, "Hi! I'm Rover!"),
        h('p', { className: 'bob-subtext' }, "I'm here to help with your spreadsheet!"),
        h('p', { className: 'bob-footer' }, '(Closing in 4 seconds...)'),
      ),
    ),
  )
}

// ===== RoverAmbient =====

// V13-FB-05: ambient Rover the Dog. While the Bob desktop icon is
// present, Rover occasionally wanders into the bottom-right corner
// and shows a random saying for ~3.5 seconds. Designed to be charming
// for the first encounter and increasingly annoying with repetition —
// which is the joke.

const SAYINGS = [
  "Hi! I'm Rover!",
  'It looks like you are running a business. Would you like help?',
  'Have you tried clicking the cartoon filing cabinet?',
  "Don't forget to feed your spreadsheet!",
  "I'm here to help with your inventory!",
  'Did you know you can drag things around with the mouse?',
  'Some friends call me Rover. You can call me Rover.',
  'Microsoft Bob has 8 different cartoon helpers!',
  'Would you like to write a letter today?',
  'Click on the clock in the wallpaper to check the time!',
  'I once helped someone find the Start menu for 45 minutes.',
  'Hi again! I noticed you were doing things.',
]

const APPEAR_CHANCE = 0.18 // ~1 in 5.5 minute-ticks at default cadence
const VISIBLE_MS = 3500
const COOLDOWN_MS = 18_000

function RoverAmbient() {
  const bobIconUnlocked = useGameStore((s) => s.gameState?.bobIconUnlocked ?? false)
  const showRoverOverlay = useGameStore((s) => s.showRoverOverlay)
  const turnNumber = useGameStore((s) => s.gameState?.turnNumber ?? 0)
  const [saying, setSaying] = useState(null)
  const [cooldownUntil, setCooldownUntil] = useState(0)

  // On each new turn, maybe roll Rover. He won't appear if the full
  // RoverOverlay modal is already up, or if we're still cooling down,
  // or if Bob has been discontinued. setState defers into a microtask
  // to satisfy react-hooks/set-state-in-effect.
  useEffect(() => {
    if (!bobIconUnlocked) return
    if (showRoverOverlay) return
    if (saying) return
    if (Date.now() < cooldownUntil) return
    if (Math.random() > APPEAR_CHANCE) return
    const pick = SAYINGS[Math.floor(Math.random() * SAYINGS.length)]
    const t = setTimeout(() => setSaying(pick), 0)
    return () => clearTimeout(t)
  }, [turnNumber, bobIconUnlocked, showRoverOverlay, saying, cooldownUntil])

  // Auto-dismiss after VISIBLE_MS and start cooldown so Rover does not
  // pile up on himself. State writes happen from timer callbacks.
  useEffect(() => {
    if (!saying) return
    const hide = setTimeout(() => {
      setSaying(null)
      setCooldownUntil(Date.now() + COOLDOWN_MS)
    }, VISIBLE_MS)
    return () => clearTimeout(hide)
  }, [saying])

  if (!saying) return null
  return h(
    'div',
    { className: 'rover-wrap', role: 'status', 'aria-live': 'polite' },
    h('div', { className: 'rover-bubble' }, saying),
    h('div', { className: 'rover-dog', 'aria-hidden': 'true' }, '🐕'),
  )
}

// ===== DevMenu =====

// For trying things out: add #dev to the address to skip weeks or add cash.
function hashIsDev() {
  if (typeof window === 'undefined') return false
  const h = window.location.hash.toLowerCase()
  return h === '#dev' || h === '#devmenu' || h === '#dev-menu'
}

function DevMenu() {
  const [open, setOpen] = useState(hashIsDev)
  const [weekInput, setWeekInput] = useState('')
  const gameState = useGameStore((s) => s.gameState)
  const isGameActive = useGameStore((s) => s.isGameActive)

  useEffect(() => {
    const onHashChange = () => setOpen(hashIsDev())
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  function close() {
    setOpen(false)
    // Clear the hash so reopening is explicit (avoids sticky-open on
    // reload).
    if (hashIsDev()) {
      history.replaceState(null, '', window.location.pathname + window.location.search)
    }
  }

  if (!open) return null
  if (!gameState) return null

  function skipWeeks(n) {
    for (let i = 0; i < n; i++) {
      const store = useGameStore.getState()
      if (!store.isGameActive) break
      store.endTurn()
      // Drain any events queued by endTurn (08-04 flow: events queue
      // before tick). dismissEvent triggers finalizeTurn when the
      // last event pops.
      let guard = 0
      while (useGameStore.getState().pendingEvents.length > 0 && guard < 20) {
        useGameStore.getState().dismissEvent()
        guard += 1
      }
      // Dismiss the week's TurnSummary so the next iteration isn't
      // blocked visually.
      if (useGameStore.getState().showTurnSummary) {
        useGameStore.getState().dismissTurnSummary()
      }
      // Intermediate year-end overlays get auto-dismissed; the last
      // one (if any) stays visible.
      const isLastIter = i === n - 1
      if (!isLastIter && useGameStore.getState().showYearEnd) {
        useGameStore.getState().dismissYearEnd()
      }
    }
  }

  function setYear(year) {
    const state = useGameStore.getState().gameState
    if (!state) return
    state.currentYear = year
    useGameStore.setState({ gameState: { ...state } })
  }

  function setWeek(week) {
    const state = useGameStore.getState().gameState
    if (!state) return
    const clamped = Math.max(1, Math.min(52, Math.floor(week)))
    state.currentWeek = clamped
    useGameStore.setState({ gameState: { ...state } })
  }

  function addCash(amount) {
    const state = useGameStore.getState().gameState
    if (!state) return
    state.cash += amount
    useGameStore.setState({ gameState: { ...state } })
  }

  return h(
    'div',
    { className: 'dev-panel' },
    h(
      'div',
      { className: 'dev-titlebar' },
      h('span', null, '🔧 Dev Menu'),
      h('button', { className: 'dev-closeBtn', onClick: close }, '×'),
    ),
    h(
      'div',
      { className: 'dev-body' },
      h(
        'div',
        { className: 'dev-status' },
        'Y',
        gameState.currentYear,
        ' W',
        gameState.currentWeek,
        ' · Turn ',
        gameState.turnNumber,
        !isGameActive && ' · GAME OVER',
      ),
      h(
        'div',
        { className: 'dev-section' },
        h('div', { className: 'dev-label' }, 'Skip weeks'),
        h(
          'div',
          { className: 'dev-row' },
          h('button', { className: 'dev-btn', onClick: () => skipWeeks(1) }, '+1'),
          h('button', { className: 'dev-btn', onClick: () => skipWeeks(4) }, '+4'),
          h('button', { className: 'dev-btn', onClick: () => skipWeeks(13) }, '+13'),
          h('button', { className: 'dev-btn', onClick: () => skipWeeks(52) }, '+52'),
        ),
      ),
      h(
        'div',
        { className: 'dev-section' },
        h('div', { className: 'dev-label' }, 'Set year'),
        h(
          'div',
          { className: 'dev-row' },
          [1994, 1995, 1996, 1997, 1998, 1999].map((y) =>
            h(
              'button',
              {
                key: y,
                className: `dev-btn ${gameState.currentYear === y ? 'dev-btnActive' : ''}`,
                onClick: () => setYear(y),
              },
              y,
            ),
          ),
        ),
      ),
      h(
        'div',
        { className: 'dev-section' },
        h('div', { className: 'dev-label' }, 'Set week (1–52)'),
        h(
          'div',
          { className: 'dev-row' },
          h('input', {
            className: 'dev-input',
            type: 'number',
            min: 1,
            max: 52,
            placeholder: String(gameState.currentWeek),
            value: weekInput,
            onChange: (e) => setWeekInput(e.target.value),
          }),
          h(
            'button',
            {
              className: 'dev-btn',
              onClick: () => {
                const parsed = parseInt(weekInput, 10)
                if (!Number.isNaN(parsed)) setWeek(parsed)
                setWeekInput('')
              },
            },
            'Go',
          ),
          h('button', { className: 'dev-btn', onClick: () => setWeek(52) }, 'W52'),
        ),
      ),
      h(
        'div',
        { className: 'dev-section' },
        h('div', { className: 'dev-label' }, 'Cash'),
        h(
          'div',
          { className: 'dev-row' },
          h('button', { className: 'dev-btn', onClick: () => addCash(1000) }, '+$1K'),
          h('button', { className: 'dev-btn', onClick: () => addCash(10000) }, '+$10K'),
          h('button', { className: 'dev-btn', onClick: () => addCash(100000) }, '+$100K'),
        ),
      ),
      h('div', { className: 'dev-footer' }, 'Type #dev in URL bar to open'),
    ),
  )
}
