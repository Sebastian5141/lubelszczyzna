import { Link, Outlet } from 'react-router'
import styles from './Layout.module.css'

export default function Layout() {
  return (
    <div className={styles.shell}>
      <a href="#tresc" className={styles.skip}>
        Przejdź do treści
      </a>
      <header className={styles.header}>
        <Link to="/" className={styles.brand}>
          Odkryj Lubelskie
        </Link>
      </header>
      <main id="tresc" className={styles.main} tabIndex={-1}>
        <Outlet />
      </main>
      <footer className={styles.footer}>
        Projekt na konkurs Chopin IT. Teksty na podstawie podanych źródeł, zdjęcia z Wikimedia
        Commons (autorzy i licencje przy zdjęciach), mapy i trasy © Google.
      </footer>
    </div>
  )
}
