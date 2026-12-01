import type { CategoryId, PlaceSummary } from '../data/schema'
import { normalizeText } from './text'

export interface PlaceFilters {
  query: string
  categories: readonly CategoryId[]
  county: string
}

export const EMPTY_FILTERS: PlaceFilters = { query: '', categories: [], county: '' }

function searchableText(place: PlaceSummary): string {
  return normalizeText([place.name, place.town, place.county, place.short].join(' '))
}

/**
 * Filters places by free text (name, town, county, description; diacritics optional),
 * by any of the selected categories and by county.
 */
export function filterPlaces(
  places: readonly PlaceSummary[],
  filters: PlaceFilters,
): PlaceSummary[] {
  const words = normalizeText(filters.query).split(/\s+/).filter(Boolean)
  return places.filter((place) => {
    if (filters.categories.length > 0 && !filters.categories.includes(place.category)) return false
    if (filters.county && place.county !== filters.county) return false
    if (words.length === 0) return true
    const haystack = searchableText(place)
    return words.every((word) => haystack.includes(word))
  })
}

/** Unique, alphabetically sorted list of counties (Polish collation). */
export function listCounties(places: readonly PlaceSummary[]): string[] {
  return [...new Set(places.map((p) => p.county))].sort((a, b) => a.localeCompare(b, 'pl'))
}

/** Polish plural for "miejsce": 1 miejsce, 2 miejsca, 5 miejsc, 22 miejsca, 25 miejsc. */
export function pluralPlaces(n: number): string {
  if (n === 1) return '1 miejsce'
  const lastDigit = n % 10
  const lastTwo = n % 100
  if (lastDigit >= 2 && lastDigit <= 4 && !(lastTwo >= 12 && lastTwo <= 14)) return `${n} miejsca`
  return `${n} miejsc`
}
