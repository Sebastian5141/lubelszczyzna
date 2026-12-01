import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import ThemeToggle from './ThemeToggle'

afterEach(() => {
  delete document.documentElement.dataset.theme
  localStorage.clear()
})

describe('ThemeToggle', () => {
  it('switches between light and dark and remembers the choice', async () => {
    const user = userEvent.setup()
    render(<ThemeToggle />)

    await user.click(screen.getByRole('button', { name: 'Włącz tryb ciemny' }))
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(localStorage.getItem('odkryj-motyw')).toBe('dark')

    await user.click(screen.getByRole('button', { name: 'Włącz tryb jasny' }))
    expect(document.documentElement.dataset.theme).toBe('light')
  })
})
