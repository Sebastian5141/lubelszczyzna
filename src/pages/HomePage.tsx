import { lazy, useMemo, useState } from 'react'
import Hero from '../components/Hero'
import PlaceCard from '../components/PlaceCard'
import SearchFilters from '../components/SearchFilters'
import { PLACES } from '../data/places'
import { filterPlaces, listCounties, pluralPlaces } from '../lib/filterPlaces'
import { useFilters } from '../lib/useFilters'
import MapSlot from '../map/MapSlot'
import styles from './HomePage.module.css'

const HomeMap = lazy(() => import('../map/HomeMap'))

const COUNTIES = listCounties(PLACES)
const CATEGORY_COUNTS = PLACES.reduce<Record<string, number>>((acc, p) => {
  acc[p.category] = (acc[p.category] ?? 0) + 1
  return acc
}, {})

type View = 'lista' | 'mapa'

export default function HomePage() {
  const [filters, setFilters] = useFilters()
  const [view, setView] = useState<View>('lista')
  const results = useMemo(() => filterPlaces(PLACES, filters), [filters])

  function showMap() {
    setView('mapa')
    document.getElementById('miejsca')?.scrollIntoView({ block: 'start' })
  }

  return (
    <>
      <title>Odkryj Lubelskie – najciekawsze miejsca województwa lubelskiego</title>
      <Hero placeCount={PLACES.length} onShowMap={showMap} />

      <section id="miejsca" className={styles.places} aria-labelledby="miejsca-title">
        <div className={styles.head}>
          <h2 id="miejsca-title" className={styles.title}>
            Miejsca do odkrycia
          </h2>
          <p className={styles.count} role="status" aria-live="polite">
            {pluralPlaces(results.length)}
          </p>
        </div>

        <SearchFilters
          filters={filters}
          counties={COUNTIES}
          counts={CATEGORY_COUNTS}
          onChange={setFilters}
        />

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
            <MapSlot>
              <HomeMap places={results} />
            </MapSlot>
          </div>
        </div>
      </section>
    </>
  )
}
