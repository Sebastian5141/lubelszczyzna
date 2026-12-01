import { describe, expect, it } from 'vitest'
import type { Place } from '../data/schema'
import { EMPTY_FILTERS, filterPlaces, listCounties, pluralPlaces } from './filterPlaces'

function place(partial: Partial<Place>): Place {
  return {
    id: 'x',
    name: 'X',
    category: 'zabytki',
    town: 'T',
    county: 'powiat lubelski',
    lat: 51,
    lng: 22.5,
    coordsApprox: false,
    short: 'Opis miejsca do testów.',
    facts: [],
    verified: true,
    ...partial,
  }
}

const places = [
  place({
    id: 'rynek',
    name: 'Rynek Wielki',
    town: 'Zamość',
    county: 'Zamość',
    category: 'zabytki',
  }),
  place({
    id: 'zamek',
    name: 'Zamek w Janowcu',
    town: 'Janowiec',
    county: 'powiat puławski',
    category: 'zamki-palace',
  }),
  place({
    id: 'szum',
    name: 'Rezerwat Szum',
    town: 'Zwierzyniec',
    county: 'powiat zamojski',
    category: 'przyroda',
    short: 'Wodospady na Sopocie.',
  }),
]

describe('filterPlaces', () => {
  it('returns everything without filters', () => {
    expect(filterPlaces(places, EMPTY_FILTERS)).toHaveLength(3)
  })

  it('finds places without Polish characters', () => {
    expect(filterPlaces(places, { ...EMPTY_FILTERS, query: 'zamosc' }).map((p) => p.id)).toEqual([
      'rynek',
    ])
  })

  it('searches in the description and requires all words', () => {
    expect(
      filterPlaces(places, { ...EMPTY_FILTERS, query: 'wodospady sopocie' }).map((p) => p.id),
    ).toEqual(['szum'])
    expect(filterPlaces(places, { ...EMPTY_FILTERS, query: 'wodospady janowiec' })).toEqual([])
  })

  it('filters by categories and county', () => {
    expect(
      filterPlaces(places, { ...EMPTY_FILTERS, categories: ['przyroda', 'zabytki'] }),
    ).toHaveLength(2)
    expect(
      filterPlaces(places, { ...EMPTY_FILTERS, county: 'powiat puławski' }).map((p) => p.id),
    ).toEqual(['zamek'])
  })
})

describe('listCounties', () => {
  it('returns sorted unique counties', () => {
    expect(listCounties([...places, places[0]!])).toEqual([
      'powiat puławski',
      'powiat zamojski',
      'Zamość',
    ])
  })
})

describe('pluralPlaces', () => {
  it.each([
    [1, '1 miejsce'],
    [2, '2 miejsca'],
    [5, '5 miejsc'],
    [12, '12 miejsc'],
    [22, '22 miejsca'],
    [78, '78 miejsc'],
  ])('%i → %s', (n, text) => {
    expect(pluralPlaces(n)).toBe(text)
  })
})
