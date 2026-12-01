import { Link } from 'react-router'

export default function NotFoundPage() {
  return (
    <section>
      <title>Nie ma takiej strony – Odkryj Lubelskie</title>
      <h1>Nie ma takiej strony</h1>
      <p>Ten adres nie prowadzi do żadnego miejsca w aplikacji.</p>
      <Link to="/">Wróć na stronę główną</Link>
    </section>
  )
}
