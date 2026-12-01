import { useMemo, useState } from 'react'
import PlaceCard from '../components/PlaceCard'
import SearchFilters from '../components/SearchFilters'
import { PLACES } from '../data/places'
import { filterPlaces, listCounties, pluralPlaces } from '../lib/filterPlaces'
import { useFilters } from '../lib/useFilters'
import PlacesMap from '../map/PlacesMap'
import styles from './HomePage.module.css'

const COUNTIES = listCounties(PLACES)

type View = 'lista' | 'mapa'

export default function HomePage() {
  const [filters, setFilters] = useFilters()
  const [view, setView] = useState<View>('lista')
  const results = useMemo(() => filterPlaces(PLACES, filters), [filters])

  return (
    <section>
      <h1 className={styles.title}>Odkryj Lubelskie</h1>
      <p className={styles.lead}>
        {PLACES.length} najciekawszych miejsc województwa lubelskiego: zabytki, zamki, przyroda,
        muzea, cmentarze i miejsca ukryte. Każda ciekawostka ma źródło.
      </p>

      <SearchFilters filters={filters} counties={COUNTIES} onChange={setFilters} />

      <div className={styles.bar}>
        <p className={styles.count} role="status" aria-live="polite">
          Znaleziono: <strong>{pluralPlaces(results.length)}</strong>
        </p>
        <div className={styles.toggle} role="group" aria-label="Widok">
          {(['lista', 'mapa'] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className={styles.toggleButton}
            >
              {v === 'lista' ? 'Lista' : 'Mapa'}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.layout} data-view={view}>
        <div className={styles.listPane}>
          {results.length > 0 ? (
            <ul className={styles.list} aria-label="Lista miejsc">
              {results.map((place) => (
                <li key={place.id}>
                  <PlaceCard place={place} />
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.empty}>
              Nic nie pasuje do wyszukiwania. Spróbuj innego słowa albo wyczyść filtry.
            </p>
          )}
        </div>
        <div className={styles.mapPane}>
          <PlacesMap places={results} />
        </div>
      </div>
    </section>
  )
}
