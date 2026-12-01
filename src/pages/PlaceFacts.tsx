import { getPlace } from '../data/placeDetails'
import styles from './PlacePage.module.css'

function sourceLabel(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

/** Facts with sources and tips. Loaded lazily together with the place details data. */
export default function PlaceFacts({ id }: { id: string }) {
  const place = getPlace(id)
  if (!place) return null
  return (
    <>
      <section aria-labelledby="facts">
        <h2 id="facts">Ciekawostki</h2>
        <ol className={styles.facts}>
          {place.facts.map((fact) => (
            <li key={fact.text}>
              {fact.text}
              <br />
              <a href={fact.source} target="_blank" rel="noreferrer" className={styles.source}>
                źródło: {sourceLabel(fact.source)}
              </a>
            </li>
          ))}
        </ol>
      </section>

      {place.tips && (
        <section aria-labelledby="tips">
          <h2 id="tips">Warto wiedzieć</h2>
          <p>{place.tips}</p>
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
