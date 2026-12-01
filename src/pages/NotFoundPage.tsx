import { Link } from 'react-router'
import styles from './NotFoundPage.module.css'

export default function NotFoundPage() {
  return (
    <section className={styles.page}>
      <title>Nie ma takiej strony – Odkryj Lubelskie</title>
      <span className="eyebrow">Błąd 404</span>
      <h1 className={styles.title}>Nie ma takiej strony</h1>
      <p>Ten adres nie prowadzi do żadnego miejsca w aplikacji.</p>
      <Link to="/" className="cta">
        Wróć na stronę główną
      </Link>
    </section>
  )
}
