// Loads the game's scripts (everything but the screens) so tests can use them.
// Run all tests, no packages needed:  node --test games/ecom-simulator/dev/test/*.test.js
const fs = require('fs')
const path = require('path')
const assert = require('node:assert/strict')
const { describe, it, beforeEach, afterEach, mock } = require('node:test')

// A stand-in for the browser's storage. Set `full` to make it refuse to save.
const storage = {
  items: new Map(),
  full: false,
  getItem: (key) => (storage.items.has(key) ? storage.items.get(key) : null),
  setItem(key, value) {
    if (storage.full) throw new Error('QuotaExceededError')
    storage.items.set(key, String(value))
  },
  removeItem: (key) => storage.items.delete(key),
}
Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true })

const FILES = ['ui', 'data', 'engine', 'saves', 'store', 'tutorial', 'week']
const code = FILES.map((f) => fs.readFileSync(path.join(__dirname, '../../js', f + '.js'), 'utf8')).join('\n')
const lookUp = new Function(`${code}\nreturn (name) => eval(name)`)()
const game = new Proxy({}, { get: (_, name) => lookUp(name) })

function includes(actual, part) {
  for (const key of Object.keys(part)) assert.deepEqual(actual[key], part[key], key)
}

function expect(actual) {
  const checks = {
    toBe: (x) => assert.ok(Object.is(actual, x), `expected ${x}, got ${actual}`),
    toEqual: (x) => assert.deepEqual(actual, x),
    toBeCloseTo: (x, digits = 2) =>
      assert.ok(Math.abs(actual - x) < 10 ** -digits / 2, `expected about ${x}, got ${actual}`),
    toBeDefined: () => assert.notEqual(actual, undefined),
    toBeUndefined: () => assert.equal(actual, undefined),
    toBeTruthy: () => assert.ok(actual),
    toBeGreaterThan: (x) => assert.ok(actual > x, `expected more than ${x}, got ${actual}`),
    toBeGreaterThanOrEqual: (x) => assert.ok(actual >= x, `expected at least ${x}, got ${actual}`),
    toBeLessThan: (x) => assert.ok(actual < x, `expected less than ${x}, got ${actual}`),
    toBeLessThanOrEqual: (x) => assert.ok(actual <= x, `expected at most ${x}, got ${actual}`),
    toContain: (x) => assert.ok(actual.includes(x), `expected to contain ${x}`),
    toMatchObject: (x) => includes(actual, x),
  }
  checks.not = {
    toBe: (x) => assert.ok(!Object.is(actual, x), `expected not ${x}`),
    toBeNull: () => assert.notEqual(actual, null),
    toThrow: () => assert.doesNotThrow(actual),
  }
  return checks
}

const vi = {
  spyOn: (object, name) => ({ mockReturnValue: (value) => mock.method(object, name, () => value) }),
  restoreAllMocks: () => mock.restoreAll(),
}

module.exports = { describe, it, beforeEach, afterEach, expect, vi, assert, storage, game }
