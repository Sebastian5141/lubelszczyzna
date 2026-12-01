import { AdvancedMarker, useMap } from '@vis.gl/react-google-maps'
import { useEffect } from 'react'
import type { RouteOrigin } from './routeUtils'
import styles from './RouteLayer.module.css'

interface Props {
  routes: google.maps.routes.Route[] | null
  selected: number
  origin: RouteOrigin | null
}

const MAIN_COLOR = '#b5432a'
const CASING_COLOR = '#ffffff'
const ALT_COLOR = '#8f9a94'

/** Draws the chosen route in terracotta with a white edge (as in the design), alternatives in grey. */
export default function RouteLayer({ routes, selected, origin }: Props) {
  const map = useMap()

  useEffect(() => {
    if (!map || !routes || routes.length === 0) return
    const chosen = routes[selected] ?? routes[0]
    if (!chosen) return

    let cancelled = false
    const polylines: google.maps.Polyline[] = []
    let markers: google.maps.marker.AdvancedMarkerElement[] = []

    routes.forEach((route) => {
      if (route === chosen) return
      polylines.push(
        ...route.createPolylines({
          polylineOptions: {
            map,
            strokeColor: ALT_COLOR,
            strokeOpacity: 0.8,
            strokeWeight: 5,
            zIndex: 1,
          },
        }),
      )
    })
    polylines.push(
      ...chosen.createPolylines({
        polylineOptions: { map, strokeColor: CASING_COLOR, strokeWeight: 10, zIndex: 2 },
      }),
      ...chosen.createPolylines({
        polylineOptions: { map, strokeColor: MAIN_COLOR, strokeWeight: 5, zIndex: 3 },
      }),
    )

    void chosen.createWaypointAdvancedMarkers({ map }).then((created) => {
      if (cancelled) created.forEach((m) => (m.map = null))
      else markers = created
    })

    if (chosen.viewport) map.fitBounds(chosen.viewport, 48)

    return () => {
      cancelled = true
      polylines.forEach((p) => p.setMap(null))
      markers.forEach((m) => (m.map = null))
    }
  }, [map, routes, selected])

  // Before the route is computed, show where the trip will start (if it is a point).
  if ((!routes || routes.length === 0) && origin && origin.kind !== 'city') {
    return (
      <AdvancedMarker position={origin.position} title="Start trasy">
        <span className={styles.start}>Start</span>
      </AdvancedMarker>
    )
  }
  return null
}
