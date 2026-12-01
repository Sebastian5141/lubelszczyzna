import { useId } from 'react'
import { CATEGORIES } from '../data/categories'
import type { CategoryId } from '../data/categoryIds'
import { EMPTY_FILTERS, type PlaceFilters } from '../lib/filterPlaces'
import { Icon } from './Icon'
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
      <label className={`search ${styles.search}`}>
        <Icon name="search" />
        <span className="visually-hidden">Szukaj miejsca</span>
        <input
          type="search"
          placeholder="Szukaj miejsca lub miejscowości"
          value={filters.query}
          onChange={(e) => onChange({ ...filters, query: e.target.value })}
          autoComplete="off"
        />
      </label>

      <fieldset className={styles.chips}>
        <legend className="visually-hidden">Kategorie</legend>
        <button
          type="button"
          className="chip"
          aria-pressed={filters.categories.length === 0}
          onClick={() => onChange({ ...filters, categories: [] })}
        >
          Wszystko
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            className="chip"
            aria-pressed={filters.categories.includes(c.id)}
            onClick={() => toggleCategory(c.id)}
          >
            {c.label}
          </button>
        ))}
      </fieldset>

      <div className={styles.extra}>
        <label htmlFor={`${id}-county`} className="visually-hidden">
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
              powiat {c}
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
