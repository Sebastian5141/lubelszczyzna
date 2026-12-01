import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ROUTE_FIELDS, clearRouteCache, computeRoute } from './computeRoute'
import type { RouteOrigin } from './routeUtils'

const destination = { lat: 50.7169, lng: 23.2522 }
const origin: RouteOrigin = { kind: 'city', label: 'Lublin', query: 'Lublin, Polska' }

function fakeLib(result: Promise<unknown>) {
  const computeRoutes = vi.fn(() => result)
  return { lib: { Route: { computeRoutes } } as never, computeRoutes }
}

beforeEach(() => {
  vi.stubGlobal('google', { maps: { UnitSystem: { METRIC: 0 } } })
  clearRouteCache()
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('computeRoute', () => {
  it('asks only for the needed fields and caches the answer', async () => {
    const route = { distanceMeters: 1 }
    const { lib, computeRoutes } = fakeLib(Promise.resolve({ routes: [route] }))

    const first = await computeRoute(lib, origin, destination, 'DRIVING')
    const second = await computeRoute(lib, origin, destination, 'DRIVING')

    expect(first).toEqual({ ok: true, routes: [route] })
    expect(second).toBe(first)
    expect(computeRoutes).toHaveBeenCalledTimes(1)
    const request = (computeRoutes.mock.calls[0] as unknown[])[0] as Record<string, unknown>
    expect(request.fields).toEqual(ROUTE_FIELDS)
    expect(request.fields).not.toContain('*')
    expect(request).toMatchObject({
      origin: 'Lublin, Polska',
      destination,
      travelMode: 'DRIVING',
      language: 'pl',
    })
  })

  it('sends a new request for another travel mode', async () => {
    const { lib, computeRoutes } = fakeLib(Promise.resolve({ routes: [{}] }))
    await computeRoute(lib, origin, destination, 'DRIVING')
    await computeRoute(lib, origin, destination, 'TRANSIT')
    expect(computeRoutes).toHaveBeenCalledTimes(2)
    expect((computeRoutes.mock.calls[1] as unknown[])[0]).toHaveProperty('departureTime')
  })

  it('reports "no route" when Google returns nothing', async () => {
    const { lib } = fakeLib(Promise.resolve({ routes: [] }))
    expect(await computeRoute(lib, origin, destination, 'BICYCLING')).toEqual({
      ok: false,
      problem: 'no-route',
    })
  })

  it('does not cache temporary service errors', async () => {
    const { lib, computeRoutes } = fakeLib(
      Promise.reject(Object.assign(new Error('x'), { code: 'UNAVAILABLE' })),
    )
    expect(await computeRoute(lib, origin, destination, 'DRIVING')).toEqual({
      ok: false,
      problem: 'service',
    })
    await Promise.resolve()
    await computeRoute(lib, origin, destination, 'DRIVING')
    expect(computeRoutes).toHaveBeenCalledTimes(2)
  })
})
