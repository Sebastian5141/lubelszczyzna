import { render, screen } from '@testing-library/react'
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
      screen.getByRole('heading', { level: 1, name: 'Lubelskie od Roztocza po Polesie' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Lista miejsc' })).toBeInTheDocument()
  })

  it('shows the place page at /miejsce/:id', async () => {
    renderAt('/miejsce/zamosc-rynek-wielki')
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent(
      'Rynek Wielki w Zamościu',
    )
    expect(await screen.findByRole('heading', { name: 'Ciekawostki' })).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: /źródło:/ }).length).toBeGreaterThanOrEqual(3)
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
  it('still shows content and a readable map message', () => {
    renderAt('/')
    expect(screen.getAllByText('Mapa jest chwilowo niedostępna.').length).toBeGreaterThan(0)
    expect(screen.getByRole('list', { name: 'Lista miejsc' })).toBeInTheDocument()
  })
})
