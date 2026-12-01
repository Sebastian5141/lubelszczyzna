import styles from './PlaceDot.module.css'

/** Map pin from the design: a forest-green dot, the chosen place larger and in terracotta. */
export default function PlaceDot({ active }: { active?: boolean }) {
  return (
    <span className={styles.hit}>
      <span className={active ? `${styles.dot} ${styles.active}` : styles.dot} />
    </span>
  )
}
