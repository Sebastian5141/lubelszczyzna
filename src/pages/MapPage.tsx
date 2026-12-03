import {
  type FocusEvent,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { Icon } from '../components/Icon'
import { getCategory } from '../data/categories'
import { getPlaceSummary, PLACES } from '../data/places'
import type { PlaceSummary } from '../data/schema'
import { filterPlaces, pluralPlaces } from '../lib/filterPlaces'
import { useFilters } from '../lib/useFilters'
import { useMediaQuery } from '../lib/useMediaQuery'
import { HAS_MAPS_KEY } from '../map/config'
import MapSlot from '../map/MapSlot'
import RoutePanel from '../route/RoutePanel'
import { useRoutePlanner } from '../route/useRoutePlanner'
import styles from './MapPage.module.css'
import NotFoundPage from './NotFoundPage'

// Google Maps code and the facts data are separate files, loaded only on this screen.
const ExploreMap = lazy(() => import('../map/ExploreMap'))
const PlaceFacts = lazy(() => import('./PlaceFacts'))

export type MapMode = 'mapa' | 'trasa'

/** "Mapa i trasa": list of places, the Google map and the chosen place with its route. */
export default function MapPage({ mode }: { mode: MapMode }) {
  const { id } = useParams()
  const place = getPlaceSummary(id)
  if (id && !place) return <NotFoundPage />
  return <Explore mode={mode} place={place} />
}

function Explore({ mode, place }: { mode: MapMode; place: PlaceSummary | undefined }) {
  const [filters, setFilters] = useFilters()
  const { search } = useLocation()
  const navigate = useNavigate()
  const wide = useMediaQuery('(min-width: 1100px)')
  const [resultsOpen, setResultsOpen] = useState(false)
  const listRef = useRef<HTMLUListElement>(null)
  // Below 1100 px the panel floats over the map; tapping the map hides it until the next choice.
  const sheetKey = place?.id ?? ''
  const [hiddenFor, setHiddenFor] = useState<string | null>(null)
  const sheetHidden = !wide && hiddenFor === sheetKey

  // Keep the chosen place visible in the list (wide screens show the whole list).
  useEffect(() => {
    listRef.current?.querySelector('[aria-current="true"]')?.scrollIntoView?.({ block: 'nearest' })
  }, [place?.id])

  const results = useMemo(() => filterPlaces(PLACES, filters), [filters])
  // The chosen place stays on the map even when the search hides it from the list.
  const mapPlaces = useMemo(
    () => (place && !results.includes(place) ? [...results, place] : results),
    [results, place],
  )
  const filtered = filters.categories.length > 0 || filters.county !== ''

  const [routesLib, setRoutesLib] = useState<google.maps.RoutesLibrary | null>(null)
  const onRoutesLibrary = useCallback((lib: google.maps.RoutesLibrary) => setRoutesLib(lib), [])
  const planner = useRoutePlanner(place, routesLib)
  const routes = mode === 'trasa' && planner.state.status === 'done' ? planner.state.routes : null
  const routeIndex = planner.state.status === 'done' ? planner.state.selected : 0
  const { setOrigin } = planner

  const select = useCallback(
    (placeId: string) => {
      setResultsOpen(false)
      void navigate(`/${mode}/${placeId}${search}`)
    },
    [navigate, mode, search],
  )

  const canPickStart = mode === 'trasa' && place !== undefined
  const onMapClick = useCallback(
    (position: google.maps.LatLngLiteral) => {
      setResultsOpen(false)
      // First tap uncovers the map; with the panel hidden, a tap on the route screen picks the start.
      if (!wide && !sheetHidden) {
        setHiddenFor(sheetKey)
        return
      }
      if (canPickStart) {
        setOrigin({ kind: 'map', label: 'Punkt wskazany na mapie', position })
        setHiddenFor(null)
      }
    },
    [wide, sheetHidden, sheetKey, canPickStart, setOrigin],
  )

  // Hide the drop-down when focus leaves the search (a tap on a result keeps it until the click).
  const closeOnFocusOut = (e: FocusEvent<HTMLElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget)) setResultsOpen(false)
  }

  const title =
    mode === 'trasa'
      ? place
        ? `Trasa: ${place.name}`
        : 'Trasa'
      : place
        ? `${place.name} na mapie`
        : 'Mapa miejsc'

  return (
    <div
      className={styles.explore}
      data-mode={mode}
      data-selected={place ? '' : undefined}
      data-open={resultsOpen || undefined}
      data-sheet={sheetHidden ? 'hidden' : undefined}
    >
      <title>{`${title} – Odkryj Lubelskie`}</title>

      <aside className={styles.list} aria-labelledby="lista-tytul" onBlur={closeOnFocusOut}>
        <h1 id="lista-tytul" className={styles.listTitle}>
          {mode === 'trasa' ? 'Dokąd jedziesz?' : 'Miejsca'}
        </h1>
        <label className={`search ${styles.search}`}>
          <Icon name="search" />
          <span className="visually-hidden">Szukaj na mapie</span>
          <input
            type="search"
            placeholder="Szukaj na mapie"
            value={filters.query}
            autoComplete="off"
            onFocus={() => setResultsOpen(true)}
            onClick={() => setResultsOpen(true)}
            onChange={(e) => {
              setResultsOpen(true)
              setFilters({ ...filters, query: e.target.value })
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setResultsOpen(false)
            }}
          />
        </label>
        {filtered && (
          <p className={styles.filterNote}>
            {pluralPlaces(results.length)} z {PLACES.length} ·{' '}
            <button
              type="button"
              className={styles.clear}
              onClick={() => setFilters({ query: filters.query, categories: [], county: '' })}
            >
              Pokaż wszystkie
            </button>
          </p>
        )}
        <ul
          ref={listRef}
          className={styles.rows}
          aria-label="Wyniki"
          // Keep focus in the search while a result is pressed, so the list stays until the click.
          onMouseDown={(e) => e.preventDefault()}
        >
          {results.map((p) => (
            <li key={p.id}>
              <Link
                to={`/${mode}/${p.id}${search}`}
                className={styles.row}
                aria-current={p.id === place?.id ? 'true' : undefined}
                onClick={() => setResultsOpen(false)}
              >
                <span className={styles.rowName}>{p.name}</span>
                <span className={styles.rowMeta}>
                  {getCategory(p.category).label} · {p.town}
                </span>
              </Link>
            </li>
          ))}
          {results.length === 0 && <li className={styles.noResults}>Nic nie znaleziono.</li>}
        </ul>
      </aside>

      <section className={styles.map} aria-label="Mapa">
        <MapSlot>
          <ExploreMap
            places={mapPlaces}
            selected={place}
            onSelect={select}
            routes={routes}
            routeIndex={routeIndex}
            origin={mode === 'trasa' ? planner.origin : null}
            onMapClick={onMapClick}
            onRoutesLibrary={onRoutesLibrary}
          />
        </MapSlot>
      </section>

      {sheetHidden && (
        <button type="button" className={styles.reveal} onClick={() => setHiddenFor(null)}>
          <Icon name="chevron" size={18} />
          <span className={styles.revealText}>{place ? place.name : 'Pokaż panel'}</span>
        </button>
      )}

      <aside className={styles.panel} aria-label="Wybrane miejsce" aria-live="polite">
        <span className={styles.grabber} aria-hidden="true" />
        {place ? (
          <>
            <div className={styles.summary}>
              <div className={styles.summaryTop}>
                <span className={styles.type}>
                  {getCategory(place.category).label} · {place.town}
                </span>
                <Link to={`/${mode}${search}`} className={styles.close} aria-label="Zamknij">
                  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                    <path
                      d="M6 6l12 12M18 6L6 18"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                  </svg>
                </Link>
              </div>
              <h2 className={styles.name}>{place.name}</h2>
              <p className={styles.short}>{place.short}</p>
            </div>

            {mode === 'trasa' ? (
              <RoutePanel place={place} planner={planner} mapsAvailable={HAS_MAPS_KEY} />
            ) : (
              <div className={styles.actions}>
                <Link to={`/miejsce/${place.id}`} className="cta-outline">
                  Szczegóły
                </Link>
                <Link to={`/trasa/${place.id}${search}`} className="cta">
                  <Icon name="route" />
                  Trasa
                </Link>
              </div>
            )}

            {wide && (
              <div className={styles.facts}>
                <Suspense fallback={null}>
                  <PlaceFacts id={place.id} compact />
                </Suspense>
                <Link to={`/miejsce/${place.id}`} className="text-link">
                  Zobacz kartę miejsca →
                </Link>
              </div>
            )}
          </>
        ) : (
          <div className={styles.empty}>
            <h2>{mode === 'trasa' ? 'Wybierz cel podróży' : 'Wybierz miejsce'}</h2>
            <p>
              Kliknij kropkę na mapie albo wyszukaj miejsce
              {wide ? ' na liście obok.' : ' w polu u góry.'}
            </p>
          </div>
        )}
      </aside>
    </div>
  )
}
