import { getPlace } from '../data/placeDetails'
import styles from './PlaceFacts.module.css'

function sourceLabel(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

interface Props {
  id: string
  /** Side panel on the map: smaller heading, no tips. */
  compact?: boolean
}

/** Numbered facts with sources (and tips). Loaded lazily together with the place details. */
export default function PlaceFacts({ id, compact }: Props) {
  const place = getPlace(id)
  if (!place) return null
  const Heading = compact ? 'h3' : 'h2'
  return (
    <>
      <section className={compact ? `${styles.section} ${styles.compact}` : styles.section}>
        <Heading className={styles.title}>Ciekawostki</Heading>
        <ol className={styles.facts}>
          {place.facts.map((fact, index) => (
            <li key={fact.text} className={styles.fact}>
              <span className={styles.number} aria-hidden="true">
                {index + 1}
              </span>
              <p>
                {fact.text}{' '}
                <a href={fact.source} target="_blank" rel="noreferrer" className={styles.source}>
                  źródło: {sourceLabel(fact.source)}
                </a>
              </p>
            </li>
          ))}
        </ol>
      </section>

      {!compact && place.tips && (
        <section className={styles.section}>
          <h2 className={styles.title}>Warto wiedzieć</h2>
          <p className={styles.tips}>{place.tips}</p>
        </section>
      )}

      {!place.verified && (
        <p className={styles.note}>
          Część informacji o tym miejscu nie została jeszcze potwierdzona w drugim źródle.
        </p>
      )}
    </>
  )
}
