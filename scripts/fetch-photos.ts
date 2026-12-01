/**
 * Downloads photo metadata from Wikimedia Commons and stores it in src/data/places.json.
 *
 *  - main photo: the file listed in scripts/photo-sources.json (Wikidata image or article image),
 *    files listed there under `exclude` are never used (e.g. perpetrator photos at memorial sites),
 *  - gallery: up to 6 photos used in the place's Wikipedia article.
 *
 * For every file we save a thumbnail URL, size, author, licence and the Commons page link.
 * Files without a free licence, logos, coats of arms, maps and icons are skipped.
 *
 * Run: npm run fetch-photos
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import type { Photo, Place } from '../src/data/schema.ts'
import { placesSchema } from '../src/data/schema.ts'

const PLACES_FILE = fileURLToPath(new URL('../src/data/places.json', import.meta.url))
const SOURCES_FILE = fileURLToPath(new URL('./photo-sources.json', import.meta.url))
const USER_AGENT =
  'OdkryjLubelskie/1.0 (school project; https://github.com/Sebastian5141/lubelszczyzna)'
const THUMB_WIDTH = 960
const GALLERY_MAX = 6

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

interface ImageInfo {
  url: string
  thumburl?: string
  width?: number
  height?: number
  thumbwidth?: number
  thumbheight?: number
  descriptionurl: string
  user?: string
  extmetadata?: Record<string, { value?: unknown } | undefined>
}

interface ApiPage {
  title: string
  images?: { title: string }[]
  imageinfo?: ImageInfo[]
}

interface ApiResponse {
  query?: { pages?: ApiPage[]; normalized?: { from: string; to: string }[] }
}

async function api(host: string, params: Record<string, string>): Promise<ApiResponse> {
  const url = `https://${host}/w/api.php?${new URLSearchParams({ ...params, format: 'json', formatversion: '2' })}`
  for (let attempt = 0; attempt < 6; attempt++) {
    await sleep(800)
    try {
      const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } })
      if (res.status === 429 || res.status >= 500) {
        await sleep(4000 * (attempt + 1))
        continue
      }
      return (await res.json()) as ApiResponse
    } catch {
      await sleep(3000 * (attempt + 1))
    }
  }
  throw new Error(`Request failed: ${url}`)
}

const SKIP =
  /(logo|herb|coat[_ ]of[_ ]arms|flag|flaga|map[a_ .]|mapa|location|locator|plan[_ ]|icon|ikona|svg|commons-logo|pictogram|signature|podpis|POL_|_COA|tablica|medal|BAR\.png|ribbon|order)/i

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

/** Readable author name; Commons often stores boilerplate instead of a plain name. */
function cleanAuthor(artist: string, uploader: string | undefined): string {
  let name = artist
  const created = /created and uploaded by User:(\S+)/i.exec(name)
  const assumed = /No machine-readable author provided\.\s*(.+?)\s+assumed/i.exec(name)
  if (created?.[1]) name = created[1]
  else if (assumed?.[1]) name = assumed[1]
  name = name
    .replace(/^Original uploader was\s+/i, '')
    .replace(/\s+at\s+\w+\.wikipedia.*$/i, '')
    .replace(/^myself\s*\(User:([^)]+)\)$/i, '$1')
    .replace(/^User:/i, '')
    .trim()
  if (/unknown|nieznany|anonymous/i.test(name)) return 'autor nieznany'
  if (!name) name = uploader ?? 'autor nieznany'
  return name.length > 80 ? `${name.slice(0, 77)}…` : name
}

/**
 * At memorial sites we show today's monuments, not wartime photos of perpetrators or camp
 * aerial reconnaissance pictures.
 */
const MEMORIAL_SKIP =
  /(Bundesarchiv|\bSS\b|SS-|Stangl|Reichleitner|Globocnik|guards|staff|wachttoren|gevangenen|aerial photo\b|aerial photo \(|transportow)/i

/** Files used in a Wikipedia article (photos only). */
async function articleImages(title: string): Promise<string[]> {
  const data = await api('pl.wikipedia.org', {
    action: 'query',
    titles: title,
    prop: 'images',
    imlimit: '100',
    redirects: '1',
  })
  const images = data.query?.pages?.[0]?.images ?? []
  return images
    .map((i) => i.title.replace(/^(Plik|File):/, ''))
    .filter((f) => /\.(jpe?g|webp)$/i.test(f) && !SKIP.test(f)) // PNG files are almost always maps or diagrams
}

/** Commons metadata for up to 50 files at once. */
interface CommonsPhoto {
  photo: Photo
  /** Year the photo was taken (from Commons metadata), if known. */
  year: number | undefined
}

function takenYear(value: unknown): number | undefined {
  const match = /\b(1[89]\d\d|20\d\d)\b/.exec(stripHtml(String(value ?? '')))
  return match ? Number(match[1]) : undefined
}

async function commonsInfo(files: string[]): Promise<Map<string, CommonsPhoto>> {
  const result = new Map<string, CommonsPhoto>()
  for (let i = 0; i < files.length; i += 50) {
    const chunk = files.slice(i, i + 50)
    const data = await api('commons.wikimedia.org', {
      action: 'query',
      titles: chunk.map((f) => `File:${f}`).join('|'),
      prop: 'imageinfo',
      iiprop: 'url|size|extmetadata|user',
      iiurlwidth: String(THUMB_WIDTH),
      redirects: '1',
    })
    const normalized = new Map<string, string>()
    for (const n of data.query?.normalized ?? []) normalized.set(n.to, n.from)
    for (const page of data.query?.pages ?? []) {
      const info = page.imageinfo?.[0]
      if (!info) continue
      const meta = info.extmetadata ?? {}
      const licenseValue = meta.LicenseShortName?.value
      const license = typeof licenseValue === 'string' ? licenseValue : undefined
      const nonFree = meta.NonFree?.value
      if (!license || nonFree === 'true' || /fair use/i.test(license)) continue
      const file = page.title.replace(/^File:/, '')
      const author = cleanAuthor(stripHtml(String(meta.Artist?.value ?? '')), info.user)
      const width = info.thumbwidth ?? info.width
      const height = info.thumbheight ?? info.height
      const photo: Photo = {
        file,
        thumbUrl: info.thumburl ?? info.url,
        width,
        height,
        author,
        license: stripHtml(license),
        ...(meta.LicenseUrl?.value
          ? { licenseUrl: String(meta.LicenseUrl.value).replace(/^http:/, 'https:') }
          : {}),
        pageUrl: info.descriptionurl,
      }
      const entry = { photo, year: takenYear(meta.DateTimeOriginal?.value) }
      result.set(file, entry)
      const original = normalized.get(page.title)
      if (original) result.set(original.replace(/^File:/, ''), entry)
    }
  }
  return result
}

const normalize = (f: string) => f.replace(/_/g, ' ')

async function main() {
  const places: Place[] = placesSchema.parse(JSON.parse(readFileSync(PLACES_FILE, 'utf8')))
  const sources: Record<string, { article: string; main: string | null; exclude?: string[] }> =
    JSON.parse(readFileSync(SOURCES_FILE, 'utf8'))

  const wanted = new Map<string, string[]>()
  for (const place of places) {
    const source = sources[place.id]
    if (!source) continue
    const files = await articleImages(source.article)
    const main = source.main ? normalize(source.main) : undefined
    const excluded = new Set((source.exclude ?? []).map(normalize))
    const ordered = [...new Set([...(main ? [main] : []), ...files.map(normalize)])].filter(
      (f) => !excluded.has(f) && !(place.category === 'pamiec' && MEMORIAL_SKIP.test(f)),
    )
    wanted.set(place.id, ordered)
    process.stdout.write('.')
  }
  console.log()

  const allFiles = [...new Set([...wanted.values()].flat())]
  const info = await commonsInfo(allFiles)

  let withPhoto = 0
  for (const place of places) {
    const photos = (wanted.get(place.id) ?? [])
      .map((f) => info.get(f))
      .filter((p): p is CommonsPhoto => !!p)
      // Memorial sites: only present-day photos (taken 1990 or later), no wartime pictures.
      .filter((p) => place.category !== 'pamiec' || (p.year !== undefined && p.year >= 1990))
      .map((p) => p.photo)
    const unique = [...new Map(photos.map((p) => [p.file, p])).values()]
    // The chosen main file wins; otherwise prefer a landscape photo.
    const chosen = sources[place.id]?.main
    const main =
      unique.find((p) => chosen && normalize(p.file) === normalize(chosen)) ??
      unique.find((p) => (p.width ?? 1) >= (p.height ?? 1)) ??
      unique[0]
    delete place.photo
    delete place.gallery
    if (main) {
      place.photo = main
      withPhoto++
    }
    const gallery = unique.slice(0, GALLERY_MAX)
    if (gallery.length >= 2) place.gallery = gallery
  }

  placesSchema.parse(places)
  writeFileSync(PLACES_FILE, `${JSON.stringify(places, null, 2)}\n`)
  console.log(`Zapisano zdjęcia: ${withPhoto}/${places.length} miejsc ma zdjęcie główne.`)
}

main().catch((error: unknown) => {
  console.error(error)
  process.exit(1)
})
