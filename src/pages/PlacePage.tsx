import { useCallback, useState } from 'react'
import { Link, useParams } from 'react-router'
import CategoryBadge from '../components/CategoryBadge'
import PhotoGallery from '../components/PhotoGallery'
import PlacePhoto from '../components/PlacePhoto'
import { getPlace } from '../data/places'
import type { Place } from '../data/schema'
import { HAS_MAPS_KEY } from '../map/config'
import PlaceMap from '../map/PlaceMap'
import RouteLayer from '../route/RouteLayer'
import RoutePanel from '../route/RoutePanel'
import RoutesLibraryLoader from '../route/RoutesLibraryLoader'
import { useRoutePlanner } from '../route/useRoutePlanner'
import NotFoundPage from './NotFoundPage'
import styles from './PlacePage.module.css'

function sourceLabel(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

export default function PlacePage() {
  const { id } = useParams()
  const place = getPlace(id)
  if (!place) return <NotFoundPage />
  // key → fresh route state when moving to another place
  return <PlaceDetails key={place.id} place={place} />
}

function PlaceDetails({ place }: { place: Place }) {
  const [routesLib, setRoutesLib] = useState<google.maps.RoutesLibrary | null>(null)
  const onLibLoad = useCallback((lib: google.maps.RoutesLibrary) => setRoutesLib(lib), [])
  const planner = useRoutePlanner(place, routesLib)
  const routes = planner.state.status === 'done' ? planner.state.routes : null
  const selected = planner.state.status === 'done' ? planner.state.selected : 0
  const { setOrigin } = planner

  const onMapClick = useCallback(
    (position: google.maps.LatLngLiteral) =>
      setOrigin({ kind: 'map', label: 'Punkt wskazany na mapie', position }),
    [setOrigin],
  )

  return (
    <article className={styles.page}>
      {HAS_MAPS_KEY && <RoutesLibraryLoader onLoad={onLibLoad} />}
      <p className={styles.back}>
        <Link to="/">← Wszystkie miejsca</Link>
      </p>

      <header className={styles.header}>
        <CategoryBadge category={place.category} />
        <h1 className={styles.title}>{place.name}</h1>
        <p className={styles.where}>
          {place.town} · {place.county}
        </p>
      </header>

      <div className={styles.layout}>
        <div className={styles.main}>
          <PlacePhoto
            photo={place.photo}
            alt={place.name}
            category={place.category}
            withCredit
            eager
            sizes="(min-width: 900px) 560px, 100vw"
          />

          <p className={styles.short}>{place.short}</p>

          <section aria-labelledby="facts">
            <h2 id="facts">Ciekawostki</h2>
            <ol className={styles.facts}>
              {place.facts.map((fact) => (
                <li key={fact.text}>
                  {fact.text}{' '}
                  <a href={fact.source} target="_blank" rel="noreferrer" className={styles.source}>
                    źródło: {sourceLabel(fact.source)}
                  </a>
                </li>
              ))}
            </ol>
          </section>

          {place.tips && (
            <section aria-labelledby="tips">
              <h2 id="tips">Warto wiedzieć</h2>
              <p>{place.tips}</p>
            </section>
          )}

          {place.coordsApprox && (
            <p className={styles.note}>
              Pinezka pokazuje przybliżone położenie (np. środek parku lub rezerwatu).
            </p>
          )}
          {!place.verified && (
            <p className={styles.note}>
              Część informacji o tym miejscu nie została jeszcze potwierdzona w drugim źródle.
            </p>
          )}
        </div>

        <aside className={styles.side} aria-label="Mapa i trasa">
          <div className={styles.map}>
            <PlaceMap place={place} hidePin={routes !== null} onMapClick={onMapClick}>
              <RouteLayer routes={routes} selected={selected} origin={planner.origin} />
            </PlaceMap>
          </div>
          <RoutePanel place={place} planner={planner} mapsAvailable={HAS_MAPS_KEY} />
          {(routes || !HAS_MAPS_KEY) && place.gallery && (
            <PhotoGallery photos={place.gallery} placeName={place.name} />
          )}
        </aside>
      </div>
    </article>
  )
}
