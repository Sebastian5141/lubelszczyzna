import { lazy, Suspense, useCallback, useState } from 'react'
import { Link, useParams } from 'react-router'
import CategoryBadge from '../components/CategoryBadge'
import PlacePhoto from '../components/PlacePhoto'
import { getPlaceSummary } from '../data/places'
import type { PlaceSummary } from '../data/schema'
import { HAS_MAPS_KEY } from '../map/config'
import MapSlot from '../map/MapSlot'
import RoutePanel from '../route/RoutePanel'
import { useRoutePlanner } from '../route/useRoutePlanner'
import NotFoundPage from './NotFoundPage'
import styles from './PlacePage.module.css'

// Facts and photo galleries of all places are a bigger file – load it next to the page.
const PlaceFacts = lazy(() => import('./PlaceFacts'))
const PlaceGallery = lazy(() => import('./PlaceGallery'))
// Google Maps code is loaded only when the map is shown.
const PlaceRouteMap = lazy(() => import('../map/PlaceRouteMap'))

export default function PlacePage() {
  const { id } = useParams()
  const place = getPlaceSummary(id)
  if (!place) return <NotFoundPage />
  // key → fresh route state when moving to another place
  return <PlaceDetails key={place.id} place={place} />
}

function PlaceDetails({ place }: { place: PlaceSummary }) {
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
    <article className={`${styles.page} enter`}>
      <title>{`${place.name} – Odkryj Lubelskie`}</title>
      <meta name="description" content={place.short} />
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
            alt={`Zdjęcie: ${place.name}`}
            category={place.category}
            withCredit
            eager
            sizes="(min-width: 900px) 560px, 100vw"
          />

          <p className={styles.short}>{place.short}</p>

          <Suspense fallback={<p role="status">Wczytuję ciekawostki…</p>}>
            <PlaceFacts id={place.id} />
          </Suspense>

          {place.coordsApprox && (
            <p className={styles.note}>
              Pinezka pokazuje przybliżone położenie (np. środek parku lub rezerwatu).
            </p>
          )}
        </div>

        <aside className={styles.side} aria-label="Mapa i trasa">
          <div className={styles.map}>
            <MapSlot>
              <PlaceRouteMap
                place={place}
                routes={routes}
                selected={selected}
                origin={planner.origin}
                onMapClick={onMapClick}
                onRoutesLibrary={onLibLoad}
              />
            </MapSlot>
          </div>
          <RoutePanel place={place} planner={planner} mapsAvailable={HAS_MAPS_KEY} />
          {(routes || !HAS_MAPS_KEY) && (
            <Suspense fallback={null}>
              <PlaceGallery id={place.id} />
            </Suspense>
          )}
        </aside>
      </div>
    </article>
  )
}
