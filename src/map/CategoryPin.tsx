import { getCategory } from '../data/categories'
import type { CategoryId } from '../data/schema'
import styles from './CategoryPin.module.css'

/** Pin drawn in the category colour (used as AdvancedMarker content). */
export default function CategoryPin({
  category,
  active,
}: {
  category: CategoryId
  active?: boolean
}) {
  const { color } = getCategory(category)
  return (
    <svg
      className={active ? `${styles.pin} ${styles.active}` : styles.pin}
      viewBox="0 0 24 32"
      aria-hidden="true"
    >
      <path
        d="M12 0C5.4 0 0 5.3 0 11.9 0 20.8 12 32 12 32s12-11.2 12-20.1C24 5.3 18.6 0 12 0Z"
        fill={color}
        stroke="#fff"
        strokeWidth="1.5"
      />
      <circle cx="12" cy="12" r="4.5" fill="#fff" />
    </svg>
  )
}
