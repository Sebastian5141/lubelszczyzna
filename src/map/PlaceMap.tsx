import { AdvancedMarker, Map } from '@vis.gl/react-google-maps'
import type { ReactNode } from 'react'
import type { PlaceSummary } from '../data/schema'
import { useTheme } from '../lib/theme'
import CategoryPin from './CategoryPin'
import { GOOGLE_MAP_ID } from './config'
import MapFrame from './MapFrame'

interface Props {
  place: PlaceSummary
  /** Extra map layers, e.g. the route. */
  children?: ReactNode
  onMapClick?: (position: google.maps.LatLngLiteral) => void
  /** Hide the destination pin (the route draws its own markers). */
  hidePin?: boolean
}

/** Map centred on one place. */
export default function PlaceMap({ place, children, onMapClick, hidePin }: Props) {
  const theme = useTheme()
  return (
    <MapFrame>
      <Map
        key={theme}
        colorScheme={theme === 'dark' ? 'DARK' : 'LIGHT'}
        mapId={GOOGLE_MAP_ID}
        defaultCenter={{ lat: place.lat, lng: place.lng }}
        defaultZoom={place.coordsApprox ? 11 : 14}
        gestureHandling="cooperative"
        mapTypeControl={false}
        streetViewControl={false}
        clickableIcons={false}
        reuseMaps
        onClick={(e) => {
          const latLng = e.detail.latLng
          if (latLng && onMapClick) onMapClick(latLng)
        }}
      >
        {!hidePin && (
          <AdvancedMarker position={{ lat: place.lat, lng: place.lng }} title={place.name}>
            <CategoryPin category={place.category} active />
          </AdvancedMarker>
        )}
        {children}
      </Map>
    </MapFrame>
  )
}
