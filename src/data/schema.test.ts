import { describe, expect, it } from 'vitest'
import raw from './places.json'
import { CATEGORY_IDS, placeSchema, placesSchema } from './schema'

const validPlace = {
  id: 'zamosc-rynek-wielki',
  name: 'Rynek Wielki w Zamościu',
  category: 'zabytki',
  town: 'Zamość',
  county: 'Zamość (miasto na prawach powiatu)',
  lat: 50.7169,
  lng: 23.2522,
  coordsApprox: false,
  short: 'Renesansowy rynek idealnego miasta zaprojektowanego przez Bernarda Morando.',
  facts: [
    { text: 'Pierwsza ciekawostka o miejscu.', source: 'https://pl.wikipedia.org/wiki/A' },
    { text: 'Druga ciekawostka o miejscu.', source: 'https://pl.wikipedia.org/wiki/B' },
    { text: 'Trzecia ciekawostka o miejscu.', source: 'https://pl.wikipedia.org/wiki/C' },
  ],
  verified: true,
}

describe('placeSchema', () => {
  it('accepts a correct place', () => {
    expect(placeSchema.safeParse(validPlace).success).toBe(true)
  })

  it('rejects coordinates outside the voivodeship', () => {
    expect(placeSchema.safeParse({ ...validPlace, lat: 52.23, lng: 21.01 }).success).toBe(false) // Warszawa
  })

  it('rejects a fact without a source link', () => {
    const facts = [...validPlace.facts.slice(0, 2), { text: 'Ciekawostka bez źródła.', source: '' }]
    expect(placeSchema.safeParse({ ...validPlace, facts }).success).toBe(false)
  })

  it('requires 3 to 5 facts', () => {
    expect(
      placeSchema.safeParse({ ...validPlace, facts: validPlace.facts.slice(0, 2) }).success,
    ).toBe(false)
  })

  it('rejects unknown categories and bad ids', () => {
    expect(placeSchema.safeParse({ ...validPlace, category: 'plaże' }).success).toBe(false)
    expect(placeSchema.safeParse({ ...validPlace, id: 'Zamość Rynek' }).success).toBe(false)
  })

  it('rejects duplicated ids', () => {
    expect(placesSchema.safeParse([validPlace, validPlace]).success).toBe(false)
  })
})

describe('places.json', () => {
  const result = placesSchema.safeParse(raw)

  it('passes the schema', () => {
    expect(result.error?.issues ?? []).toEqual([])
  })

  it('covers every category and meets the minimum counts', () => {
    const places = result.data ?? []
    expect(places.length).toBeGreaterThanOrEqual(60)
    for (const category of CATEGORY_IDS) {
      expect(places.some((p) => p.category === category)).toBe(true)
    }
    expect(places.filter((p) => p.category === 'cmentarze').length).toBeGreaterThanOrEqual(6)
    expect(places.filter((p) => p.category === 'ukryte').length).toBeGreaterThanOrEqual(6)
  })
})
