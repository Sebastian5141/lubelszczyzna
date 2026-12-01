import { z } from 'zod'
import { CATEGORY_IDS, type CategoryId } from './categoryIds.ts'

export { CATEGORY_IDS, type CategoryId }

/** Rough bounding box of the Lublin Voivodeship. */
export const REGION_BOUNDS = { minLat: 50.25, maxLat: 52.3, minLng: 21.6, maxLng: 24.15 } as const

const httpsUrl = z.url({ protocol: /^https$/ })

export const photoSchema = z.object({
  /** File name on Wikimedia Commons, without the "File:" prefix. */
  file: z.string().min(1),
  /** Ready-to-use thumbnail URL (filled in by scripts/fetch-photos.ts). */
  thumbUrl: httpsUrl.optional(),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  author: z.string().min(1),
  license: z.string().min(1),
  licenseUrl: httpsUrl.optional(),
  pageUrl: httpsUrl,
})

export const factSchema = z.object({
  text: z.string().min(10),
  source: httpsUrl,
})

export const placeSchema = z.object({
  id: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'id musi być slugiem, np. "zamosc-rynek-wielki"'),
  name: z.string().min(2),
  category: z.enum(CATEGORY_IDS),
  town: z.string().min(2),
  county: z.string().min(2),
  lat: z.number().min(REGION_BOUNDS.minLat).max(REGION_BOUNDS.maxLat),
  lng: z.number().min(REGION_BOUNDS.minLng).max(REGION_BOUNDS.maxLng),
  coordsApprox: z.boolean(),
  short: z.string().min(20).max(320),
  facts: z.array(factSchema).min(3).max(5),
  photo: photoSchema.optional(),
  gallery: z.array(photoSchema).optional(),
  tips: z.string().optional(),
  verified: z.boolean(),
})

export const placesSchema = z.array(placeSchema).superRefine((places, ctx) => {
  const seen = new Set<string>()
  places.forEach((place, index) => {
    if (seen.has(place.id)) {
      ctx.addIssue({ code: 'custom', message: `Powtórzone id: ${place.id}`, path: [index, 'id'] })
    }
    seen.add(place.id)
  })
})

export type Photo = z.infer<typeof photoSchema>
export type Fact = z.infer<typeof factSchema>
export type Place = z.infer<typeof placeSchema>

/** Fields shown only on the place page (loaded separately). */
export type PlaceDetails = Pick<Place, 'facts' | 'tips' | 'gallery' | 'verified'>
/** Fields needed for the list, the map and searching. */
export type PlaceSummary = Omit<Place, keyof PlaceDetails>
