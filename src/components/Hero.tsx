import { getPlaceSummary } from '../data/places'
import { sizedThumb } from '../lib/photos'
import styles from './Hero.module.css'

export const HERO_PLACE_ID = 'kazimierz-dolny-rynek'

interface Props {
  placeCount: number
  onShowMap: () => void
}

/** Start screen: a real photo of the region with the headline on its calm part. */
export default function Hero({ placeCount, onShowMap }: Props) {
  const photo = getPlaceSummary(HERO_PLACE_ID)?.photo
  return (
    <section className={`${styles.hero} enter`} aria-labelledby="hero-title">
      {photo?.thumbUrl && (
        // Phones get at most the 500 px version; bigger screens the 960 px one.
        <picture>
          <source
            media="(min-width: 700px)"
            srcSet={`${sizedThumb(photo.thumbUrl, 960)} 960w`}
            sizes="(min-width: 1280px) 1216px, 100vw"
          />
          <img
            className={styles.image}
            src={sizedThumb(photo.thumbUrl, 500)}
            srcSet={`${sizedThumb(photo.thumbUrl, 330)} 330w, ${sizedThumb(photo.thumbUrl, 500)} 500w`}
            sizes="100vw"
            alt=""
            fetchPriority="high"
            decoding="async"
            width={photo.width}
            height={photo.height}
          />
        </picture>
      )}
      <div className={styles.shade} aria-hidden="true" />
      <div className={styles.content}>
        <h1 id="hero-title" className={styles.title}>
          Lubelskie od Roztocza po Polesie
        </h1>
        <p className={styles.lead}>
          {placeCount} sprawdzonych miejsc: zamki, cerkwie, lessowe wąwozy, kirkuty i ślady dawnych
          grodów. Każda ciekawostka ma źródło, a do każdego miejsca wyznaczysz trasę.
        </p>
        <div className={styles.actions}>
          <a href="#miejsca" className={styles.primary}>
            Przeglądaj miejsca
          </a>
          <button type="button" className={styles.secondary} onClick={onShowMap}>
            Pokaż na mapie
          </button>
        </div>
      </div>
      {photo && (
        <p className={styles.credit}>
          Rynek w Kazimierzu Dolnym, fot.{' '}
          <a href={photo.pageUrl} target="_blank" rel="noreferrer">
            {photo.author}
          </a>
          ,{' '}
          {photo.licenseUrl ? (
            <a href={photo.licenseUrl} target="_blank" rel="noreferrer license">
              {photo.license}
            </a>
          ) : (
            photo.license
          )}
        </p>
      )}
    </section>
  )
}
