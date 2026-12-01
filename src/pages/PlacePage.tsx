import { lazy, Suspense } from 'react'
import { Link, useParams } from 'react-router'
import { Icon } from '../components/Icon'
import PlacePhoto, { PhotoCredit } from '../components/PlacePhoto'
import { getCategory } from '../data/categories'
import { getPlaceSummary } from '../data/places'
import type { PlaceSummary } from '../data/schema'
import NotFoundPage from './NotFoundPage'
import styles from './PlacePage.module.css'

// Facts and photo galleries of all places are a bigger file – load it next to the page.
const PlaceFacts = lazy(() => import('./PlaceFacts'))
const PlaceGallery = lazy(() => import('./PlaceGallery'))

export default function PlacePage() {
  const { id } = useParams()
  const place = getPlaceSummary(id)
  if (!place) return <NotFoundPage />
  return <PlaceDetails key={place.id} place={place} />
}

function PlaceDetails({ place }: { place: PlaceSummary }) {
  const category = getCategory(place.category)
  return (
    <article className={styles.page}>
      <title>{`${place.name} – Odkryj Lubelskie`}</title>
      <meta name="description" content={place.short} />

      <div className={styles.hero}>
        <PlacePhoto
          photo={place.photo}
          alt={`Zdjęcie: ${place.name}`}
          category={place.category}
          eager
          sizes="(min-width: 1280px) 1200px, 100vw"
          fill
        />
        <Link to="/" className={styles.back} aria-label="Wróć do listy miejsc">
          <Icon name="back" size={22} />
        </Link>
        {place.photo && (
          <div className={styles.credit}>
            <PhotoCredit photo={place.photo} />
          </div>
        )}
      </div>

      <div className={`${styles.sheet} enter`}>
        <div className={styles.main}>
          <header className={styles.header}>
            <h1 className={styles.title}>{place.name}</h1>
            <p className={styles.where}>
              {place.town} · powiat {place.county}
            </p>
            <p className={styles.badges}>
              <span className={styles.badgeFilled}>{category.label}</span>
              <Link to={`/mapa/${place.id}`} className={styles.badgeOutline}>
                Pokaż na mapie
              </Link>
            </p>
          </header>

          <p className={styles.short}>{place.short}</p>

          <Suspense fallback={<p role="status">Wczytuję ciekawostki…</p>}>
            <PlaceFacts id={place.id} />
          </Suspense>

          {place.coordsApprox && (
            <p className={styles.note}>
              Pinezka na mapie pokazuje przybliżone położenie (np. środek parku lub rezerwatu).
            </p>
          )}

          <Suspense fallback={null}>
            <PlaceGallery id={place.id} />
          </Suspense>
        </div>

        <aside className={styles.side} aria-label="Dojazd">
          <div className={styles.routeCard}>
            <span className={styles.routeLabel}>Jak tu dojechać?</span>
            <p>
              Wybierz start: swoją lokalizację albo miasto. Pokażemy trasę samochodem, komunikacją,
              pieszo lub rowerem.
            </p>
            <Link to={`/trasa/${place.id}`} className={`cta ${styles.routeButton}`}>
              <Icon name="route" size={22} />
              Wyznacz trasę
            </Link>
          </div>
        </aside>
      </div>
    </article>
  )
}
