import { useMemo } from 'react'
import { Link, useLocation } from 'react-router'
import DailyFact from '../components/DailyFact'
import PlaceCard from '../components/PlaceCard'
import PlacePhoto from '../components/PlacePhoto'
import SearchFilters from '../components/SearchFilters'
import ThemeToggle from '../components/ThemeToggle'
import { getCategory } from '../data/categories'
import { getPlaceSummary, PLACES } from '../data/places'
import { filterPlaces, listCounties, pluralPlaces } from '../lib/filterPlaces'
import { useFilters } from '../lib/useFilters'
import styles from './HomePage.module.css'

/** Place shown in the "Polecamy" card on phones. Must match FEATURED_PLACE_ID in vite.config.ts. */
export const FEATURED_PLACE_ID = 'kazimierz-dolny-rynek'

const COUNTIES = listCounties(PLACES)
const FEATURED = getPlaceSummary(FEATURED_PLACE_ID)

export default function HomePage() {
  const [filters, setFilters] = useFilters()
  const { search } = useLocation()
  const results = useMemo(() => filterPlaces(PLACES, filters), [filters])
  const filtered = filters.query !== '' || filters.categories.length > 0 || filters.county !== ''

  return (
    <div className={styles.page} data-filtered={filtered || undefined}>
      <title>Odkryj Lubelskie – najciekawsze miejsca województwa lubelskiego</title>

      <section className={styles.hero} aria-labelledby="tytul">
        <div className={styles.intro}>
          <div className={styles.introTop}>
            <span className="eyebrow">Województwo lubelskie</span>
            <span className={styles.mobileToggle}>
              <ThemeToggle />
            </span>
          </div>
          <h1 id="tytul" className={styles.title}>
            Odkryj Lubelszczyznę
          </h1>
          <p className={styles.lead}>
            Zamki, miasta, parki narodowe i miejsca pamięci: {PLACES.length} miejsc z ciekawostkami,
            każda ze źródłem. Wybierz miejsce, a pokażemy trasę.
          </p>
          <SearchFilters filters={filters} counties={COUNTIES} onChange={setFilters} />
        </div>

        {FEATURED && (
          <Link to={`/miejsce/${FEATURED.id}`} className={styles.featured}>
            <span className={styles.featuredPhoto}>
              <PlacePhoto
                photo={FEATURED.photo}
                alt=""
                category={FEATURED.category}
                eager
                sizes="100vw"
                maxWidth={500}
                fill
              />
              <span className={styles.badge}>Polecamy</span>
            </span>
            <span className={styles.featuredBody}>
              <span className={styles.featuredName}>{FEATURED.name}</span>
              <span className={styles.featuredMeta}>
                {getCategory(FEATURED.category).label} · {FEATURED.town}
              </span>
            </span>
          </Link>
        )}

        <DailyFact className={styles.fact} />
      </section>

      <section id="miejsca" className={styles.places} aria-labelledby="miejsca-title">
        <div className={styles.head}>
          <div>
            <h2 id="miejsca-title" className={styles.sectionTitle}>
              {filtered ? 'Wyniki' : 'Najciekawsze miejsca'}
            </h2>
            <p className={styles.count} role="status" aria-live="polite">
              {pluralPlaces(results.length)}
            </p>
          </div>
          <Link to={`/mapa${search}`} className="text-link" aria-label="Zobacz na mapie">
            <span className={styles.short}>Mapa</span>
            <span className={styles.long}>Zobacz na mapie</span>
          </Link>
        </div>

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

      <section className={styles.band} aria-labelledby="trasa-title">
        <div className={styles.bandText}>
          <h2 id="trasa-title">Wybierz miejsce, zobacz trasę</h2>
          <p>
            Kliknij miejsce na mapie, a aplikacja pokaże drogę z Twojej lokalizacji albo z wybranego
            miasta: samochodem, komunikacją, pieszo lub rowerem.
          </p>
        </div>
        <Link to="/mapa" className="cta">
          Otwórz mapę i trasę
        </Link>
      </section>
    </div>
  )
}
