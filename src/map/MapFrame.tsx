import type { ReactNode } from 'react'
import styles from './MapFrame.module.css'
import { useMapsStatus } from './mapsStatus'

/** Wrapper with fixed height; shows a readable message when the map cannot be shown. */
export default function MapFrame({ children, height }: { children: ReactNode; height?: string }) {
  const status = useMapsStatus()
  const style = height ? { height } : undefined

  if (status === 'no-key') {
    return (
      <div className={styles.message} style={style} role="note">
        <strong>Mapa jest chwilowo niedostępna.</strong>
        <span>
          Brakuje klucza Google Maps (zmienna <code>VITE_GOOGLE_MAPS_API_KEY</code>). Lista miejsc i
          ciekawostki działają normalnie.
        </span>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className={styles.message} style={style} role="alert">
        <strong>Nie udało się wczytać mapy Google.</strong>
        <span>Sprawdź połączenie z internetem i odśwież stronę.</span>
      </div>
    )
  }

  return (
    <div className={styles.frame} style={style}>
      {children}
    </div>
  )
}
