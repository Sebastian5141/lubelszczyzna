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
    expect(screen.getByRole('heading', { level: 1, name: 'Odkryj Lubelskie' })).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'Lista miejsc' })).toBeInTheDocument()
  })

  it('shows the place page at /miejsce/:id', () => {
    renderAt('/miejsce/zamosc-rynek-wielki')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('zamosc-rynek-wielki')
  })

  it('shows the 404 page for unknown addresses', () => {
    renderAt('/cos-dziwnego')
    expect(screen.getByRole('heading', { name: 'Nie ma takiej strony' })).toBeInTheDocument()
  })
})
