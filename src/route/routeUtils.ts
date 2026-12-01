/** Pure helpers for the route feature (no Google objects here, so they are easy to test). */

export type TravelModeId = 'DRIVING' | 'TRANSIT' | 'WALKING' | 'BICYCLING'

export interface TravelModeInfo {
  id: TravelModeId
  label: string
  /** "… km · samochodem" */
  phrase: string
  /** Value of `travelmode` in a Google Maps URL. */
  urlMode: 'driving' | 'transit' | 'walking' | 'bicycling'
}

export const TRAVEL_MODES: readonly TravelModeInfo[] = [
  { id: 'DRIVING', label: 'Samochód', phrase: 'samochodem', urlMode: 'driving' },
  { id: 'TRANSIT', label: 'Komunikacja', phrase: 'komunikacją', urlMode: 'transit' },
  { id: 'WALKING', label: 'Pieszo', phrase: 'pieszo', urlMode: 'walking' },
  { id: 'BICYCLING', label: 'Rower', phrase: 'rowerem', urlMode: 'bicycling' },
]

export function getTravelMode(id: TravelModeId): TravelModeInfo {
  const mode = TRAVEL_MODES.find((m) => m.id === id)
  if (!mode) throw new Error(`Nieznany tryb: ${id}`)
  return mode
}

export interface LatLng {
  lat: number
  lng: number
}

/** Where the trip starts: user location, a point clicked on the map, or a city name. */
export type RouteOrigin =
  | { kind: 'geo'; label: string; position: LatLng }
  | { kind: 'map'; label: string; position: LatLng }
  | { kind: 'city'; label: string; query: string }

/** Start cities offered in the list. Google geocodes the names itself. */
export const START_CITIES: readonly { label: string; query: string }[] = [
  { label: 'Lublin', query: 'Lublin, Polska' },
  { label: 'Zamość', query: 'Zamość, Polska' },
  { label: 'Chełm', query: 'Chełm, Polska' },
  { label: 'Biała Podlaska', query: 'Biała Podlaska, Polska' },
  { label: 'Puławy', query: 'Puławy, Polska' },
  { label: 'Kraśnik', query: 'Kraśnik, Polska' },
  { label: 'Biłgoraj', query: 'Biłgoraj, Polska' },
  { label: 'Warszawa', query: 'Warszawa, Polska' },
  { label: 'Rzeszów', query: 'Rzeszów, Polska' },
]

function formatCoord(value: number): string {
  return value.toFixed(5).replace(/\.?0+$/, '')
}

export function latLngToString(p: LatLng): string {
  return `${formatCoord(p.lat)},${formatCoord(p.lng)}`
}

/** Value accepted both by Google Maps URLs and by the Routes API. */
export function originToQuery(origin: RouteOrigin): string {
  return origin.kind === 'city' ? origin.query : latLngToString(origin.position)
}

/** Fallback link that opens the same trip in Google Maps. */
export function buildGoogleMapsUrl(
  origin: RouteOrigin | null,
  destination: LatLng,
  mode: TravelModeId,
): string {
  const params = new URLSearchParams({ api: '1' })
  if (origin) params.set('origin', originToQuery(origin))
  params.set('destination', latLngToString(destination))
  params.set('travelmode', getTravelMode(mode).urlMode)
  return `https://www.google.com/maps/dir/?${params.toString()}`
}

/** Same start + destination + mode → same key → no new request. */
export function routeCacheKey(
  origin: RouteOrigin,
  destination: LatLng,
  mode: TravelModeId,
): string {
  return [mode, originToQuery(origin), latLngToString(destination)].join('|')
}

/** 3 600 000 ms → "1 godz.", 3 900 000 ms → "1 godz. 5 min", 30 s → "1 min". */
export function formatDuration(ms: number | null | undefined): string {
  if (ms == null || !Number.isFinite(ms) || ms < 0) return '—'
  const totalMinutes = Math.max(1, Math.round(ms / 60_000))
  const days = Math.floor(totalMinutes / 1440)
  const hours = Math.floor((totalMinutes % 1440) / 60)
  const minutes = totalMinutes % 60
  const parts: string[] = []
  if (days) parts.push(days === 1 ? '1 dzień' : `${days} dni`)
  if (hours) parts.push(`${hours} godz.`)
  if (minutes && !days) parts.push(`${minutes} min`)
  return parts.join(' ')
}

const decimal = new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 1 })

/** 850 → "850 m", 12 345 → "12,3 km", 123 456 → "123 km". */
export function formatDistance(meters: number | null | undefined): string {
  if (meters == null || !Number.isFinite(meters) || meters < 0) return '—'
  if (meters < 100) return `${Math.round(meters)} m`
  if (meters < 1000) return `${Math.round(meters / 10) * 10} m`
  const km = meters / 1000
  return `${km >= 100 ? Math.round(km) : decimal.format(km)} km`
}

/** "14:05" in Polish time. */
export function formatClock(date: Date | null | undefined): string {
  if (!date) return ''
  return date.toLocaleTimeString('pl-PL', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Europe/Warsaw',
  })
}

export type RouteProblem = 'no-route' | 'offline' | 'service' | 'no-key'

/** Readable Polish message + hint for every kind of route problem. */
export function describeRouteProblem(
  problem: RouteProblem,
  mode: TravelModeId,
): { title: string; hint: string } {
  switch (problem) {
    case 'offline':
      return {
        title: 'Brak połączenia z internetem.',
        hint: 'Sprawdź Wi-Fi lub dane komórkowe i spróbuj ponownie.',
      }
    case 'no-key':
      return {
        title: 'Wyznaczanie trasy jest chwilowo niedostępne.',
        hint: 'Brakuje klucza Google Maps. Użyj przycisku „Otwórz w Google Maps”.',
      }
    case 'service':
      return {
        title: 'Nie udało się wyznaczyć trasy.',
        hint: 'Usługa Google nie odpowiedziała poprawnie. Spróbuj za chwilę albo otwórz trasę w Google Maps.',
      }
    case 'no-route':
      if (mode === 'TRANSIT') {
        return {
          title: 'Nie znaleziono połączenia komunikacją publiczną.',
          hint: 'Na wsi autobusy (PKS, busy) często nie są w rozkładach Google albo nie kursują o tej porze. Spróbuj samochodu lub sprawdź rozkład lokalnego przewoźnika.',
        }
      }
      if (mode === 'BICYCLING') {
        return {
          title: 'Nie znaleziono trasy rowerowej.',
          hint: 'Google nie ma tu danych dla rowerów albo trasa jest za długa. Spróbuj trasy pieszej lub samochodowej.',
        }
      }
      if (mode === 'WALKING') {
        return {
          title: 'Nie znaleziono trasy pieszej.',
          hint: 'Odległość może być zbyt duża na spacer. Wybierz samochód albo komunikację.',
        }
      }
      return {
        title: 'Nie znaleziono trasy samochodem.',
        hint: 'Sprawdź, czy punkt startu jest poprawny, albo wybierz inne miasto startowe.',
      }
  }
}

/** Messages for the browser Geolocation API errors. */
export function describeGeolocationError(code: number | 'unsupported' | 'insecure'): string {
  switch (code) {
    case 'unsupported':
      return 'Ta przeglądarka nie udostępnia lokalizacji. Wybierz miasto z listy albo kliknij w mapę.'
    case 'insecure':
      return 'Lokalizacja działa tylko na bezpiecznej stronie (https). Wybierz miasto z listy albo kliknij w mapę.'
    case 1:
      return 'Nie pozwolono na dostęp do lokalizacji. Możesz to zmienić w ustawieniach przeglądarki albo wybrać miasto z listy.'
    case 3:
      return 'Ustalanie lokalizacji trwało za długo. Spróbuj ponownie albo wybierz miasto z listy.'
    default:
      return 'Nie udało się ustalić lokalizacji. Wybierz miasto z listy albo kliknij w mapę.'
  }
}

/**
 * Turns an error thrown by Route.computeRoutes into a problem type. Google throws
 * MapsRequestError (4xx), MapsServerError (5xx) or MapsNetworkError with an RPC status `code`.
 */
export function classifyRouteError(error: unknown, online: boolean): RouteProblem {
  if (!online) return 'offline'
  const code = (error as { code?: unknown } | null)?.code
  if (code === 'NOT_FOUND' || code === 'INVALID_ARGUMENT' || code === 'ZERO_RESULTS')
    return 'no-route'
  if (error instanceof TypeError) return 'offline' // fetch() failed – usually no connection
  return 'service'
}
