// ===== CompetitorTicker =====

function CompetitorTicker() {
  const state = useGameStore((s) => s.gameState)
  const [index, setIndex] = useState(0)

  const items = []
  if (state) {
    for (const comp of state.competitors) {
      if (comp.lastKnownAction) items.push(comp.lastKnownAction)
    }
  }
  if (items.length === 0) items.push('The internet is growing... slowly.')

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % items.length)
    }, 4000)
    return () => clearInterval(timer)
  }, [items.length])

  return h('div', { className: 'ticker-ticker' }, '📰 BREAKING: ', items[index % items.length])
}

// ===== HUD =====

// Approximate calendar month for a 52-week year. Used in the status bar
// week-of-year readout so the player can orient time without mental math.
const MONTH_ABBREV = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
function monthLabel(week) {
  // Map week 1..52 onto month 0..11 with a slight bias toward earlier months
  // so the season feel matches (week 1 = early Jan, week 52 = late Dec).
  const w = Math.max(1, Math.min(52, week))
  const idx = Math.min(11, Math.floor((w - 1) / (52 / 12)))
  return MONTH_ABBREV[idx]
}

const NAV_ITEMS = [
  { id: 'operations', icon: '📦', label: 'Inventory', shortcut: '1' },
  { id: 'marketing', icon: '📢', label: 'Marketing', shortcut: '2' },
  { id: 'staff', icon: '👥', label: 'Payroll', shortcut: '3' },
  { id: 'finance', icon: '📒', label: 'Ledger', shortcut: '4' },
  { id: 'technology', icon: '💻', label: 'Tech', shortcut: '5' },
  { id: 'customers', icon: '👤', label: 'Customers', shortcut: '6' },
  { id: 'funding', icon: '💰', label: 'Funding', shortcut: '7' },
  { id: 'competitors', icon: '🏪', label: 'Rivals', shortcut: '8' },
]

function HUD() {
  const state = useGameStore((s) => s.gameState)
  const setPanel = useGameStore((s) => s.setPanel)
  const requestEndTurn = useGameStore((s) => s.requestEndTurn)
  const confirmEndTurn = useGameStore((s) => s.confirmEndTurn)
  const cancelEndTurn = useGameStore((s) => s.cancelEndTurn)
  const showNoMarketingWarning = useGameStore((s) => s.showNoMarketingWarning)
  const currentPanel = useGameStore((s) => s.currentPanel)
  const lastReport = useGameStore((s) => s.lastReport)
  const saveNotice = useGameStore((s) => s.saveNotice)
  const saveFailed = useGameStore((s) => s.saveFailed)
  const downloadBackup = useGameStore((s) => s.downloadBackup)
  const showTurnSummary = useGameStore((s) => s.showTurnSummary && !s.showWeekPlay)
  const playWeeks = useGameStore((s) => s.playWeeks)
  const togglePlayWeeks = useGameStore((s) => s.togglePlayWeeks)
  const unreadCount = useGameStore((s) => s.unreadCount)
  const toggleEmailClient = useGameStore((s) => s.toggleEmailClient)
  const toggleNewsReader = useGameStore((s) => s.toggleNewsReader)
  const toggleWebsitePreview = useGameStore((s) => s.toggleWebsitePreview)
  const toggleMinesweeper = useGameStore((s) => s.toggleMinesweeper)
  const saveCurrentGame = useGameStore((s) => s.saveCurrentGame)
  const exitToMenu = useGameStore((s) => s.exitToMenu)
  const readPostIds = useGameStore((s) => s.readPostIds)
  const pendingEmailNotification = useGameStore((s) => s.pendingEmailNotification)
  const dismissEmailNotification = useGameStore((s) => s.dismissEmailNotification)

  const [activeMenu, setActiveMenu] = useState(null)
  const [showAbout, setShowAbout] = useState(false)
  const [showHelp, setShowHelp] = useState(false)
  const isLocked = useGameStore(isTutorialLocked)
  const [showSaved, setShowSaved] = useState(false)
  const [mailFlash, setMailFlash] = useState(false)
  const [showExitConfirm, setShowExitConfirm] = useState(false)
  const menuBarRef = useRef(null)
  const prevUnreadRef = useRef(0)

  const doAction = (fn) => {
    fn()
    setActiveMenu(null)
  }

  const menus = [
    {
      label: 'File',
      items: [
        { label: 'New Startup Idea', disabled: true },
        {
          label: 'Save Business',
          bold: true,
          action: () => doAction(() => saveCurrentGame({ notice: true })),
        },
        { label: 'Save Backup File...', bold: true, action: () => doAction(downloadBackup) },
        { label: 'Print on Dot Matrix', disabled: true },
        { separator: true, label: '' },
        { label: 'Exit to Menu', bold: true, action: () => doAction(() => setShowExitConfirm(true)) },
      ],
    },
    {
      label: 'Edit',
      items: [
        { label: 'Undo Last Business Decision', disabled: true },
        { label: 'Cut Costs', disabled: true },
        { label: "Copy Competitor's Strategy", disabled: true },
        { label: 'Find Customers', disabled: true },
      ],
    },
    {
      label: 'Maintain',
      items: [
        { label: 'Products & Inventory', bold: true, action: () => doAction(() => setPanel('operations')) },
        { label: 'Staff & Payroll', bold: true, action: () => doAction(() => setPanel('staff')) },
        { label: 'Technology Upgrades', bold: true, action: () => doAction(() => setPanel('technology')) },
        { label: 'Customer Records', bold: true, action: () => doAction(() => setPanel('customers')) },
      ],
    },
    {
      label: 'Tasks',
      items: [
        {
          label: 'Start Marketing Campaign',
          bold: true,
          action: () => doAction(() => setPanel('marketing')),
        },
        { label: 'Restock Inventory', bold: true, action: () => doAction(() => setPanel('operations')) },
        { label: 'Hire Employee', bold: true, action: () => doAction(() => setPanel('staff')) },
        { label: 'Accept Funding', bold: true, action: () => doAction(() => setPanel('funding')) },
      ],
    },
    {
      label: 'Reports',
      items: [
        { label: 'Weekly Sales Report', bold: true, action: () => doAction(() => setPanel('operations')) },
        { label: 'P&L', bold: true, action: () => doAction(() => setPanel('finance')) },
        { label: 'Customer Insights', bold: true, action: () => doAction(() => setPanel('customers')) },
        { label: 'Competitor Analysis', bold: true, action: () => doAction(() => setPanel('competitors')) },
        { separator: true, label: '' },
        {
          label: `${playWeeks ? '✓ ' : ''}Play Out Each Week`,
          bold: true,
          action: () => doAction(togglePlayWeeks),
        },
      ],
    },
    {
      label: 'Window',
      items: [
        { label: 'Eudora Mail', bold: true, action: () => doAction(() => toggleEmailClient()) },
        {
          label: usesInternetExplorer(state) ? 'Internet Explorer' : 'Netscape Navigator',
          bold: true,
          action: () => doAction(() => toggleWebsitePreview()),
        },
        { label: 'Usenet Newsgroups', bold: true, action: () => doAction(() => toggleNewsReader()) },
        { label: 'Website Preview', bold: true, action: () => doAction(() => toggleWebsitePreview()) },
        { label: 'Minesweeper', bold: true, action: () => doAction(() => toggleMinesweeper()) },
      ],
    },
    {
      label: 'Help',
      items: [
        { label: 'How to Play', bold: true, action: () => doAction(() => setShowHelp(true)) },
        {
          label: 'About EcomSimulator',
          action: () => {
            setShowAbout(true)
            setActiveMenu(null)
          },
        },
        { label: 'Report a Bug', disabled: true },
      ],
    },
  ]

  // Close dropdown when clicking outside the menu bar
  useEffect(() => {
    if (!activeMenu) return
    const handleClickOutside = (e) => {
      if (menuBarRef.current && !menuBarRef.current.contains(e.target)) {
        setActiveMenu(null)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [activeMenu])

  // Show "Saved" for three seconds after each week, or when the player saves.
  useEffect(() => {
    if (saveNotice === 0) return
    setShowSaved(true)
    const timer = setTimeout(() => setShowSaved(false), 3000)
    return () => clearTimeout(timer)
  }, [saveNotice])

  // Flash mail icon when new unread email arrives.
  useEffect(() => {
    if (unreadCount <= prevUnreadRef.current) {
      setMailFlash(false)
      prevUnreadRef.current = unreadCount
      return
    }
    prevUnreadRef.current = unreadCount
    const showTimer = setTimeout(() => setMailFlash(true), 0)
    const hideTimer = setTimeout(() => setMailFlash(false), 3000)
    return () => {
      clearTimeout(showTimer)
      clearTimeout(hideTimer)
    }
  }, [unreadCount])

  // Auto-dismiss email notification toast after 8 seconds
  useEffect(() => {
    if (!pendingEmailNotification) return
    const timer = setTimeout(() => dismissEmailNotification(), 8000)
    return () => clearTimeout(timer)
  }, [pendingEmailNotification, dismissEmailNotification])

  // Keyboard shortcuts 1-8 for navigation panels
  useEffect(() => {
    const panels = [
      'operations',
      'marketing',
      'staff',
      'finance',
      'technology',
      'customers',
      'funding',
      'competitors',
    ]
    const handleKey = (e) => {
      // Don't fire if typing in an input
      if (isTutorialLocked(useGameStore.getState())) return
      if (e.target.closest?.('input, textarea, select') || e.metaKey || e.ctrlKey || e.altKey) return
      const idx = parseInt(e.key) - 1
      if (idx >= 0 && idx < panels.length) {
        setPanel(panels[idx])
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [setPanel])

  if (!state) return null

  const unreadNewsCount = getNewsPosts(state).filter((p) => !readPostIds.includes(p.id)).length

  const monthlyRev = getMonthlyRevenue(state)
  const eraGoalPct = Math.min(100, (monthlyRev / ERA1_REVENUE_TARGET) * 100)

  return h(
    'div',
    { className: 'hud-hud' },
    h(
      'div',
      { className: 'win31-titlebar' },
      h('button', { className: 'win31-titlebar-btn-system', 'aria-label': 'System menu' }, '–'),
      h('span', { className: 'win31-titlebar-title' }, 'EcomSimulator — Business Manager'),
      h('button', { className: 'win31-titlebar-btn-minimize', 'aria-label': 'Minimize' }, '▼'),
      h(
        'button',
        {
          className: 'win31-titlebar-btn-close',
          'aria-label': 'Close',
          onClick: () => setShowExitConfirm(true),
        },
        '✕',
      ),
    ),
    h(
      'div',
      { className: 'hud-menuBar', ref: menuBarRef },
      menus.map((menu) =>
        h(
          'div',
          { key: menu.label, className: 'hud-menuItemWrapper' },
          h(
            'span',
            {
              className: `hud-menuItem ${activeMenu === menu.label ? 'hud-menuItemActive' : ''}`,
              onMouseDown: () => setActiveMenu(activeMenu === menu.label ? null : menu.label),
              onMouseEnter: () => {
                if (activeMenu) setActiveMenu(menu.label)
              },
            },
            menu.label,
          ),
          activeMenu === menu.label &&
            h(
              'div',
              { className: 'hud-dropdown' },
              menu.items.map((item, i) => {
                if (item.separator) {
                  return h('hr', { key: i, className: 'hud-dropdownSeparator' })
                }
                return h(
                  'button',
                  {
                    key: i,
                    className: `hud-dropdownItem ${item.bold ? 'hud-dropdownItemBold' : ''} ${item.disabled ? 'hud-dropdownItemDisabled' : ''}`,
                    disabled: !!item.disabled,
                    onClick: () => {
                      if (item.disabled) return
                      if (item.action) item.action()
                    },
                  },
                  item.label,
                )
              }),
            ),
        ),
      ),
    ),
    h(
      'div',
      { className: 'hud-toolbar' },
      NAV_ITEMS.map((item) =>
        h(
          'button',
          {
            key: item.id,
            className: `hud-toolbarBtn ${currentPanel === item.id ? 'hud-toolbarBtnActive' : ''}${pointAt(`nav-${item.id}`)}`,
            onClick: () => setPanel(item.id),
            title: `${PANEL_HINTS[item.id]} [${item.shortcut}]`,
          },
          h('span', { className: 'hud-toolbarIcon' }, item.icon),
          h('span', { className: 'hud-toolbarLabel' }, item.label),
        ),
      ),
      h('div', { className: 'hud-spacer' }),
      h(
        'button',
        { className: `hud-endTurnBtn${pointAt('endWeek')}`, onClick: requestEndTurn },
        h('span', { className: 'hud-toolbarIcon' }, '⏭'),
        h('span', { className: 'hud-toolbarLabel' }, 'End Week'),
      ),
    ),
    h(
      'div',
      { className: 'hud-quickLaunch' },
      h(
        'button',
        {
          className: `hud-quickLaunchBtn ${mailFlash ? 'hud-mailFlash' : ''}`,
          onClick: toggleEmailClient,
          title: 'Open Eudora Mail',
        },
        unreadCount > 0 ? `📧 Mail (${unreadCount})` : '📧 Mail',
      ),
      h(
        'button',
        {
          className: 'hud-quickLaunchBtn',
          onClick: toggleWebsitePreview,
          title: 'Open your store in the browser',
        },
        '🌐 Web',
      ),
      h(
        'button',
        {
          className: `hud-quickLaunchBtn ${unreadNewsCount > 0 ? 'hud-newsUnread' : ''}`,
          onClick: toggleNewsReader,
          title: 'Open Newsgroups',
        },
        unreadNewsCount > 0 ? `📰 News (${unreadNewsCount})` : '📰 News',
      ),
      h(
        'button',
        { className: 'hud-quickLaunchBtn', onClick: toggleWebsitePreview, title: 'View your store website' },
        '🏠 My Site',
      ),
      h(
        'button',
        { className: 'hud-quickLaunchBtn', onClick: toggleMinesweeper, title: 'Play Minesweeper' },
        '🎮 Games',
      ),
      h('div', { className: 'hud-spacer' }),
      h(
        'span',
        { className: 'hud-quickLaunchInfo' },
        h(
          'span',
          { className: state.cash >= 0 ? 'hud-statPositive' : 'hud-statNegative' },
          formatMoney(state.cash),
        ),
        h('span', { className: 'hud-quickLaunchYear' }, state.currentYear),
      ),
    ),
    showNoMarketingWarning &&
      h(
        'div',
        {
          style: {
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
          },
        },
        h(
          'div',
          {
            style: {
              background: '#c0c0c0',
              border: '2px outset #ffffff',
              padding: '0',
              minWidth: 360,
              maxWidth: 420,
              fontFamily: 'var(--font-family, Arial, sans-serif)',
            },
          },
          h(
            'div',
            {
              style: {
                background: '#000080',
                color: '#ffffff',
                padding: '3px 6px',
                fontSize: 12,
                fontWeight: 'bold',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              },
            },
            h('span', null, 'No Active Campaigns'),
          ),
          h(
            'div',
            { style: { padding: '16px 20px' } },
            h(
              'p',
              { style: { margin: '0 0 16px 0', fontSize: 13, lineHeight: 1.5 } },
              'You have no active marketing campaigns running. Without marketing, only organic traffic will visit your store this week.',
            ),
            h(
              'div',
              { style: { display: 'flex', justifyContent: 'flex-end', gap: 8 } },
              h(
                'button',
                {
                  onClick: confirmEndTurn,
                  style: {
                    padding: '4px 16px',
                    border: '2px outset #ffffff',
                    background: '#c0c0c0',
                    cursor: 'pointer',
                    fontSize: 12,
                  },
                },
                'Continue Anyway',
              ),
              h(
                'button',
                {
                  onClick: cancelEndTurn,
                  style: {
                    padding: '4px 16px',
                    border: '2px outset #ffffff',
                    background: '#c0c0c0',
                    cursor: 'pointer',
                    fontSize: 12,
                  },
                },
                'Go Back',
              ),
            ),
          ),
        ),
      ),
    showSaved && h('span', { key: saveNotice, className: 'hud-savedToast' }, '💾 Saved'),
    saveFailed &&
      h(
        'div',
        { className: 'hud-outageBanner', role: 'alert' },
        h('span', { className: 'hud-outageIcon' }, '⚠'),
        h(
          'span',
          { className: 'hud-outageText' },
          h('strong', null, 'NOT SAVING:'),
          " This browser won't store your game. Save a backup file before you close it. ",
          h('button', { onClick: downloadBackup }, 'Save Backup File'),
        ),
      ),
    pendingEmailNotification &&
      !isLocked &&
      h(
        'div',
        {
          className: 'hud-emailToast',
          onClick: () => {
            toggleEmailClient()
            dismissEmailNotification()
          },
          role: 'button',
          tabIndex: 0,
        },
        "You've Got Mail!",
      ),
    h(
      'div',
      { className: 'hud-goalBar' },
      h(
        'span',
        { className: 'hud-goalLabel' },
        `Goal: $${ERA1_REVENUE_TARGET.toLocaleString('en-US')} in sales a month`,
      ),
      h(
        'div',
        { className: 'hud-goalTrack' },
        h('div', {
          className: 'hud-goalFill',
          style: {
            width: `${eraGoalPct}%`,
            background: eraGoalPct >= 100 ? '#007700' : '#000080',
          },
        }),
      ),
      h(
        'span',
        { className: 'hud-goalValue' },
        formatMoney(monthlyRev),
        ' / ',
        formatMoney(ERA1_REVENUE_TARGET),
      ),
      Object.entries(state.activeSurges).length > 0 &&
        h(
          'span',
          { className: 'hud-surges' },
          Object.entries(state.activeSurges).map(([category, surge]) =>
            h(
              'span',
              { key: category, className: 'hud-surgeBadge' },
              category,
              ' ',
              surge.multiplier,
              'x (',
              surge.weeksLeft,
              'w)',
            ),
          ),
        ),
    ),
    lastReport?.outage &&
      showTurnSummary &&
      h(
        'div',
        { className: 'hud-outageBanner', role: 'alert' },
        h('span', { className: 'hud-outageIcon' }, '⚠'),
        h(
          'span',
          { className: 'hud-outageText' },
          h('strong', null, 'WEBSITE DOWN:'),
          ' ',
          lastReport.outage.cause,
          '.',
          ' ',
          'All orders this week were lost.',
        ),
      ),
    h(
      'div',
      { className: 'win31-statusbar' },
      h('div', { className: 'win31-statusbar-cell' }, '💰 ', formatMoney(state.cash)),
      h('div', { className: 'win31-statusbar-cell' }, '📈 ', formatMoney(state.weeklyRevenue), ' sales/wk'),
      h('div', { className: 'win31-statusbar-cell' }, '📦 ', state.totalOrdersFulfilled, ' orders'),
      h(
        'div',
        { className: 'win31-statusbar-cell' },
        '😊 ',
        Math.round((state.customerSatisfaction ?? 0) * 100),
        '% happy',
      ),
      h(
        'div',
        { className: 'win31-statusbar-cell' },
        'Wk ',
        state.turnNumber,
        ' · ',
        monthLabel(state.currentWeek),
        " '",
        String(state.currentYear).slice(-2),
        ' (W',
        state.currentWeek,
        '/52)',
      ),
    ),
    showExitConfirm &&
      h(
        'div',
        { className: 'hud-dialogOverlay', onMouseDown: () => setShowExitConfirm(false) },
        h(
          'div',
          { className: 'hud-dialogWindow', onMouseDown: (e) => e.stopPropagation() },
          h('div', { className: 'hud-dialogTitlebar' }, h('span', null, '– Exit EcomSimulator')),
          h(
            'div',
            { className: 'hud-dialogBody' },
            h(
              'span',
              { className: 'hud-dialogMessage' },
              saveFailed
                ? "This browser isn't saving your game. Save a backup file first, or this business will be lost."
                : 'Your business is saved. You can pick it up from the main menu.',
            ),
          ),
          h(
            'div',
            { className: 'hud-dialogButtons' },
            saveFailed &&
              h('button', { className: 'hud-dialogOk', onClick: downloadBackup }, 'Save Backup File'),
            h('button', { className: 'hud-dialogOk', onClick: exitToMenu }, 'Exit to Menu'),
            h('button', { className: 'hud-dialogOk', onClick: () => setShowExitConfirm(false) }, 'Cancel'),
          ),
        ),
      ),
    showHelp &&
      h(
        'div',
        { className: 'hud-dialogOverlay', onMouseDown: () => setShowHelp(false) },
        h(
          'div',
          { className: 'hud-dialogWindow', onMouseDown: (e) => e.stopPropagation() },
          h('div', { className: 'hud-dialogTitlebar' }, h('span', null, 'How to Play')),
          h('div', { className: 'tutorial-help' }, h(HowToPlay, null)),
          h(
            'div',
            { className: 'hud-dialogButtons' },
            h('button', { className: 'hud-dialogOk', onClick: () => setShowHelp(false) }, 'OK'),
          ),
        ),
      ),
    showAbout &&
      h(
        'div',
        { className: 'hud-dialogOverlay', onMouseDown: () => setShowAbout(false) },
        h(
          'div',
          { className: 'hud-dialogWindow', onMouseDown: (e) => e.stopPropagation() },
          h('div', { className: 'hud-dialogTitlebar' }, h('span', null, 'About EcomSimulator')),
          h(
            'div',
            { className: 'hud-aboutBody' },
            h('div', { className: 'hud-aboutTitle' }, 'EcomSimulator v1.0'),
            h('div', { className: 'hud-aboutSubtitle' }, 'Business Manager Edition'),
            h('div', null, '© 1994 Fictional Software Inc.'),
            h('div', null, 'All Rights Reserved.'),
            h('div', { style: { marginTop: 12 } }, 'Registered to: ', state.companyName),
            h('div', { className: 'hud-aboutSerial' }, 'Serial: 1234-5678-ABCD-EFGH'),
          ),
          h(
            'div',
            { className: 'hud-dialogButtons' },
            h('button', { className: 'hud-dialogOk', onClick: () => setShowAbout(false) }, 'OK'),
          ),
        ),
      ),
  )
}

// ===== StartMenu =====

// V13-FB-01: real Win 95 Start menu. Wires the previously-decorative
// Start button to a popover with Programs (panel shortcuts), Documents
// (Email/News/Browser), Find (decorative), Help (decorative), Shut Down.

const PROGRAMS = [
  { icon: '📦', label: 'Inventory', panel: 'operations' },
  { icon: '📢', label: 'Marketing', panel: 'marketing' },
  { icon: '👥', label: 'Payroll', panel: 'staff' },
  { icon: '📒', label: 'Ledger', panel: 'finance' },
  { icon: '💻', label: 'Tech', panel: 'technology' },
  { icon: '👤', label: 'Customers', panel: 'customers' },
  { icon: '💰', label: 'Funding', panel: 'funding' },
  { icon: '🏪', label: 'Rivals', panel: 'competitors' },
]

function StartMenu({ open, onClose }) {
  const setPanel = useGameStore((s) => s.setPanel)
  const toggleEmailClient = useGameStore((s) => s.toggleEmailClient)
  const toggleNewsReader = useGameStore((s) => s.toggleNewsReader)
  const toggleWebsitePreview = useGameStore((s) => s.toggleWebsitePreview)
  const exitToMenu = useGameStore((s) => s.exitToMenu)
  const saveFailed = useGameStore((s) => s.saveFailed)
  const downloadBackup = useGameStore((s) => s.downloadBackup)
  const ref = useRef(null)
  const [showShutDown, setShowShutDown] = useState(false)

  useEffect(() => {
    if (!open) return
    function onDocClick(e) {
      // The Start button opens and closes the menu itself.
      if (e.target.closest('.start-btn')) return
      if (ref.current && !ref.current.contains(e.target)) onClose()
    }
    function onEscape(e) {
      if (e.key !== 'Escape') return
      setShowShutDown(false)
      onClose()
    }
    document.addEventListener('mousedown', onDocClick)
    document.addEventListener('keydown', onEscape)
    return () => {
      document.removeEventListener('mousedown', onDocClick)
      document.removeEventListener('keydown', onEscape)
    }
  }, [open, onClose])

  if (!open) return null

  function handleProgram(panel) {
    setPanel(panel)
    onClose()
  }

  function handleDocument(action) {
    action()
    onClose()
  }

  function confirmShutDown() {
    setShowShutDown(false)
    onClose()
    exitToMenu()
  }

  return h(
    'div',
    { className: 'start-menu', ref: ref },
    h(
      'div',
      { className: 'start-spine' },
      h('span', { className: 'start-spineText' }, 'Windows', h('strong', null, '95')),
    ),
    h(
      'div',
      { className: 'start-body' },
      h(
        'div',
        { className: 'start-section' },
        h('div', { className: 'start-sectionLabel' }, 'Programs'),
        PROGRAMS.map((p) =>
          h(
            'button',
            { key: p.panel, className: 'start-item', onClick: () => handleProgram(p.panel) },
            h('span', { className: 'start-itemIcon' }, p.icon),
            h('span', { className: 'start-itemLabel' }, p.label),
          ),
        ),
      ),
      h('div', { className: 'start-divider' }),
      h(
        'div',
        { className: 'start-section' },
        h('div', { className: 'start-sectionLabel' }, 'Documents'),
        h(
          'button',
          { className: 'start-item', onClick: () => handleDocument(toggleEmailClient) },
          h('span', { className: 'start-itemIcon' }, '📧'),
          h('span', { className: 'start-itemLabel' }, 'Eudora Mail'),
        ),
        h(
          'button',
          { className: 'start-item', onClick: () => handleDocument(toggleNewsReader) },
          h('span', { className: 'start-itemIcon' }, '📰'),
          h('span', { className: 'start-itemLabel' }, 'Newsgroups'),
        ),
        h(
          'button',
          { className: 'start-item', onClick: () => handleDocument(toggleWebsitePreview) },
          h('span', { className: 'start-itemIcon' }, '🌐'),
          h('span', { className: 'start-itemLabel' }, 'Web Browser'),
        ),
      ),
      h('div', { className: 'start-divider' }),
      h(
        'div',
        { className: 'start-section' },
        h(
          'button',
          {
            className: 'start-itemDisabled',
            disabled: true,
            title: 'Not implemented in this shareware version.',
          },
          h('span', { className: 'start-itemIcon' }, '🔍'),
          h('span', { className: 'start-itemLabel' }, 'Find'),
        ),
        h(
          'button',
          { className: 'start-itemDisabled', disabled: true, title: 'Help has not been written yet.' },
          h('span', { className: 'start-itemIcon' }, '❓'),
          h('span', { className: 'start-itemLabel' }, 'Help'),
        ),
        h(
          'button',
          { className: 'start-item', onClick: () => setShowShutDown(true) },
          h('span', { className: 'start-itemIcon' }, '⏻'),
          h('span', { className: 'start-itemLabel' }, 'Shut Down...'),
        ),
      ),
    ),
    showShutDown &&
      h(
        'div',
        { className: 'start-shutdownOverlay', onMouseDown: () => setShowShutDown(false) },
        h(
          'div',
          { className: `win31-window start-shutdownDialog`, onMouseDown: (e) => e.stopPropagation() },
          h(
            'div',
            { className: 'win31-titlebar' },
            h('span', { className: 'win31-titlebar-title' }, 'Shut Down Windows'),
          ),
          h(
            'div',
            { className: 'start-shutdownBody' },
            h(
              'p',
              null,
              saveFailed
                ? "This browser isn't saving your game. Save a backup file first, or this business will be lost."
                : 'Your business is saved. You can pick it up from the main menu.',
            ),
          ),
          h(
            'div',
            { className: 'start-shutdownButtons' },
            saveFailed && h('button', { onClick: downloadBackup }, 'Save Backup File'),
            h('button', { onClick: confirmShutDown }, 'Shut Down'),
            h('button', { onClick: () => setShowShutDown(false) }, 'Cancel'),
          ),
        ),
      ),
  )
}

// ===== GameScreen =====

const PANELS = {
  operations: OperationsPanel,
  marketing: MarketingPanel,
  staff: StaffPanel,
  finance: FinancePanel,
  technology: TechnologyPanel,
  customers: CustomersPanel,
  funding: FundingPanel,
  competitors: CompetitorPanel,
}

function GameScreen() {
  const currentPanel = useGameStore((s) => s.currentPanel)
  const showNewsReader = useGameStore((s) => s.showNewsReader)
  const showWelcome = useGameStore((s) => s.showWelcome)
  // The final week's summary comes first, so the player sees what happened.
  const showGameOver = useGameStore((s) => s.showGameOver && !s.showTurnSummary)
  const showMinesweeper = useGameStore((s) => s.showMinesweeper)
  const toggleMinesweeper = useGameStore((s) => s.toggleMinesweeper)
  // Waits for the week's reports to be closed, so the scene isn't hidden.
  const showWindowsTransition = useGameStore(
    (s) => s.showWindowsTransition && !s.showTurnSummary && !s.showYearEnd && !s.showOutOfMoney,
  )
  const pendingTransitionLabel = useGameStore((s) => s.pendingTransitionLabel)
  const dismissWindowsTransition = useGameStore((s) => s.dismissWindowsTransition)
  const showYearEnd = useGameStore((s) => s.showYearEnd && !s.showTurnSummary)
  const showOutOfMoney = useGameStore((s) => s.showOutOfMoney && !s.showTurnSummary && !s.showYearEnd)
  const bobIconUnlocked = useGameStore((s) => s.gameState?.bobIconUnlocked ?? false)
  const showRoverOverlay = useGameStore((s) => s.showRoverOverlay)
  const toggleWebsitePreview = useGameStore((s) => s.toggleWebsitePreview)
  const showRover = useGameStore((s) => s.showRover)
  const isProcessing = useGameStore((s) => s.isProcessing)
  const gameState = useGameStore((s) => s.gameState)
  const currentYear = gameState.currentYear
  const isLocked = useGameStore(isTutorialLocked)
  const PanelComponent = PANELS[currentPanel] || OperationsPanel

  // Still the old desktop until the setup scene has run.
  const isWin95 = hasWindows95(gameState) && !useGameStore((s) => s.showWindowsTransition)

  // Simple clock string for the Win95 taskbar
  const now = new Date()
  const clockStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

  // V13-FB-01: Start menu popover state
  const [startMenuOpen, setStartMenuOpen] = useState(false)

  // V13-FB-03: one-shot 'double-click to open' hint when the Bob icon
  // first appears on the desktop. Auto-dismisses after 2.5 seconds.
  // State writes happen via timer callbacks to satisfy the
  // react-hooks/set-state-in-effect rule.
  const [showBobHint, setShowBobHint] = useState(false)
  const [bobHintEverShown, setBobHintEverShown] = useState(false)
  useEffect(() => {
    if (!bobIconUnlocked || bobHintEverShown) return
    const show = setTimeout(() => {
      setShowBobHint(true)
      setBobHintEverShown(true)
    }, 0)
    const hide = setTimeout(() => setShowBobHint(false), 2500)
    return () => {
      clearTimeout(show)
      clearTimeout(hide)
    }
  }, [bobIconUnlocked, bobHintEverShown])

  return h(
    'div',
    {
      className: `era1 ${isWin95 ? 'win95' : ''} ${isProcessing ? 'cursor-wait' : ''} ${isLocked ? 'tutorial-locked' : ''} screen-desktop`,
    },
    h(
      'div',
      { className: 'screen-desktopIcons' },
      h(
        'button',
        {
          className: 'screen-desktopIcon',
          onClick: toggleWebsitePreview,
          title: 'Open your store in the browser',
          'aria-label': 'The Internet',
        },
        h('span', { className: 'screen-desktopIconImg' }, '🌐'),
        h('span', { className: 'screen-desktopIconLabel' }, 'The Internet'),
      ),
      bobIconUnlocked &&
        h(
          'div',
          { className: 'screen-bobIconWrap' },
          h(
            'button',
            {
              className: 'screen-desktopIcon',
              onDoubleClick: showRover,
              title: 'Double-click to open',
              'aria-label': 'Bob',
            },
            h('span', { className: 'screen-desktopIconImg' }, '🏠'),
            h('span', { className: 'screen-desktopIconLabel' }, 'Bob 1.00'),
          ),
          showBobHint &&
            h(
              'div',
              { className: 'screen-bobHint', role: 'status', 'aria-live': 'polite' },
              'Double-click to open Bob',
            ),
        ),
    ),
    h(
      'div',
      { className: `win31-window screen-gameWindow` },
      h(HUD, null),
      h(Guide, null),
      h('div', { className: 'screen-content' }, h(PanelComponent, null)),
      h(CompetitorTicker, null),
      isWin95 &&
        h(
          'div',
          { className: 'win95-taskbar' },
          h(
            'button',
            {
              className: `start-btn ${startMenuOpen ? 'screen-startBtnActive' : ''}`,
              onClick: () => setStartMenuOpen((o) => !o),
              type: 'button',
              'aria-haspopup': 'menu',
              'aria-expanded': startMenuOpen,
            },
            h(
              'div',
              { className: 'start-btn-logo' },
              h('span', null),
              h('span', null),
              h('span', null),
              h('span', null),
            ),
            'Start',
          ),
          h('div', { className: 'taskbar-spacer' }),
          h('span', { className: 'taskbar-year-badge' }, 'Win 95 — ', currentYear),
          h('span', { className: 'taskbar-clock' }, clockStr),
        ),
    ),
    h(EventPopup, null),
    h(TurnSummary, null),
    h(EmailClient, null),
    showNewsReader && h(NewsReader, null),
    h(WebsitePreview, null),
    showWelcome && h(WelcomeOverlay, null),
    showGameOver && h(GameOverScreen, null),
    showMinesweeper && h(Minesweeper, { onClose: toggleMinesweeper }),
    showYearEnd && h(YearEndOverlay, null),
    showOutOfMoney && h(OutOfMoney, null),
    showRoverOverlay && h(RoverOverlay, null),
    h(RoverAmbient, null),
    h(StartMenu, { open: startMenuOpen, onClose: () => setStartMenuOpen(false) }),
    showWindowsTransition &&
      h(WindowsTransition, { label: pendingTransitionLabel, onComplete: dismissWindowsTransition }),
    h(DevMenu, null),
  )
}

// ===== MainMenu =====

const DIALUP_MESSAGES = [
  'Initializing modem...',
  'ATZ OK',
  'ATDT 1-800-DOTCOM',
  '',
  'CONNECT 28800',
  'Verifying username and password...',
  'Authenticated.',
  '',
  'Establishing PPP connection...',
  'Negotiating IP address...',
  'IP Address: 192.168.1.42',
  '',
  'Connected to the Information Superhighway!',
  'Loading Netscape Navigator...',
  '',
  '🌐 Welcome to the World Wide Web!',
]

// One row on the main menu. The row keeps its size while asking about deleting,
// so nothing moves under the cursor.
function SavedBusiness({ save, confirming, onOpen, onAskDelete, onCancelDelete, onDelete }) {
  const name = save.damaged ? 'Unreadable save' : save.companyName
  let detail = 'This save is damaged and cannot be opened.'
  if (!save.damaged) {
    detail = `Week ${save.week}, ${save.year} · ${save.bankrupt ? 'Bankrupt' : formatMoney(save.cash)}`
  }
  if (confirming) {
    return h(
      'div',
      { className: 'menu-save' },
      h('span', { className: 'menu-saveAsk' }, `Delete ${name} for good?`),
      h('button', { className: 'menu-saveBtn', onClick: onCancelDelete }, 'Keep'),
      h('button', { className: 'menu-saveBtn', onClick: onDelete }, 'Delete'),
    )
  }
  return h(
    'div',
    { className: 'menu-save' },
    h(
      'button',
      { className: 'menu-saveOpen', onClick: onOpen, disabled: !!save.damaged },
      h('strong', null, `📂 ${name}`),
      h('span', null, detail),
    ),
    h(
      'button',
      { className: 'menu-saveBtn', onClick: onAskDelete, 'aria-label': `Delete ${name}` },
      'Delete',
    ),
  )
}

function MainMenu() {
  const [showNewGame, setShowNewGame] = useState(false)
  const [companyName, setCompanyName] = useState('')
  const [dialupPhase, setDialupPhase] = useState('idle')
  const [dialupLines, setDialupLines] = useState([])
  const [dialupProgress, setDialupProgress] = useState(0)
  const [devMode, setDevMode] = useState(false)
  const [clickCount, setClickCount] = useState(0)
  const pendingStart = useRef(false)
  const newGame = useGameStore((s) => s.newGame)
  const loadSavedGame = useGameStore((s) => s.loadSavedGame)
  const startTestGame = useGameStore((s) => s.startTestGame)

  const [saves, setSaves] = useState(listSaves)
  const [confirmDelete, setConfirmDelete] = useState(null) // the slot being deleted
  const [message, setMessage] = useState('')
  const isFull = saves.length >= SAVE_SLOTS.length

  function handleTitleClick() {
    const newCount = clickCount + 1
    setClickCount(newCount)
    if (newCount >= 5) {
      setDevMode((prev) => !prev)
      setClickCount(0)
    }
  }

  useEffect(() => {
    if (clickCount > 0 && clickCount < 5) {
      const timer = setTimeout(() => setClickCount(0), 2000)
      return () => clearTimeout(timer)
    }
  }, [clickCount])

  useEffect(() => {
    if (dialupPhase !== 'connecting') return

    let lineIndex = 0
    const interval = setInterval(() => {
      if (lineIndex < DIALUP_MESSAGES.length) {
        setDialupLines((prev) => [...prev, DIALUP_MESSAGES[lineIndex]])
        setDialupProgress(Math.round(((lineIndex + 1) / DIALUP_MESSAGES.length) * 100))
        lineIndex++
      } else {
        clearInterval(interval)
        setTimeout(() => {
          setDialupPhase('done')
          if (pendingStart.current) {
            newGame(companyName.trim() || 'My Store')
          }
        }, 800)
      }
    }, 350)

    return () => clearInterval(interval)
    // Runs only when the phase changes: starting over would restart the dialing.
  }, [dialupPhase])

  const handleStart = () => {
    pendingStart.current = true
    // Ask the browser not to clear this site's saves when it runs low on space.
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {})
    setDialupLines([])
    setDialupProgress(0)
    setDialupPhase('connecting')
  }

  const handleDelete = (slot) => {
    deleteSlot(slot)
    setConfirmDelete(null)
    setMessage('')
    setSaves(listSaves())
  }

  const handleBackupFile = (e) => {
    const input = e.target
    const file = input.files[0]
    if (!file) return
    file.text().then((text) => {
      input.value = '' // so the same file can be chosen again
      const slot = findFreeSlot()
      if (!readSaveText(text)) setMessage("That file isn't an EcomSimulator backup.")
      else if (!slot) setMessage('All three save slots are full. Delete one first.')
      else if (!writeSlot(slot, text)) setMessage("This browser won't store saved games.")
      else {
        const updated = listSaves()
        setSaves(updated)
        setMessage(updated.length < SAVE_SLOTS.length ? 'Backup loaded.' : '')
      }
    })
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && showNewGame) handleStart()
  }

  // Dial-up connection screen
  if (dialupPhase === 'connecting') {
    return h(
      'div',
      { className: 'era1 dialup-overlay' },
      h(
        'div',
        { className: 'win31-window dialup-window' },
        h(
          'div',
          { className: 'win31-titlebar' },
          h('span', { className: 'win31-titlebar-title' }, '📞 Connecting to Internet...'),
          h(
            'div',
            { className: 'win31-titlebar-buttons' },
            h('button', { className: 'win31-titlebar-btn' }, '×'),
          ),
        ),
        h(
          'div',
          { className: 'dialup-body' },
          h('p', null, 'Dialing your Internet Service Provider...'),
          h(
            'div',
            { className: 'dialup-status' },
            dialupLines.map((line, i) => h('div', { key: i }, line)),
            h('span', { className: 'blink' }, '█'),
          ),
          h(
            'div',
            { className: 'dialup-progress' },
            h('div', { className: 'dialup-progress-bar', style: { width: `${dialupProgress}%` } }),
          ),
          h(
            'p',
            { style: { textAlign: 'center', fontSize: 'var(--font-size-xs)', color: '#666' } },
            dialupProgress < 100 ? 'Please wait...' : 'Connected!',
          ),
        ),
      ),
    )
  }

  return h(
    'div',
    { className: `era1 menu-desktop` },
    devMode &&
      h(
        'div',
        { className: 'menu-devPanel' },
        h('strong', null, 'Dev Mode — Jump to Year'),
        h(
          'div',
          { className: 'menu-devYears' },
          [1994, 1995, 1996, 1997, 1998, 1999].map((year) =>
            h('button', { key: year, onClick: () => startTestGame(year) }, year),
          ),
        ),
        h('button', { onClick: () => setDevMode(false) }, 'Close'),
      ),
    h(
      'div',
      { className: `win31-window menu-mainWindow` },
      h(
        'div',
        { className: 'win31-titlebar' },
        h('button', { className: 'win31-sys-btn' }, '–'),
        h('span', { className: 'netscape-titlebar-title' }, 'Netscape - [Welcome to Netscape]'),
        h('button', { className: 'win31-min-btn' }, '▼'),
      ),
      h(
        'div',
        { className: 'menu-windowBody' },
        h(
          'div',
          { className: 'netscape-menubar' },
          h('span', { className: 'netscape-menu-item' }, 'File'),
          h('span', { className: 'netscape-menu-item' }, 'Edit'),
          h('span', { className: 'netscape-menu-item' }, 'View'),
          h('span', { className: 'netscape-menu-item' }, 'Go'),
          h('span', { className: 'netscape-menu-item' }, 'Bookmarks'),
          h('span', { className: 'netscape-menu-item' }, 'Help'),
        ),
        h(
          'div',
          { className: 'netscape-toolbar' },
          h('button', null, h('span', { className: 'toolbar-icon' }, '⬅'), 'Back'),
          h('button', null, h('span', { className: 'toolbar-icon' }, '➡'), 'Forward'),
          h('button', null, h('span', { className: 'toolbar-icon' }, '🏠'), 'Home'),
          h('button', null, h('span', { className: 'toolbar-icon' }, '🔄'), 'Reload'),
          h('button', null, h('span', { className: 'toolbar-icon' }, '📷'), 'Images'),
          h('button', null, h('span', { className: 'toolbar-icon' }, '🖨'), 'Print'),
          h('button', null, h('span', { className: 'toolbar-icon' }, '🔍'), 'Find'),
          h('button', null, h('span', { className: 'toolbar-icon' }, '🛑'), 'Stop'),
          h('div', { style: { flex: 1 } }),
          h('div', { className: 'netscape-throbber' }, 'N'),
        ),
        h(
          'div',
          { className: 'netscape-location' },
          h('label', { className: 'netscape-location-label' }, 'Netsite:'),
          h('input', { className: 'location-input', value: 'http://www.ecomsimulator.com/', readOnly: true }),
        ),
        h(
          'div',
          { className: `netscape-content menu-content` },
          h(
            'div',
            { className: 'menu-pageInner' },
            h(
              'h1',
              { className: 'menu-title' },
              h('span', { className: 'menu-star' }, '★'),
              ' ',
              h('span', { onClick: handleTitleClick, style: { cursor: 'default' } }, 'EcomSimulator'),
              ' ',
              h('span', { className: 'menu-star' }, '★'),
            ),
            h('p', { className: 'menu-subtitle' }, 'Build an ecommerce empire from garage to IPO'),
            h('hr', { className: 'separator' }),
            h(
              'div',
              { className: 'menu-menu' },
              !showNewGame
                ? h(
                    Fragment,
                    null,
                    saves.map((save) =>
                      h(SavedBusiness, {
                        key: save.slot,
                        save,
                        confirming: confirmDelete === save.slot,
                        onOpen: () => loadSavedGame(save.slot),
                        onAskDelete: () => setConfirmDelete(save.slot),
                        onCancelDelete: () => setConfirmDelete(null),
                        onDelete: () => handleDelete(save.slot),
                      }),
                    ),
                    h(
                      'button',
                      { className: 'menu-menuBtn', onClick: () => setShowNewGame(true), disabled: isFull },
                      '🆕 New Game',
                    ),
                    h(
                      'label',
                      { className: 'menu-backup' },
                      'Load a backup file',
                      h('input', {
                        type: 'file',
                        accept: '.json,application/json',
                        onChange: handleBackupFile,
                      }),
                    ),
                    h(
                      'p',
                      { className: 'menu-saveNote', role: 'status' },
                      message ||
                        (isFull
                          ? 'All three save slots are full. Delete one to start a new business.'
                          : 'Your business saves by itself in this browser.'),
                    ),
                  )
                : h(
                    'div',
                    { className: 'menu-newGameForm' },
                    h(
                      'div',
                      { className: 'menu-formGroup' },
                      h('label', null, 'Name Your Company:'),
                      h('input', {
                        type: 'text',
                        value: companyName,
                        onChange: (e) => setCompanyName(e.target.value),
                        onKeyDown: handleKeyDown,
                        placeholder: 'My Store',
                        autoFocus: true,
                        className: 'menu-nameInput',
                      }),
                    ),
                    h(
                      'div',
                      { className: 'menu-formButtons' },
                      h(
                        'button',
                        { className: 'menu-menuBtn', onClick: handleStart },
                        '🚀 Launch My Startup!',
                      ),
                      h('button', { onClick: () => setShowNewGame(false) }, '← Back'),
                    ),
                  ),
            ),
            h('hr', { className: 'separator' }),
            h(
              'div',
              { className: 'menu-footer' },
              h('span', { className: 'under-construction' }, '🚧 UNDER CONSTRUCTION 🚧'),
              h('p', { className: 'menu-footerText' }, 'Best viewed with Netscape Navigator at 640×480'),
              h(
                'p',
                { className: 'menu-hitCounter' },
                'You are visitor #',
                h('span', { className: 'menu-counterDigits' }, '000001'),
              ),
            ),
          ),
        ),
        h(
          'div',
          { className: 'netscape-statusbar' },
          h('span', { className: 'security-icon' }, '🔓'),
          h('span', null, 'Document: Done'),
        ),
      ),
    ),
  )
}

// ===== App =====

function App() {
  const isGameActive = useGameStore((s) => s.isGameActive)

  return h('div', { id: 'app' }, isGameActive ? h(GameScreen, null) : h(MainMenu, null))
}
