import details from 'virtual:places-details'
import { getPlaceSummary } from './places'
import type { Place } from './schema'

/** Full place data (summary + facts, tips, gallery). Imported only by the place page. */
export function getPlace(id: string | undefined): Place | undefined {
  const summary = getPlaceSummary(id)
  if (!summary) return undefined
  const extra = details[summary.id]
  if (!extra) return undefined
  return { ...summary, ...extra }
}
