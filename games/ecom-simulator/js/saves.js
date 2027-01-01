/*
 * saves.js - keeps businesses in this browser, and in backup files.
 *
 * Each business has its own slot and saves itself (see startAutosave in store.js).
 * A backup file holds the same record, so a player can move it to another computer.
 */

const SAVE_PREFIX = 'dotcom_save_'
const SAVE_SLOTS = ['slot_1', 'slot_2', 'slot_3']
const SAVE_VERSION = 2

// Everything needed to come back to the same moment, including open emails and
// a news event that is still waiting for an answer.
const SAVED_FIELDS = [
  'gameState',
  'eventCooldowns',
  'sentEmailIds',
  'emails',
  'readPostIds',
  'foundBugIds',
  'triggeredTransitions',
  'currentPanel',
  'lastReport',
  'pendingEvents',
  'tickEvents',
  'showWelcome',
  'tutorialStep',
  'playWeeks',
  'showTurnSummary',
  'showYearEnd',
  'yearEndPayload',
  'showWindowsTransition',
  'pendingTransitionLabel',
  'showGameOver',
  'showOutOfMoney',
]
const SAVED_LISTS = [
  'sentEmailIds',
  'emails',
  'readPostIds',
  'foundBugIds',
  'triggeredTransitions',
  'pendingEvents',
  'tickEvents',
]

function makeSaveText(session) {
  const saved = {}
  for (const field of SAVED_FIELDS) saved[field] = session[field]
  return JSON.stringify({
    app: 'ecom-simulator',
    version: SAVE_VERSION,
    savedAt: new Date().toISOString(),
    session: saved,
  })
}

// Returns the saved session, or null if the text is not a usable save.
function readSaveText(text) {
  try {
    const record = JSON.parse(text)
    if (record.app !== 'ecom-simulator' || record.version !== SAVE_VERSION) return null
    const raw = record.session
    if (!raw || !raw.gameState) return null
    for (const field of ['cash', 'currentYear', 'currentWeek', 'turnNumber']) {
      if (!Number.isFinite(raw.gameState[field])) return null
    }
    const session = {}
    for (const field of SAVED_FIELDS) if (raw[field] !== undefined) session[field] = raw[field]
    for (const field of SAVED_LISTS) if (!Array.isArray(session[field])) session[field] = []
    // Defaults fill in anything added since the save was made.
    session.gameState = { ...createGameState(), ...migrateV1(raw.gameState) }
    return { session, savedAt: record.savedAt }
  } catch {
    return null
  }
}

// Returns false when the browser refuses (storage full, or blocked in private mode).
function writeSlot(slot, text) {
  try {
    localStorage.setItem(SAVE_PREFIX + slot, text)
    return true
  } catch {
    return false
  }
}

function readSlot(slot) {
  try {
    return localStorage.getItem(SAVE_PREFIX + slot)
  } catch {
    return null
  }
}

function deleteSlot(slot) {
  try {
    localStorage.removeItem(SAVE_PREFIX + slot)
  } catch {
    // Storage is blocked, so there was nothing saved to delete.
  }
}

function findFreeSlot() {
  return SAVE_SLOTS.find((slot) => !readSlot(slot)) || null
}

// What the main menu shows for each used slot. A damaged save is listed, not
// hidden, so it is never silently overwritten.
function listSaves() {
  const saves = []
  for (const slot of SAVE_SLOTS) {
    const text = readSlot(slot)
    if (!text) continue
    const save = readSaveText(text)
    if (!save) {
      saves.push({ slot, damaged: true })
      continue
    }
    const { gameState, showGameOver } = save.session
    saves.push({
      slot,
      companyName: gameState.companyName,
      year: gameState.currentYear,
      week: gameState.currentWeek,
      cash: gameState.cash,
      bankrupt: !!showGameOver,
      savedAt: save.savedAt,
    })
  }
  return saves
}

function downloadBackup(text, companyName) {
  const name =
    companyName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'store'
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  link.download = `ecomsimulator-${name}.json`
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 10000)
}
