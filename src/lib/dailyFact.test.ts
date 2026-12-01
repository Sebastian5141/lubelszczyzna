import { describe, expect, it } from 'vitest'
import { pickDailyFact } from './dailyFact'

describe('pickDailyFact', () => {
  const facts = ['a', 'b', 'c']

  it('keeps the same fact for the whole day', () => {
    const morning = pickDailyFact(facts, new Date(2026, 11, 1, 0, 5))
    const evening = pickDailyFact(facts, new Date(2026, 11, 1, 23, 55))
    expect(morning).toBe(evening)
  })

  it('moves to the next fact the next day', () => {
    const today = pickDailyFact(facts, new Date(2026, 11, 1, 12))
    const tomorrow = pickDailyFact(facts, new Date(2026, 11, 2, 12))
    expect(facts.indexOf(tomorrow!)).toBe((facts.indexOf(today!) + 1) % facts.length)
  })

  it('returns nothing for an empty list', () => {
    expect(pickDailyFact([], new Date())).toBeUndefined()
  })
})
