import type { CategoryId } from './categoryIds'

export interface CategoryInfo {
  id: CategoryId
  label: string
  /** Tile background behind the icon: sand for built places, sage for nature. */
  tile: 'sand' | 'sage'
  /** Line icon (24×24, drawn with a stroke). */
  icon: string
}

export const CATEGORIES: readonly CategoryInfo[] = [
  { id: 'zabytki', label: 'Zabytki', tile: 'sand', icon: 'M4 20V10l8-6 8 6v10M9 20v-6h6v6' },
  {
    id: 'zamki-palace',
    label: 'Zamki i pałace',
    tile: 'sand',
    icon: 'M3 20h18M5 20V8h3v3h3V8h2v3h3V8h3v12',
  },
  {
    id: 'cmentarze',
    label: 'Cmentarze',
    tile: 'sand',
    icon: 'M7 20v-9a5 5 0 0 1 10 0v9M4 20h16M12 9v6M9.5 11.5h5',
  },
  {
    id: 'sakralne',
    label: 'Miejsca sakralne',
    tile: 'sand',
    icon: 'M12 2v4M10 4h4M6 20v-9l6-5 6 5v9M4 20h16M10 20v-4a2 2 0 0 1 4 0v4',
  },
  {
    id: 'muzea',
    label: 'Muzea',
    tile: 'sand',
    icon: 'M3 9l9-5 9 5M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18',
  },
  { id: 'przyroda', label: 'Przyroda', tile: 'sage', icon: 'M12 3l6 9h-3l4 6H5l4-6H6zM12 18v3' },
  {
    id: 'pamiec',
    label: 'Miejsca pamięci',
    tile: 'sand',
    icon: 'M12 3c2 2.5 3 4 3 5.5a3 3 0 0 1-6 0C9 7 10 5.5 12 3zM9 13h6v7H9zM6 20h12',
  },
  {
    id: 'ukryte',
    label: 'Ukryte i odkryte',
    tile: 'sage',
    icon: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5',
  },
]

const byId = new Map(CATEGORIES.map((c) => [c.id, c]))

export function getCategory(id: CategoryId): CategoryInfo {
  const category = byId.get(id)
  if (!category) throw new Error(`Nieznana kategoria: ${id}`)
  return category
}
