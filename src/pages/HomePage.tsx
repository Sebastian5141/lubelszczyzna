import { useMemo } from 'react'
import PlaceCard from '../components/PlaceCard'
import SearchFilters from '../components/SearchFilters'
import { PLACES } from '../data/places'
import { filterPlaces, listCounties, pluralPlaces } from '../lib/filterPlaces'
import { useFilters } from '../lib/useFilters'
import styles from './HomePage.module.css'

const COUNTIES = listCounties(PLACES)

export default function HomePage() {
  const [filters, setFilters] = useFilters()
  const results = useMemo(() => filterPlaces(PLACES, filters), [filters])

  return (
    <section>
      <h1 className={styles.title}>Odkryj Lubelskie</h1>
      <p className={styles.lead}>
        {PLACES.length} najciekawszych miejsc województwa lubelskiego: zabytki, zamki, przyroda,
        muzea, cmentarze i miejsca ukryte. Każda ciekawostka ma źródło.
      </p>

      <SearchFilters filters={filters} counties={COUNTIES} onChange={setFilters} />

      <p className={styles.count} role="status" aria-live="polite">
        Znaleziono: <strong>{pluralPlaces(results.length)}</strong>
      </p>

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
    </section>
  )
}
