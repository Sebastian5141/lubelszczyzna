import { Link, Outlet, useLocation } from 'react-router'
import { Icon } from './Icon'
import styles from './Layout.module.css'
import ThemeToggle from './ThemeToggle'

/** Which screen is shown – decides the navigation and the footer. */
function useScreen(): 'home' | 'map' | 'place' | 'other' {
  const { pathname } = useLocation()
  if (pathname === '/') return 'home'
  if (/^\/(mapa|trasa)(\/|$)/.test(pathname)) return 'map'
  if (pathname.startsWith('/miejsce/')) return 'place'
  return 'other'
}

export default function Layout() {
  const screen = useScreen()
  const onMap = screen === 'map'

  return (
    <div className={styles.shell} data-screen={screen}>
      <a href="#tresc" className={styles.skip}>
        Przejdź do treści
      </a>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link to="/" className={styles.brand}>
            Lubelskie
          </Link>
          <nav aria-label="Nawigacja główna" className={styles.topNav}>
            <Link
              to="/"
              className={styles.topLink}
              aria-current={screen === 'home' ? 'page' : undefined}
            >
              Odkrywaj
            </Link>
            <Link to="/mapa" className={styles.topLink} aria-current={onMap ? 'page' : undefined}>
              Mapa i trasa
            </Link>
            <ThemeToggle />
          </nav>
        </div>
      </header>

      <main id="tresc" className={styles.main} tabIndex={-1}>
        <Outlet />
      </main>

      {!onMap && (
        <footer className={styles.footer}>
          <div className={styles.footerInner}>
            <p>
              Projekt na konkurs Chopin IT. Teksty powstały na podstawie źródeł podanych przy każdej
              ciekawostce.
            </p>
            <p>
              Zdjęcia: Wikimedia Commons (autor i licencja przy każdym zdjęciu). Mapy i trasy:
              Google.
            </p>
          </div>
        </footer>
      )}

      {screen !== 'place' && <TabBar />}
    </div>
  )
}

/** Bottom navigation on phones. */
function TabBar() {
  const { pathname } = useLocation()
  // Keep the chosen place when switching between the map and the route tab.
  const placeId = /^\/(?:mapa|trasa)\/([a-z0-9-]+)$/.exec(pathname)?.[1]
  const suffix = placeId ? `/${placeId}` : ''
  const tabs = [
    { to: '/', label: 'Odkrywaj', icon: 'compass', active: pathname === '/' },
    { to: `/mapa${suffix}`, label: 'Mapa', icon: 'map', active: pathname.startsWith('/mapa') },
    {
      to: `/trasa${suffix}`,
      label: 'Trasa',
      icon: 'route',
      active: pathname.startsWith('/trasa'),
    },
  ] as const
  return (
    <nav aria-label="Zakładki" className={styles.tabBar}>
      {tabs.map((tab) => (
        <Link
          key={tab.to}
          to={tab.to}
          className={styles.tab}
          aria-current={tab.active ? 'page' : undefined}
        >
          <Icon name={tab.icon} size={24} />
          {tab.label}
        </Link>
      ))}
    </nav>
  )
}
