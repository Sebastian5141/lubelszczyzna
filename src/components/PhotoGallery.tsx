import type { Photo } from '../data/schema'
import { sizedThumb } from '../lib/photos'
import styles from './PhotoGallery.module.css'
import { PhotoCredit } from './PlacePhoto'

/** Grid of 3–6 photos with author and licence under each one. */
export default function PhotoGallery({
  photos,
  placeName,
}: {
  photos: Photo[]
  placeName: string
}) {
  if (photos.length === 0) return null
  return (
    <section className={styles.gallery} aria-labelledby="gallery-title">
      <h2 id="gallery-title" className={styles.title}>
        Zdjęcia: {placeName}
      </h2>
      <ul className={styles.grid}>
        {photos.map((photo, index) => (
          <li key={photo.file}>
            <figure className={styles.figure}>
              <a href={photo.pageUrl} target="_blank" rel="noreferrer" className={styles.frame}>
                {photo.thumbUrl && (
                  <img
                    src={sizedThumb(photo.thumbUrl, 500)}
                    alt={`${placeName} – zdjęcie ${index + 1} z ${photos.length}`}
                    loading="lazy"
                    decoding="async"
                    width={photo.width}
                    height={photo.height}
                  />
                )}
              </a>
              <PhotoCredit photo={photo} />
            </figure>
          </li>
        ))}
      </ul>
    </section>
  )
}
