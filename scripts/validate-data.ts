/**
 * Checks src/data/places.json: schema, unique ids, coordinates inside the
 * voivodeship and a source link for every fact. Run with `npm run validate-data`.
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { CATEGORY_IDS, placesSchema } from '../src/data/schema.ts'

const file = fileURLToPath(new URL('../src/data/places.json', import.meta.url))
const raw: unknown = JSON.parse(readFileSync(file, 'utf8'))
const result = placesSchema.safeParse(raw)

if (!result.success) {
  console.error('❌ Dane nie przeszły walidacji:\n')
  for (const issue of result.error.issues) {
    const where = issue.path.join('.')
    const index = typeof issue.path[0] === 'number' ? issue.path[0] : undefined
    const id =
      index !== undefined && Array.isArray(raw)
        ? (raw[index] as { id?: string } | undefined)?.id
        : undefined
    console.error(`  • [${id ?? '?'}] ${where}: ${issue.message}`)
  }
  process.exit(1)
}

const places = result.data
const counts = Object.fromEntries(CATEGORY_IDS.map((c) => [c, 0])) as Record<string, number>
for (const p of places) counts[p.category] = (counts[p.category] ?? 0) + 1

const unverified = places.filter((p) => !p.verified).map((p) => p.id)
const approx = places.filter((p) => p.coordsApprox).length
const facts = places.reduce((sum, p) => sum + p.facts.length, 0)
const withPhoto = places.filter((p) => p.photo).length

console.log(`✅ ${places.length} miejsc, ${facts} ciekawostek (każda ze źródłem).`)
console.log(
  '   Kategorie:',
  Object.entries(counts)
    .map(([c, n]) => `${c}: ${n}`)
    .join(', '),
)
console.log(`   Ze zdjęciem: ${withPhoto}, współrzędne przybliżone: ${approx}`)
if (unverified.length) console.log(`   ⚠️  Niezweryfikowane: ${unverified.join(', ')}`)
