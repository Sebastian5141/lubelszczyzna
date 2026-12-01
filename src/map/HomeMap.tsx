import type { PlaceSummary } from '../data/schema'
import MapsProvider from './MapsProvider'
import PlacesMap from './PlacesMap'

/** Lazy-loaded map for the home page (Google Maps code lives in this chunk). */
export default function HomeMap({ places }: { places: readonly PlaceSummary[] }) {
  return (
    <MapsProvider>
      <PlacesMap places={places} />
    </MapsProvider>
  )
}
