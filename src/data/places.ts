import summaries from 'virtual:places-summary'
import type { PlaceSummary } from './schema'

/**
 * Short data of all places (list, map, search). Full data with facts and photos is in
 * placeDetails.ts. The source file src/data/places.json is validated by `npm run validate-data`
 * before every build and in the tests.
 */
export const PLACES: readonly PlaceSummary[] = summaries

const byId = new Map(PLACES.map((p) => [p.id, p]))

export function getPlaceSummary(id: string | undefined): PlaceSummary | undefined {
  return id ? byId.get(id) : undefined
}
