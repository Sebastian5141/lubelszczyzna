/** Google Maps settings read from environment variables (never hard-coded). */
export const GOOGLE_MAPS_API_KEY: string = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? '').trim()

/**
 * Map ID is required for Advanced Markers. Without our own Map ID we fall back to Google's
 * DEMO_MAP_ID, which works for development but has no custom styling.
 */
export const GOOGLE_MAP_ID: string =
  (import.meta.env.VITE_GOOGLE_MAP_ID ?? '').trim() || 'DEMO_MAP_ID'

export const HAS_MAPS_KEY = GOOGLE_MAPS_API_KEY.length > 0

/** Centre and bounds of the Lublin Voivodeship. */
export const REGION_CENTER = { lat: 51.22, lng: 22.9 } as const
export const REGION_BOUNDS = { north: 52.3, south: 50.25, west: 21.6, east: 24.15 } as const
