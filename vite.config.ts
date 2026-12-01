/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig, type Plugin } from 'vite'

const PLACES_FILE = fileURLToPath(new URL('./src/data/places.json', import.meta.url))
const SUMMARY_ID = 'virtual:places-summary'
const DETAILS_ID = 'virtual:places-details'
const DAILY_ID = 'virtual:daily-facts'
const DAILY_MAX_LENGTH = 200
const DETAIL_FIELDS = ['facts', 'tips', 'gallery', 'verified'] as const

/**
 * src/data/places.json stays the single source of truth. This plugin splits it into
 *  - a small summary (list, map, search) loaded with the home page,
 *  - details (facts, gallery) loaded only together with the place page,
 *  - one short fact (with its source) per place for the "Ciekawostka dnia" card.
 */
function placesData(): Plugin {
  return {
    name: 'places-data',
    resolveId(id) {
      return [SUMMARY_ID, DETAILS_ID, DAILY_ID].includes(id) ? `\0${id}` : undefined
    },
    load(id) {
      if (![SUMMARY_ID, DETAILS_ID, DAILY_ID].some((v) => id === `\0${v}`)) return undefined
      this.addWatchFile(PLACES_FILE)
      const places = JSON.parse(readFileSync(PLACES_FILE, 'utf8')) as Record<string, unknown>[]
      if (id === `\0${DAILY_ID}`) {
        const daily = places.map((place) => {
          const facts = place.facts as { text: string; source: string }[]
          // The first fact that fits on the card, otherwise the shortest one.
          const fact =
            facts.find((f) => f.text.length <= DAILY_MAX_LENGTH) ??
            [...facts].sort((a, b) => a.text.length - b.text.length)[0]
          return { id: place.id, name: place.name, ...fact }
        })
        return `export default ${JSON.stringify(daily)}`
      }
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

/** Must match FEATURED_PLACE_ID in src/pages/HomePage.tsx. */
const FEATURED_PLACE_ID = 'kazimierz-dolny-rynek'
const COMMONS_THUMB = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/'

/**
 * The main photo is the largest element of every place page and of the home page on phones
 * ("Polecamy" card). A tiny inline script starts downloading it right away, before the app's
 * JavaScript runs. To keep index.html small, Commons thumbnails are stored as short paths like
 * "3/32/Name.jpg".
 */
function photoPreload(): Plugin {
  return {
    name: 'photo-preload',
    transformIndexHtml(html) {
      const places = JSON.parse(readFileSync(PLACES_FILE, 'utf8')) as {
        id: string
        photo?: { thumbUrl?: string }
      }[]
      const short: Record<string, string> = {}
      for (const p of places) {
        const url = p.photo?.thumbUrl?.split('?')[0]
        if (!url) continue
        const m = url.startsWith(COMMONS_THUMB)
          ? /^(.+)\/\d+px-[^/]+$/.exec(url.slice(COMMONS_THUMB.length))
          : null
        short[p.id] = m?.[1] ?? url
      }
      const map = JSON.stringify(short)
      const script = `<script>(function(m,h){var p=location.pathname,home=p==='/',id=home?h:(p.match(/^\\/miejsce\\/([a-z0-9-]+)$/)||[])[1],s=id&&m[id];if(!s)return;function u(w){if(/^https:/.test(s))return s;var n=s.split('/').pop();return '${COMMONS_THUMB}'+s+'/'+w+'px-'+n}(home?[[500,'(max-width: 899px)']]:[[500,'(max-width: 699px)'],[960,'(min-width: 700px)']]).forEach(function(x){var l=document.createElement('link');l.rel='preload';l.as='image';l.href=u(x[0]);l.media=x[1];l.fetchPriority='high';document.head.appendChild(l)})})(${map},${JSON.stringify(FEATURED_PLACE_ID)})</script>`
      return html.replace('</head>', `    ${script}\n  </head>`)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), placesData(), siteUrl(), photoPreload()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    // Tests never talk to Google, even if .env.local contains a real key.
    env: { VITE_GOOGLE_MAPS_API_KEY: '', VITE_GOOGLE_MAP_ID: '' },
    css: { modules: { classNameStrategy: 'non-scoped' } },
  },
})
