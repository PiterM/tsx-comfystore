import { fireEvent, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '../../../test-utils/renderWithProviders'
import Button from '../Button'
import ButtonLink from '../ButtonLink'

describe('Button', () => {
  it('does not submit a form unless asked to', () => {
    const onSubmit = vi.fn((event: { preventDefault: () => void }) => event.preventDefault())
    renderWithProviders(
      <form onSubmit={onSubmit}>
        <Button>Plain</Button>
        <Button type="submit">Send</Button>
      </form>
    )

    fireEvent.click(screen.getByRole('button', { name: 'Plain' }))
    expect(onSubmit).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: 'Send' }))
    expect(onSubmit).toHaveBeenCalledOnce()
  })

  it('passes clicks and the disabled state through', () => {
    const onClick = vi.fn()
    renderWithProviders(
      <>
        <Button variant="outline" onClick={onClick}>
          Active
        </Button>
        <Button disabled onClick={onClick}>
          Disabled
        </Button>
      </>
    )

    fireEvent.click(screen.getByRole('button', { name: 'Active' }))
    fireEvent.click(screen.getByRole('button', { name: 'Disabled' }))

    expect(onClick).toHaveBeenCalledOnce()
    expect(screen.getByRole('button', { name: 'Disabled' })).toBeDisabled()
  })
})

describe('ButtonLink', () => {
  it('navigates inside the app', async () => {
    const { router } = renderWithProviders(<ButtonLink to="/products">Browse</ButtonLink>)

    fireEvent.click(screen.getByRole('link', { name: 'Browse' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/products'))
  })
})
