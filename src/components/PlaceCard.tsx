import { Link } from 'react-router'
import type { PlaceSummary } from '../data/schema'
import CategoryBadge from './CategoryBadge'
import styles from './PlaceCard.module.css'
import PlacePhoto from './PlacePhoto'

export default function PlaceCard({ place }: { place: PlaceSummary }) {
  return (
    <article className={styles.card}>
      <div className={styles.thumb}>
        <PlacePhoto
          photo={place.photo}
          alt=""
          category={place.category}
          sizes="120px"
          maxWidth={330}
        />
      </div>
      <div className={styles.body}>
        <CategoryBadge category={place.category} />
        <h3 className={styles.title}>
          <Link to={`/miejsce/${place.id}`} className={styles.link}>
            {place.name}
          </Link>
        </h3>
        <p className={styles.town}>
          {place.town} · {place.county}
        </p>
        <p className={styles.short}>{place.short}</p>
      </div>
    </article>
  )
}
