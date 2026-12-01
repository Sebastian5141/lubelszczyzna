import type { CategoryId } from './schema'

export interface CategoryInfo {
  id: CategoryId
  label: string
  /** Pin / badge colour. */
  color: string
}

export const CATEGORIES: readonly CategoryInfo[] = [
  { id: 'zabytki', label: 'Zabytki', color: '#b5582c' },
  { id: 'zamki-palace', label: 'Zamki i pałace', color: '#8a3b8f' },
  { id: 'cmentarze', label: 'Cmentarze', color: '#5b6470' },
  { id: 'sakralne', label: 'Miejsca sakralne', color: '#c4921d' },
  { id: 'muzea', label: 'Muzea', color: '#1f6fae' },
  { id: 'przyroda', label: 'Przyroda', color: '#2f7d3b' },
  { id: 'pamiec', label: 'Miejsca pamięci', color: '#a32a2a' },
  { id: 'ukryte', label: 'Ukryte i odkryte', color: '#0f7f7a' },
]

const byId = new Map(CATEGORIES.map((c) => [c.id, c]))

export function getCategory(id: CategoryId): CategoryInfo {
  const category = byId.get(id)
  if (!category) throw new Error(`Nieznana kategoria: ${id}`)
  return category
}
