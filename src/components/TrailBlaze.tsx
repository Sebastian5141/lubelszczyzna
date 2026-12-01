import styles from './TrailBlaze.module.css'

/**
 * Signature detail: a PTTK-style trail marker (white – colour – white), the same mark
 * painted on trees along Polish hiking trails. Each category has its own colour.
 */
export default function TrailBlaze({ color, size = 'sm' }: { color: string; size?: 'sm' | 'md' }) {
  return (
    <span
      className={size === 'md' ? `${styles.blaze} ${styles.md}` : styles.blaze}
      style={{ '--cat': color } as React.CSSProperties}
      aria-hidden="true"
    />
  )
}
