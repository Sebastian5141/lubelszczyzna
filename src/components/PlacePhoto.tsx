import { getCategory } from '../data/categories'
import type { CategoryId, Photo } from '../data/schema'
import { sizedThumb, thumbSrcSet } from '../lib/photos'
import { LineIcon } from './Icon'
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
  /** Fill the parent's height instead of keeping a 4:3 frame. */
  fill?: boolean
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
  fill,
}: Props) {
  return (
    <figure className={fill ? `${styles.figure} ${styles.fill}` : styles.figure}>
      <div className={styles.frame} data-category={category}>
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
            <LineIcon d={getCategory(category).icon} size={40} />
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
