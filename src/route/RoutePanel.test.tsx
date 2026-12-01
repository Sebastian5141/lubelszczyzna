import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { getPlace } from '../data/placeDetails'
import RoutePanel from './RoutePanel'
import { useRoutePlanner } from './useRoutePlanner'

const place = getPlace('zamosc-rynek-wielki')!

function Harness({ mapsAvailable }: { mapsAvailable: boolean }) {
  const planner = useRoutePlanner(place, null)
  return <RoutePanel place={place} planner={planner} mapsAvailable={mapsAvailable} />
}

describe('RoutePanel', () => {
  it('builds the Google Maps link from the chosen city and travel mode', async () => {
    const user = userEvent.setup()
    render(<Harness mapsAvailable={false} />)

    await user.selectOptions(screen.getByLabelText('Miasto startowe'), 'Lublin, Polska')
    await user.click(screen.getByRole('button', { name: /Rower/ }))

    const link = screen.getByRole('link', { name: 'Otwórz w Google Maps' })
    const url = new URL(link.getAttribute('href')!)
    expect(url.searchParams.get('origin')).toBe('Lublin, Polska')
    expect(url.searchParams.get('travelmode')).toBe('bicycling')
    expect(screen.getByRole('button', { name: /Rower/ })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('Lublin', { selector: 'strong' })).toBeInTheDocument()
  })

  it('needs a start point before computing and explains a missing key', async () => {
    const user = userEvent.setup()
    render(<Harness mapsAvailable />)
    const compute = screen.getByRole('button', { name: 'Wyznacz trasę' })
    expect(compute).toBeDisabled()

    await user.selectOptions(screen.getByLabelText('Miasto startowe'), 'Zamość, Polska')
    await user.click(compute)
    expect(screen.getByRole('alert')).toHaveTextContent('Brakuje klucza Google Maps')
  })

  it('shows a readable message when location access is denied', async () => {
    const user = userEvent.setup()
    Object.defineProperty(window, 'isSecureContext', { value: true, configurable: true })
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        getCurrentPosition: (_ok: unknown, fail: (e: { code: number }) => void) =>
          fail({ code: 1 }),
      },
    })
    render(<Harness mapsAvailable />)
    await user.click(screen.getByRole('button', { name: 'Moja lokalizacja' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Nie pozwolono na dostęp do lokalizacji')
  })
})
