import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import NotFoundPage from './pages/NotFoundPage'
import PlacePage from './pages/PlacePage'

// The map screen (with the route planner) is a separate file, loaded when it is opened.
const MapPage = lazy(() => import('./pages/MapPage'))

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="miejsce/:id" element={<PlacePage />} />
        <Route path="mapa/:id?" element={<MapScreen mode="mapa" />} />
        <Route path="trasa/:id?" element={<MapScreen mode="trasa" />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

function MapScreen({ mode }: { mode: 'mapa' | 'trasa' }) {
  return (
    <Suspense
      fallback={
        <p role="status" className="visually-hidden">
          Wczytuję mapę…
        </p>
      }
    >
      <MapPage mode={mode} />
    </Suspense>
  )
}
