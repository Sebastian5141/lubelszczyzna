import { Link, useParams } from 'react-router'
import CategoryBadge from '../components/CategoryBadge'
import PlacePhoto from '../components/PlacePhoto'
import { getPlace } from '../data/places'
import PlaceMap from '../map/PlaceMap'
import NotFoundPage from './NotFoundPage'
import styles from './PlacePage.module.css'

function sourceLabel(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

export default function PlacePage() {
  const { id } = useParams()
  const place = getPlace(id)
  if (!place) return <NotFoundPage />

  return (
    <article className={styles.page}>
      <p className={styles.back}>
        <Link to="/">← Wszystkie miejsca</Link>
      </p>

      <header className={styles.header}>
        <CategoryBadge category={place.category} />
        <h1 className={styles.title}>{place.name}</h1>
        <p className={styles.where}>
          {place.town} · {place.county}
        </p>
      </header>

      <div className={styles.layout}>
        <div className={styles.main}>
          <PlacePhoto
            photo={place.photo}
            alt={place.name}
            category={place.category}
            withCredit
            eager
            sizes="(min-width: 900px) 560px, 100vw"
          />

          <p className={styles.short}>{place.short}</p>

          <section aria-labelledby="facts">
            <h2 id="facts">Ciekawostki</h2>
            <ol className={styles.facts}>
              {place.facts.map((fact) => (
                <li key={fact.text}>
                  {fact.text}{' '}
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
            <p className={styles.unverified}>
              Część informacji o tym miejscu nie została jeszcze potwierdzona w drugim źródle.
            </p>
          )}
          {place.coordsApprox && (
            <p className={styles.note}>
              Pinezka pokazuje przybliżone położenie (np. środek parku lub rezerwatu).
            </p>
          )}
        </div>

        <aside className={styles.side} aria-label="Mapa i trasa">
          <div className={styles.map}>
            <PlaceMap place={place} />
          </div>
        </aside>
      </div>
    </article>
  )
}
