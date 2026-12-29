/*
 * engine.js - the simulation: money, orders, rivals, news events and emails.
 * Never touches the page, so it can be tested on its own (see dev/test).
 */

// Shown to players: $950.00, $12.5K, -$1.2M
function formatMoney(amount) {
  const sign = amount < 0 ? '-' : ''
  const abs = Math.abs(amount)
  if (abs >= 1_000_000) return `${sign}$${(abs / 1_000_000).toFixed(1)}M`
  if (abs >= 1_000) return `${sign}$${(abs / 1_000).toFixed(1)}K`
  return `${sign}$${abs.toFixed(2)}`
}
// ===== GameState =====

function createGameState(companyName = 'My Store') {
  return {
    cash: STARTING_CASH,
    currentYear: STARTING_YEAR,
    currentWeek: STARTING_WEEK,
    turnNumber: 0,
    companyName,
    totalRevenue: 0,
    totalExpenses: 0,
    totalFundingReceived: 0,
    weeklyRevenue: 0,
    weeklyExpenses: 0,
    revenueHistory: [],
    expenseHistory: [],
    products: [],
    employees: [],
    campaigns: [],
    competitors: [],
    totalOrdersReceived: 0,
    totalOrdersFulfilled: 0,
    totalOrdersFailed: 0,
    lastYearOrdersSnapshot: 0,
    customerSatisfaction: 0.5,
    brandAwareness: 0,
    marketShare: 0,
    websiteQuality: BASE_WEBSITE_QUALITY,
    websiteFeatures: ['basic_html_site'],
    websiteDown: false,
    outageCause: undefined,
    currentEra: 1,
    unlockedChannels: [],
    triggeredEvents: [],
    devQueue: [],
    fundingRounds: [],
    totalEquityGiven: 0,
    vcGrowthTarget: 0,
    vcCheckTurn: 0,
    vcMissedQuarters: 0,
    lastVcCheckRevenue: 0,
    activeSurges: {},
    bobIconUnlocked: false,
    chainStates: {},
    nearlyBought: 0, // part of a sale carried over to next week
    acceptedDebt: null, // cash when the player last chose to trade in the red
    goalReachedTurn: null,
  }
}

// Keeps one running total per week and source. One entry per order would make
// the save grow until the browser refused to store it.
function addToHistory(history, turn, amount, source) {
  for (let i = history.length - 1; i >= 0 && history[i].turn === turn; i--) {
    if (history[i].source === source) {
      history[i].amount += amount
      return
    }
  }
  history.push({ turn, amount, source })
}

function recordRevenue(state, amount, source) {
  state.cash += amount
  state.weeklyRevenue += amount
  state.totalRevenue += amount
  addToHistory(state.revenueHistory, state.turnNumber, amount, source)
}

function recordExpense(state, amount, source) {
  state.cash -= amount
  state.weeklyExpenses += amount
  state.totalExpenses += amount
  addToHistory(state.expenseHistory, state.turnNumber, amount, source)
}

// Something bought between weeks, such as stock. It counts as money spent, but
// not as part of the store's weekly running costs.
function recordPurchase(state, amount, source) {
  state.cash -= amount
  state.totalExpenses += amount
  addToHistory(state.expenseHistory, state.turnNumber, amount, source)
}

function resetWeeklyTotals(state) {
  state.weeklyRevenue = 0
  state.weeklyExpenses = 0
}

function advanceWeek(state) {
  state.currentWeek += 1
  if (state.currentWeek > WEEKS_PER_YEAR) {
    state.currentWeek = 1
    state.currentYear += 1
  }
  state.turnNumber += 1
}

// True once the calendar reaches a { year, week } date.
function hasReached(state, date) {
  return state.currentYear > date.year || (state.currentYear === date.year && state.currentWeek >= date.week)
}

function hasWindows95(state) {
  return hasReached(state, ERA_TRANSITIONS[0])
}

function usesInternetExplorer(state) {
  return hasReached(state, INTERNET_EXPLORER_DATE)
}

// The newsgroup posts written by now. Each appears in the week it is dated.
function getNewsPosts(state) {
  return newsgroupPosts.filter((post) => {
    const date = new Date(post.date)
    const year = date.getUTCFullYear()
    const day = (Date.UTC(year, date.getUTCMonth(), date.getUTCDate()) - Date.UTC(year, 0, 1)) / 86400000
    return hasReached(state, { year, week: Math.min(WEEKS_PER_YEAR, Math.floor(day / 7) + 1) })
  })
}

function getMarketSize(state) {
  const years = Object.keys(MARKET_SIZE).map(Number)
  const lastYear = years[years.length - 1]
  if (state.currentYear >= lastYear) return MARKET_SIZE[lastYear]
  const from = MARKET_SIZE[state.currentYear] ?? 1
  const to = MARKET_SIZE[state.currentYear + 1] ?? from
  return from + ((to - from) * (state.currentWeek - 1)) / WEEKS_PER_YEAR
}

// What one sale leaves after paying for the product and the postage.
function getUnitProfit(product) {
  return product.sellPrice - product.buyCost - product.weight * SHIPPING_PER_POUND
}

function getMonthlyRevenue(state) {
  const cutoff = state.turnNumber - 4
  return state.revenueHistory.filter((e) => e.turn >= cutoff).reduce((sum, e) => sum + e.amount, 0)
}

function serializeState(state) {
  return JSON.stringify(state)
}

function deserializeState(json) {
  return JSON.parse(json)
}

function migrateV1(raw) {
  const defaults = createGameState(raw.companyName ?? 'My Store')
  // Spread: raw fields overwrite defaults; missing raw fields keep defaults
  const migrated = {
    ...defaults,
    ...raw,
  }
  // Ensure array fields are arrays (guard against null from old saves)
  migrated.products = Array.isArray(raw.products)
    ? raw.products.map((p) => ({
        ...p,
        // An older version could save an impossible price, which came back empty.
        sellPrice: Number.isFinite(p.sellPrice) ? p.sellPrice : (p.baseSellPrice ?? 0),
        salesHistory: Array.isArray(p.salesHistory) ? p.salesHistory : [],
      }))
    : []
  migrated.employees = Array.isArray(raw.employees) ? raw.employees : []
  migrated.campaigns = Array.isArray(raw.campaigns) ? raw.campaigns : []
  migrated.competitors = Array.isArray(raw.competitors) ? raw.competitors : []
  migrated.revenueHistory = Array.isArray(raw.revenueHistory) ? raw.revenueHistory : []
  migrated.expenseHistory = Array.isArray(raw.expenseHistory) ? raw.expenseHistory : []
  migrated.websiteFeatures = Array.isArray(raw.websiteFeatures) ? raw.websiteFeatures : ['basic_html_site']
  migrated.unlockedChannels = Array.isArray(raw.unlockedChannels) ? raw.unlockedChannels : []
  migrated.triggeredEvents = Array.isArray(raw.triggeredEvents) ? raw.triggeredEvents : []
  migrated.devQueue = Array.isArray(raw.devQueue) ? raw.devQueue : []
  migrated.fundingRounds = Array.isArray(raw.fundingRounds) ? raw.fundingRounds : []
  migrated.totalFundingReceived = typeof raw.totalFundingReceived === 'number' ? raw.totalFundingReceived : 0
  migrated.activeSurges =
    typeof raw.activeSurges === 'object' && raw.activeSurges !== null && !Array.isArray(raw.activeSurges)
      ? raw.activeSurges
      : {}
  migrated.websiteDown = typeof raw.websiteDown === 'boolean' ? raw.websiteDown : false
  migrated.outageCause = typeof raw.outageCause === 'string' ? raw.outageCause : undefined
  migrated.lastYearOrdersSnapshot =
    typeof raw.lastYearOrdersSnapshot === 'number' ? raw.lastYearOrdersSnapshot : 0
  migrated.bobIconUnlocked = typeof raw.bobIconUnlocked === 'boolean' ? raw.bobIconUnlocked : false
  migrated.chainStates =
    typeof raw.chainStates === 'object' && raw.chainStates !== null && !Array.isArray(raw.chainStates)
      ? raw.chainStates
      : {}
  return migrated
}

// ===== trustScore =====

// Shared trust score calculation — used by both the CustomersPanel and SimulationEngine.

/**
 * Returns a trust score between 0.0 and 1.0.
 *
 * In 1994 the baseline trust in online shopping was extremely low (~10%).
 * Each website feature and staffing choice builds credibility incrementally.
 */
function calculateTrustScore(state) {
  let trust = 0.1 // Base: people are very skeptical of the internet

  if (state.websiteFeatures.includes('product_pages')) trust += 0.1
  if (state.websiteFeatures.includes('shopping_cart')) trust += 0.15
  if (state.websiteFeatures.includes('search_bar')) trust += 0.05
  if (state.websiteFeatures.includes('secure_checkout')) trust += 0.25

  // Customer satisfaction feeds into perceived reliability
  trust += state.customerSatisfaction * 0.05

  // Having dedicated customer service staff signals legitimacy
  const hasCS = state.employees.some((e) => e.role === 'cs')
  if (hasCS) trust += 0.05

  return Math.min(1.0, trust)
}

// ===== SimulationEngine =====

function processTick(state) {
  const traffic = estimateTraffic(state)
  processCampaignReach(state)
  const conversionRate = calculateConversionRate(state)
  const trustScore = calculateTrustScore(state)

  const report = {
    ordersReceived: 0,
    ordersFulfilled: 0,
    ordersFailed: 0, // more than you could pack
    ordersSoldOut: 0, // you had none left
    revenue: 0,
    expenses: 0,
    stockSpent: 0, // paid for stock before this week began
    costOfGoods: 0, // what the items sold this week had cost
    competitorActions: [],
    events: [],
    bankrupt: false,
    goalReached: false,
    vcCheckResult: undefined,
    productSales: {},
    traffic,
    trustScore,
    conversionRate,
    turnEvents: [],
    bottleneck: undefined,
    yearRolledOver: false,
  }

  resetWeeklyTotals(state)

  // FB-02 website downtime: when websiteDown is set (by a websiteOutage event
  // effect), short-circuit order generation and record the counterfactual
  // for the TurnSummary. Single-week hit per D-05; flag clears before return.
  let orders = []
  if (state.websiteDown) {
    const counterfactualBuyers = Math.max(0, Math.floor(traffic * conversionRate))
    report.outage = {
      ordersLost: counterfactualBuyers,
      trustDelta: -OUTAGE_SATISFACTION_DROP,
      cause: state.outageCause ?? 'Website down',
    }
    state.customerSatisfaction = Math.max(0, state.customerSatisfaction - OUTAGE_SATISFACTION_DROP)
    // orders stays empty — no fulfillment runs this week
  } else {
    orders = generateOrders(state, traffic, conversionRate)
  }
  report.ordersReceived = orders.length
  state.totalOrdersReceived += orders.length

  const fulfillment = fulfillOrders(state, orders, report)
  report.ordersFulfilled = fulfillment.fulfilled
  report.ordersFailed = fulfillment.failed
  report.ordersSoldOut = fulfillment.soldOut
  state.totalOrdersFulfilled += fulfillment.fulfilled
  state.totalOrdersFailed += fulfillment.failed + fulfillment.soldOut

  processCampaigns(state)
  paySalaries(state)
  payStorageCosts(state)
  processDevQueue(state)

  // VC performance check (every 12 turns / quarterly)
  if (state.vcGrowthTarget > 0 && state.turnNumber > 0 && state.turnNumber >= state.vcCheckTurn) {
    const vcResult = checkVcPerformance(state)
    report.vcCheckResult = vcResult
    if (vcResult.cashPenalty > 0) recordExpense(state, vcResult.cashPenalty, 'investors')
    // Next review in a quarter, unless the investors have walked away.
    state.vcCheckTurn = state.vcGrowthTarget > 0 ? state.turnNumber + 12 : 0
    state.lastVcCheckRevenue = getMonthlyRevenue(state)
  }

  report.revenue = state.weeklyRevenue
  report.expenses = state.weeklyExpenses
  report.stockSpent = state.expenseHistory
    .filter((e) => e.turn === state.turnNumber && e.source === 'stock')
    .reduce((sum, e) => sum + e.amount, 0)
  report.bankrupt = isBankrupt(state)

  // Update customer satisfaction based on fulfillment rate (ECON-12).
  // Skip on outage weeks (FB-02) — the outage already applied its own
  // -OUTAGE_SATISFACTION_DROP, and the empty-orders fallback (1.0) would
  // otherwise flip the hit into a boost.
  if (!report.outage) {
    const fulfillmentRate = orders.length > 0 ? fulfillment.fulfilled / orders.length : 1.0
    if (fulfillmentRate >= SATISFACTION_GOOD_THRESHOLD) {
      state.customerSatisfaction += SATISFACTION_GOOD_DELTA
    } else if (fulfillmentRate < SATISFACTION_BAD_THRESHOLD) {
      state.customerSatisfaction += SATISFACTION_BAD_DELTA
    } else {
      state.customerSatisfaction += SATISFACTION_NEUTRAL_DELTA
    }
  }
  state.customerSatisfaction = Math.min(1, Math.max(0, state.customerSatisfaction))

  // Tick down active demand surges (ECON-10)
  for (const category of Object.keys(state.activeSurges)) {
    state.activeSurges[category].weeksLeft -= 1
    if (state.activeSurges[category].weeksLeft <= 0) {
      delete state.activeSurges[category]
    }
  }

  // Update per-product sales history (last 8 weeks)
  for (const product of state.products) {
    const unitsSold = report.productSales[product.id] ?? 0
    if (!Array.isArray(product.salesHistory)) {
      product.salesHistory = []
    }
    product.salesHistory.push(unitsSold)
    if (product.salesHistory.length > 8) {
      product.salesHistory.shift()
    }
  }

  // FB-02 auto-recovery (D-05): downtime is a single-week hit. Always clear
  // the transient flags — unconditionally, not gated on report.outage — so
  // that even a stray manual set resolves within one tick.
  state.websiteDown = false
  state.outageCause = undefined

  report.bottleneck = diagnoseBottleneck(state, report)
  report.turnEvents = buildTurnEvents(state, report)

  const yearBefore = state.currentYear
  advanceWeek(state)
  report.yearRolledOver = state.currentYear > yearBefore
  return report
}

/**
 * Evaluate whether the player is meeting VC growth targets.
 * Called every 12 turns (quarterly).
 */
function checkVcPerformance(state) {
  const currentRevenue = getMonthlyRevenue(state)
  const previousRevenue = state.lastVcCheckRevenue

  // On first check there's no prior period — just set baseline
  if (previousRevenue === 0) {
    return { type: 'none', message: '', cashPenalty: 0 }
  }

  const growthPct = previousRevenue > 0 ? ((currentRevenue - previousRevenue) / previousRevenue) * 100 : 0

  const targetPct = state.vcGrowthTarget

  if (growthPct >= targetPct) {
    // Met target — reset miss streak
    state.vcMissedQuarters = 0
    return { type: 'none', message: '', cashPenalty: 0 }
  }

  // Missed target
  state.vcMissedQuarters += 1

  if (state.vcMissedQuarters === 1) {
    return {
      type: 'warning',
      message: `Your investors expected ${targetPct.toFixed(0)}% monthly revenue growth this quarter. You delivered ${growthPct.toFixed(1)}%. They are not pleased. "We need to have a call."`,
      cashPenalty: 0,
    }
  }

  if (state.vcMissedQuarters === 2) {
    // Force a cash penalty (investor pulls back advisory fees or demands refund of expenses)
    const penalty = Math.max(0, Math.min(state.cash * 0.1, 2500))
    return {
      type: 'penalty',
      message: `Two consecutive quarters below the ${targetPct.toFixed(0)}% growth target. Your investors have demanded a "restructuring." They've clawed back $${penalty.toFixed(0)} in management fees and want a new growth plan by end of month.`,
      cashPenalty: penalty,
    }
  }

  // 3+ misses: VC pulls funding
  // Equity is already lost (given in the original round). Player keeps their business.
  // Reset vcGrowthTarget to 0 so the quarterly check stops firing.
  state.vcGrowthTarget = 0
  state.vcMissedQuarters = 0 // reset so future rounds (if any) start fresh
  const penalty = Math.max(0, Math.min(state.cash * 0.15, 5000))
  return {
    type: 'ceo_installed',
    message: `Three consecutive quarters below the ${targetPct.toFixed(0)}% growth target. Your investors have officially lost confidence and are withdrawing their remaining support. The equity they hold is gone — you are now bootstrapped again. An additional $${penalty.toFixed(0)} was taken as a final "management fee." Build the business on your own terms now.`,
    cashPenalty: penalty,
  }
}

function generateOrders(state, traffic, conversion) {
  const inStock = state.products.filter((p) => p.stock > 0)
  if (inStock.length === 0) {
    state.nearlyBought = 0
    return []
  }

  // Each product draws its share of shoppers. Its price then decides how many
  // of them buy, so an overpriced store loses buyers instead of just moving
  // them to another shelf.
  const interest = inStock.reduce((sum, p) => sum + p.demandBase, 0)
  const choices = inStock.map((product) => ({ product, demand: getEffectiveDemand(product, state) }))
  const totalDemand = choices.reduce((sum, c) => sum + c.demand, 0)

  // Part of a sale carries over to next week, so small changes still count.
  const buyers = (state.nearlyBought ?? 0) + traffic * conversion * (totalDemand / interest)
  const numBuyers = Math.floor(buyers)
  state.nearlyBought = buyers - numBuyers

  const orders = []
  for (let i = 0; i < numBuyers; i++) {
    const product = pickProductByDemand(choices, totalDemand)
    if (!product) break
    orders.push({
      productId: product.id,
      sellPrice: product.sellPrice,
      buyCost: product.buyCost,
      weight: product.weight,
    })
  }
  return orders
}

// Compute the marketer effectiveness multiplier shared by estimate +
// reach. Each marketer boosts campaign impressions by 50% per effectiveness
// point: 0 marketers = 1.0x, 1 marketer at base 0.5 eff = 1.5x, 1 at full
// 1.0 eff = 2.0x.
function campaignMultiplier(state) {
  const marketerMultiplier = state.employees
    .filter((e) => e.role === 'marketer')
    .reduce((mult, emp) => mult + emp.effectiveness, 0)
  return 1 + marketerMultiplier
}

// Pure forecast — returns expected weekly visitors without mutating state.
// Safe to call from UI panels for previews/forecasts.
function estimateTraffic(state) {
  let traffic = BASE_ORGANIC_TRAFFIC
  traffic *= 1 + state.brandAwareness * 5
  const mult = campaignMultiplier(state)
  for (const campaign of state.campaigns) {
    if (campaign.isActive) {
      traffic += campaign.impressionsPerWeek * campaign.clickRate * mult
    }
  }
  return traffic * getMarketSize(state)
}

// Mutating step — records per-campaign cumulative clicks. Called from
// processTick exactly once per tick, AFTER estimateTraffic. Splitting the
// mutation out lets UI forecasts call estimateTraffic without side effects.
//
// FB-03 (v1.1): clicks represent the campaign's reach potential, not
// unique visitors. processCampaignReach runs BEFORE the websiteDown
// short-circuit; acceptable simplification used for year-end top-channel
// ranking.
function processCampaignReach(state) {
  const mult = campaignMultiplier(state) * getMarketSize(state)
  for (const campaign of state.campaigns) {
    if (!campaign.isActive) continue
    campaign.clicks += campaign.impressionsPerWeek * campaign.clickRate * mult
  }
}

function calculateConversionRate(state) {
  let rate = BASE_CONVERSION_RATE
  rate += state.websiteQuality * 0.05

  for (const emp of state.employees) {
    if (emp.role === 'copywriter') {
      rate += emp.effectiveness * 0.01
    }
  }

  // Satisfaction modifier: 0.5x at 0.0 satisfaction, 1.0x at 0.5, 1.5x at 1.0 (ECON-12)
  const satisfactionModifier = 0.5 + state.customerSatisfaction
  rate *= satisfactionModifier

  // Trust is the #1 barrier in 1994–1997. Multiply conversion by trust score
  // so that stores without SSL/product pages convert at a fraction of their potential.
  const trust = calculateTrustScore(state)
  rate *= trust

  return Math.max(0.001, Math.min(rate, 0.5))
}

// How much shoppers want a product at its current price.
//   half price: 2x    market price: 1x    1.5x: 0.29x    double: 0.08x
// Any price is allowed. A $1,000 CD just won't sell.
function getPriceEffect(product) {
  const base = product.baseSellPrice ?? product.sellPrice
  if (base <= 0) return 1
  const change = (product.sellPrice - base) / base
  return change <= 0 ? 1 - change * 2 : Math.exp(-2.5 * change)
}

function getEffectiveDemand(product, state) {
  const surge = state.activeSurges[product.category]?.multiplier ?? 1
  return product.demandBase * getPriceEffect(product) * surge
}

// Picks a product at random, favouring those in higher demand. `choices` holds
// each in-stock product with its demand, worked out once for the whole week.
function pickProductByDemand(choices, totalDemand) {
  if (totalDemand === 0) return null
  let roll = Math.random() * totalDemand
  for (const choice of choices) {
    roll -= choice.demand
    if (roll <= 0) return choice.product
  }
  return choices[0].product
}

function fulfillOrders(state, orders, report) {
  const capacity = calculateFulfillmentCapacity(state)
  let fulfilled = 0
  let failed = 0
  let soldOut = 0

  for (const order of orders) {
    const product = state.products.find((p) => p.id === order.productId)
    if (!product || product.stock <= 0) {
      soldOut += 1
    } else if (fulfilled >= capacity) {
      failed += 1
    } else {
      product.stock -= 1
      product.totalSold += 1
      report.productSales[order.productId] = (report.productSales[order.productId] ?? 0) + 1
      report.costOfGoods += order.buyCost
      recordRevenue(state, order.sellPrice, 'sales')
      recordExpense(state, order.weight * SHIPPING_PER_POUND, 'shipping')
      fulfilled += 1
    }
  }
  return { fulfilled, failed, soldOut }
}

function diagnoseBottleneck(state, report) {
  if (report.outage) {
    return {
      type: 'outage',
      title: 'Website outage stopped every sale',
      description: `${report.outage.cause}. Buyers could not reach checkout this week.`,
      action: 'Treat outages as urgent: recover trust, then resume normal growth.',
      actionPanel: 'technology',
    }
  }

  if (state.products.length === 0) {
    return {
      type: 'no_products',
      title: 'No products for customers to buy',
      description: 'Visitors can reach your store, but your catalog is empty.',
      action: 'Add at least one product in Inventory before spending more on traffic.',
      actionPanel: 'operations',
    }
  }

  if (!hasStock(state)) {
    return {
      type: 'no_stock',
      title: 'Inventory is out of stock',
      description: 'Customers may be interested, but every product is currently sold out.',
      action: 'Restock your best products before launching more campaigns.',
      actionPanel: 'operations',
    }
  }

  if (report.ordersSoldOut > 0) {
    return {
      type: 'no_stock',
      title: 'You ran out of something people wanted',
      description: `${report.ordersSoldOut} order${report.ordersSoldOut === 1 ? '' : 's'} came in for items that sold out during the week.`,
      action: 'Keep about two weeks of your best sellers on hand.',
      actionPanel: 'operations',
    }
  }

  if (report.ordersFailed > 0) {
    return {
      type: 'fulfillment_capacity',
      title: 'Fulfillment capacity is the bottleneck',
      description: `${report.ordersFailed} order${report.ordersFailed === 1 ? '' : 's'} could not be packed this week.`,
      action: 'Hire warehouse help before adding more demand.',
      actionPanel: 'staff',
    }
  }

  if (report.traffic < 75) {
    return {
      type: 'low_traffic',
      title: 'Not enough people found the store',
      description: `${Math.round(report.traffic)} visitors is still a tiny audience, even by 1990s standards.`,
      action: 'Start or renew a marketing campaign to create demand.',
      actionPanel: 'marketing',
    }
  }

  if (report.trustScore < 0.3) {
    return {
      type: 'low_trust',
      title: 'Low trust is suppressing purchases',
      description: `Trust is only ${Math.round(report.trustScore * 100)}%, so many visitors are leaving before buying.`,
      action: 'Build credibility with product pages, a shopping cart, SSL, or customer service.',
      actionPanel: 'technology',
    }
  }

  if (report.conversionRate < 0.02) {
    return {
      type: 'low_conversion',
      title: 'Visitors are not converting',
      description: `The effective conversion rate is ${(report.conversionRate * 100).toFixed(1)}%.`,
      action: 'Improve website quality, pricing, copy, or customer satisfaction.',
      actionPanel: 'customers',
    }
  }

  const loss = report.expenses + report.costOfGoods - report.revenue
  if (loss > 0) {
    return {
      type: 'cash_burn',
      title: 'The store is burning cash',
      description: `After paying for what you sold, you lost $${loss.toFixed(2)} this week.`,
      action: 'Review marketing, payroll, and inventory spend before ending more weeks.',
      actionPanel: 'finance',
    }
  }

  return {
    type: 'growth',
    title: 'No critical bottleneck this week',
    description: 'The basics are working: visitors arrived, buyers converted, and orders shipped.',
    action: 'Scale the strongest channel or improve the next weakest metric.',
  }
}

function buildTurnEvents(state, report) {
  const events = []
  const visitors = Math.round(report.traffic)
  const conversionPct = (report.conversionRate * 100).toFixed(1)

  events.push({
    id: `traffic-${state.turnNumber}`,
    type: 'traffic',
    severity: report.traffic < 75 ? 'warning' : 'info',
    title: `${visitors} visitor${visitors === 1 ? '' : 's'} reached the store`,
    body: `Effective conversion was ${conversionPct}% after trust, satisfaction, website quality, and marketing.`,
    metrics: {
      visitors,
      trust: `${Math.round(report.trustScore * 100)}%`,
      conversion: `${conversionPct}%`,
    },
  })

  if (report.outage) {
    events.push({
      id: `outage-${state.turnNumber}`,
      type: 'outage',
      severity: 'bad',
      title: 'Website outage wiped out sales',
      body: `${report.outage.cause}. Estimated orders lost: ${report.outage.ordersLost}.`,
      metrics: {
        ordersLost: report.outage.ordersLost,
        trustDelta: `${(report.outage.trustDelta * 100).toFixed(0)}%`,
      },
    })
  }

  if (report.ordersFulfilled > 0) {
    events.push({
      id: `sales-${state.turnNumber}`,
      type: 'sales',
      severity: 'good',
      title: `${report.ordersFulfilled} order${report.ordersFulfilled === 1 ? '' : 's'} shipped`,
      body: `Sales generated $${report.revenue.toFixed(2)} before this week's operating expenses.`,
      metrics: {
        orders: report.ordersFulfilled,
        revenue: `$${report.revenue.toFixed(2)}`,
      },
    })
  } else {
    events.push({
      id: `no-sales-${state.turnNumber}`,
      type: 'sales',
      severity: report.bottleneck?.type === 'growth' ? 'info' : 'warning',
      title: 'No orders shipped this week',
      body: report.bottleneck?.description ?? 'The store did not convert visitors into fulfilled orders.',
    })
  }

  if (report.ordersFailed > 0) {
    events.push({
      id: `fulfillment-${state.turnNumber}`,
      type: 'fulfillment',
      severity: 'bad',
      title: `${report.ordersFailed} order${report.ordersFailed === 1 ? '' : 's'} could not be fulfilled`,
      body: 'Demand exceeded current packing and shipping capacity.',
      metrics: {
        failedOrders: report.ordersFailed,
      },
    })
  }

  if (state.products.length > 0 && !state.products.some((p) => p.stock > 0)) {
    events.push({
      id: `inventory-${state.turnNumber}`,
      type: 'inventory',
      severity: 'warning',
      title: 'All products are out of stock',
      body: 'The next marketing dollar will be wasted until inventory is replenished.',
    })
  }

  if (report.ordersSoldOut > 0) {
    events.push({
      id: `soldout-${state.turnNumber}`,
      type: 'inventory',
      severity: 'bad',
      title: `${report.ordersSoldOut} order${report.ordersSoldOut === 1 ? '' : 's'} lost: sold out`,
      body: 'Customers ordered items you had already run out of.',
    })
  }

  if (report.vcCheckResult && report.vcCheckResult.message) {
    events.push({
      id: `investors-${state.turnNumber}`,
      type: 'investors',
      severity: 'bad',
      title: 'Your investors are unhappy',
      body: report.vcCheckResult.message,
    })
  }

  const net = report.revenue - report.expenses - report.stockSpent
  events.push({
    id: `net-${state.turnNumber}`,
    type: 'expense',
    severity: net >= 0 ? 'good' : 'warning',
    title: net >= 0 ? `Net positive: $${net.toFixed(2)}` : `Net loss: $${Math.abs(net).toFixed(2)}`,
    body:
      `Revenue was $${report.revenue.toFixed(2)} and running costs were $${report.expenses.toFixed(2)}.` +
      (report.stockSpent > 0 ? ` You also bought $${report.stockSpent.toFixed(2)} of stock.` : ''),
    metrics: {
      revenue: `$${report.revenue.toFixed(2)}`,
      expenses: `$${report.expenses.toFixed(2)}`,
      net: `$${net.toFixed(2)}`,
    },
  })

  if (state.cash < 1000) {
    events.push({
      id: `cash-${state.turnNumber}`,
      type: 'cash',
      severity: state.cash <= 0 ? 'bad' : 'warning',
      title: `Cash is low: $${state.cash.toFixed(2)}`,
      body: 'Low cash limits restocking, hiring, marketing, and tech upgrades.',
      metrics: {
        cash: `$${state.cash.toFixed(2)}`,
      },
    })
  }

  return events
}

function calculateFulfillmentCapacity(state) {
  let capacity = PLAYER_FULFILLMENT_RATE
  for (const emp of state.employees) {
    if (emp.role === 'warehouse') {
      capacity += Math.floor(40 * emp.effectiveness) // 40 orders/wk at effectiveness 1.0
    }
  }
  return capacity
}

function processCampaigns(state) {
  for (const campaign of state.campaigns) {
    if (campaign.isActive) {
      recordExpense(state, campaign.weeklyBudget, 'marketing')
      campaign.totalSpent += campaign.weeklyBudget
      campaign.weeksRemaining -= 1
      if (campaign.weeksRemaining <= 0) {
        campaign.isActive = false
      }
    }
  }

  const totalSpend = state.campaigns.filter((c) => c.isActive).reduce((sum, c) => sum + c.weeklyBudget, 0)
  state.brandAwareness = Math.min(1, state.brandAwareness + totalSpend * 0.001)
}

function paySalaries(state) {
  for (const emp of state.employees) {
    recordExpense(state, emp.salaryWeekly, 'salaries')
  }
}

function payStorageCosts(state) {
  for (const p of state.products) {
    const cost = p.stock * p.storageCostPerUnit
    if (cost > 0) {
      recordExpense(state, cost, 'storage')
    }
  }
}

// ===== Running out of money =====

function hasStock(state) {
  return state.products.some((p) => p.stock > 0)
}

// The first funding round the player could take today, if any.
function getAvailableFunding(state) {
  const taken = new Set(state.fundingRounds.map((r) => r.roundId))
  return fundingRoundsEra1.find((round) => !taken.has(round.id) && qualifiesForRound(state, round)) ?? null
}

function qualifiesForRound(state, round) {
  const { metric, minValue } = round.requirementCheck
  if (metric === 'turnNumber') return state.turnNumber >= minValue
  if (metric === 'monthlyRevenue') return getMonthlyRevenue(state) >= minValue
  if (metric === 'marketShare') return state.marketShare >= minValue
  return false
}

// The least it costs to have something to sell again.
function getCheapestRestock(state) {
  const owned = new Set(state.products.map((p) => p.id))
  const costs = productsEra1.map((p) => p.buyCost * (owned.has(p.id) ? 10 * 0.95 : 20))
  return Math.min(...costs)
}

function isOutOfMoney(state) {
  return state.cash < 0 || (!hasStock(state) && state.cash < getCheapestRestock(state))
}

function getClearanceValue(state) {
  return state.products.reduce((sum, p) => sum + p.stock * p.buyCost * LIQUIDATION_RATE, 0)
}

function hasWeeklyBills(state) {
  return state.employees.length > 0 || state.campaigns.some((c) => c.isActive && c.weeklyBudget > 0)
}

// What a player who is out of money can still do. An empty list is bankruptcy.
function getWaysOut(state) {
  const ways = []
  if (getAvailableFunding(state)) ways.push('investor')
  if (hasStock(state)) {
    ways.push('clearance')
    if (state.cash > -DEBT_LIMIT) {
      if (hasWeeklyBills(state)) ways.push('cutCosts')
      ways.push('keepGoing')
    }
  }
  return ways
}

function isBankrupt(state) {
  return isOutOfMoney(state) && getWaysOut(state).length === 0
}

// Ask what to do when money runs out, then again only if things get worse.
function shouldAskAboutMoney(state) {
  if (!isOutOfMoney(state)) return false
  return state.acceptedDebt === null || !hasStock(state) || state.cash < state.acceptedDebt - 1000
}

function calculateDevCapacity(state) {
  // Player always contributes 1.0 work point per week
  let capacity = 1.0
  for (const emp of state.employees) {
    if (emp.role === 'developer') {
      capacity += emp.effectiveness
    }
  }
  return capacity
}

function processDevQueue(state) {
  if (state.devQueue.length === 0) return

  const capacity = calculateDevCapacity(state)
  const item = state.devQueue[0]

  // Each work point reduces weeksRemaining by 1
  item.weeksRemaining -= capacity

  if (item.weeksRemaining <= 0) {
    // Upgrade is complete — remove from queue and apply effects
    state.devQueue.shift()
    const upgrade = techUpgradesEra1.find((u) => u.id === item.upgradeId)
    if (upgrade) {
      if (!state.websiteFeatures.includes(item.upgradeId)) {
        state.websiteFeatures.push(item.upgradeId)
      }
      state.websiteQuality = Math.min(1, state.websiteQuality + upgrade.qualityBoost)
    }
  }
}

// ===== CompetitorSystem =====

const NAMED_COMPETITORS = [
  {
    id: 'comp_booksonline',
    name: 'BooksOnline',
    visibleName: 'BooksOnline',
    strategy: 'aggressive',
    priceMultiplier: 0.87, // price-focused — undercuts market
    products: ['Books', 'Magazines'],
    activeChannels: ['word_of_mouth'],
    adoptedTech: ['basic_html_site'],
    cash: 4000,
    revenueWeekly: 120,
    marketShare: 0.08,
    warehouseCount: 1,
    staffCount: 2,
    adSpendWeekly: 30,
    peakWeekly: 1700, // sales a week once established, before the market grows
    growthRate: 0.06,
    riskTolerance: 0.75,
    visibleMarketShare: 0,
    lastKnownAction: '',
  },
  {
    id: 'comp_netshop',
    name: 'NetShop',
    visibleName: 'NetShop',
    strategy: 'aggressive',
    priceMultiplier: 1.05, // marketing-heavy — slight premium
    products: ['Music CDs', 'Movies', 'Books'],
    activeChannels: ['word_of_mouth'],
    adoptedTech: ['basic_html_site'],
    cash: 5500,
    revenueWeekly: 180,
    marketShare: 0.1,
    warehouseCount: 1,
    staffCount: 3,
    adSpendWeekly: 60,
    peakWeekly: 1300,
    growthRate: 0.05,
    riskTolerance: 0.7,
    visibleMarketShare: 0,
    lastKnownAction: '',
  },
  {
    id: 'comp_webmart',
    name: 'WebMart',
    visibleName: 'WebMart',
    strategy: 'steady',
    priceMultiplier: 1.1, // tech early-adopter — premium pricing
    products: ['Electronics', 'Software', 'Books'],
    activeChannels: ['word_of_mouth'],
    adoptedTech: ['basic_html_site'],
    cash: 7000,
    revenueWeekly: 200,
    marketShare: 0.12,
    warehouseCount: 1,
    staffCount: 4,
    adSpendWeekly: 40,
    peakWeekly: 1450,
    growthRate: 0.03,
    riskTolerance: 0.3,
    visibleMarketShare: 0,
    lastKnownAction: '',
  },
]

// Tech upgrade adoption sequence for WebMart (tech early-adopter)
const TECH_SEQUENCE = ['basic_html_site', 'product_pages', 'shopping_cart', 'secure_checkout']

// Era-authentic channel unlock rules
const CHANNEL_UNLOCK = [
  { channel: 'banner_ads', year: 1995 },
  { channel: 'email_marketing', year: 1996 },
  { channel: 'affiliate_marketing', year: 1997 },
]

function initializeCompetitors(state) {
  for (const template of NAMED_COMPETITORS) {
    state.competitors.push({ ...template })
  }
  recalculateMarketShare(state)
}

function processCompetitorTick(state) {
  const actions = []
  for (const comp of state.competitors) {
    const action = simulateCompetitorTurn(comp, state)
    if (action) actions.push(action)
  }
  recalculateMarketShare(state)
  return actions
}

function simulateCompetitorTurn(comp, state) {
  const peak = (comp.peakWeekly ?? 1500) * getMarketSize(state)
  const room = 1 - comp.revenueWeekly / peak
  const growth = comp.revenueWeekly * comp.growthRate * (0.5 + Math.random()) * room
  comp.revenueWeekly += growth
  comp.cash += comp.revenueWeekly - comp.adSpendWeekly - comp.staffCount * 250

  // BooksOnline (price-focused): lower priceMultiplier by 0.01 every 8 turns (min 0.75)
  if (comp.id === 'comp_booksonline' && state.turnNumber % 8 === 0) {
    comp.priceMultiplier = Math.max(0.75, comp.priceMultiplier - 0.01)
  }

  // NetShop (marketing-heavy): unlock new channels when era allows
  if (comp.id === 'comp_netshop') {
    if (comp.cash > 2000) {
      comp.adSpendWeekly *= 1.02
    }
    for (const unlock of CHANNEL_UNLOCK) {
      if (
        state.currentYear >= unlock.year &&
        !comp.activeChannels.includes(unlock.channel) &&
        Math.random() < 0.15
      ) {
        comp.activeChannels.push(unlock.channel)
        comp.lastKnownAction = `${comp.name} started running ${unlock.channel.replace(/_/g, ' ')}`
        return { competitor: comp.name, action: 'new_channel', description: comp.lastKnownAction }
      }
    }
  }

  // WebMart (tech early-adopter): adopt next tech in sequence
  if (comp.id === 'comp_webmart' && Math.random() < 0.08) {
    const nextTech = TECH_SEQUENCE.find((tech) => !comp.adoptedTech.includes(tech))
    if (nextTech) {
      comp.adoptedTech.push(nextTech)
      comp.lastKnownAction = `${comp.name} deployed ${nextTech.replace(/_/g, ' ')}`
      return { competitor: comp.name, action: 'tech_upgrade', description: comp.lastKnownAction }
    }
  }

  if (comp.strategy === 'steady' && comp.cash > 5000 && Math.random() < 0.1) {
    comp.staffCount += 1
    comp.lastKnownAction = `${comp.name} hired more staff`
    return { competitor: comp.name, action: 'hired_staff', description: comp.lastKnownAction }
  }

  if (Math.random() < 0.15) {
    const possibleActions = [
      { action: 'marketing_push', description: `${comp.name} launched a big advertising campaign` },
      { action: 'price_cut', description: `${comp.name} slashed prices on popular items` },
      { action: 'new_product', description: `${comp.name} expanded into a new product category` },
    ]
    const picked = possibleActions[Math.floor(Math.random() * possibleActions.length)]
    comp.lastKnownAction = picked.description
    return { competitor: comp.name, ...picked }
  }

  return null
}

function recalculateMarketShare(state) {
  const totalRevenue = state.weeklyRevenue + state.competitors.reduce((s, c) => s + c.revenueWeekly, 0)

  if (totalRevenue <= 0) {
    const equalShare = 1 / (state.competitors.length + 1)
    state.marketShare = equalShare
    for (const comp of state.competitors) {
      comp.marketShare = equalShare
      comp.visibleMarketShare = Math.round(comp.marketShare * 100) / 100
    }
    return
  }

  state.marketShare = state.weeklyRevenue / totalRevenue
  for (const comp of state.competitors) {
    comp.marketShare = comp.revenueWeekly / totalRevenue
    comp.visibleMarketShare = Math.round(comp.marketShare * 100) / 100
  }
}

function getAdCostModifier(state) {
  const totalSpend = state.competitors.reduce((s, c) => s + c.adSpendWeekly, 0)
  return 1 + (totalSpend / 100) * 0.05
}

// ===== EventSystem =====

function createEventState(scripted, random) {
  return {
    scriptedEvents: scripted,
    randomEvents: random,
    randomCooldowns: {},
  }
}

// Prerequisite predicates keyed by event id. An event listed here only
// fires when its predicate returns true. Keeps the data files declarative
// while letting the engine refuse to trigger nonsensical events (e.g.
// employee_quits when state.employees is empty — POLISH-03).
const EVENT_PREREQUISITES = {
  employee_quits: (state) => state.employees.length > 0,
  viral_product: (state) => state.products.length > 0,
}

function eventPrerequisitesMet(state, event) {
  const check = EVENT_PREREQUISITES[event.id]
  if (check && !check(state)) return false
  if (event.fromYear && state.currentYear < event.fromYear) return false
  if (event.weeks && (state.currentWeek < event.weeks[0] || state.currentWeek > event.weeks[1])) return false
  if (event.category && !state.products.some((p) => p.category === event.category)) return false
  return true
}

function checkForEvents(state, eventState) {
  const triggered = []

  // Scripted events
  for (const event of eventState.scriptedEvents) {
    if (state.triggeredEvents.includes(event.id)) continue
    if (!eventPrerequisitesMet(state, event)) continue
    const yearMatch = event.year === state.currentYear
    const weekMatch = event.week === undefined || event.week === state.currentWeek
    if (yearMatch && weekMatch) {
      triggered.push(event)
      state.triggeredEvents.push(event.id)
    }
  }

  // Random events
  if (Math.random() < RANDOM_EVENT_CHANCE && eventState.randomEvents.length > 0) {
    const shuffled = [...eventState.randomEvents].sort(() => Math.random() - 0.5)
    for (const event of shuffled) {
      if (!eventPrerequisitesMet(state, event)) continue
      const cooldownKey = `random_${event.id}`
      const lastTurn = eventState.randomCooldowns[cooldownKey] ?? -100
      if (state.turnNumber - lastTurn >= RANDOM_EVENT_COOLDOWN) {
        triggered.push(event)
        eventState.randomCooldowns[cooldownKey] = state.turnNumber
        break
      }
    }
  }

  return triggered
}

function applyEffects(state, effects) {
  for (const [key, value] of Object.entries(effects)) {
    switch (key) {
      case 'cash':
        if (value < 0) recordPurchase(state, -value, 'events')
        else state.cash += value
        break
      case 'brandAwareness':
        state.brandAwareness = Math.min(1, Math.max(0, state.brandAwareness + value))
        break
      case 'customerSatisfaction':
        state.customerSatisfaction = Math.min(1, Math.max(0, state.customerSatisfaction + value))
        break
      case 'websiteQuality':
        state.websiteQuality = Math.min(1, Math.max(0, state.websiteQuality + value))
        break
      case 'marginModifier':
        for (const p of state.products) {
          p.sellPrice = Math.round(p.sellPrice * (1 + value) * 100) / 100
        }
        break
      case 'weeklyRevenueBonus':
        recordRevenue(state, value, 'auctions')
        break
      case 'stockBoost':
        if (state.products.length > 0) {
          const p = state.products[Math.floor(Math.random() * state.products.length)]
          p.stock += value
        }
        break
      case 'restock':
        // value shape: { category: string; units: number }
        for (const p of state.products) {
          if (p.category === value.category) p.stock += value.units
        }
        break
      case 'loseRandomEmployee':
        if (value && state.employees.length > 0) {
          state.employees.pop()
        }
        break
      case 'salaryIncreasePercent':
        if (state.employees.length > 0) {
          const emp = state.employees[state.employees.length - 1]
          emp.salaryWeekly = Math.round(emp.salaryWeekly * (1 + value / 100))
        }
        break
      case 'demandSurge': {
        // value shape: { category: string; multiplier: number; weeks: number }
        const surge = value
        state.activeSurges[surge.category] = { multiplier: surge.multiplier, weeksLeft: surge.weeks }
        break
      }
      case 'websiteOutage': {
        // FB-02: trigger a single-week website downtime. Processed in
        // SimulationEngine.processTick — the satisfaction drop and order
        // short-circuit happen there so magnitude is controlled by a
        // single constant (OUTAGE_SATISFACTION_DROP).
        // value shape: { cause: string }
        const outage = value
        state.websiteDown = true
        state.outageCause = outage.cause
        break
      }
    }
  }
}

function applyChoice(state, eventState, eventId, choiceId) {
  const allEvents = [...eventState.scriptedEvents, ...eventState.randomEvents]
  const event = allEvents.find((e) => e.id === eventId)
  if (!event) return
  const choice = event.choices.find((c) => c.id === choiceId)
  if (!choice) return
  applyEffects(state, choice.effects)
}

// ===== EmailSystem =====

function createEmailState() {
  return {
    sentEmailIds: [],
    inbox: [],
  }
}

/**
 * Check game state against email triggers and return any newly-triggered emails.
 * Mutates emailState.sentEmailIds so each email fires at most once.
 */
function checkForNewEmails(state, emailState, lastOrdersFailed = 0) {
  const newEmails = []
  const monthlyRevenue = getMonthlyRevenue(state)

  for (const template of mentorEmailTemplates) {
    // Skip already-sent emails
    if (emailState.sentEmailIds.includes(template.id)) continue

    let shouldSend = false

    switch (template.trigger) {
      case 'welcome':
        // Welcome fires immediately (turn 0)
        shouldSend = true
        break
      case 'firstSale':
        shouldSend = state.totalOrdersFulfilled >= 1
        break
      case 'ordersLost':
        // Fires once the player has ever had a failed order
        shouldSend = lastOrdersFailed > 0 || state.totalOrdersFailed > 0
        break
      case 'lowCash':
        // triggerValue is the cash threshold (default 1000)
        shouldSend = state.cash < (template.triggerValue ?? 1000)
        break
      case 'turnNumber':
        shouldSend = state.turnNumber >= (template.triggerValue ?? 0)
        break
      case 'milestone':
        // triggerValue is the monthly revenue threshold
        shouldSend = monthlyRevenue >= (template.triggerValue ?? 0)
        break
      case 'date':
        shouldSend =
          template.triggerDate !== undefined &&
          state.currentYear === template.triggerDate.year &&
          state.currentWeek === template.triggerDate.week
        break
    }

    if (shouldSend) {
      const dateStr = `Week ${state.currentWeek}, ${state.currentYear}`
      const email = {
        ...template,
        date: dateStr,
        read: false,
      }
      newEmails.push(email)
      emailState.sentEmailIds.push(template.id)
    }
  }

  return newEmails
}

// ===== EmailChainSystem =====

const CHAIN_SEEDS = [
  { chainId: 'yahoo_submission', stepId: 'initial', triggerYear: 1995, triggerWeek: 4 },
  { chainId: 'y2k_consultant', stepId: 'cold_call', triggerYear: 1999, triggerWeek: 3 },
]

// Cadence constants (local to this engine — not tuning knobs).
const YAHOO_REMINDER_WEEKS = 4
const YAHOO_DUPLICATE_WEEKS = 7
const YAHOO_REMINDERS = 3 // then the listing is finally approved
const Y2K_REPLY_WEEKS = 4 // no answer by then counts as ignoring it
const Y2K_ESCALATION_WEEKS = 2
const Y2K_PAY_LATER_YEAR = 1999
const Y2K_PAY_LATER_WEEK = 40
const Y2K_ESCALATION_STEPS = ['escalation_1', 'escalation_2', 'escalation_3', 'escalation_4']

// Stage encoding: '<base>:<turnNumber>' tracks last-emitted turn for
// cadence-based chains. Terminal stages use plain strings (no colon).
function parseStage(stage) {
  const idx = stage.indexOf(':')
  if (idx === -1) return { base: stage, since: 0 }
  return { base: stage.slice(0, idx), since: parseInt(stage.slice(idx + 1), 10) || 0 }
}

function encodeStage(base, since) {
  return `${base}:${since}`
}

function findChain(chainId) {
  return emailChainsEra1.find((c) => c.id === chainId)
}

function findStep(chain, stepId) {
  return chain.steps.find((s) => s.id === stepId)
}

// Synthesize a MentorEmail from an EmailStep. The subject/body come from
// the step; chainId routes reply buttons in EmailClient.
function stepToEmail(chain, step, state) {
  return {
    id: `${chain.id}_${step.id}_t${state.turnNumber}`,
    subject: step.subject,
    from:
      chain.id === 'y2k_consultant' && step.id !== 'jan_2000_reply'
        ? 'Brad Thornton <brad.thornton@mcpllc.com>'
        : chain.id === 'yahoo_submission'
          ? 'Yahoo! Directory <directory-admin@yahoo.com>'
          : `${MENTOR_NAME} <${MENTOR_EMAIL}>`,
    date: `Week ${state.currentWeek}, ${state.currentYear}`,
    body: step.body,
    trigger: 'date',
    triggerDate: { year: state.currentYear, week: state.currentWeek },
    chainId: chain.id,
    read: false,
  }
}

// Seed any not-yet-initialized chains whose trigger date has arrived.
// Returns the list of newly-emitted opening-step emails.
function initChains(state, chainStates) {
  const emitted = []
  for (const seed of CHAIN_SEEDS) {
    if (chainStates[seed.chainId]) continue
    if (state.currentYear !== seed.triggerYear) continue
    if (state.currentWeek !== seed.triggerWeek) continue
    const chain = findChain(seed.chainId)
    if (!chain) continue
    const step = findStep(chain, seed.stepId)
    if (!step) continue
    // Set stage with encoded seed turn; base is 'pending' for both chains.
    chainStates[seed.chainId] = { stage: encodeStage('pending', state.turnNumber) }
    emitted.push(stepToEmail(chain, step, state))
  }
  return emitted
}

// Per-tick walker: emits reminders, escalations, deferred invoices, and
// the Jan 1 2000 mentor reply. Returns synthesized emails to append.
function tickChains(state, chainStates) {
  const emitted = []

  // Yahoo: emit reminder every 4 weeks while stage starts with 'pending';
  // emit duplicate-reminder every 7 weeks while stage starts with 'duplicate'.
  const yahoo = chainStates.yahoo_submission
  if (yahoo) {
    const { base, since } = parseStage(yahoo.stage)
    const chain = findChain('yahoo_submission')
    if (chain) {
      if (base === 'pending' && state.turnNumber - since >= YAHOO_REMINDER_WEEKS) {
        yahoo.reminders = (yahoo.reminders ?? 0) + 1
        const approved = yahoo.reminders > YAHOO_REMINDERS
        const step = findStep(chain, approved ? 'approved' : 'reminder')
        if (step) {
          emitted.push(stepToEmail(chain, step, state))
          yahoo.stage = approved ? 'listed' : encodeStage('pending', state.turnNumber)
          if (approved) applyEffects(state, { brandAwareness: 0.05 })
        }
      } else if (base === 'duplicate' && state.turnNumber - since >= YAHOO_DUPLICATE_WEEKS) {
        const step = findStep(chain, 'duplicate')
        if (step) {
          // Resubmitting only cost time: back to the ordinary queue.
          emitted.push(stepToEmail(chain, step, state))
          yahoo.stage = encodeStage('pending', state.turnNumber)
        }
      }
    }
  }

  // Y2K: handle ignoring escalations, deferred-invoice at week 40 1999,
  // and the Jan 1 2000 reply for every terminal path.
  const y2k = chainStates.y2k_consultant
  if (y2k) {
    const { base, since } = parseStage(y2k.stage)
    const chain = findChain('y2k_consultant')
    if (chain) {
      if (base === 'pending' && state.turnNumber - since >= Y2K_REPLY_WEEKS) {
        y2k.stage = `ignoring:${state.turnNumber}:0`
      } else if (base === 'ignoring' && state.turnNumber - since >= Y2K_ESCALATION_WEEKS) {
        // Figure out which escalation to fire next based on how many
        // have already been sent. Extended encoding: 'ignoring:<since>:<idx>'
        // uses a second colon for the escalation index.
        const parts = y2k.stage.split(':')
        const idx = parts.length >= 3 ? parseInt(parts[2], 10) || 0 : 0
        if (idx < Y2K_ESCALATION_STEPS.length) {
          const step = findStep(chain, Y2K_ESCALATION_STEPS[idx])
          if (step) {
            emitted.push(stepToEmail(chain, step, state))
            y2k.stage = `ignoring:${state.turnNumber}:${idx + 1}`
          }
        }
      } else if (
        base === 'deferred' &&
        hasReached(state, { year: Y2K_PAY_LATER_YEAR, week: Y2K_PAY_LATER_WEEK })
      ) {
        // Fire deferred invoice + apply cash effect.
        recordPurchase(state, Math.min(Y2K_CONSULTANT_COST_LATER, Math.max(0, state.cash)), 'events')
        const step = findStep(chain, 'deferred_invoice')
        if (step) emitted.push(stepToEmail(chain, step, state))
        y2k.stage = 'paid'
      }
      // Jan 1 2000 terminal reply — fires once when year rolls over to 2000.
      // Detect "just crossed" by checking currentYear === 2000 and
      // currentWeek === 1, and stage is NOT already 'resolved'.
      if (state.currentYear === 2000 && state.currentWeek === 1 && y2k.stage !== 'resolved') {
        const step = findStep(chain, 'jan_2000_reply')
        if (step) emitted.push(stepToEmail(chain, step, state))
        y2k.stage = 'resolved'
      }
    }
  }

  return emitted
}

// A chain stops taking answers once it is settled.
function canAnswerChain(chainId, chainState) {
  const { base } = parseStage(chainState.stage)
  if (chainId === 'y2k_consultant') return base === 'pending' || base === 'ignoring'
  return base !== 'listed'
}

// Advance a chain based on a player's reply-button choice. Applies any
// choice.effects, updates chainStates stage, and returns the next step's
// email if the transition produced one immediately.
function applyChainChoice(state, chainStates, chainId, choiceId) {
  const chain = findChain(chainId)
  if (!chain) return null
  const cs = chainStates[chainId]
  if (!cs || !canAnswerChain(chainId, cs)) return null

  // Find the step that contains the chosen choice.
  const stepWithChoice = chain.steps.find((s) => s.choices?.some((c) => c.id === choiceId))
  if (!stepWithChoice) return null
  const choice = stepWithChoice.choices?.find((c) => c.id === choiceId)
  if (!choice) return null

  // Cash guard: if choice effect would overdraw cash on a Pay Now path, reject.
  if (choice.effects && 'cash' in choice.effects) {
    const delta = choice.effects.cash
    if (delta < 0 && state.cash + delta < 0) {
      return null
    }
  }

  if (choice.effects) {
    applyEffects(state, choice.effects)
  }

  // Stage transition rules. Keep simple + deterministic.
  if (chainId === 'yahoo_submission') {
    if (choiceId === 'submit_again') {
      cs.stage = encodeStage('duplicate', state.turnNumber)
      const step = findStep(chain, 'duplicate')
      return step ? stepToEmail(chain, step, state) : null
    }
    // wait_patiently — no stage change; cadence continues naturally.
    return null
  }

  if (chainId === 'y2k_consultant') {
    if (choiceId === 'pay_now') {
      cs.stage = 'paid'
      const step = findStep(chain, 'paid_confirmation')
      return step ? stepToEmail(chain, step, state) : null
    }
    if (choiceId === 'pay_later') {
      cs.stage = encodeStage('deferred', state.turnNumber)
      const step = findStep(chain, 'deferred_confirmation')
      return step ? stepToEmail(chain, step, state) : null
    }
    if (choiceId === 'ignore') {
      cs.stage = `ignoring:${state.turnNumber}:0`
      const step = findStep(chain, 'ignoring_start')
      return step ? stepToEmail(chain, step, state) : null
    }
  }

  return null
}

// For EmailClient: given a chain email id (like 'yahoo_submission_initial_t3'),
// return the current step's choices. Decoded by finding a chain step whose
// id matches the suffix between chainId_ and _t<number>.
function getChoicesForChainEmail(emailId) {
  // emailId format: '<chainId>_<stepId>_t<turn>'. Parse chainId by
  // matching known chain ids.
  for (const chain of emailChainsEra1) {
    const prefix = `${chain.id}_`
    if (!emailId.startsWith(prefix)) continue
    const rest = emailId.slice(prefix.length)
    // rest = '<stepId>_t<turn>'
    const tIdx = rest.lastIndexOf('_t')
    if (tIdx === -1) continue
    const stepId = rest.slice(0, tIdx)
    const step = chain.steps.find((s) => s.id === stepId)
    if (!step || !step.choices) return []
    return step.choices.map((c) => ({ id: c.id, text: c.text }))
  }
  return []
}
