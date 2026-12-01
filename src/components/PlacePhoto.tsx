import { getCategory } from '../data/categories'
import type { CategoryId, Photo } from '../data/schema'
import { sizedThumb, thumbSrcSet } from '../lib/photos'
import styles from './PlacePhoto.module.css'

interface Props {
  photo: Photo | undefined
  alt: string
  category: CategoryId
  /** Show author and licence under the image. */
  withCredit?: boolean
  /** Load immediately (main photo above the fold). */
  eager?: boolean
  sizes?: string
  /** Largest thumbnail width to load (330 for small cards). */
  maxWidth?: 330 | 500 | 960
}

/** Fixed-ratio photo with a tidy placeholder when there is no picture. */
export default function PlacePhoto({
  photo,
  alt,
  category,
  withCredit,
  eager,
  sizes,
  maxWidth = 960,
}: Props) {
  const color = getCategory(category).color
  return (
    <figure className={styles.figure}>
      <div className={styles.frame} style={{ '--cat': color } as React.CSSProperties}>
        {photo?.thumbUrl ? (
          <picture>
            {maxWidth > 500 && (
              // Phones (narrower than 700 px) never need more than the 500 px version.
              <source
                media="(min-width: 700px)"
                srcSet={thumbSrcSet(photo.thumbUrl, maxWidth)}
                sizes={sizes}
              />
            )}
            <img
              src={sizedThumb(photo.thumbUrl, Math.min(maxWidth, 500))}
              srcSet={thumbSrcSet(photo.thumbUrl, Math.min(maxWidth, 500))}
              alt={alt}
              width={photo.width}
              height={photo.height}
              loading={eager ? 'eager' : 'lazy'}
              fetchPriority={eager ? 'high' : undefined}
              decoding="async"
              sizes={maxWidth > 500 ? '100vw' : sizes}
              className={styles.img}
            />
          </picture>
        ) : (
          <div className={styles.placeholder} role="img" aria-label={`${alt} (brak zdjęcia)`}>
            <svg viewBox="0 0 24 24" aria-hidden="true" className={styles.icon}>
              <path
                fill="currentColor"
                d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z"
              />
            </svg>
          </div>
        )}
      </div>
      {withCredit && photo && <PhotoCredit photo={photo} />}
    </figure>
  )
}

export function PhotoCredit({ photo }: { photo: Photo }) {
  return (
    <figcaption className={styles.credit}>
      Fot.{' '}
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
      , Wikimedia Commons
    </figcaption>
  )
}
