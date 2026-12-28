/*
 * ui.js - draws the screens. No library, no build step.
 *
 *   h('div', { className: 'box', onClick: fn }, 'text', child, ...)  describes an element.
 *   A screen is a function that returns h(...) and is used as h(ScreenName, { ...props }).
 *
 * After any change the whole description is worked out again and compared with
 * what is on the page, and only the differences are applied. That is why a
 * half-typed price or an open menu survives a redraw.
 *
 * Inside a screen function, call these in the same order every time:
 *   const [value, setValue] = useState(initial)   remembered between redraws
 *   const ref = useRef(null)                      ref.current is the page element
 *   useEffect(() => { ...; return cleanup }, [deps])   runs after drawing
 */

const Fragment = Symbol('Fragment')

function h(type, props, ...children) {
  return { type, props: props || {}, children }
}

const SVG_NS = 'http://www.w3.org/2000/svg'
const UNITLESS = new Set([
  'flex',
  'flexGrow',
  'flexShrink',
  'fontWeight',
  'lineHeight',
  'opacity',
  'order',
  'zIndex',
])
const EVENT_NAMES = { onDoubleClick: 'dblclick', onChange: 'input' }
const SVG_ATTRS = { textAnchor: 'text-anchor', strokeWidth: 'stroke-width', fontSize: 'font-size' }

let rootNode = null // { dom, kids }
let rootView = null
let currentScreen = null // the screen function being run, for the use* functions
let hookIndex = 0
let effectQueue = []
let redrawQueued = false

function mount(view, dom) {
  rootNode = { dom, kids: new Map() }
  rootView = view
  redrawNow()
}

// Several changes in a row lead to a single redraw.
function redraw() {
  if (redrawQueued || !rootNode) return
  redrawQueued = true
  queueMicrotask(() => {
    redrawQueued = false
    redrawNow()
  })
}

function redrawNow() {
  updateChildren(rootNode, [h(rootView)], false)
  const queue = effectQueue
  effectQueue = []
  for (const slot of queue) if (slot.cleanup) slot.cleanup()
  for (const slot of queue) slot.cleanup = slot.run() || null
}

// ---- Things a screen function can use ----

function nextSlot(create) {
  const slots = currentScreen.slots
  const i = hookIndex++
  if (i === slots.length) slots.push(create())
  return slots[i]
}

function useState(initial) {
  const slot = nextSlot(() => {
    const s = { value: typeof initial === 'function' ? initial() : initial }
    s.set = (next) => {
      const value = typeof next === 'function' ? next(s.value) : next
      if (Object.is(value, s.value)) return
      s.value = value
      redraw()
    }
    return s
  })
  return [slot.value, slot.set]
}

function useRef(initial) {
  return nextSlot(() => ({ current: initial }))
}

function useEffect(run, deps) {
  const slot = nextSlot(() => ({ deps: null, cleanup: null, run: null }))
  const same =
    slot.deps && deps && deps.length === slot.deps.length && deps.every((d, i) => Object.is(d, slot.deps[i]))
  if (same) return
  slot.deps = deps
  slot.run = run
  effectQueue.push(slot)
}

// ---- Comparing and updating the page ----

// Lists every child with a stable name (its key, or its position), so it can be
// matched with the same child from the last redraw.
function nameChildren(children, prefix, out) {
  children.forEach((child, i) => {
    if (child === null || child === undefined || typeof child === 'boolean') return
    if (Array.isArray(child)) nameChildren(child, `${prefix}${i}/`, out)
    else {
      const key = child.props && child.props.key
      out.push([prefix + (key === undefined ? i : `$${key}`), child])
    }
  })
  return out
}

function updateChildren(parent, children, svg) {
  const old = parent.kids
  const kids = new Map()
  for (const [name, view] of nameChildren(children, '', [])) {
    let node = old.get(name)
    const type = typeof view === 'object' ? view.type : null
    if (node && node.type === type) old.delete(name)
    else node = createNode(type, svg)
    updateNode(node, view, svg)
    kids.set(name, node)
  }
  for (const node of old.values()) removeNode(node, true)
  parent.kids = kids
  if (parent.dom) placeChildren(parent)
}

function createNode(type, svg) {
  const node = { type, dom: null, props: {}, kids: new Map(), slots: [] }
  if (type === null) node.dom = document.createTextNode('')
  else if (typeof type === 'string') {
    node.dom = svg || type === 'svg' ? document.createElementNS(SVG_NS, type) : document.createElement(type)
  }
  return node
}

function updateNode(node, view, svg) {
  if (node.type === null) {
    const text = String(view)
    if (node.dom.data !== text) node.dom.data = text
  } else if (typeof node.type === 'function') {
    currentScreen = node
    hookIndex = 0
    const result = node.type(view.props)
    currentScreen = null
    updateChildren(node, [result], svg)
  } else if (node.type === Fragment) {
    updateChildren(node, view.children, svg)
  } else {
    // Children first: a <select> can only show a value once its options exist.
    updateChildren(node, view.children, svg || node.type === 'svg')
    updateProps(node, view.props)
  }
}

function removeNode(node, removeDom) {
  if (node.dom && removeDom) node.dom.remove()
  for (const slot of node.slots) {
    if (slot.cleanup) slot.cleanup()
    slot.run = null
  }
  effectQueue = effectQueue.filter((slot) => !node.slots.includes(slot))
  for (const kid of node.kids.values()) removeNode(kid, removeDom && !node.dom)
}

// Puts the children in the right order, moving only those out of place, since
// moving a text box makes it lose focus.
function placeChildren(parent) {
  const doms = []
  const collect = (node) => (node.dom ? doms.push(node.dom) : node.kids.forEach(collect))
  parent.kids.forEach(collect)
  let next = null
  for (let i = doms.length - 1; i >= 0; i--) {
    const dom = doms[i]
    if (dom.parentNode !== parent.dom || dom.nextSibling !== next) parent.dom.insertBefore(dom, next)
    next = dom
  }
}

function updateProps(node, props) {
  const { dom, props: old } = node
  for (const name in old) if (!(name in props)) setProp(dom, name, undefined, old[name])
  for (const name in props) {
    if (name === 'value' || props[name] !== old[name]) setProp(dom, name, props[name], old[name])
  }
  node.props = props
}

function setProp(dom, name, value, old) {
  if (name === 'key') return
  if (name === 'ref') {
    if (value) value.current = dom
  } else if (name === 'autoFocus') {
    // Focus only works once the element is on the page.
    if (value && !old) queueMicrotask(() => dom.focus())
  } else if (name === 'value') {
    if (dom.value !== String(value)) dom.value = value
  } else if (name === 'style') {
    updateStyle(dom, value || {}, old || {})
  } else if (name.startsWith('on')) {
    const event = EVENT_NAMES[name] || name.slice(2).toLowerCase()
    if (old) dom.removeEventListener(event, old)
    if (value) dom.addEventListener(event, value)
  } else {
    const attr = name === 'className' ? 'class' : SVG_ATTRS[name] || name
    if (value === undefined || value === null || (value === false && !attr.startsWith('aria-')))
      dom.removeAttribute(attr)
    else dom.setAttribute(attr, value === true && !attr.startsWith('aria-') ? '' : value)
  }
}

function updateStyle(dom, style, old) {
  for (const name in old) if (!(name in style)) dom.style[name] = ''
  for (const name in style) {
    let value = style[name]
    if (value === old[name]) continue
    if (typeof value === 'number' && value !== 0 && !UNITLESS.has(name)) value += 'px'
    dom.style[name] = value === undefined || value === null ? '' : value
  }
}
