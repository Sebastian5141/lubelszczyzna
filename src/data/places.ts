import raw from './places.json'
import { placesSchema, type Place } from './schema'

/** All places, validated once when the app starts. */
export const PLACES: readonly Place[] = placesSchema.parse(raw)

const byId = new Map(PLACES.map((p) => [p.id, p]))

export function getPlace(id: string | undefined): Place | undefined {
  return id ? byId.get(id) : undefined
}
