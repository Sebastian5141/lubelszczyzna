import styles from './PlaceDot.module.css'

/** Cluster of nearby places shown when the map is zoomed out. */
export function createClusterElement(count: number): HTMLElement {
  const el = document.createElement('div')
  el.className = styles.cluster ?? ''
  el.textContent = String(count)
  return el
}
