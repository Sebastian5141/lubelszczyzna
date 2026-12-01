import { Link } from 'react-router'
import { getCategory } from '../data/categories'
import type { PlaceSummary } from '../data/schema'
import { CategoryTile, Icon } from './Icon'
import styles from './PlaceCard.module.css'
import PlacePhoto from './PlacePhoto'

/** Phones: a row with the category tile. Wider screens: a card with the photo. */
export default function PlaceCard({ place }: { place: PlaceSummary }) {
  return (
    <Link to={`/miejsce/${place.id}`} className={styles.card}>
      <span className={styles.tile}>
        <CategoryTile category={place.category} />
      </span>
      <span className={styles.photo}>
        <PlacePhoto
          photo={place.photo}
          alt=""
          category={place.category}
          sizes="(min-width: 1280px) 400px, (min-width: 700px) 45vw, 100vw"
          maxWidth={500}
          fill
        />
      </span>
      <span className={styles.body}>
        <span className={styles.meta}>
          {getCategory(place.category).label} · {place.town}
        </span>
        <h3 className={styles.name}>{place.name}</h3>
        <span className={styles.short}>{place.short}</span>
      </span>
      <span className={styles.chevron}>
        <Icon name="chevron" />
      </span>
    </Link>
  )
}
