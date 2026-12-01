import { Link, Outlet } from 'react-router'
import styles from './Layout.module.css'

export default function Layout() {
  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <Link to="/" className={styles.brand}>
          Odkryj Lubelskie
        </Link>
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
      <footer className={styles.footer}>
        Projekt na konkurs Chopin IT. Zdjęcia: Wikimedia Commons (autorzy i licencje przy
        zdjęciach).
      </footer>
    </div>
  )
}
