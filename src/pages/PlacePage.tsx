import { Link, useParams } from 'react-router'

export default function PlacePage() {
  const { id } = useParams()
  return (
    <section>
      <h1>Miejsce: {id}</h1>
      <p>Karta miejsca pojawi się w kolejnym etapie.</p>
      <Link to="/">← Wróć do listy</Link>
    </section>
  )
}
