import {
  classifyRouteError,
  originToQuery,
  routeCacheKey,
  type LatLng,
  type RouteOrigin,
  type RouteProblem,
  type TravelModeId,
} from './routeUtils'

export type RouteOutcome =
  { ok: true; routes: google.maps.routes.Route[] } | { ok: false; problem: RouteProblem }

/**
 * Only the fields the app shows are requested (field mask) – this keeps the request cheap.
 * path → line on the map, viewport → zoom to the route, legs → steps, transit lines and markers.
 */
export const ROUTE_FIELDS = [
  'path',
  'viewport',
  'distanceMeters',
  'durationMillis',
  'localizedValues',
  'routeLabels',
  'legs',
] as const

const cache = new Map<string, Promise<RouteOutcome>>()

/** Exposed for tests. */
export function clearRouteCache() {
  cache.clear()
}

function toApiLocation(origin: RouteOrigin): string | LatLng {
  return origin.kind === 'city' ? originToQuery(origin) : origin.position
}

/**
 * Computes a route with the new Route class (Routes library). Results are kept in memory:
 * the same start, destination and travel mode never trigger a second request.
 */
export function computeRoute(
  lib: Pick<google.maps.RoutesLibrary, 'Route'>,
  origin: RouteOrigin,
  destination: LatLng,
  mode: TravelModeId,
): Promise<RouteOutcome> {
  const key = routeCacheKey(origin, destination, mode)
  const cached = cache.get(key)
  if (cached) return cached

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return Promise.resolve({ ok: false, problem: 'offline' })
  }

  const request: google.maps.routes.ComputeRoutesRequest = {
    origin: toApiLocation(origin),
    destination,
    travelMode: mode,
    computeAlternativeRoutes: true,
    language: 'pl',
    region: 'pl',
    units: google.maps.UnitSystem.METRIC,
    fields: ROUTE_FIELDS,
    ...(mode === 'TRANSIT' ? { departureTime: new Date() } : {}),
  }

  const promise = lib.Route.computeRoutes(request).then(
    ({ routes }): RouteOutcome =>
      routes && routes.length > 0 ? { ok: true, routes } : { ok: false, problem: 'no-route' },
    (error: unknown): RouteOutcome => ({
      ok: false,
      problem: classifyRouteError(error, typeof navigator === 'undefined' || navigator.onLine),
    }),
  )

  // Remember successes and "no route" answers; let temporary failures be retried.
  promise.then((outcome) => {
    if (!outcome.ok && outcome.problem !== 'no-route') cache.delete(key)
  })
  cache.set(key, promise)
  return promise
}
