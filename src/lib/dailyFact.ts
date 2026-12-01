export interface DailyFact {
  /** Place id. */
  id: string
  name: string
  text: string
  source: string
}

const DAY_MS = 24 * 60 * 60 * 1000

/** The same fact for the whole (local) day, a different one the next day. */
export function pickDailyFact<T>(facts: readonly T[], date: Date): T | undefined {
  if (facts.length === 0) return undefined
  const localMidnight = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
  const day = Math.floor(localMidnight / DAY_MS)
  return facts[day % facts.length]
}
