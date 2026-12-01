import { useMemo } from 'react'
import { Link } from 'react-router'
import facts from 'virtual:daily-facts'
import { pickDailyFact } from '../lib/dailyFact'
import styles from './DailyFact.module.css'

function sourceLabel(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

/** "Ciekawostka dnia": one sourced fact per day, with a link to its place. */
export default function DailyFact({ className }: { className?: string }) {
  const fact = useMemo(() => pickDailyFact(facts, new Date()), [])
  if (!fact) return null
  return (
    <section
      className={className ? `${styles.card} ${className}` : styles.card}
      aria-labelledby="ciekawostka-dnia"
    >
      <svg
        className={styles.arches}
        viewBox="0 0 400 260"
        preserveAspectRatio="xMidYMin slice"
        aria-hidden="true"
      >
        <path d="M30 260V150a40 40 0 0 1 80 0v110M130 260V150a40 40 0 0 1 80 0v110M230 260V150a40 40 0 0 1 80 0v110M330 260V150a40 40 0 0 1 80 0v110M0 260h400M14 80h372" />
      </svg>
      <h2 id="ciekawostka-dnia" className={styles.label}>
        Ciekawostka dnia
      </h2>
      <p className={styles.text}>{fact.text}</p>
      <p className={styles.links}>
        <Link to={`/miejsce/${fact.id}`} className={styles.place}>
          {fact.name} →
        </Link>
        <a href={fact.source} target="_blank" rel="noreferrer" className={styles.source}>
          źródło: {sourceLabel(fact.source)}
        </a>
      </p>
    </section>
  )
}
