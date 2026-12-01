import { getCategory } from '../data/categories'
import type { CategoryId } from '../data/schema'
import styles from './CategoryBadge.module.css'

export default function CategoryBadge({ category }: { category: CategoryId }) {
  const info = getCategory(category)
  return (
    <span className={styles.badge} style={{ '--cat': info.color } as React.CSSProperties}>
      {info.label}
    </span>
  )
}
