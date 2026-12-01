import { useMapsLibrary } from '@vis.gl/react-google-maps'
import { useEffect } from 'react'

/** Loads the Google "routes" library (only rendered when an API key is present). */
export default function RoutesLibraryLoader({
  onLoad,
}: {
  onLoad: (lib: google.maps.RoutesLibrary) => void
}) {
  const lib = useMapsLibrary('routes')
  useEffect(() => {
    if (lib) onLoad(lib)
  }, [lib, onLoad])
  return null
}
