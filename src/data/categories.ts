import type { CategoryId } from './categoryIds'

export interface CategoryInfo {
  id: CategoryId
  label: string
  /** Trail-blaze / pin colour. */
  color: string
}

/** Colours chosen like trail marks: distinct, earthy, readable on paper and at night. */
export const CATEGORIES: readonly CategoryInfo[] = [
  { id: 'zabytki', label: 'Zabytki', color: '#b4532a' },
  { id: 'zamki-palace', label: 'Zamki i pałace', color: '#8a4f7d' },
  { id: 'cmentarze', label: 'Cmentarze', color: '#5b6470' },
  { id: 'sakralne', label: 'Miejsca sakralne', color: '#b8860b' },
  { id: 'muzea', label: 'Muzea', color: '#2f6f9f' },
  { id: 'przyroda', label: 'Przyroda', color: '#3f7f3a' },
  { id: 'pamiec', label: 'Miejsca pamięci', color: '#9b2c2c' },
  { id: 'ukryte', label: 'Ukryte i odkryte', color: '#1f7a73' },
]

const byId = new Map(CATEGORIES.map((c) => [c.id, c]))

export function getCategory(id: CategoryId): CategoryInfo {
  const category = byId.get(id)
  if (!category) throw new Error(`Nieznana kategoria: ${id}`)
  return category
}
