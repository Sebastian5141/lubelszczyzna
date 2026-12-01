import { Link, Outlet } from 'react-router'
import styles from './Layout.module.css'
import ThemeToggle from './ThemeToggle'

export default function Layout() {
  return (
    <div className={styles.shell}>
      <a href="#tresc" className={styles.skip}>
        Przejdź do treści
      </a>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link to="/" className={styles.brand}>
            <svg viewBox="0 0 24 32" width="18" height="24" aria-hidden="true">
              <path
                fill="currentColor"
                d="M12 0C5.4 0 0 5.3 0 11.9 0 20.8 12 32 12 32s12-11.2 12-20.1C24 5.3 18.6 0 12 0Zm0 16.5a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9Z"
              />
            </svg>
            Odkryj Lubelskie
          </Link>
          <ThemeToggle />
        </div>
      </header>
      <main id="tresc" className={styles.main} tabIndex={-1}>
        <Outlet />
      </main>
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <p>
            Projekt na konkurs Chopin IT. Teksty powstały na podstawie źródeł podanych przy każdej
            ciekawostce.
          </p>
          <p>
            Zdjęcia: Wikimedia Commons (autor i licencja przy każdym zdjęciu). Mapy i trasy: Google.
          </p>
        </div>
      </footer>
    </div>
  )
}
