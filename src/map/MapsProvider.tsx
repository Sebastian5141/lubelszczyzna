import { APIProvider } from '@vis.gl/react-google-maps'
import { useState, type ReactNode } from 'react'
import { GOOGLE_MAPS_API_KEY, HAS_MAPS_KEY } from './config'
import { MapsStatusContext, type MapsStatus } from './mapsStatus'

/**
 * Loads the Google Maps JavaScript API once for the whole app. Without a key the app still
 * works – map components show a friendly message instead.
 */
export default function MapsProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<MapsStatus>(HAS_MAPS_KEY ? 'loading' : 'no-key')

  if (!HAS_MAPS_KEY) {
    return <MapsStatusContext.Provider value={status}>{children}</MapsStatusContext.Provider>
  }

  return (
    <APIProvider
      apiKey={GOOGLE_MAPS_API_KEY}
      language="pl"
      region="PL"
      onLoad={() => setStatus('ready')}
      onError={() => setStatus('error')}
    >
      <MapsStatusContext.Provider value={status}>{children}</MapsStatusContext.Provider>
    </APIProvider>
  )
}
