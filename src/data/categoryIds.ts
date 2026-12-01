/** Category ids (kept separate from the zod schema so the app does not ship zod). */
export const CATEGORY_IDS = [
  'zabytki',
  'zamki-palace',
  'cmentarze',
  'sakralne',
  'muzea',
  'przyroda',
  'pamiec',
  'ukryte',
] as const

export type CategoryId = (typeof CATEGORY_IDS)[number]
