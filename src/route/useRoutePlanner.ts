import { useCallback, useEffect, useRef, useState } from 'react'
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

/**
 * All route-panel state. `place` is the destination (none chosen yet: undefined), `lib` is the
 * Google Routes library (null without a key). Choosing another destination clears the old
 * result but keeps the start and the travel mode.
 */
export function useRoutePlanner(
  place: PlaceSummary | undefined,
  lib: google.maps.RoutesLibrary | null,
): RoutePlanner {
  const [origin, setOriginState] = useState<RouteOrigin | null>(null)
  const [mode, setModeState] = useState<TravelModeId>('DRIVING')
  const [state, setState] = useState<PlannerState>({ status: 'idle' })
  const [locating, setLocating] = useState(false)
  const [locationError, setLocationError] = useState<string | null>(null)
  const [destinationId, setDestinationId] = useState(place?.id)

  if (destinationId !== place?.id) {
    setDestinationId(place?.id)
    setState({ status: 'idle' })
  }

  // A route that arrives after the destination (or start, or mode) changed is ignored.
  const request = useRef(0)
  useEffect(() => {
    request.current++
  }, [place?.id])

  // Changing the start or the mode clears the old result; a new route is computed only on click.
  const setOrigin = useCallback((next: RouteOrigin | null) => {
    request.current++
    setOriginState(next)
    setLocationError(null)
    setState({ status: 'idle' })
  }, [])

  const setMode = useCallback((next: TravelModeId) => {
    request.current++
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

  const lat = place?.lat
  const lng = place?.lng
  const compute = useCallback(() => {
    if (!origin || lat === undefined || lng === undefined) return
    if (!lib) {
      setState({ status: 'error', problem: 'no-key' })
      return
    }
    setState({ status: 'loading' })
    const current = ++request.current
    void computeRoute(lib, origin, { lat, lng }, mode).then((outcome) => {
      if (current !== request.current) return
      setState(
        outcome.ok
          ? { status: 'done', routes: outcome.routes, selected: 0 }
          : { status: 'error', problem: outcome.problem },
      )
    })
  }, [lib, origin, mode, lat, lng])

  const selectRoute = useCallback((index: number) => {
    setState((s) => (s.status === 'done' ? { ...s, selected: index } : s))
  }, [])

  return {
    origin,
    mode,
    state,
    locating,
    locationError,
    canCompute: origin !== null && place !== undefined && state.status !== 'loading',
    setOrigin,
    setMode,
    locateMe,
    compute,
    selectRoute,
  }
}
