import { MarkerClusterer, type Renderer } from '@googlemaps/markerclusterer'
import { AdvancedMarker, Map, useMap } from '@vis.gl/react-google-maps'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { PlaceSummary } from '../data/schema'
import { useTheme } from '../lib/theme'
import RouteLayer from '../route/RouteLayer'
import RoutesLibraryLoader from '../route/RoutesLibraryLoader'
import type { RouteOrigin } from '../route/routeUtils'
import { GOOGLE_MAP_ID, REGION_BOUNDS, REGION_CENTER } from './config'
import MapFrame from './MapFrame'
import MapsProvider from './MapsProvider'
import { createClusterElement } from './clusterElement'
import PlaceDot from './PlaceDot'

type MarkerElement = google.maps.marker.AdvancedMarkerElement

interface Props {
  places: readonly PlaceSummary[]
  selected: PlaceSummary | undefined
  onSelect: (id: string) => void
  routes: google.maps.routes.Route[] | null
  routeIndex: number
  origin: RouteOrigin | null
  /** Clicking the map sets the start of the route (route screen only). */
  onMapClick?: (position: google.maps.LatLngLiteral) => void
  onRoutesLibrary: (lib: google.maps.RoutesLibrary) => void
}

/** Lazy-loaded Google map of the "Mapa i trasa" screen: all places, the chosen one, the route. */
export default function ExploreMap(props: Props) {
  const theme = useTheme()
  const { onMapClick } = props
  return (
    <MapsProvider>
      <RoutesLibraryLoader onLoad={props.onRoutesLibrary} />
      <MapFrame>
        <Map
          key={theme}
          colorScheme={theme === 'dark' ? 'DARK' : 'LIGHT'}
          mapId={GOOGLE_MAP_ID}
          defaultCenter={REGION_CENTER}
          defaultZoom={7}
          minZoom={6}
          gestureHandling="greedy"
          mapTypeControl={false}
          streetViewControl={false}
          fullscreenControl={false}
          clickableIcons={false}
          reuseMaps
          onClick={(e) => {
            const latLng = e.detail.latLng
            if (latLng && onMapClick) onMapClick(latLng)
          }}
        >
          <Markers {...props} />
          <RouteLayer routes={props.routes} selected={props.routeIndex} origin={props.origin} />
        </Map>
      </MapFrame>
    </MapsProvider>
  )
}

const clusterRenderer: Renderer = {
  render: ({ count, position }) =>
    new google.maps.marker.AdvancedMarkerElement({
      position,
      content: createClusterElement(count),
      title: `Miejsca w pobliżu: ${count}. Przybliż mapę.`,
      zIndex: 1000 + count,
    }),
}

function Markers({ places, selected, onSelect, routes }: Props) {
  const map = useMap()
  const [markers, setMarkers] = useState<Record<string, MarkerElement>>({})
  const clusterer = useMemo(
    () => (map ? new MarkerClusterer({ map, renderer: clusterRenderer }) : null),
    [map],
  )
  const selectedId = selected?.id
  const hasRoute = routes !== null && routes.length > 0

  useEffect(() => () => clusterer?.setMap(null), [clusterer])

  // The chosen place is drawn outside the clusters, so it is always visible.
  useEffect(() => {
    if (!clusterer) return
    clusterer.clearMarkers()
    clusterer.addMarkers(
      Object.entries(markers).flatMap(([id, m]) => (id === selectedId ? [] : [m])),
    )
  }, [clusterer, markers, selectedId])

  // Fit the view to the visible places when the search changes (and nothing is chosen).
  const lastFit = useRef('')
  useEffect(() => {
    if (!map || selectedId) return
    const key = places.map((p) => p.id).join(',')
    if (key === lastFit.current) return
    lastFit.current = key
    if (places.length === 0) {
      map.fitBounds(REGION_BOUNDS, 24)
      return
    }
    const bounds = new google.maps.LatLngBounds()
    places.forEach((p) => bounds.extend({ lat: p.lat, lng: p.lng }))
    map.fitBounds(bounds, 48)
    if (places.length === 1) map.setZoom(12)
  }, [map, places, selectedId])

  // Move to the chosen place (the route layer fits the whole route itself).
  useEffect(() => {
    if (!map || !selected || hasRoute) return
    map.panTo({ lat: selected.lat, lng: selected.lng })
    if ((map.getZoom() ?? 0) < 10) map.setZoom(10)
  }, [map, selected, hasRoute])

  const setMarkerRef = useCallback((marker: MarkerElement | null, id: string) => {
    setMarkers((current) => {
      if ((marker && current[id] === marker) || (!marker && !current[id])) return current
      if (marker) return { ...current, [id]: marker }
      const next = { ...current }
      delete next[id]
      return next
    })
  }, [])

  return (
    <>
      {places.map((place) =>
        place.id === selectedId && hasRoute ? null : (
          <PlaceMarker
            key={place.id}
            place={place}
            active={place.id === selectedId}
            onRef={setMarkerRef}
            onSelect={onSelect}
          />
        ),
      )}
    </>
  )
}

interface PlaceMarkerProps {
  place: PlaceSummary
  active: boolean
  onRef: (marker: MarkerElement | null, id: string) => void
  onSelect: (id: string) => void
}

/**
 * One marker. The ref callback must stay the same between renders: a new function each time makes
 * React detach and re-attach the ref, which updates the marker list and renders again, forever.
 */
function PlaceMarker({ place, active, onRef, onSelect }: PlaceMarkerProps) {
  const { id } = place
  const ref = useCallback((marker: MarkerElement | null) => onRef(marker, id), [onRef, id])
  return (
    <AdvancedMarker
      position={{ lat: place.lat, lng: place.lng }}
      title={place.name}
      zIndex={active ? 2000 : undefined}
      ref={ref}
      onClick={() => onSelect(id)}
    >
      <PlaceDot active={active} />
    </AdvancedMarker>
  )
}
