/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig, type Plugin } from 'vite'

const PLACES_FILE = fileURLToPath(new URL('./src/data/places.json', import.meta.url))
const SUMMARY_ID = 'virtual:places-summary'
const DETAILS_ID = 'virtual:places-details'
const DETAIL_FIELDS = ['facts', 'tips', 'gallery', 'verified'] as const

/**
 * src/data/places.json stays the single source of truth. This plugin splits it into
 *  - a small summary (list, map, search) loaded with the home page,
 *  - details (facts, gallery) loaded only together with the place page.
 */
function placesData(): Plugin {
  return {
    name: 'places-data',
    resolveId(id) {
      return id === SUMMARY_ID || id === DETAILS_ID ? `\0${id}` : undefined
    },
    load(id) {
      if (id !== `\0${SUMMARY_ID}` && id !== `\0${DETAILS_ID}`) return undefined
      this.addWatchFile(PLACES_FILE)
      const places = JSON.parse(readFileSync(PLACES_FILE, 'utf8')) as Record<string, unknown>[]
      if (id === `\0${SUMMARY_ID}`) {
        const summary = places.map((place) => {
          const copy = { ...place }
          for (const field of DETAIL_FIELDS) delete copy[field]
          return copy
        })
        return `export default ${JSON.stringify(summary)}`
      }
      const details = Object.fromEntries(
        places.map((place) => [
          place.id,
          Object.fromEntries(DETAIL_FIELDS.filter((f) => f in place).map((f) => [f, place[f]])),
        ]),
      )
      return `export default ${JSON.stringify(details)}`
    },
  }
}

/**
 * Open Graph images need an absolute URL. Netlify provides the site address in the URL
 * variable during the build; locally the link stays relative.
 */
function siteUrl(): Plugin {
  const url = (process.env.URL ?? process.env.VITE_SITE_URL ?? '').replace(/\/$/, '')
  return {
    name: 'site-url',
    transformIndexHtml: (html) => html.replaceAll('__SITE_URL__', url),
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), placesData(), siteUrl()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    // Tests never talk to Google, even if .env.local contains a real key.
    env: { VITE_GOOGLE_MAPS_API_KEY: '', VITE_GOOGLE_MAP_ID: '' },
    css: { modules: { classNameStrategy: 'non-scoped' } },
  },
})
