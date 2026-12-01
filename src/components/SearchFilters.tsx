import { useId } from 'react'
import { CATEGORIES } from '../data/categories'
import type { CategoryId } from '../data/schema'
import { EMPTY_FILTERS, type PlaceFilters } from '../lib/filterPlaces'
import styles from './SearchFilters.module.css'

interface Props {
  filters: PlaceFilters
  counties: readonly string[]
  onChange: (next: PlaceFilters) => void
}

export default function SearchFilters({ filters, counties, onChange }: Props) {
  const id = useId()
  const hasFilters = filters.query !== '' || filters.categories.length > 0 || filters.county !== ''

  function toggleCategory(category: CategoryId) {
    const categories = filters.categories.includes(category)
      ? filters.categories.filter((c) => c !== category)
      : [...filters.categories, category]
    onChange({ ...filters, categories })
  }

  return (
    <div className={styles.filters} role="search">
      <div className={styles.row}>
        <label htmlFor={`${id}-q`} className={styles.label}>
          Szukaj
        </label>
        <input
          id={`${id}-q`}
          type="search"
          className={styles.input}
          placeholder="np. zamość, zamek, wąwóz…"
          value={filters.query}
          onChange={(e) => onChange({ ...filters, query: e.target.value })}
          autoComplete="off"
        />
      </div>

      <fieldset className={styles.categories}>
        <legend className={styles.label}>Kategorie</legend>
        {CATEGORIES.map((c) => {
          const active = filters.categories.includes(c.id)
          return (
            <button
              key={c.id}
              type="button"
              className={styles.chip}
              aria-pressed={active}
              onClick={() => toggleCategory(c.id)}
              style={{ '--cat': c.color } as React.CSSProperties}
            >
              {c.label}
            </button>
          )
        })}
      </fieldset>

      <div className={styles.row}>
        <label htmlFor={`${id}-county`} className={styles.label}>
          Powiat
        </label>
        <select
          id={`${id}-county`}
          className={styles.input}
          value={filters.county}
          onChange={(e) => onChange({ ...filters, county: e.target.value })}
        >
          <option value="">Wszystkie powiaty</option>
          {counties.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        {hasFilters && (
          <button type="button" className={styles.clear} onClick={() => onChange(EMPTY_FILTERS)}>
            Wyczyść filtry
          </button>
        )}
      </div>
    </div>
  )
}
