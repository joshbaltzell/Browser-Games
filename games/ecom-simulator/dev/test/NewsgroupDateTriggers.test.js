const { describe, it, expect } = require('./harness')
const { newsgroupPosts, createGameState, getNewsPosts } = require('./harness').game

function isOut(id, year, week) {
  const state = createGameState()
  state.currentYear = year
  state.currentWeek = week
  return getNewsPosts(state).some((p) => p.id === id)
}

describe('Newsgroup date triggers — FLAV-04 AltaVista', () => {
  const post = newsgroupPosts.find((p) => p.id === 'altavista-launch')

  it('altavista-launch post exists', () => {
    expect(post).toBeDefined()
  })

  it('appears in the week it is dated', () => {
    expect(isOut('altavista-launch', 1995, 49)).toBe(false)
    expect(isOut('altavista-launch', 1995, 50)).toBe(true)
  })

  it('altavista-launch is on alt.business.misc', () => {
    expect(post?.newsgroup).toBe('alt.business.misc')
  })

  it('altavista-launch has exactly 3 replies', () => {
    expect(post?.replies.length).toBe(3)
  })
})

describe('Newsgroup date triggers — FLAV-05 Google', () => {
  const post = newsgroupPosts.find((p) => p.id === 'google-founded')

  it('google-founded post exists', () => {
    expect(post).toBeDefined()
  })

  it('appears in the week it is dated', () => {
    expect(isOut('google-founded', 1998, 35)).toBe(false)
    expect(isOut('google-founded', 1998, 37)).toBe(true)
  })

  it('google-founded has exactly 3 replies', () => {
    expect(post?.replies.length).toBe(3)
  })
})
