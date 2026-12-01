import { describe, expect, it } from 'vitest'
import {
  TRAVEL_MODES,
  buildGoogleMapsUrl,
  classifyRouteError,
  describeGeolocationError,
  describeRouteProblem,
  formatDistance,
  formatDuration,
  getTravelMode,
  routeCacheKey,
  type RouteOrigin,
} from './routeUtils'

const zamosc = { lat: 50.7169, lng: 23.2522 }
const lublin: RouteOrigin = { kind: 'city', label: 'Lublin', query: 'Lublin, Polska' }
const here: RouteOrigin = {
  kind: 'geo',
  label: 'Moja lokalizacja',
  position: { lat: 51.2465, lng: 22.5684 },
}

describe('travel modes', () => {
  it('maps every mode to a Google Maps URL mode', () => {
    expect(TRAVEL_MODES.map((m) => [m.id, m.urlMode])).toEqual([
      ['DRIVING', 'driving'],
      ['TRANSIT', 'transit'],
      ['WALKING', 'walking'],
      ['BICYCLING', 'bicycling'],
    ])
    expect(getTravelMode('TRANSIT').label).toBe('Komunikacja')
  })
})

describe('buildGoogleMapsUrl', () => {
  it('builds a directions link from a city', () => {
    const url = new URL(buildGoogleMapsUrl(lublin, zamosc, 'TRANSIT'))
    expect(url.origin + url.pathname).toBe('https://www.google.com/maps/dir/')
    expect(url.searchParams.get('api')).toBe('1')
    expect(url.searchParams.get('origin')).toBe('Lublin, Polska')
    expect(url.searchParams.get('destination')).toBe('50.7169,23.2522')
    expect(url.searchParams.get('travelmode')).toBe('transit')
  })

  it('uses coordinates for the user location and works without an origin', () => {
    expect(buildGoogleMapsUrl(here, zamosc, 'DRIVING')).toContain('origin=51.2465%2C22.5684')
    const noOrigin = new URL(buildGoogleMapsUrl(null, zamosc, 'WALKING'))
    expect(noOrigin.searchParams.has('origin')).toBe(false)
    expect(noOrigin.searchParams.get('travelmode')).toBe('walking')
  })
})

describe('routeCacheKey', () => {
  it('is equal for the same trip and different for another mode', () => {
    expect(routeCacheKey(lublin, zamosc, 'DRIVING')).toBe(
      routeCacheKey({ ...lublin }, { ...zamosc }, 'DRIVING'),
    )
    expect(routeCacheKey(lublin, zamosc, 'DRIVING')).not.toBe(
      routeCacheKey(lublin, zamosc, 'BICYCLING'),
    )
  })
})

describe('formatDuration', () => {
  it.each([
    [30_000, '1 min'],
    [45 * 60_000, '45 min'],
    [60 * 60_000, '1 godz.'],
    [65 * 60_000, '1 godz. 5 min'],
    [26 * 3600_000, '1 dzień 2 godz.'],
    [null, '—'],
  ])('%s ms → %s', (ms, text) => {
    expect(formatDuration(ms)).toBe(text)
  })
})

describe('formatDistance', () => {
  it.each([
    [8, '8 m'],
    [850, '850 m'],
    [1000, '1 km'],
    [12_345, '12,3 km'],
    [123_456, '123 km'],
    [undefined, '—'],
  ])('%s m → %s', (m, text) => {
    expect(formatDistance(m)).toBe(text)
  })
})

describe('messages', () => {
  it('explains a missing transit connection', () => {
    expect(describeRouteProblem('no-route', 'TRANSIT').title).toMatch(/komunikacją publiczną/)
    expect(describeRouteProblem('no-route', 'BICYCLING').title).toMatch(/rowerow/)
    expect(describeRouteProblem('offline', 'DRIVING').title).toMatch(/internetem/)
  })

  it('explains geolocation errors', () => {
    expect(describeGeolocationError(1)).toMatch(/Nie pozwolono/)
    expect(describeGeolocationError('insecure')).toMatch(/https/)
  })
})

describe('classifyRouteError', () => {
  it('recognises the kind of problem', () => {
    expect(classifyRouteError(new Error('x'), false)).toBe('offline')
    expect(classifyRouteError(Object.assign(new Error('x'), { code: 'NOT_FOUND' }), true)).toBe(
      'no-route',
    )
    expect(
      classifyRouteError(Object.assign(new Error('x'), { code: 'PERMISSION_DENIED' }), true),
    ).toBe('service')
    expect(classifyRouteError(new TypeError('Failed to fetch'), true)).toBe('offline')
  })
})
