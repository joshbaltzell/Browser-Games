// ===== OperationsPanel =====

const PRICE_STEP = 0.5
const RESTOCK_QTYS = [10, 25, 50, 100]

const SPARKLINE_BAR_WIDTH = 3
const SPARKLINE_GAP = 1
const SPARKLINE_MAX_HEIGHT = 20
const SPARKLINE_COLOR = '#4488cc'

function ProductChart({ product }) {
  const weeks = product.salesHistory
  if (weeks.length === 0) {
    return h(
      'div',
      {
        style: {
          padding: 8,
          color: '#888',
          fontStyle: 'italic',
          fontSize: 'var(--font-size-sm)',
          background: '#f4f0e8',
          border: '2px inset #c0c0c0',
        },
      },
      'No sales data yet — run a week to see charts',
    )
  }

  const maxUnits = Math.max(...weeks, 1)
  const maxRevenue = maxUnits * product.sellPrice
  const barWidth = 28
  const chartHeight = 80
  const chartWidth = Math.max(weeks.length * (barWidth + 4) + 40, 180)

  return h(
    'div',
    {
      style: {
        padding: '8px 0 4px',
        background: '#f4f0e8',
        border: '2px inset #c0c0c0',
        marginTop: 6,
        paddingLeft: 8,
        paddingRight: 8,
      },
    },
    h(
      'div',
      { style: { marginBottom: 12 } },
      h(
        'div',
        { style: { fontSize: 'var(--font-size-xs)', color: '#555', marginBottom: 4, fontWeight: 'bold' } },
        'Weekly Revenue & Margin (last ',
        weeks.length,
        ' weeks)',
      ),
      h(
        'svg',
        {
          width: chartWidth,
          height: chartHeight + 20,
          style: { background: '#fafafa', border: '1px solid #c0c0c0', display: 'block' },
        },
        weeks.map((units, i) => {
          const revenue = units * product.sellPrice
          const margin = units * (product.sellPrice - product.buyCost)
          const revenueHeight = (revenue / (maxRevenue || 1)) * chartHeight
          const marginHeight = Math.max(0, (margin / (maxRevenue || 1)) * chartHeight)
          const x = 30 + i * (barWidth + 4)
          return h(
            'g',
            { key: i },
            h('rect', {
              x: x,
              y: chartHeight - revenueHeight,
              width: barWidth,
              height: revenueHeight,
              fill: '#4488cc',
              opacity: 0.4,
            }),
            h('rect', {
              x: x,
              y: chartHeight - marginHeight,
              width: barWidth,
              height: marginHeight,
              fill: '#22aa44',
              opacity: 0.7,
            }),
            h(
              'text',
              { x: x + barWidth / 2, y: chartHeight + 14, textAnchor: 'middle', fontSize: '9', fill: '#888' },
              'W',
              i + 1,
            ),
          )
        }),
        h('line', { x1: 28, y1: 0, x2: 28, y2: chartHeight, stroke: '#ccc', strokeWidth: 1 }),
        h('rect', { x: chartWidth - 100, y: 4, width: 10, height: 10, fill: '#4488cc', opacity: 0.4 }),
        h('text', { x: chartWidth - 86, y: 13, fontSize: '9', fill: '#555' }, 'Revenue'),
        h('rect', { x: chartWidth - 100, y: 18, width: 10, height: 10, fill: '#22aa44', opacity: 0.7 }),
        h('text', { x: chartWidth - 86, y: 27, fontSize: '9', fill: '#555' }, 'Margin'),
      ),
    ),
    h(
      'div',
      null,
      h(
        'div',
        { style: { fontSize: 'var(--font-size-xs)', color: '#555', marginBottom: 4, fontWeight: 'bold' } },
        'Units Sold (last ',
        weeks.length,
        ' weeks)',
      ),
      h(
        'svg',
        {
          width: chartWidth,
          height: chartHeight + 20,
          style: { background: '#fafafa', border: '1px solid #c0c0c0', display: 'block' },
        },
        weeks.map((units, i) => {
          const barHeight = (units / maxUnits) * chartHeight
          const x = 30 + i * (barWidth + 4)
          return h(
            'g',
            { key: i },
            h('rect', {
              x: x,
              y: chartHeight - barHeight,
              width: barWidth,
              height: barHeight,
              fill: '#cc8844',
            }),
            units > 0 &&
              h(
                'text',
                {
                  x: x + barWidth / 2,
                  y: chartHeight - barHeight - 3,
                  textAnchor: 'middle',
                  fontSize: '9',
                  fill: '#555',
                },
                units,
              ),
            h(
              'text',
              { x: x + barWidth / 2, y: chartHeight + 14, textAnchor: 'middle', fontSize: '9', fill: '#888' },
              'W',
              i + 1,
            ),
          )
        }),
        h('line', { x1: 28, y1: 0, x2: 28, y2: chartHeight, stroke: '#ccc', strokeWidth: 1 }),
      ),
    ),
  )
}

function SalesSparkline({ history, onClick }) {
  if (!history || history.length === 0) {
    return h(
      'span',
      { style: { fontSize: 'var(--font-size-sm)', color: '#999', fontStyle: 'italic' } },
      'No history',
    )
  }

  const maxVal = Math.max(...history, 1)
  const totalWidth = history.length * (SPARKLINE_BAR_WIDTH + SPARKLINE_GAP) - SPARKLINE_GAP

  return h(
    'span',
    {
      style: {
        display: 'inline-flex',
        alignItems: 'flex-end',
        gap: 0,
        verticalAlign: 'middle',
        cursor: onClick ? 'pointer' : 'default',
      },
      onClick: onClick,
      title: onClick ? 'Click to expand sales chart' : undefined,
    },
    h(
      'svg',
      {
        width: totalWidth,
        height: SPARKLINE_MAX_HEIGHT,
        style: { display: 'block', overflow: 'visible' },
        'aria-label': `Sales last ${history.length} weeks: ${history.join(', ')}`,
      },
      history.map((val, i) => {
        const barH = Math.max(1, Math.round((val / maxVal) * SPARKLINE_MAX_HEIGHT))
        const x = i * (SPARKLINE_BAR_WIDTH + SPARKLINE_GAP)
        const y = SPARKLINE_MAX_HEIGHT - barH
        return h('rect', {
          key: i,
          x: x,
          y: y,
          width: SPARKLINE_BAR_WIDTH,
          height: barH,
          fill: SPARKLINE_COLOR,
        })
      }),
    ),
  )
}

function getPriceColor(product) {
  const profit = getUnitProfit(product)
  if (profit < 0) return '#cc0000'
  return profit < product.sellPrice * 0.1 ? '#8a5a00' : '#006600'
}

// Says what the current price does to sales, compared with the usual price.
function getDemandHint(product) {
  const effect = getPriceEffect(product)
  if (effect < 0.005) return 'Shoppers laugh and leave. Almost nobody will pay this.'
  const change = Math.round((effect - 1) * 100)
  if (change === 0) return 'The usual price for this product'
  return `About ${Math.abs(change)}% ${change > 0 ? 'more' : 'fewer'} buyers than at the usual price`
}

function getPricePosition(sellPrice, baseSellPrice, competitors, hasPriceScript) {
  if (competitors.length === 0 || baseSellPrice === 0) {
    return { label: 'No data', color: '#888', avgPrice: 0 }
  }
  const avgPrice =
    competitors.reduce((sum, c) => sum + c.priceMultiplier * baseSellPrice, 0) / competitors.length

  // hasPriceScript affects display only, not calculation
  void hasPriceScript

  const ratio = sellPrice / avgPrice
  if (ratio < 0.95) return { label: 'Below market ↓', color: '#006600', avgPrice }
  if (ratio > 1.05) return { label: 'Above market ↑', color: '#cc4400', avgPrice }
  return { label: 'At market ≈', color: '#555555', avgPrice }
}

function ProductPricingRow({ product, onAdjustPrice, onRestock, competitors, websiteFeatures }) {
  const [customInput, setCustomInput] = useState('')
  const [editingCustom, setEditingCustom] = useState(false)
  const [restockQty, setRestockQty] = useState(10)
  const [showChart, setShowChart] = useState(false)
  const discount = getVolumeDiscount(restockQty)
  const unitCost = product.buyCost * (1 - discount)
  const totalCost = Math.round(unitCost * restockQty * 100) / 100

  const profit = getUnitProfit(product)
  const priceColor = getPriceColor(product)
  const demandHint = getDemandHint(product)
  const cancelled = useRef(false) // Escape also removes the box, which would submit it

  function handleDecrement() {
    onAdjustPrice(product.id, Math.round((product.sellPrice - PRICE_STEP) * 100) / 100)
  }

  function handleIncrement() {
    onAdjustPrice(product.id, Math.round((product.sellPrice + PRICE_STEP) * 100) / 100)
  }

  function handleCustomSubmit() {
    if (cancelled.current) return
    const parsed = parseFloat(customInput)
    if (!isNaN(parsed) && parsed >= 0) {
      onAdjustPrice(product.id, parsed)
    }
    setEditingCustom(false)
    setCustomInput('')
  }

  function handleCustomKeyDown(e) {
    if (e.key === 'Enter') handleCustomSubmit()
    if (e.key === 'Escape') {
      cancelled.current = true
      setEditingCustom(false)
      setCustomInput('')
    }
  }

  return h(
    'div',
    { style: { borderBottom: '1px solid #e0e0e0', padding: '10px 0' } },
    h(
      'div',
      { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 } },
      h(
        'span',
        { style: { fontWeight: 'bold' } },
        product.name,
        ' — Stock: ',
        product.stock,
        ' | Sold: ',
        product.totalSold,
      ),
    ),
    h(
      'div',
      { style: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 } },
      h('span', { style: { fontSize: 'var(--font-size-sm)', color: '#555' } }, 'Last 8 weeks:'),
      h(SalesSparkline, { history: product.salesHistory ?? [], onClick: () => setShowChart((v) => !v) }),
      h(
        'button',
        {
          onClick: () => setShowChart((v) => !v),
          title: showChart ? 'Collapse sales chart' : 'Expand sales chart',
          style: {
            padding: '1px 5px',
            fontSize: 'var(--font-size-sm)',
            background: showChart ? '#c8d8e8' : undefined,
            border: showChart ? '2px inset #888' : undefined,
          },
        },
        showChart ? 'Hide Chart' : 'Chart',
      ),
    ),
    showChart && h(ProductChart, { product: product }),
    h(
      'div',
      {
        className: pointAt('price'),
        style: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' },
      },
      h('span', { style: { fontSize: 'var(--font-size-sm)', color: '#555' } }, 'Price:'),
      h(
        'button',
        {
          onClick: handleDecrement,
          style: { padding: '2px 8px', fontWeight: 'bold', minWidth: 28 },
          title: 'Decrease price by $0.50',
        },
        '−',
      ),
      h(
        'span',
        { style: { fontWeight: 'bold', color: priceColor, minWidth: 52, textAlign: 'center' } },
        '$',
        product.sellPrice.toFixed(2),
      ),
      h(
        'button',
        {
          onClick: handleIncrement,
          style: { padding: '2px 8px', fontWeight: 'bold', minWidth: 28 },
          title: 'Increase price by $0.50',
        },
        '+',
      ),
      editingCustom
        ? h(
            Fragment,
            null,
            h('input', {
              type: 'number',
              value: customInput,
              onChange: (e) => setCustomInput(e.target.value),
              onKeyDown: handleCustomKeyDown,
              onBlur: handleCustomSubmit,
              step: '0.01',
              min: '0',
              autoFocus: true,
              style: { width: 72, padding: '2px 4px' },
              placeholder: '0.00',
            }),
          )
        : h(
            'button',
            {
              onClick: () => {
                cancelled.current = false
                setEditingCustom(true)
                setCustomInput(product.sellPrice.toFixed(2))
              },
              style: { fontSize: 'var(--font-size-sm)', padding: '2px 6px' },
              title: 'Type a custom price',
            },
            'Edit',
          ),
    ),
    h(
      'div',
      { style: { display: 'flex', gap: 16, fontSize: 'var(--font-size-sm)', flexWrap: 'wrap' } },
      h(
        'span',
        { style: { color: priceColor, fontWeight: 'bold' } },
        profit >= 0
          ? `You keep $${profit.toFixed(2)} each, after stock and postage`
          : `⚠ You lose $${(-profit).toFixed(2)} on each one`,
      ),
      h('span', { style: { color: '#777', fontStyle: 'italic' } }, demandHint),
    ),
    (() => {
      const hasPriceScript = websiteFeatures.includes('price_comparison_script')
      const position = getPricePosition(
        product.sellPrice,
        product.baseSellPrice ?? product.sellPrice,
        competitors,
        hasPriceScript,
      )
      return position.label !== 'No data'
        ? h(
            'div',
            { style: { fontSize: 'var(--font-size-sm)', marginTop: 4 } },
            h(
              'span',
              {
                style: {
                  color: position.color,
                  fontWeight: 'bold',
                  padding: '1px 6px',
                  border: `1px solid ${position.color}`,
                  borderRadius: 2,
                },
              },
              position.label,
            ),
            hasPriceScript &&
              h(
                'span',
                { style: { color: '#555', marginLeft: 8 } },
                'Competitor avg: $',
                position.avgPrice.toFixed(2),
              ),
          )
        : null
    })(),
    h(
      'div',
      { style: { display: 'flex', alignItems: 'center', gap: 8, marginTop: 8, flexWrap: 'wrap' } },
      h('span', { style: { fontSize: 'var(--font-size-sm)', color: '#555' } }, 'Restock:'),
      h(
        'select',
        {
          value: restockQty,
          onChange: (e) => setRestockQty(Number(e.target.value)),
          style: { padding: '2px 4px' },
        },
        RESTOCK_QTYS.map((qty) => {
          const d = getVolumeDiscount(qty)
          return h(
            'option',
            { key: qty, value: qty },
            qty,
            ' units',
            d > 0 ? ` (${(d * 100).toFixed(0)}% off)` : '',
          )
        }),
      ),
      h('button', { onClick: () => onRestock(product.id, restockQty) }, 'Buy — $', totalCost.toFixed(2)),
      discount > 0 &&
        h(
          'span',
          { style: { fontSize: 'var(--font-size-sm)', color: '#006600', fontWeight: 'bold' } },
          '$',
          (product.buyCost * restockQty - totalCost).toFixed(2),
          ' saved',
        ),
    ),
    h(
      'div',
      { style: { fontSize: 'var(--font-size-sm)', color: '#777', marginTop: 4 } },
      'Volume discounts: 10+ units 5% off · 25+ units 10% off · 50+ units 15% off · 100+ units 20% off',
    ),
  )
}

function OperationsPanel() {
  const state = useGameStore((s) => s.gameState)
  const lastReport = useGameStore((s) => s.lastReport)
  const addProduct = useGameStore((s) => s.addProduct)
  const restockProduct = useGameStore((s) => s.restockProduct)
  const adjustPrice = useGameStore((s) => s.adjustPrice)
  const competitors = useGameStore((s) => s.gameState?.competitors ?? [])
  const websiteFeatures = useGameStore((s) => s.gameState?.websiteFeatures ?? [])

  if (!state) return null

  // Calculate fulfillment capacity (mirrors SimulationEngine logic)
  const warehouseWorkers = state.employees.filter((e) => e.role === 'warehouse')
  const workerCapacity = warehouseWorkers.reduce((sum, e) => sum + Math.floor(40 * e.effectiveness), 0)
  const fulfillmentCapacity = PLAYER_FULFILLMENT_RATE + workerCapacity

  const fulfilledThisWeek = lastReport?.ordersFulfilled ?? 0
  const receivedThisWeek = lastReport?.ordersReceived ?? 0
  const failedThisWeek = lastReport?.ordersFailed ?? 0

  const ownedIds = state.products.map((p) => p.id)
  const available = productsEra1.filter((p) => !ownedIds.includes(p.id))

  return h(
    'div',
    { className: 'panel-panel' },
    h('h2', { className: 'panel-panelTitle' }, '📦 Warehouse & Inventory'),
    h(
      'div',
      { className: 'panel-section' },
      h('h3', { className: 'panel-sectionTitle' }, 'Fulfillment Status'),
      h(
        'div',
        { className: 'panel-row' },
        h('span', null, 'Fulfillment Capacity'),
        h('span', { className: 'panel-rowValue' }, fulfillmentCapacity, ' orders/week'),
      ),
      lastReport &&
        h(
          'div',
          { className: 'panel-row' },
          h('span', null, 'This Week: Fulfilled / Received'),
          h('span', { className: 'panel-rowValue' }, fulfilledThisWeek, ' / ', receivedThisWeek, ' orders'),
        ),
      failedThisWeek > 0 &&
        h(
          'div',
          {
            style: {
              background: '#ffe0e0',
              border: '2px solid #cc0000',
              padding: '8px 12px',
              marginTop: 8,
              fontWeight: 'bold',
              color: '#cc0000',
            },
          },
          '⚠\uFE0F You lost ',
          failedThisWeek,
          ' order',
          failedThisWeek !== 1 ? 's' : '',
          ' this week! You need more warehouse capacity.',
        ),
      h(
        'p',
        { className: 'panel-flavorText' },
        'You can pack ',
        PLAYER_FULFILLMENT_RATE,
        ' orders/week alone. Each warehouse worker adds ~40 orders/week.',
      ),
    ),
    h('hr', { className: 'panel-separator' }),
    h(
      'div',
      { className: 'panel-section' },
      h('h3', { className: 'panel-sectionTitle' }, 'Current Inventory & Pricing'),
      state.products.length === 0
        ? h('p', { className: 'panel-emptyState' }, 'No products yet! Add some from the catalog below.')
        : state.products.map((p) =>
            h(ProductPricingRow, {
              key: p.id,
              product: p,
              onAdjustPrice: adjustPrice,
              onRestock: restockProduct,
              competitors: competitors,
              websiteFeatures: websiteFeatures,
            }),
          ),
    ),
    h('hr', { className: 'panel-separator' }),
    h(
      'div',
      { className: `panel-section${pointAt('catalog')}` },
      h('h3', { className: 'panel-sectionTitle' }, 'Product Catalog — Add to Your Store'),
      available.map((p) =>
        h(
          'div',
          { key: p.id, className: 'panel-row' },
          h(
            'span',
            { className: 'panel-rowLabel' },
            p.name,
            ' — Costs you $',
            p.buyCost.toFixed(2),
            ' · Sells for $',
            p.sellPrice.toFixed(2),
            ' · You keep $',
            getUnitProfit(p).toFixed(2),
            ' after postage',
          ),
          h('button', { onClick: () => addProduct(p, 20) }, `Buy 20 for $${(p.buyCost * 20).toFixed(0)}`),
        ),
      ),
    ),
  )
}

// ===== MarketingPanel =====

// Per-channel guidance copy (FB-01, D-03). Authored fresh — NOT sourced from
// channelsEra1.ts flavorText or historicalNote. Peachtree help-panel tone:
// terse, practical, era-authentic. `whenToUse` renders inline; `why` feeds
// the hover tooltip.
const CHANNEL_GUIDANCE = {
  word_of_mouth: {
    whenToUse: 'Use from day one — it is free and never stops working.',
    why: 'Zero budget, ~15% click rate on tiny reach (20 impressions/wk). A slow trickle, but a reliable floor when cash is short.',
  },
  newspaper_classifieds: {
    whenToUse: 'Use when you need local-buyer credibility on a tight budget.',
    why: 'Cheap ($25/wk) and broad (200 impressions) but only ~2% click through — readers skim classifieds, they rarely act on them.',
  },
  local_radio: {
    whenToUse: 'Avoid unless you are making a brand play you can sustain for weeks.',
    why: 'Expensive ($75/wk) with ~1% CTR. Listeners cannot click — they must memorize the URL. Burns cash fast without a second-wind brand lift.',
  },
  yellow_pages: {
    whenToUse: 'Use for a cheap, steady trickle of older buyers who still reach for the phone book.',
    why: 'Near-free ($15/wk) with ~3% CTR on 100 impressions. Small numbers, but dependable — the phonebook audience rarely changes.',
  },
  banner_ads: {
    whenToUse: 'Use early in the web era for raw volume — people still click them, for now.',
    why: 'Big impression count (1000/wk) and ~5% CTR, but banner blindness sets in as every site runs them. Front-load spend before CTRs collapse.',
  },
  aol_keywords: {
    whenToUse: 'Use after 1997 when you can afford the weekly spend — this is where buyers actually live.',
    why: 'Premium ($100/wk) but ~4% CTR on an audience of more than 10 million AOL members by 1998. The best growth lever of the late 90s.',
  },
  web_directory: {
    whenToUse: 'Use when you need to be findable — hand-made lists are how people find sites.',
    why: 'Cheap ($20/wk) with ~4% CTR from an audience already browsing for stores. Credibility by association with the directory listing.',
  },
  email_newsletter: {
    whenToUse: 'Use as soon as it unlocks in 1995 — nothing else touches the click rate.',
    why: 'Highest CTR in the game (~8%) on 400 impressions. Spam filters do not exist yet, so deliverability is near-perfect. This window will not last the decade.',
  },
  link_exchange: {
    whenToUse: 'Use when cash is tight — free traffic is still traffic, even if the quality is low.',
    why: 'Free, but only ~2% CTR on 40 impressions. Partners dump their leftover clicks on you; expect curiosity, not conversions.',
  },
  usenet_ads: {
    whenToUse: 'Avoid unless desperate — Usenet readers remember Canter & Siegel and will flame you.',
    why: 'Cheap ($10/wk) and spammy with a brutal ~0.5% CTR. You burn community trust for a handful of clicks. Rarely worth it.',
  },
}

function MarketingPanel() {
  const state = useGameStore((s) => s.gameState)
  const startCampaign = useGameStore((s) => s.startCampaign)
  const stopCampaign = useGameStore((s) => s.stopCampaign)

  if (!state) return null

  const activeCampaigns = state.campaigns.filter((c) => c.isActive)
  const availableChannels = channelsEra1.filter((c) =>
    hasReached(state, { year: c.unlockYear, week: c.unlockWeek ?? 1 }),
  )

  return h(
    'div',
    { className: 'panel-panel' },
    h('h2', { className: 'panel-panelTitle' }, '📢 Marketing'),
    h(
      'div',
      { className: 'panel-section' },
      h('h3', { className: 'panel-sectionTitle' }, 'Active Campaigns'),
      h(
        'p',
        { className: 'panel-limitExplainer' },
        'Up to ',
        MAX_CAMPAIGNS_PER_CHANNEL,
        ' campaigns per channel — focus beats splatter.',
      ),
      activeCampaigns.length === 0
        ? h('p', { className: 'panel-emptyState' }, 'No active campaigns. Start one below!')
        : activeCampaigns.map((c) =>
            h(
              'div',
              { key: c.id, className: 'panel-row' },
              h(
                'span',
                { className: 'panel-rowLabel' },
                '📢 ',
                c.channelName,
                ' — $',
                c.weeklyBudget,
                '/wk | ',
                c.weeksRemaining,
                ' weeks left | Cost per visitor: ',
                c.clicks > 0 ? `$${(c.totalSpent / c.clicks).toFixed(2)}` : '—',
              ),
              h('button', { onClick: () => stopCampaign(c.id) }, 'Stop'),
            ),
          ),
    ),
    h('hr', { className: 'panel-separator' }),
    h(
      'div',
      { className: 'panel-section' },
      h('h3', { className: 'panel-sectionTitle' }, 'Available Channels'),
      availableChannels.map((ch) => {
        const activeOnThisChannel = state.campaigns.filter((c) => c.channelId === ch.id && c.isActive).length
        const atCap = activeOnThisChannel >= MAX_CAMPAIGNS_PER_CHANNEL
        return h(
          'div',
          { key: ch.id, style: { marginBottom: 16 } },
          h(
            'div',
            { className: 'panel-row' },
            h(
              'span',
              { className: 'panel-rowLabel' },
              h('strong', null, ch.name),
              ' — ',
              ch.description,
              ch.costPerWeek > 0 ? ` ($${ch.costPerWeek}/week)` : ' (Free)',
            ),
            h(
              'button',
              {
                onClick: () =>
                  startCampaign(
                    ch.id,
                    ch.name,
                    ch.costPerWeek > 0 ? Math.max(ch.costPerWeek, 10) : 0,
                    CAMPAIGN_WEEKS,
                    ch.baseImpressions,
                    ch.baseClickRate,
                    ch.costPerWeek,
                  ),
                disabled: atCap || (ch.costPerWeek > 0 && state.cash < 0),
                title: atCap
                  ? `You already have ${MAX_CAMPAIGNS_PER_CHANNEL} active ${ch.name} campaigns. Running more of the same channel doesn't stack — focus on a different channel.`
                  : undefined,
                className: (atCap ? 'panel-launchBtnDisabled' : '') + pointAt(ch.id),
              },
              atCap ? `Limit reached (${MAX_CAMPAIGNS_PER_CHANNEL})` : 'Launch (4 weeks)',
            ),
          ),
          CHANNEL_GUIDANCE[ch.id] &&
            h(
              'p',
              { className: 'panel-guidanceRow', title: CHANNEL_GUIDANCE[ch.id].why },
              h('span', { className: 'panel-guidanceLabel' }, 'When to use:'),
              ' ',
              CHANNEL_GUIDANCE[ch.id].whenToUse,
            ),
          h('p', { className: 'panel-flavorText' }, ch.flavorText),
          ch.adPreview && h('pre', { className: 'panel-adPreviewWindow' }, ch.adPreview),
          ch.historicalNote && h('p', { className: 'panel-historicalNote' }, ch.historicalNote),
        )
      }),
    ),
  )
}

// ===== StaffPanel =====

function StaffPanel() {
  const state = useGameStore((s) => s.gameState)
  const hireEmployee = useGameStore((s) => s.hireEmployee)
  const fireEmployee = useGameStore((s) => s.fireEmployee)

  if (!state) return null

  const atCap = state.employees.length >= MAX_STAFF_ERA1

  return h(
    'div',
    { className: 'panel-panel' },
    h(
      'h2',
      { className: 'panel-panelTitle' },
      '👥 Staff (',
      state.employees.length,
      '/',
      MAX_STAFF_ERA1,
      ')',
    ),
    h(
      'div',
      { className: 'panel-section' },
      h('h3', { className: 'panel-sectionTitle' }, 'Current Employees'),
      state.employees.length === 0
        ? h('p', { className: 'panel-emptyState' }, "It's just you for now. Hire some help!")
        : state.employees.map((emp) =>
            h(
              'div',
              { key: emp.id, className: 'panel-row' },
              h(
                'span',
                { className: 'panel-rowLabel' },
                '👤 ',
                emp.name,
                ' — ',
                emp.role,
                ' | $',
                emp.salaryWeekly,
                '/wk | ',
                (emp.effectiveness * 100).toFixed(0),
                '% effective',
              ),
              h('button', { onClick: () => fireEmployee(emp.id) }, 'Fire'),
            ),
          ),
    ),
    h('hr', { className: 'panel-separator' }),
    h(
      'div',
      { className: 'panel-section' },
      h('h3', { className: 'panel-sectionTitle' }, 'When to Hire'),
      h(
        'p',
        { className: 'panel-flavorText' },
        h('strong', null, 'Warehouse Worker ($120/wk)'),
        ' — hire when you are losing more than 2–3 orders/week (~12 orders/week is your solo limit). One worker pays off if you sell 40+ units at any positive margin.',
      ),
      h(
        'p',
        { className: 'panel-flavorText' },
        h('strong', null, 'Marketing Person ($350/wk)'),
        ' — hire when you are running $150+/week in campaigns. They boost ALL campaign performance by 50%, making the salary cost-effective.',
      ),
      h(
        'p',
        { className: 'panel-flavorText' },
        h('strong', null, 'Web Developer ($450/wk)'),
        ' — hire when you have a backlog of tech upgrades you want completed faster. They add 0.6x dev capacity per week to your 1.0x baseline.',
      ),
      h(
        'p',
        { className: 'panel-flavorText' },
        h('strong', null, 'Copywriter ($300/wk)'),
        ' — hire when traffic is growing but conversion feels low. Each copywriter adds +0.5% conversion rate at base effectiveness.',
      ),
      h(
        'p',
        { className: 'panel-flavorText' },
        h('strong', null, 'Customer Service Rep ($200/wk)'),
        ' — hire when customer trust is below 50% and you want to lift it. They add +5% to your trust score.',
      ),
    ),
    h('hr', { className: 'panel-separator' }),
    h(
      'div',
      { className: 'panel-section' },
      h('h3', { className: 'panel-sectionTitle' }, 'Hire'),
      staffRoles.map((role) =>
        h(
          'div',
          { key: role.id, style: { marginBottom: 12 } },
          h(
            'div',
            { className: 'panel-row' },
            h(
              'span',
              { className: 'panel-rowLabel' },
              h('strong', null, role.name),
              ' — $',
              role.salaryWeekly,
              '/wk',
            ),
            h('button', { onClick: () => hireEmployee(role), disabled: atCap || state.cash < 0 }, 'Hire'),
          ),
          h('p', { className: 'panel-flavorText' }, role.description),
        ),
      ),
    ),
  )
}

// ===== FinancePanel =====

const EXPENSE_LABELS = {
  stock: 'Stock bought',
  shipping: 'Postage',
  salaries: 'Wages',
  marketing: 'Ads',
  storage: 'Storage',
  website: 'Website upgrades',
  events: 'One-off costs',
  investors: 'Paid back to investors',
  cogs: 'Cost of items sold',
}

function FinancePanel() {
  const state = useGameStore((s) => s.gameState)
  if (!state) return null

  const monthlyRev = getMonthlyRevenue(state)
  const goalPct = Math.min(100, (monthlyRev / ERA1_REVENUE_TARGET) * 100)

  const weeklyExpenses = state.weeklyExpenses
  const weeklyRevenue = state.weeklyRevenue
  const netWeekly = weeklyRevenue - weeklyExpenses

  // Burn rate: total weekly expenses (salaries + storage + marketing from last turn)
  const cutoff = state.turnNumber - 1
  const lastTurnExpenses = state.expenseHistory.filter((e) => e.turn >= cutoff)
  const burnByCategory = {}
  for (const e of lastTurnExpenses) {
    burnByCategory[e.source] = (burnByCategory[e.source] || 0) + e.amount
  }
  const burnRate = weeklyExpenses

  // Runway calculation
  let runwayDisplay
  if (weeklyExpenses <= weeklyRevenue) {
    runwayDisplay = '∞ (profitable!)'
  } else {
    const weeksLeft = state.cash / (weeklyExpenses - weeklyRevenue)
    runwayDisplay = weeksLeft > 0 ? `${weeksLeft.toFixed(1)} weeks` : '0 weeks (bankrupt!)'
  }

  // Expense breakdown (last 4 weeks)
  const cutoff4 = state.turnNumber - 4
  const recentExpenses = state.expenseHistory.filter((e) => e.turn >= cutoff4)
  const byCategory = {}
  for (const e of recentExpenses) {
    byCategory[e.source] = (byCategory[e.source] || 0) + e.amount
  }

  return h(
    'div',
    { className: 'panel-panel' },
    h('h2', { className: 'panel-panelTitle' }, '💰 Finance'),
    h(
      'div',
      { className: 'panel-section' },
      h(
        'div',
        { className: 'panel-row' },
        h('span', null, '💰 Cash on Hand'),
        h('span', { className: 'panel-rowValue' }, '$', state.cash.toFixed(2)),
      ),
      h(
        'div',
        { className: 'panel-row' },
        h('span', null, '🔥 Running costs last week'),
        h('span', { className: `panel-rowValue panel-danger` }, '$', burnRate.toFixed(2)),
      ),
      h(
        'div',
        { className: 'panel-row' },
        h('span', null, '⏱ Runway'),
        h(
          'span',
          {
            className: `panel-rowValue ${weeklyExpenses <= weeklyRevenue ? 'panel-success' : 'panel-warning'}`,
          },
          runwayDisplay,
        ),
      ),
    ),
    h('hr', { className: 'panel-separator' }),
    h(
      'div',
      { className: 'panel-section' },
      h(
        'div',
        { className: 'panel-row' },
        h('span', null, '📈 Sales Last Week'),
        h('span', { className: `panel-rowValue panel-success` }, '$', weeklyRevenue.toFixed(2)),
      ),
      h(
        'div',
        { className: 'panel-row' },
        h('span', null, '📉 Running Costs Last Week'),
        h('span', { className: `panel-rowValue panel-danger` }, '$', weeklyExpenses.toFixed(2)),
      ),
      h(
        'div',
        { className: 'panel-row' },
        h('span', null, '📊 Net Last Week (before stock)'),
        h(
          'span',
          { className: `panel-rowValue ${netWeekly >= 0 ? 'panel-success' : 'panel-danger'}` },
          netWeekly >= 0 ? '+' : '',
          '$',
          netWeekly.toFixed(2),
        ),
      ),
    ),
    h('hr', { className: 'panel-separator' }),
    h(
      'div',
      { className: 'panel-section' },
      h(
        'div',
        { className: 'panel-row' },
        h('span', null, 'Sales Revenue (All Time)'),
        h('span', { className: `panel-rowValue panel-success` }, '$', state.totalRevenue.toFixed(2)),
      ),
      state.totalFundingReceived > 0 &&
        h(
          'div',
          { className: 'panel-row' },
          h('span', null, 'VC Capital Received'),
          h('span', { className: 'panel-rowValue' }, '$', state.totalFundingReceived.toFixed(2)),
        ),
      h(
        'div',
        { className: 'panel-row' },
        h('span', null, 'Total Expenses (All Time)'),
        h('span', { className: `panel-rowValue panel-danger` }, '$', state.totalExpenses.toFixed(2)),
      ),
      h(
        'div',
        { className: 'panel-row' },
        h('span', null, 'Lifetime Profit (Sales)'),
        h(
          'span',
          {
            className: `panel-rowValue ${state.totalRevenue - state.totalExpenses >= 0 ? 'panel-success' : 'panel-danger'}`,
          },
          '$',
          (state.totalRevenue - state.totalExpenses).toFixed(2),
        ),
      ),
    ),
    h('hr', { className: 'panel-separator' }),
    h(
      'div',
      { className: 'panel-section' },
      h(
        'div',
        { className: 'panel-row' },
        h('span', null, '🎯 Monthly Revenue'),
        h('span', { className: 'panel-rowValue' }, '$', monthlyRev.toFixed(2)),
      ),
      h(
        'div',
        { className: 'panel-row' },
        h('span', null, '🏆 Goal: $', ERA1_REVENUE_TARGET.toLocaleString(), '/month'),
        h('span', { className: 'panel-rowValue' }, goalPct.toFixed(0), '%'),
      ),
    ),
    Object.keys(byCategory).length > 0 &&
      h(
        Fragment,
        null,
        h('hr', { className: 'panel-separator' }),
        h(
          'div',
          { className: 'panel-section' },
          h('h3', { className: 'panel-sectionTitle' }, 'Expense Breakdown (Last 4 Weeks)'),
          Object.entries(byCategory)
            .sort((a, b) => b[1] - a[1])
            .map(([cat, amount]) =>
              h(
                'div',
                { key: cat, className: 'panel-row' },
                h('span', null, EXPENSE_LABELS[cat] ?? cat),
                h('span', { className: 'panel-rowValue' }, '$', amount.toFixed(2)),
              ),
            ),
        ),
      ),
  )
}

// ===== TechnologyPanel =====

function TechnologyPanel() {
  const state = useGameStore((s) => s.gameState)
  const purchaseUpgrade = useGameStore((s) => s.purchaseUpgrade)
  const reorderDevQueue = useGameStore((s) => s.reorderDevQueue)

  if (!state) return null

  const devCapacity = calculateDevCapacity(state)
  const devCount = state.employees.filter((e) => e.role === 'developer').length
  const capacityLabel =
    devCount === 0
      ? `${devCapacity.toFixed(1)} pts/week (You only)`
      : `${devCapacity.toFixed(1)} pts/week (You + ${devCount} dev${devCount > 1 ? 's' : ''})`

  const queue = state.devQueue
  const currentItem = queue[0] ?? null
  const owned = state.websiteFeatures

  // Items not completed and not already in queue
  const queuedIds = new Set(queue.map((q) => q.upgradeId))
  const available = techUpgradesEra1.filter(
    (u) => !owned.includes(u.id) && !queuedIds.has(u.id) && !u.isDefault,
  )

  return h(
    'div',
    { className: 'panel-panel' },
    h('h2', { className: 'panel-panelTitle' }, 'Technology'),
    h('p', null, 'Website Quality: ', (state.websiteQuality * 100).toFixed(0), '%'),
    h(
      'p',
      { style: { fontSize: 'var(--font-size-sm)', color: '#555', marginBottom: 12 } },
      'Developer Power: ',
      capacityLabel,
    ),
    h(
      'div',
      { className: 'panel-section' },
      h('h3', { className: 'panel-sectionTitle' }, 'Active Development'),
      currentItem
        ? (() => {
            const upgrade = techUpgradesEra1.find((u) => u.id === currentItem.upgradeId)
            const weeksDone = currentItem.totalWeeks - Math.ceil(currentItem.weeksRemaining)
            const weeksDoneDisplay = Math.max(0, Math.min(currentItem.totalWeeks, weeksDone))
            const pct = Math.round((weeksDoneDisplay / currentItem.totalWeeks) * 100)
            return h(
              'div',
              { style: { marginBottom: 12 } },
              h(
                'div',
                { className: 'panel-row' },
                h(
                  'span',
                  { className: 'panel-rowLabel' },
                  h('strong', null, 'Building: ', upgrade?.name ?? currentItem.upgradeId),
                ),
                h(
                  'span',
                  { style: { fontSize: 'var(--font-size-sm)', color: '#555' } },
                  weeksDoneDisplay,
                  '/',
                  currentItem.totalWeeks,
                  ' weeks',
                ),
              ),
              h(
                'div',
                {
                  style: {
                    height: 10,
                    background: '#ccc',
                    border: '1px inset #999',
                    marginTop: 4,
                  },
                },
                h('div', {
                  style: {
                    height: '100%',
                    width: `${pct}%`,
                    background: 'var(--success, #4caf50)',
                    transition: 'width 0.3s',
                  },
                }),
              ),
              h('p', { className: 'panel-flavorText' }, upgrade?.description),
            )
          })()
        : h('p', { className: 'panel-emptyState' }, 'No active development. Queue up an upgrade!'),
      queue.length > 1 &&
        h(
          'div',
          { style: { marginTop: 8 } },
          h('strong', { style: { fontSize: 'var(--font-size-sm)', color: '#555' } }, 'Up Next:'),
          queue.slice(1).map((item, idx) => {
            const upgrade = techUpgradesEra1.find((u) => u.id === item.upgradeId)
            const queuePos = idx + 2
            return h(
              'div',
              { key: item.upgradeId, className: 'panel-row', style: { paddingTop: 6, paddingBottom: 6 } },
              h(
                'span',
                { className: 'panel-rowLabel', style: { fontSize: 'var(--font-size-sm)' } },
                '#',
                queuePos,
                ' — ',
                upgrade?.name ?? item.upgradeId,
                h('span', { style: { color: '#888', marginLeft: 8 } }, '(', item.totalWeeks, ' wks)'),
              ),
              h(
                'span',
                { style: { display: 'flex', gap: 4 } },
                idx > 0 &&
                  h(
                    'button',
                    {
                      style: { padding: '2px 6px', fontSize: 'var(--font-size-sm)' },
                      onClick: () => reorderDevQueue(idx + 1, idx),
                      title: 'Move up',
                    },
                    'Up',
                  ),
                idx < queue.length - 2 &&
                  h(
                    'button',
                    {
                      style: { padding: '2px 6px', fontSize: 'var(--font-size-sm)' },
                      onClick: () => reorderDevQueue(idx + 1, idx + 2),
                      title: 'Move down',
                    },
                    'Dn',
                  ),
              ),
            )
          }),
        ),
    ),
    h('hr', { className: 'panel-separator' }),
    h(
      'div',
      { className: 'panel-section' },
      h('h3', { className: 'panel-sectionTitle' }, 'Completed Features'),
      owned.length === 0
        ? h('p', { className: 'panel-emptyState' }, 'Your site is basic HTML. Time to upgrade!')
        : owned.map((id) => {
            const u = techUpgradesEra1.find((t) => t.id === id)
            return u ? h('div', { key: id, className: 'panel-row' }, h('span', null, '✅ ', u.name)) : null
          }),
    ),
    h('hr', { className: 'panel-separator' }),
    h(
      'div',
      { className: 'panel-section' },
      h('h3', { className: 'panel-sectionTitle' }, 'Available Upgrades'),
      available.length === 0
        ? h('p', { className: 'panel-emptyState' }, 'All upgrades are either completed or in the queue.')
        : available.map((u) => {
            const prereqMet =
              !u.prerequisite || owned.includes(u.prerequisite) || u.prerequisite === 'basic_html_site'
            const canAfford = state.cash >= u.cost
            const prereqInQueue = u.prerequisite && queuedIds.has(u.prerequisite)

            return h(
              'div',
              { key: u.id, style: { marginBottom: 16 } },
              h(
                'div',
                { className: 'panel-row' },
                h(
                  'span',
                  { className: 'panel-rowLabel' },
                  h('strong', null, u.name),
                  u.cost > 0 && h('span', null, ' — $', u.cost),
                  u.devWeeks > 0
                    ? h('span', { style: { color: '#555' } }, ' | ', u.devWeeks, ' wks')
                    : h('span', { style: { color: 'var(--success, green)' } }, ' | Instant'),
                ),
                h(
                  'button',
                  {
                    className: pointAt(u.id),
                    onClick: () => purchaseUpgrade(u.id, u.cost, u.qualityBoost, u.devWeeks),
                    disabled: !prereqMet || !canAfford,
                  },
                  u.devWeeks === 0 ? 'Install' : 'Queue',
                ),
              ),
              h('p', { className: 'panel-flavorText' }, u.description),
              h('p', { className: 'panel-flavorText' }, u.flavorText),
              !prereqMet &&
                !prereqInQueue &&
                h(
                  'p',
                  { className: 'panel-danger', style: { fontSize: 'var(--font-size-sm)' } },
                  'Requires: ',
                  u.prerequisite,
                ),
              !prereqMet &&
                prereqInQueue &&
                h(
                  'p',
                  { className: 'panel-warning', style: { fontSize: 'var(--font-size-sm)' } },
                  'Waiting on: ',
                  u.prerequisite,
                  ' (in queue)',
                ),
              prereqMet &&
                !canAfford &&
                h(
                  'p',
                  { className: 'panel-danger', style: { fontSize: 'var(--font-size-sm)' } },
                  'Need $',
                  (u.cost - state.cash).toFixed(0),
                  ' more',
                ),
            )
          }),
    ),
  )
}

// ===== CustomersPanel =====

const CUSTOMER_QUOTES = [
  '"I\'m not sure about entering my credit card... what if someone intercepts it?"',
  '"This site looks like it was made in someone\'s garage." (It was!)',
  '"Wow, they actually shipped it! I\'m genuinely impressed."',
  '"I can\'t believe I can buy books without leaving my house. The future is here."',
  '"The Netscape lock icon was closed. I figured it was probably safe."',
  '"I told my whole office about this. They think I\'m crazy for ordering online."',
  '"Still faster than driving to the mall in the snow."',
  '"It took a week but it showed up. Honestly better than I expected."',
]

function CustomersPanel() {
  const state = useGameStore((s) => s.gameState)
  const lastReport = useGameStore((s) => s.lastReport)
  const [quoteIndex, setQuoteIndex] = useState(0)

  // Rotate quotes every 5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setQuoteIndex((i) => (i + 1) % CUSTOMER_QUOTES.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [])

  if (!state) return null

  if (state.turnNumber === 0) {
    return h(
      'div',
      { className: 'panel-panel' },
      h('h2', { className: 'panel-panelTitle' }, '👥 Customer Insights'),
      h(
        'div',
        { className: 'panel-section' },
        h(
          'p',
          { style: { color: '#666', fontStyle: 'italic', padding: '20px 0' } },
          'No data yet — complete your first week to see customer insights.',
        ),
      ),
    )
  }

  const trustScore = calculateTrustScore(state)
  const trustPct = Math.round(trustScore * 100)

  // Fulfillment rate from last tick (used for trend signal)
  const lastFulfilled = lastReport?.ordersFulfilled ?? 0
  const lastReceived = lastReport?.ordersReceived ?? 0
  const fulfillmentRate = lastReceived > 0 ? lastFulfilled / lastReceived : 1.0

  // Satisfaction trend: derive from fulfillment rate thresholds matching engine logic
  // SATISFACTION_GOOD_THRESHOLD = 0.9, SATISFACTION_BAD_THRESHOLD = 0.5
  const satisfactionTrend = fulfillmentRate >= 0.9 ? 'up' : fulfillmentRate < 0.5 ? 'down' : 'flat'

  const trendIcon = satisfactionTrend === 'up' ? '↑' : satisfactionTrend === 'down' ? '↓' : '→'
  const trendColor =
    satisfactionTrend === 'up'
      ? 'var(--success, #4caf50)'
      : satisfactionTrend === 'down'
        ? 'var(--danger, #c0392b)'
        : '#f0a500'

  const satisfactionPct = Math.round(state.customerSatisfaction * 100)

  // Determine trust bar color
  const trustColor =
    trustPct >= 60 ? 'var(--success, #4caf50)' : trustPct >= 35 ? '#f0a500' : 'var(--danger, #c0392b)'

  // Active concerns for the current year
  const activeConcerns = customerConcerns.filter(
    (c) => state.currentYear >= c.minYear && state.currentYear <= c.maxYear,
  )

  // Sort: critical first, then major, then minor
  const severityOrder = { critical: 0, major: 1, minor: 2 }
  const sortedConcerns = [...activeConcerns].sort(
    (a, b) => severityOrder[a.severity] - severityOrder[b.severity],
  )

  const severityBadge = (s) => {
    if (s === 'critical') return '🔴 Critical'
    if (s === 'major') return '🟡 Major'
    return '🔵 Minor'
  }

  // Check if a concern is resolved
  const isResolved = (solutionFeature) => {
    if (!solutionFeature) return false
    return state.websiteFeatures.includes(solutionFeature)
  }

  // Also check concerns whose partial solution involves CS staff
  const hasCS = state.employees.some((e) => e.role === 'cs')
  const hasWarehouse = state.employees.some((e) => e.role === 'warehouse')

  const isConcernResolved = (concern) => {
    if (concern.id === 'no_customer_service') return hasCS
    if (concern.id === 'slow_shipping') return hasWarehouse
    return isResolved(concern.solutionFeature)
  }

  // Conversion funnel numbers (rough approximation of what the engine does)
  const weeklyTraffic = Math.round(estimateTraffic(state))
  const browsedProducts = state.websiteFeatures.includes('product_pages')
    ? Math.round(weeklyTraffic * 0.7)
    : Math.round(weeklyTraffic * 0.45)
  const addedToCart = state.websiteFeatures.includes('shopping_cart')
    ? Math.round(browsedProducts * 0.55 * trustScore)
    : Math.round(browsedProducts * 0.3 * trustScore)
  const reachedCheckout = state.websiteFeatures.includes('secure_checkout')
    ? Math.round(addedToCart * 0.65)
    : Math.round(addedToCart * 0.35)
  const completedPurchase = Math.round(weeklyTraffic * calculateConversionRate(state))

  return h(
    'div',
    { className: 'panel-panel' },
    h('h2', { className: 'panel-panelTitle' }, '👥 Customer Insights'),
    h(
      'div',
      { className: 'panel-section' },
      h('h3', { className: 'panel-sectionTitle' }, 'Customer Trust Score'),
      h(
        'div',
        { style: { marginBottom: 8 } },
        h(
          'div',
          { style: { display: 'flex', justifyContent: 'space-between', marginBottom: 4 } },
          h('span', { style: { fontWeight: 'bold', fontSize: 'var(--font-size-lg)' } }, trustPct, '%'),
          h(
            'span',
            { style: { fontSize: 'var(--font-size-sm)', color: '#666' } },
            trustPct < 30
              ? 'Very Low — customers are afraid'
              : trustPct < 50
                ? 'Low — serious barriers remain'
                : trustPct < 70
                  ? 'Moderate — getting better'
                  : 'High — customers trust you',
          ),
        ),
        h(
          'div',
          {
            style: {
              height: 18,
              background: '#ccc',
              border: '2px inset #999',
            },
          },
          h('div', {
            style: {
              height: '100%',
              width: `${trustPct}%`,
              background: trustColor,
              transition: 'width 0.4s',
            },
          }),
        ),
      ),
      h(
        'div',
        { style: { fontSize: 'var(--font-size-sm)', color: '#555', lineHeight: 1.6 } },
        h('strong', null, 'Breakdown:'),
        h(
          'div',
          { style: { paddingLeft: 8, marginTop: 4 } },
          h('div', null, 'Base skepticism: 10%'),
          state.websiteFeatures.includes('product_pages') &&
            h('div', { style: { color: 'var(--success)' } }, '+ Product Pages: +10%'),
          state.websiteFeatures.includes('shopping_cart') &&
            h('div', { style: { color: 'var(--success)' } }, '+ Shopping Cart: +15%'),
          state.websiteFeatures.includes('search_bar') &&
            h('div', { style: { color: 'var(--success)' } }, '+ Search Bar: +5%'),
          state.websiteFeatures.includes('secure_checkout') &&
            h('div', { style: { color: 'var(--success)' } }, '+ SSL Secure Checkout: +25%'),
          hasCS && h('div', { style: { color: 'var(--success)' } }, '+ Customer Service Staff: +5%'),
          h(
            'div',
            null,
            '+ Satisfaction modifier: +',
            Math.round(state.customerSatisfaction * 5),
            '% (see below)',
          ),
        ),
      ),
    ),
    h('hr', { className: 'panel-separator' }),
    h(
      'div',
      { className: 'panel-section' },
      h('h3', { className: 'panel-sectionTitle' }, 'Customer Satisfaction'),
      h(
        'div',
        { style: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 } },
        h('span', { style: { fontSize: 'var(--font-size-lg)', fontWeight: 'bold' } }, satisfactionPct, '%'),
        h(
          'span',
          { style: { fontSize: 'var(--font-size-lg)', color: trendColor, fontWeight: 'bold' } },
          trendIcon,
        ),
        h(
          'span',
          { style: { fontSize: 'var(--font-size-sm)', color: '#666' } },
          satisfactionTrend === 'up'
            ? 'Improving — fulfillment rate above 90%'
            : satisfactionTrend === 'down'
              ? 'Declining — too many failed orders'
              : 'Holding steady',
        ),
      ),
      h(
        'div',
        { style: { height: 14, background: '#ccc', border: '2px inset #999', marginBottom: 8 } },
        h('div', {
          style: {
            height: '100%',
            width: `${satisfactionPct}%`,
            background:
              satisfactionPct >= 70
                ? 'var(--success, #4caf50)'
                : satisfactionPct >= 40
                  ? '#f0a500'
                  : 'var(--danger, #c0392b)',
            transition: 'width 0.4s',
          },
        }),
      ),
      h(
        'div',
        { style: { fontSize: 'var(--font-size-sm)', color: '#555', lineHeight: 1.5 } },
        h(
          'div',
          null,
          'Fulfills ',
          lastReceived > 0 ? Math.round(fulfillmentRate * 100) : 100,
          '% of orders → satisfaction ',
          satisfactionTrend === 'up'
            ? 'rises +2%'
            : satisfactionTrend === 'down'
              ? 'drops −5%'
              : 'drifts −1%',
          ' each week',
        ),
        h(
          'div',
          { style: { marginTop: 4, color: '#777', fontStyle: 'italic' } },
          'Satisfaction affects conversion rate: 0% satisfaction = half as many buyers; 100% = 1.5x buyers',
        ),
      ),
    ),
    h('hr', { className: 'panel-separator' }),
    h(
      'div',
      { className: 'panel-section' },
      h('h3', { className: 'panel-sectionTitle' }, 'Weekly Conversion Funnel'),
      h(
        'div',
        { style: { fontFamily: 'monospace', fontSize: 'var(--font-size-sm)', lineHeight: 2 } },
        h('div', null, '👥 ', h('strong', null, weeklyTraffic), ' visitors this week'),
        h(
          'div',
          { style: { paddingLeft: 12, color: '#555' } },
          '→ ',
          h('strong', null, browsedProducts),
          ' browsed products',
          !state.websiteFeatures.includes('product_pages') &&
            h('span', { style: { color: '#888' } }, ' (low — no product pages)'),
        ),
        state.websiteFeatures.includes('shopping_cart') &&
          h(
            'div',
            { style: { paddingLeft: 24, color: '#555' } },
            '→ ',
            h('strong', null, addedToCart),
            ' added to cart',
          ),
        state.websiteFeatures.includes('shopping_cart') &&
          h(
            'div',
            { style: { paddingLeft: 36, color: '#555' } },
            '→ ',
            h('strong', null, reachedCheckout),
            ' reached checkout',
            !state.websiteFeatures.includes('secure_checkout') &&
              h('span', { style: { color: '#888' } }, ' (low — no SSL)'),
          ),
        h(
          'div',
          { style: { paddingLeft: 48, color: 'var(--success, green)', fontWeight: 'bold' } },
          '→ ',
          h('strong', null, completedPurchase),
          ' completed purchase',
        ),
      ),
      h(
        'p',
        { className: 'panel-flavorText', style: { marginTop: 8 } },
        'Each step where you lose customers points to a solvable problem.',
      ),
    ),
    h('hr', { className: 'panel-separator' }),
    h(
      'div',
      { className: 'panel-section' },
      h('h3', { className: 'panel-sectionTitle' }, 'Active Customer Concerns (', state.currentYear, ')'),
      sortedConcerns.length === 0
        ? h('p', { className: 'panel-emptyState' }, 'No concerns to display for this period.')
        : sortedConcerns.map((concern) => {
            const resolved = isConcernResolved(concern)
            return h(
              'div',
              {
                key: concern.id,
                style: {
                  marginBottom: 14,
                  padding: '10px 12px',
                  border: '1px inset #ccc',
                  background: resolved ? '#f0fff0' : '#fff',
                  opacity: resolved ? 0.75 : 1,
                },
              },
              h(
                'div',
                {
                  style: {
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 4,
                  },
                },
                h(
                  'strong',
                  {
                    style: {
                      textDecoration: resolved ? 'line-through' : 'none',
                      color: resolved ? '#666' : 'inherit',
                    },
                  },
                  resolved ? '✅ ' : '',
                  concern.title,
                ),
                h(
                  'span',
                  { style: { fontSize: 'var(--font-size-sm)', whiteSpace: 'nowrap', marginLeft: 8 } },
                  severityBadge(concern.severity),
                ),
              ),
              !resolved &&
                h(
                  Fragment,
                  null,
                  h(
                    'p',
                    {
                      style: {
                        fontSize: 'var(--font-size-sm)',
                        fontStyle: 'italic',
                        color: '#444',
                        margin: '4px 0',
                      },
                    },
                    concern.description,
                  ),
                  h(
                    'p',
                    { style: { fontSize: 'var(--font-size-sm)', color: '#666', margin: '4px 0' } },
                    h('strong', null, 'Impact:'),
                    ' ',
                    concern.impact,
                  ),
                  concern.solution &&
                    h(
                      'p',
                      { style: { fontSize: 'var(--font-size-sm)', color: '#0055a4', margin: '4px 0' } },
                      '💡 ',
                      concern.solution,
                    ),
                  !concern.solution &&
                    h(
                      'p',
                      {
                        style: {
                          fontSize: 'var(--font-size-sm)',
                          color: '#888',
                          margin: '4px 0',
                          fontStyle: 'italic',
                        },
                      },
                      '⚠\uFE0F No solution available in the 1990s yet. This is just how it is.',
                    ),
                ),
              resolved &&
                h(
                  'p',
                  { style: { fontSize: 'var(--font-size-sm)', color: '#4caf50', margin: '4px 0' } },
                  'Addressed! Customers are more confident now.',
                ),
            )
          }),
    ),
    h('hr', { className: 'panel-separator' }),
    h(
      'div',
      { className: 'panel-section' },
      h('h3', { className: 'panel-sectionTitle' }, 'What Customers Are Saying'),
      h(
        'div',
        {
          style: {
            padding: '12px 16px',
            border: '2px inset #ccc',
            background: '#fffef0',
            fontStyle: 'italic',
            minHeight: 56,
            transition: 'opacity 0.3s',
          },
        },
        h('span', { style: { fontSize: 'var(--font-size-base)' } }, CUSTOMER_QUOTES[quoteIndex]),
      ),
      h(
        'p',
        { className: 'panel-flavorText', style: { textAlign: 'right', marginTop: 4 } },
        '— A real 90s internet shopper, probably',
      ),
    ),
  )
}

// ===== FundingPanel =====

const DOTCOM_FACTS = [
  'Amazon raised $8M in 1996 at a $60M valuation. It lost money for years, by design.',
  'In 1999, there were 457 IPOs. 117 of them doubled in price on the first day of trading.',
  'Webvan raised $375M in 1999 to deliver groceries in 30-minute windows. It went bankrupt in 2001.',
  'In his first letter to shareholders, Jeff Bezos said Amazon would put long-term growth ahead of short-term profit.',
  'Pets.com raised $82.5M in its IPO in February 2000. It closed nine months later.',
  'Amazon went public in 1997 at $18 a share, while still losing money.',
  'During the dot-com boom, revenue multiples of 20x–50x were considered normal. Profit was irrelevant.',
  'Kozmo.com raised $280M promising 1-hour delivery of convenience items. It closed in 2001.',
]

function getRevenueMultiple(turnNumber) {
  // In the 90s dot-com era, revenue multiples ballooned over time
  if (turnNumber < 20) return 10
  if (turnNumber < 52) return 20
  return 35
}

function FundingPanel() {
  const gameState = useGameStore((s) => s.gameState)
  const acceptFunding = useGameStore((s) => s.acceptFunding)
  const [factIndex] = useState(() => Math.floor(Math.random() * DOTCOM_FACTS.length))
  const [currentFactIndex, setCurrentFactIndex] = useState(factIndex)

  if (!gameState) return null

  const monthlyRevenue = getMonthlyRevenue(gameState)
  const multiple = getRevenueMultiple(gameState.turnNumber)
  const estimatedValuation = monthlyRevenue * 12 * multiple

  const founderEquity = Math.max(0, 100 - gameState.totalEquityGiven)

  // Build equity breakdown from accepted rounds
  const equitySlices = [{ label: 'You (Founder)', percent: founderEquity, color: '#0066cc' }]
  const colors = ['#cc6600', '#cc0033', '#006633', '#660099']
  gameState.fundingRounds.forEach((r, i) => {
    const round = fundingRoundsEra1.find((fr) => fr.id === r.roundId)
    if (round) {
      equitySlices.push({
        label: round.vcName,
        percent: r.equityGiven,
        color: colors[i % colors.length],
      })
    }
  })

  // VC growth status
  const hasVc = gameState.vcGrowthTarget > 0
  let growthActual = 0
  if (hasVc && gameState.lastVcCheckRevenue > 0) {
    growthActual = ((monthlyRevenue - gameState.lastVcCheckRevenue) / gameState.lastVcCheckRevenue) * 100
  }
  const meetsGrowthTarget = growthActual >= gameState.vcGrowthTarget

  const acceptedRoundIds = new Set(gameState.fundingRounds.map((r) => r.roundId))

  function rotateFact() {
    setCurrentFactIndex((prev) => (prev + 1) % DOTCOM_FACTS.length)
  }

  return h(
    'div',
    { className: 'panel-panel' },
    h('h2', { className: 'panel-panelTitle' }, '📈 Funding & Investors'),
    h(
      'div',
      { className: 'panel-section' },
      h('h3', { className: 'panel-sectionTitle' }, 'Company Valuation (Estimated)'),
      h(
        'div',
        { className: 'panel-row' },
        h('span', null, 'Monthly Revenue'),
        h('span', { className: 'panel-rowValue' }, formatMoney(monthlyRevenue)),
      ),
      h(
        'div',
        { className: 'panel-row' },
        h('span', null, 'Revenue Multiple (era market)'),
        h('span', { className: 'panel-rowValue' }, multiple, 'x annualized'),
      ),
      h(
        'div',
        { className: `panel-row funding-valuationRow` },
        h('span', null, 'Estimated Valuation'),
        h('span', { className: `panel-rowValue funding-bigNumber` }, formatMoney(estimatedValuation)),
      ),
      h(
        'p',
        { className: 'panel-flavorText' },
        'Valuation is speculative. In the 90s dot-com era, investors paid insane multiples for growth potential, not profits.',
      ),
    ),
    h('hr', { className: 'panel-separator' }),
    h(
      'div',
      { className: 'panel-section' },
      h('h3', { className: 'panel-sectionTitle' }, 'Equity Breakdown'),
      h(
        'div',
        { className: 'funding-equityBar' },
        equitySlices.map((slice) =>
          h('div', {
            key: slice.label,
            className: 'funding-equitySlice',
            style: { width: `${slice.percent}%`, backgroundColor: slice.color },
            title: `${slice.label}: ${slice.percent}%`,
          }),
        ),
      ),
      h(
        'div',
        { className: 'funding-equityLegend' },
        equitySlices.map((slice) =>
          h(
            'div',
            { key: slice.label, className: 'funding-legendItem' },
            h('span', { className: 'funding-legendDot', style: { backgroundColor: slice.color } }),
            h('span', null, slice.label, ': ', h('strong', null, slice.percent.toFixed(1), '%')),
          ),
        ),
      ),
    ),
    hasVc &&
      h(
        Fragment,
        null,
        h('hr', { className: 'panel-separator' }),
        h(
          'div',
          { className: 'panel-section' },
          h('h3', { className: 'panel-sectionTitle' }, 'Investor Growth Expectations'),
          h(
            'div',
            { className: 'panel-row' },
            h('span', null, 'Monthly Growth Target'),
            h('span', { className: 'panel-rowValue' }, gameState.vcGrowthTarget.toFixed(0), '%'),
          ),
          h(
            'div',
            { className: 'panel-row' },
            h('span', null, 'Actual Growth (vs. last quarter)'),
            h(
              'span',
              { className: `panel-rowValue ${meetsGrowthTarget ? 'panel-success' : 'panel-danger'}` },
              growthActual >= 0 ? '+' : '',
              growthActual.toFixed(1),
              '%',
            ),
          ),
          h(
            'div',
            { className: 'panel-row' },
            h('span', null, 'Status'),
            h(
              'span',
              { className: `panel-rowValue ${meetsGrowthTarget ? 'panel-success' : 'panel-warning'}` },
              meetsGrowthTarget
                ? 'On Track'
                : `Below Target ${gameState.vcMissedQuarters > 0 ? `(${gameState.vcMissedQuarters} miss${gameState.vcMissedQuarters > 1 ? 'es' : ''})` : ''}`,
            ),
          ),
          h(
            'div',
            { className: 'panel-row' },
            h('span', null, 'Next Investor Review'),
            h('span', { className: 'panel-rowValue' }, 'Week ', gameState.vcCheckTurn),
          ),
          !meetsGrowthTarget &&
            h(
              'p',
              { className: `panel-flavorText panel-danger` },
              'Your investors are watching. Miss another quarter and expect consequences.',
            ),
        ),
      ),
    h('hr', { className: 'panel-separator' }),
    h(
      'div',
      { className: 'panel-section' },
      h('h3', { className: 'panel-sectionTitle' }, 'Available Funding Rounds'),
      fundingRoundsEra1.map((round) => {
        const alreadyAccepted = acceptedRoundIds.has(round.id)
        const qualifies = qualifiesForRound(gameState, round)

        return h(
          'div',
          { key: round.id, className: `funding-roundCard ${alreadyAccepted ? 'funding-roundAccepted' : ''}` },
          h(
            'div',
            { className: 'funding-roundHeader' },
            h('span', { className: 'funding-roundName' }, round.name),
            h('span', { className: 'funding-roundAmount' }, formatMoney(round.amount)),
          ),
          h(
            'div',
            { className: 'funding-roundMeta' },
            h('span', { className: 'funding-vcName' }, round.vcName),
            h('span', { className: 'funding-equityTag' }, round.equityPercent, '% equity'),
          ),
          h('p', { className: 'funding-roundDescription' }, round.description),
          h(
            'div',
            { className: 'funding-roundDetails' },
            h(
              'div',
              { className: `funding-requirement ${qualifies ? 'funding-reqMet' : 'funding-reqUnmet'}` },
              qualifies ? '✓' : '✗',
              ' ',
              round.requirement,
            ),
            h(
              'div',
              { className: 'funding-growthExp' },
              'Growth expectation: ',
              round.growthExpectation,
              '%/month',
            ),
          ),
          alreadyAccepted
            ? h('div', { className: 'funding-acceptedBadge' }, 'Funding Accepted')
            : h(
                'button',
                {
                  className: `win31-button funding-acceptBtn`,
                  disabled: !qualifies,
                  onClick: () => acceptFunding(round.id),
                  title: qualifies ? 'Accept this funding round' : 'Requirements not yet met',
                },
                qualifies ? 'Accept Funding' : 'Requirements Not Met',
              ),
        )
      }),
    ),
    gameState.fundingRounds.length > 0 &&
      h(
        Fragment,
        null,
        h('hr', { className: 'panel-separator' }),
        h(
          'div',
          { className: 'panel-section' },
          h('h3', { className: 'panel-sectionTitle' }, 'Funding History'),
          gameState.fundingRounds.map((r) => {
            const round = fundingRoundsEra1.find((fr) => fr.id === r.roundId)
            return h(
              'div',
              { key: r.roundId, className: 'panel-row' },
              h('span', null, round?.name ?? r.roundId, ' — Week ', r.turnAccepted),
              h(
                'span',
                { className: `panel-rowValue panel-success` },
                '+',
                formatMoney(r.amount),
                ' (',
                r.equityGiven,
                '% equity)',
              ),
            )
          }),
          h(
            'div',
            { className: 'panel-row' },
            h('span', null, 'Total Raised'),
            h(
              'span',
              { className: 'panel-rowValue' },
              formatMoney(gameState.fundingRounds.reduce((sum, r) => sum + r.amount, 0)),
            ),
          ),
        ),
      ),
    h('hr', { className: 'panel-separator' }),
    h(
      'div',
      { className: `panel-section funding-historyBox` },
      h(
        'div',
        { className: 'funding-historyHeader' },
        h('h3', { className: 'panel-sectionTitle' }, '📚 Dotcom History'),
        h('button', { className: `win31-button funding-nextFactBtn`, onClick: rotateFact }, 'Next Fact'),
      ),
      h('blockquote', { className: 'funding-factQuote' }, DOTCOM_FACTS[currentFactIndex]),
      h('p', { className: 'panel-flavorText' }, 'Fact ', currentFactIndex + 1, ' of ', DOTCOM_FACTS.length),
    ),
  )
}

// ===== CompetitorPanel =====

const CHANNEL_LABELS = {
  word_of_mouth: 'Word of Mouth',
  banner_ads: 'Banner Ads',
  email_marketing: 'Email Marketing',
  affiliate_marketing: 'Affiliate Marketing',
}

const TECH_LABELS = {
  basic_html_site: 'Basic Website',
  product_pages: 'Product Pages',
  shopping_cart: 'Shopping Cart',
  search_bar: 'Search Bar',
  secure_checkout: 'SSL Checkout',
  price_comparison_script: 'Price Script',
}

function strategyLabel(strategy, name) {
  if (name === 'BooksOnline') return 'Price-focused — undercuts the market'
  if (name === 'NetShop') return 'Marketing-heavy — heavy ad spend'
  if (name === 'WebMart') return 'Tech early-adopter — invests in upgrades first'
  return strategy === 'aggressive' ? 'Aggressive growth strategy' : 'Steady, sustainable growth'
}

function CompetitorPanel() {
  const state = useGameStore((s) => s.gameState)

  if (!state) return null

  const { competitors } = state

  if (competitors.length === 0) {
    return h(
      'div',
      { className: 'panel-panel' },
      h('h2', { className: 'panel-panelTitle' }, '🏪 Competitor Intel'),
      h('p', { className: 'panel-emptyState' }, 'No competitor data available.'),
    )
  }

  return h(
    'div',
    { className: 'panel-panel' },
    h('h2', { className: 'panel-panelTitle' }, '🏪 Competitor Intel'),
    h(
      'p',
      { className: 'panel-flavorText', style: { marginBottom: 16 } },
      'Publicly observable information about your rivals. Data refreshes each week.',
    ),
    competitors.map((comp) =>
      h(
        'div',
        {
          key: comp.id,
          style: {
            border: '2px inset #ccc',
            padding: '12px 14px',
            marginBottom: 16,
            background: '#fafafa',
          },
        },
        h(
          'div',
          {
            style: {
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 8,
            },
          },
          h('strong', { style: { fontSize: 'var(--font-size-lg)' } }, comp.visibleName),
          h(
            'span',
            { style: { fontSize: 'var(--font-size-sm)', color: '#888' } },
            '~',
            Math.round(comp.visibleMarketShare * 100),
            '% market share',
          ),
        ),
        h(
          'p',
          { className: 'panel-flavorText', style: { marginBottom: 10 } },
          strategyLabel(comp.strategy, comp.name),
        ),
        h(
          'div',
          { style: { marginBottom: 8 } },
          h('strong', { style: { fontSize: 'var(--font-size-sm)' } }, 'Pricing:'),
          h(
            'span',
            {
              style: {
                marginLeft: 8,
                fontSize: 'var(--font-size-sm)',
                color:
                  comp.priceMultiplier < 0.95 ? '#006600' : comp.priceMultiplier > 1.05 ? '#cc6600' : '#444',
              },
            },
            comp.priceMultiplier < 0.95
              ? `Undercuts market (${Math.round((1 - comp.priceMultiplier) * 100)}% below avg)`
              : comp.priceMultiplier > 1.05
                ? `Premium pricing (${Math.round((comp.priceMultiplier - 1) * 100)}% above avg)`
                : 'At market rate',
          ),
        ),
        h(
          'div',
          { style: { marginBottom: 8 } },
          h('strong', { style: { fontSize: 'var(--font-size-sm)' } }, 'Products:'),
          h(
            'div',
            { style: { paddingLeft: 10, marginTop: 4, fontSize: 'var(--font-size-sm)', color: '#444' } },
            comp.products.length === 0
              ? h('span', { style: { color: '#888', fontStyle: 'italic' } }, 'Unknown')
              : comp.products.map((p, i) => h('span', { key: i, style: { marginRight: 8 } }, '• ', p)),
          ),
        ),
        h(
          'div',
          { style: { marginBottom: 8 } },
          h('strong', { style: { fontSize: 'var(--font-size-sm)' } }, 'Marketing:'),
          h(
            'div',
            { style: { paddingLeft: 10, marginTop: 4, fontSize: 'var(--font-size-sm)', color: '#444' } },
            comp.activeChannels.length === 0
              ? h('span', { style: { color: '#888', fontStyle: 'italic' } }, 'No active campaigns observed')
              : comp.activeChannels.map((ch, i) =>
                  h('span', { key: i, style: { marginRight: 8 } }, '📢 ', CHANNEL_LABELS[ch] ?? ch),
                ),
          ),
        ),
        h(
          'div',
          null,
          h('strong', { style: { fontSize: 'var(--font-size-sm)' } }, 'Technology:'),
          h(
            'div',
            { style: { paddingLeft: 10, marginTop: 4, fontSize: 'var(--font-size-sm)', color: '#444' } },
            comp.adoptedTech.length === 0
              ? h('span', { style: { color: '#888', fontStyle: 'italic' } }, 'No features observed')
              : comp.adoptedTech.map((t, i) =>
                  h(
                    'span',
                    {
                      key: i,
                      style: {
                        marginRight: 8,
                        padding: '1px 5px',
                        border: '1px solid #aaa',
                        borderRadius: 2,
                        background: '#e8e8e8',
                      },
                    },
                    TECH_LABELS[t] ?? t,
                  ),
                ),
          ),
        ),
        comp.lastKnownAction &&
          h(
            'p',
            {
              style: {
                fontSize: 'var(--font-size-sm)',
                color: '#666',
                fontStyle: 'italic',
                marginTop: 10,
                marginBottom: 0,
              },
            },
            'Latest intel: ',
            comp.lastKnownAction,
          ),
      ),
    ),
  )
}
