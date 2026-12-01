import { getCategory } from '../data/categories'
import type { CategoryId } from '../data/categoryIds'
import styles from './CategoryBadge.module.css'
import TrailBlaze from './TrailBlaze'

export default function CategoryBadge({ category }: { category: CategoryId }) {
  const info = getCategory(category)
  return (
    <span className={styles.badge}>
      <TrailBlaze color={info.color} />
      {info.label}
    </span>
  )
}
