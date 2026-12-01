import { useCallback, useState } from 'react'
import type { PlaceSummary } from '../data/schema'
import { computeRoute } from './computeRoute'
import {
  describeGeolocationError,
  type RouteOrigin,
  type RouteProblem,
  type TravelModeId,
} from './routeUtils'

export type PlannerState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'done'; routes: google.maps.routes.Route[]; selected: number }
  | { status: 'error'; problem: RouteProblem }

export interface RoutePlanner {
  origin: RouteOrigin | null
  mode: TravelModeId
  state: PlannerState
  locating: boolean
  locationError: string | null
  canCompute: boolean
  setOrigin: (origin: RouteOrigin | null) => void
  setMode: (mode: TravelModeId) => void
  locateMe: () => void
  compute: () => void
  selectRoute: (index: number) => void
}

/** All route-panel state for one place. `lib` is the Google Routes library (null without a key). */
export function useRoutePlanner(
  place: PlaceSummary,
  lib: google.maps.RoutesLibrary | null,
): RoutePlanner {
  const [origin, setOriginState] = useState<RouteOrigin | null>(null)
  const [mode, setModeState] = useState<TravelModeId>('DRIVING')
  const [state, setState] = useState<PlannerState>({ status: 'idle' })
  const [locating, setLocating] = useState(false)
  const [locationError, setLocationError] = useState<string | null>(null)

  // Changing the start or the mode clears the old result; a new route is computed only on click.
  const setOrigin = useCallback((next: RouteOrigin | null) => {
    setOriginState(next)
    setLocationError(null)
    setState({ status: 'idle' })
  }, [])

  const setMode = useCallback((next: TravelModeId) => {
    setModeState(next)
    setState({ status: 'idle' })
  }, [])

  const locateMe = useCallback(() => {
    setLocationError(null)
    if (!('geolocation' in navigator)) {
      setLocationError(describeGeolocationError('unsupported'))
      return
    }
    if (!window.isSecureContext) {
      setLocationError(describeGeolocationError('insecure'))
      return
    }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false)
        setOrigin({
          kind: 'geo',
          label: 'Moja lokalizacja',
          position: { lat: pos.coords.latitude, lng: pos.coords.longitude },
        })
      },
      (err) => {
        setLocating(false)
        setLocationError(describeGeolocationError(err.code))
      },
      { enableHighAccuracy: false, timeout: 15_000, maximumAge: 5 * 60_000 },
    )
  }, [setOrigin])

  const compute = useCallback(() => {
    if (!origin) return
    if (!lib) {
      setState({ status: 'error', problem: 'no-key' })
      return
    }
    setState({ status: 'loading' })
    void computeRoute(lib, origin, { lat: place.lat, lng: place.lng }, mode).then((outcome) => {
      setState(
        outcome.ok
          ? { status: 'done', routes: outcome.routes, selected: 0 }
          : { status: 'error', problem: outcome.problem },
      )
    })
  }, [lib, origin, mode, place.lat, place.lng])

  const selectRoute = useCallback((index: number) => {
    setState((s) => (s.status === 'done' ? { ...s, selected: index } : s))
  }, [])

  return {
    origin,
    mode,
    state,
    locating,
    locationError,
    canCompute: origin !== null && state.status !== 'loading',
    setOrigin,
    setMode,
    locateMe,
    compute,
    selectRoute,
  }
}
