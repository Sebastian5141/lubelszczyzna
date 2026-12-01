import { useId } from 'react'
import { CATEGORIES } from '../data/categories'
import type { CategoryId } from '../data/categoryIds'
import { EMPTY_FILTERS, type PlaceFilters } from '../lib/filterPlaces'
import styles from './SearchFilters.module.css'
import TrailBlaze from './TrailBlaze'

interface Props {
  filters: PlaceFilters
  counties: readonly string[]
  counts: Record<string, number>
  onChange: (next: PlaceFilters) => void
}

export default function SearchFilters({ filters, counties, counts, onChange }: Props) {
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
      <div className={styles.fields}>
        <div className={styles.field}>
          <label htmlFor={`${id}-q`} className={styles.label}>
            Szukaj
          </label>
          <div className={styles.searchBox}>
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              id={`${id}-q`}
              type="search"
              className={styles.input}
              placeholder="Nazwa, miejscowość, np. zamosc"
              value={filters.query}
              onChange={(e) => onChange({ ...filters, query: e.target.value })}
              autoComplete="off"
            />
          </div>
        </div>
        <div className={styles.field}>
          <label htmlFor={`${id}-county`} className={styles.label}>
            Powiat
          </label>
          <select
            id={`${id}-county`}
            className={styles.select}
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
        </div>
      </div>

      <fieldset className={styles.categories}>
        <legend className="visually-hidden">Kategorie</legend>
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            className={styles.chip}
            aria-pressed={filters.categories.includes(c.id)}
            onClick={() => toggleCategory(c.id)}
          >
            <TrailBlaze color={c.color} />
            {c.label}
            <span className={styles.chipCount}>{counts[c.id] ?? 0}</span>
          </button>
        ))}
        {hasFilters && (
          <button type="button" className={styles.clear} onClick={() => onChange(EMPTY_FILTERS)}>
            Wyczyść filtry
          </button>
        )}
      </fieldset>
    </div>
  )
}
