import type { PlaceSummary } from '../data/schema'
import RouteLayer from '../route/RouteLayer'
import RoutesLibraryLoader from '../route/RoutesLibraryLoader'
import type { RouteOrigin } from '../route/routeUtils'
import MapsProvider from './MapsProvider'
import PlaceMap from './PlaceMap'

interface Props {
  place: PlaceSummary
  routes: google.maps.routes.Route[] | null
  selected: number
  origin: RouteOrigin | null
  onMapClick: (position: google.maps.LatLngLiteral) => void
  onRoutesLibrary: (lib: google.maps.RoutesLibrary) => void
}

/** Lazy-loaded map of one place with the route layer. */
export default function PlaceRouteMap(props: Props) {
  const { place, routes, selected, origin, onMapClick, onRoutesLibrary } = props
  return (
    <MapsProvider>
      <RoutesLibraryLoader onLoad={onRoutesLibrary} />
      <PlaceMap place={place} hidePin={routes !== null} onMapClick={onMapClick}>
        <RouteLayer routes={routes} selected={selected} origin={origin} />
      </PlaceMap>
    </MapsProvider>
  )
}
