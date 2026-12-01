import { Suspense, type ReactNode } from 'react'
import { HAS_MAPS_KEY } from './config'
import styles from './MapFrame.module.css'
import { NoKeyMessage } from './MapFrame'

/**
 * Place for a map. The Google Maps code is a separate file loaded only when a map is shown,
 * and never without an API key.
 */
export default function MapSlot({ children }: { children: ReactNode }) {
  if (!HAS_MAPS_KEY) return <NoKeyMessage />
  return (
    <Suspense
      fallback={
        <div className={styles.frame} role="status">
          <span className="visually-hidden">Wczytuję mapę…</span>
        </div>
      }
    >
      {children}
    </Suspense>
  )
}
