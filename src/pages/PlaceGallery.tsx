import PhotoGallery from '../components/PhotoGallery'
import { getPlace } from '../data/placeDetails'

/** Photo gallery of a place (lazy, uses the details data). */
export default function PlaceGallery({ id }: { id: string }) {
  const place = getPlace(id)
  if (!place?.gallery) return null
  return <PhotoGallery photos={place.gallery} placeName={place.name} />
}
