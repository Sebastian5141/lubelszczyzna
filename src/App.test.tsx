import { act, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import App from './App'

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

describe('App routing', () => {
  it('shows the home page at /', () => {
    renderAt('/')
    expect(
      screen.getByRole('heading', { level: 1, name: 'Odkryj Lubelszczyznę' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Lista miejsc' })).toBeInTheDocument()
  })

  it('shows a fact of the day with its source', () => {
    renderAt('/')
    const card = screen.getByRole('region', { name: 'Ciekawostka dnia' })
    expect(card.querySelector('a[href^="/miejsce/"]')).not.toBeNull()
    expect(card.querySelector('a[href^="https://"]')).toHaveTextContent(/^źródło:/)
  })

  it('shows the place page at /miejsce/:id', async () => {
    renderAt('/miejsce/zamosc-rynek-wielki')
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent(
      'Rynek Wielki w Zamościu',
    )
    expect(await screen.findByRole('heading', { name: 'Ciekawostki' })).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: /źródło:/ }).length).toBeGreaterThanOrEqual(3)
    expect(screen.getByRole('link', { name: 'Wyznacz trasę' })).toHaveAttribute(
      'href',
      '/trasa/zamosc-rynek-wielki',
    )
  })

  it('shows the chosen place on the map screen', async () => {
    renderAt('/mapa/zamosc-rynek-wielki')
    const panel = await screen.findByRole('complementary', { name: 'Wybrane miejsce' })
    expect(panel).toHaveTextContent('Rynek Wielki w Zamościu')
    expect(within(panel).getByRole('link', { name: 'Trasa' })).toHaveAttribute(
      'href',
      '/trasa/zamosc-rynek-wielki',
    )
  })

  it('shows the route planner on the route screen', async () => {
    renderAt('/trasa/zamosc-rynek-wielki')
    expect(await screen.findByLabelText('Miasto startowe')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Otwórz w Google Maps' })).toBeInTheDocument()
  })

  it('hides the search results when the search loses focus', async () => {
    renderAt('/mapa')
    const input = await screen.findByPlaceholderText('Szukaj na mapie')
    const explore = input.closest('[data-mode]')
    act(() => input.focus())
    expect(explore).toHaveAttribute('data-open')
    act(() => input.blur())
    expect(explore).not.toHaveAttribute('data-open')
  })

  it('asks for a destination on the route screen without a place', async () => {
    renderAt('/trasa')
    expect(await screen.findByRole('heading', { name: 'Wybierz cel podróży' })).toBeInTheDocument()
  })

  it('shows the 404 page for an unknown place on the map', async () => {
    renderAt('/mapa/nie-ma-takiego')
    expect(await screen.findByRole('heading', { name: 'Nie ma takiej strony' })).toBeInTheDocument()
  })

  it('shows the 404 page for an unknown place id', async () => {
    renderAt('/miejsce/nie-ma-takiego')
    expect(await screen.findByRole('heading', { name: 'Nie ma takiej strony' })).toBeInTheDocument()
  })

  it('shows the 404 page for unknown addresses', () => {
    renderAt('/cos-dziwnego')
    expect(screen.getByRole('heading', { name: 'Nie ma takiej strony' })).toBeInTheDocument()
  })
})

describe('Home page search', () => {
  it('filters the list when typing without Polish characters', async () => {
    const user = (await import('@testing-library/user-event')).default.setup()
    renderAt('/')
    await user.type(screen.getByRole('searchbox'), 'zamosc')
    const list = screen.getByRole('list', { name: 'Lista miejsc' })
    expect(list).toHaveTextContent('Rynek Wielki w Zamościu')
    expect(list).not.toHaveTextContent('Zamek Lubelski')
  })

  it('reads filters from the address', () => {
    renderAt('/?kat=cmentarze')
    const items = screen.getAllByRole('listitem')
    expect(items.length).toBeGreaterThanOrEqual(6)
    expect(screen.getByRole('button', { name: /^Cmentarze/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })
})

describe('Without a Google Maps key', () => {
  it('still shows the places and a readable map message', async () => {
    renderAt('/mapa')
    expect(await screen.findByText('Mapa jest chwilowo niedostępna.')).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Wyniki' })).toHaveTextContent('Zamek Lubelski')
  })
})
