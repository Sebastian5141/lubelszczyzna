import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { CATEGORY_IDS, type CategoryId } from '../data/categoryIds'
import type { PlaceFilters } from './filterPlaces'

const isCategory = (v: string): v is CategoryId => (CATEGORY_IDS as readonly string[]).includes(v)

/** Filters are kept in the address (?q=…&kat=…&powiat=…) so "back" and shared links keep them. */
export function useFilters(): [PlaceFilters, (next: PlaceFilters) => void] {
  const [params, setParams] = useSearchParams()

  const filters = useMemo<PlaceFilters>(
    () => ({
      query: params.get('q') ?? '',
      categories: (params.get('kat') ?? '').split(',').filter(isCategory),
      county: params.get('powiat') ?? '',
    }),
    [params],
  )

  const setFilters = useCallback(
    (next: PlaceFilters) => {
      const p = new URLSearchParams()
      if (next.query) p.set('q', next.query)
      if (next.categories.length) p.set('kat', next.categories.join(','))
      if (next.county) p.set('powiat', next.county)
      setParams(p, { replace: true })
    },
    [setParams],
  )

  return [filters, setFilters]
}
