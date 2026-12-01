import { MarkerClusterer } from '@googlemaps/markerclusterer'
import { AdvancedMarker, InfoWindow, Map, useMap } from '@vis.gl/react-google-maps'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { getCategory } from '../data/categories'
import type { PlaceSummary } from '../data/schema'
import { useTheme } from '../lib/theme'
import CategoryPin from './CategoryPin'
import { GOOGLE_MAP_ID, REGION_BOUNDS, REGION_CENTER } from './config'
import MapFrame from './MapFrame'
import styles from './PlacesMap.module.css'

type MarkerElement = google.maps.marker.AdvancedMarkerElement

interface Props {
  places: readonly PlaceSummary[]
}

/** Map of many places: coloured pins, clustering when zoomed out, preview on click. */
export default function PlacesMap({ places }: Props) {
  const theme = useTheme()
  return (
    <MapFrame>
      <Map
        key={theme}
        colorScheme={theme === 'dark' ? 'DARK' : 'LIGHT'}
        mapId={GOOGLE_MAP_ID}
        defaultCenter={REGION_CENTER}
        defaultZoom={7}
        minZoom={6}
        gestureHandling="cooperative"
        mapTypeControl={false}
        streetViewControl={false}
        clickableIcons={false}
        reuseMaps
      >
        <ClusteredMarkers places={places} />
      </Map>
    </MapFrame>
  )
}

function ClusteredMarkers({ places }: { places: readonly PlaceSummary[] }) {
  const map = useMap()
  const [markers, setMarkers] = useState<Record<string, MarkerElement>>({})
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const clusterer = useMemo(() => (map ? new MarkerClusterer({ map }) : null), [map])

  useEffect(() => () => clusterer?.setMap(null), [clusterer])

  useEffect(() => {
    if (!clusterer) return
    clusterer.clearMarkers()
    clusterer.addMarkers(Object.values(markers))
  }, [clusterer, markers])

  // Fit the view to the currently visible places whenever the filters change.
  useEffect(() => {
    if (!map) return
    if (places.length === 0) {
      map.fitBounds(REGION_BOUNDS, 24)
      return
    }
    const bounds = new google.maps.LatLngBounds()
    places.forEach((p) => bounds.extend({ lat: p.lat, lng: p.lng }))
    map.fitBounds(bounds, 48)
    if (places.length === 1) map.setZoom(12)
  }, [map, places])

  const setMarkerRef = useCallback((marker: MarkerElement | null, id: string) => {
    setMarkers((current) => {
      if ((marker && current[id] === marker) || (!marker && !current[id])) return current
      if (marker) return { ...current, [id]: marker }
      const next = { ...current }
      delete next[id]
      return next
    })
  }, [])

  const selected = places.find((p) => p.id === selectedId)

  return (
    <>
      {places.map((place) => (
        <AdvancedMarker
          key={place.id}
          position={{ lat: place.lat, lng: place.lng }}
          title={place.name}
          ref={(marker) => setMarkerRef(marker, place.id)}
          onClick={() => setSelectedId(place.id)}
        >
          <CategoryPin category={place.category} active={place.id === selectedId} />
        </AdvancedMarker>
      ))}

      {selected && markers[selected.id] && (
        <InfoWindow
          anchor={markers[selected.id]}
          onCloseClick={() => setSelectedId(null)}
          headerContent={<strong className={styles.previewTitle}>{selected.name}</strong>}
        >
          <div className={styles.preview}>
            <p className={styles.meta}>
              {getCategory(selected.category).label} · {selected.town}
            </p>
            <p className={styles.short}>{selected.short}</p>
            <Link to={`/miejsce/${selected.id}`} className={styles.link}>
              Zobacz kartę miejsca →
            </Link>
          </div>
        </InfoWindow>
      )}
    </>
  )
}
