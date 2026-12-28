/*
 * week.js - plays out the week, day by day, before the weekly report opens.
 *
 * The week is already worked out by then. This spreads the report's totals over
 * seven days, so the charts always add up to what the report says.
 */

const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const DAY_BUSYNESS = [1.1, 1.2, 1.2, 1.1, 1, 0.7, 0.8] // people browse at the office
const DAY_MS = 420
const WEEK_END_MS = 700 // time to see the finished charts

// The same week always plays out the same way.
function makeWeekRandom(seed) {
  let value = seed * 7919 + 17
  return () => {
    value = (value * 16807) % 2147483647
    return value / 2147483647
  }
}

function planWeek(report, state) {
  const random = makeWeekRandom(state.turnNumber)
  const weights = DAY_BUSYNESS.map((busyness) => busyness * (0.75 + random() * 0.5))
  const totalWeight = weights.reduce((sum, w) => sum + w, 0)
  const days = DAY_NAMES.map((name) => ({ name, visitors: 0, units: 0, sales: 0, sold: {} }))

  // Rounding the running total keeps the days adding up to the whole week.
  const visitors = report.outage ? 0 : Math.round(report.traffic)
  let weightSoFar = 0
  let visitorsSoFar = 0
  days.forEach((day, i) => {
    weightSoFar += weights[i]
    const upToHere = Math.round((visitors * weightSoFar) / totalWeight)
    day.visitors = upToHere - visitorsSoFar
    visitorsSoFar = upToHere
  })

  for (const [productId, count] of Object.entries(report.productSales)) {
    const product = state.products.find((p) => p.id === productId)
    if (!product) continue
    for (let i = 0; i < count; i++) {
      let pick = random() * totalWeight
      let index = 0
      while (index < 6 && pick > weights[index]) pick -= weights[index++]
      const day = days[index]
      day.units += 1
      day.sales += product.sellPrice
      day.sold[product.name] = (day.sold[product.name] ?? 0) + 1
    }
  }
  return days
}

function describeDay(day, report) {
  if (report.outage) return 'Your website is down. Visitors see an error page.'
  const best = Object.entries(day.sold).sort((a, b) => b[1] - a[1])[0]
  if (best) return `Sold ${best[1]} × ${best[0]}${day.units > best[1] ? ', and more' : ''}!`
  if (day.visitors === 0) return 'A quiet day. Nobody stopped by.'
  return `${day.visitors} ${day.visitors === 1 ? 'person' : 'people'} looked around. Nobody bought.`
}

function WeekChart({ title, total, values, daysDone, kind }) {
  const highest = Math.max(1, ...values)
  return h(
    'div',
    { className: 'week-chart' },
    h(
      'div',
      { className: 'week-chartHeader' },
      h('span', null, title),
      h('strong', { className: 'week-total' }, total),
    ),
    h(
      'div',
      { className: 'week-bars' },
      values.map((value, i) =>
        h(
          'div',
          { key: i, className: 'week-slot' },
          h('div', {
            className: `week-bar week-bar-${kind}`,
            style: { height: `${i < daysDone ? (value / highest) * 100 : 0}%` },
          }),
        ),
      ),
    ),
    h(
      'div',
      { className: 'week-days' },
      DAY_NAMES.map((name, i) =>
        h('span', { key: name, className: i === daysDone - 1 ? 'week-today' : '' }, name.slice(0, 3)),
      ),
    ),
  )
}

function WeekPlayer() {
  const report = useGameStore((s) => s.lastReport)
  const finish = useGameStore((s) => s.finishWeekPlay)
  const [days] = useState(() => planWeek(report, useGameStore.getState().gameState))
  const [daysDone, setDaysDone] = useState(0)

  useEffect(() => {
    const isOver = daysDone === days.length
    const timer = setTimeout(
      () => (isOver ? finish() : setDaysDone(daysDone + 1)),
      isOver ? WEEK_END_MS : DAY_MS,
    )
    return () => clearTimeout(timer)
  }, [daysDone])

  useEffect(() => {
    function skipOnKey(event) {
      if (event.repeat || !['Enter', ' ', 'Escape'].includes(event.key)) return
      event.preventDefault()
      finish()
    }
    document.addEventListener('keydown', skipOnKey)
    return () => document.removeEventListener('keydown', skipOnKey)
  }, [])

  const soFar = days.slice(0, daysDone)
  const add = (field) => soFar.reduce((sum, day) => sum + day[field], 0)
  const today = soFar[soFar.length - 1]

  return h(
    'div',
    { className: 'summary-overlay' },
    h(
      'div',
      { className: 'era1 week-window' },
      h(
        'div',
        { className: 'win31-titlebar' },
        h('span', { className: 'win31-titlebar-title' }, 'Open for Business'),
      ),
      h(
        'div',
        { className: 'week-content' },
        h('h2', { className: 'week-day' }, today ? today.name : 'Opening the store...'),
        h('p', { className: 'week-news' }, today ? describeDay(today, report) : 'Waiting for the modem.'),
        h(WeekChart, {
          title: 'Visitors',
          total: add('visitors').toLocaleString('en-US'),
          values: days.map((day) => day.visitors),
          daysDone,
          kind: 'visitors',
        }),
        h(WeekChart, {
          title: `Sales (${add('units').toLocaleString('en-US')} sold)`,
          total: `$${add('sales').toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
          values: days.map((day) => day.sales),
          daysDone,
          kind: 'sales',
        }),
        h('button', { className: 'week-skip', onClick: finish }, 'Skip to Report'),
      ),
    ),
  )
}
