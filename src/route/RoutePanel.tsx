import { useId } from 'react'
import type { PlaceSummary } from '../data/schema'
import styles from './RoutePanel.module.css'
import type { RoutePlanner } from './useRoutePlanner'
import {
  START_CITIES,
  TRAVEL_MODES,
  buildGoogleMapsUrl,
  describeRouteProblem,
  formatClock,
  formatDistance,
  formatDuration,
} from './routeUtils'

interface Props {
  place: PlaceSummary
  planner: RoutePlanner
  /** False when there is no Google Maps key – only the Google Maps link is offered. */
  mapsAvailable: boolean
}

export default function RoutePanel({ place, planner, mapsAvailable }: Props) {
  const id = useId()
  const { origin, mode, state } = planner
  const cityValue = origin?.kind === 'city' ? origin.query : ''
  const googleUrl = buildGoogleMapsUrl(origin, { lat: place.lat, lng: place.lng }, mode)

  return (
    <section className={styles.panel} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className={styles.title}>
        Wyznacz trasę
      </h2>

      <fieldset className={styles.group}>
        <legend className={styles.legend}>1. Skąd jedziesz?</legend>
        <div className={styles.startRow}>
          <button
            type="button"
            className={styles.button}
            onClick={planner.locateMe}
            disabled={planner.locating}
            aria-pressed={origin?.kind === 'geo'}
          >
            {planner.locating ? 'Ustalam lokalizację…' : 'Moja lokalizacja'}
          </button>
          <label className="visually-hidden" htmlFor={`${id}-city`}>
            Miasto startowe
          </label>
          <select
            id={`${id}-city`}
            className={styles.select}
            value={cityValue}
            onChange={(e) => {
              const city = START_CITIES.find((c) => c.query === e.target.value)
              planner.setOrigin(city ? { kind: 'city', ...city } : null)
            }}
          >
            <option value="">Wybierz miasto…</option>
            {START_CITIES.map((c) => (
              <option key={c.query} value={c.query}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
        {mapsAvailable && (
          <p className={styles.hint}>Możesz też kliknąć w mapę, żeby ustawić start.</p>
        )}
        {planner.locationError && (
          <p className={styles.error} role="alert">
            {planner.locationError}
          </p>
        )}
        {origin && (
          <p className={styles.current}>
            Start: <strong>{origin.label}</strong>
          </p>
        )}
      </fieldset>

      <fieldset className={styles.group}>
        <legend className={styles.legend}>2. Czym?</legend>
        <div className={styles.modes}>
          {TRAVEL_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              className={styles.mode}
              aria-pressed={mode === m.id}
              onClick={() => planner.setMode(m.id)}
            >
              <ModeIcon mode={m.id} />
              {m.label}
            </button>
          ))}
        </div>
      </fieldset>

      <div className={styles.actions}>
        {mapsAvailable && (
          <button
            type="button"
            className={styles.primary}
            onClick={planner.compute}
            disabled={!planner.canCompute}
          >
            {state.status === 'loading' ? 'Wyznaczam…' : 'Wyznacz trasę'}
          </button>
        )}
        <a className={styles.secondary} href={googleUrl} target="_blank" rel="noreferrer">
          Otwórz w Google Maps
        </a>
      </div>
      {mapsAvailable && !origin && <p className={styles.hint}>Najpierw wybierz, skąd jedziesz.</p>}

      <div aria-live="polite">
        {state.status === 'error' && <Problem planner={planner} />}
        {state.status === 'done' && <RouteResult planner={planner} />}
      </div>
    </section>
  )
}

function Problem({ planner }: { planner: RoutePlanner }) {
  if (planner.state.status !== 'error') return null
  const { title, hint } = describeRouteProblem(planner.state.problem, planner.mode)
  return (
    <div className={styles.problem} role="alert">
      <strong>{title}</strong>
      <span>{hint}</span>
    </div>
  )
}

function RouteResult({ planner }: { planner: RoutePlanner }) {
  if (planner.state.status !== 'done') return null
  const { routes, selected } = planner.state
  const route = routes[selected] ?? routes[0]
  if (!route) return null
  const steps = route.legs?.flatMap((leg) => leg.steps) ?? []
  const transitSteps = steps.filter((s) => s.transitDetails)

  return (
    <div className={styles.result}>
      {routes.length > 1 && (
        <fieldset className={styles.alternatives}>
          <legend className={styles.legend}>Trasy do wyboru</legend>
          {routes.map((r, index) => (
            <label key={index} className={styles.alternative}>
              <input
                type="radio"
                name="route-alternative"
                checked={index === selected}
                onChange={() => planner.selectRoute(index)}
              />
              <span>
                <strong>Trasa {index + 1}:</strong> {formatDuration(r.durationMillis)},{' '}
                {formatDistance(r.distanceMeters)}
              </span>
            </label>
          ))}
        </fieldset>
      )}

      <p className={styles.summary}>
        <span className={styles.big}>{formatDuration(route.durationMillis)}</span>
        <span>{formatDistance(route.distanceMeters)}</span>
        {planner.mode === 'TRANSIT' && transitSteps.length > 0 && (
          <span>
            {transitSteps.length === 1
              ? 'bez przesiadek'
              : `przesiadki: ${transitSteps.length - 1}`}
          </span>
        )}
      </p>

      <details className={styles.steps} open>
        <summary>Kroki trasy ({steps.length})</summary>
        <ol>
          {steps.map((step, index) => (
            <li key={index}>
              {step.transitDetails ? (
                <TransitStep details={step.transitDetails} />
              ) : (
                <>
                  <span>{step.instructions || 'Jedź dalej'}</span>
                  {step.distanceMeters > 0 && (
                    <span className={styles.stepMeta}>
                      {' '}
                      · {formatDistance(step.distanceMeters)}
                    </span>
                  )}
                </>
              )}
            </li>
          ))}
        </ol>
      </details>
    </div>
  )
}

function TransitStep({ details }: { details: google.maps.routes.TransitDetails }) {
  const line = details.transitLine
  const lineName = line?.shortName || line?.name || 'linia'
  const vehicle = line?.vehicle?.name ?? 'Przejazd'
  return (
    <div className={styles.transit}>
      <span
        className={styles.line}
        style={{
          background: line?.color || '#555',
          color: line?.textColor || '#fff',
        }}
      >
        {vehicle} {lineName}
      </span>
      {details.headsign && <span> kierunek {details.headsign}</span>}
      <div className={styles.stepMeta}>
        {details.departureStop?.name} {formatClock(details.departureTime)} →{' '}
        {details.arrivalStop?.name} {formatClock(details.arrivalTime)}
        {details.stopCount > 0 && ` · przystanków: ${details.stopCount}`}
      </div>
    </div>
  )
}

function ModeIcon({ mode }: { mode: string }) {
  const paths: Record<string, string> = {
    DRIVING:
      'M5 11l1.5-4.5A2 2 0 0 1 8.4 5h7.2a2 2 0 0 1 1.9 1.5L19 11v6h-2v-2H7v2H5v-6Zm2.5 2a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm9 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2ZM7.3 10h9.4l-1-3H8.3l-1 3Z',
    TRANSIT:
      'M6 4h12a2 2 0 0 1 2 2v10a2 2 0 0 1-1 1.7V20h-2v-2H7v2H5v-2.3A2 2 0 0 1 4 16V6a2 2 0 0 1 2-2Zm0 2v5h12V6H6Zm1.5 9a1 1 0 1 0 0-2 1 1 0 0 0 0 2Zm9 0a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z',
    WALKING:
      'M13 4a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm-3.2 3h2.6l2.2 3.4 2.4.9-.7 1.9-3-1.1-.9-1.4-.7 3.4 2.3 2.6V21h-2v-3.5l-2-2.2-.8 3.7-1.2 2-1.7-1 1-1.7L9.8 7Z',
    BICYCLING:
      'M15 4a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM5.5 13a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm0 1.6a1.9 1.9 0 1 1 0 3.8 1.9 1.9 0 0 1 0-3.8Zm13-1.6a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm0 1.6a1.9 1.9 0 1 1 0 3.8 1.9 1.9 0 0 1 0-3.8ZM10 8l-3 3 3 2.3V18h2v-5.6l-1.8-1.5 1.9-1.9 1.3 1.8H17V9h-2.6L12 6.3 10 8Z',
  }
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path fill="currentColor" d={paths[mode]} />
    </svg>
  )
}
