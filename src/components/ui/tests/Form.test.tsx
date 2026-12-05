import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { formatPrice } from '../../../utils/formatPrice'
import FormCheckbox from '../FormCheckbox'
import FormInput from '../FormInput'
import FormRange from '../FormRange'
import FormSelect from '../FormSelect'

const formValues = (container: HTMLElement) =>
  Object.fromEntries(new FormData(container.querySelector('form') as HTMLFormElement))

describe('FormInput', () => {
  it('binds the label to the input', () => {
    render(<FormInput label="Email" name="email" type="email" />)

    expect(screen.getByLabelText('Email')).toHaveAttribute('type', 'email')
    expect(screen.getByLabelText('Email')).toHaveAttribute('name', 'email')
  })

  it('is a text input by default and passes native attributes', () => {
    render(<FormInput label="Address" name="address" defaultValue="Main 1" required />)

    const input = screen.getByLabelText('Address')
    expect(input).toHaveAttribute('type', 'text')
    expect(input).toHaveValue('Main 1')
    expect(input).toBeRequired()
  })

  it('gives two fields of the same name different ids', () => {
    render(
      <>
        <FormInput label="First" name="value" />
        <FormInput label="Second" name="value" />
      </>
    )

    expect(screen.getByLabelText('First').id).not.toBe(screen.getByLabelText('Second').id)
  })

  it('uses the given id', () => {
    render(<FormInput label="Email" name="email" id="login-email" />)

    expect(screen.getByLabelText('Email')).toHaveAttribute('id', 'login-email')
  })

  it('shows the error and connects it with the input', () => {
    render(<FormInput label="Email" name="email" error="Enter a valid email" />)

    const input = screen.getByLabelText('Email')
    expect(screen.getByText('Enter a valid email')).toBeInTheDocument()
    expect(input).toBeInvalid()
    expect(input).toHaveAccessibleDescription('Enter a valid email')
  })

  it('has no error attributes without an error', () => {
    render(<FormInput label="Email" name="email" />)

    const input = screen.getByLabelText('Email')
    expect(input).not.toHaveAttribute('aria-invalid')
    expect(input).not.toHaveAttribute('aria-describedby')
  })
})

describe('FormSelect', () => {
  const company = (
    <FormSelect label="Select Company" name="company" defaultValue="Luxora">
      <option value="all">all</option>
      <option value="Luxora">Luxora</option>
    </FormSelect>
  )

  it('binds the label to the select and keeps the default value', () => {
    render(company)

    expect(screen.getByLabelText('Select Company')).toHaveValue('Luxora')
    expect(screen.getAllByRole('option')).toHaveLength(2)
  })

  it('hides the chevron from assistive technology and lets clicks through it', () => {
    const { container } = render(company)

    const chevron = container.querySelector('svg')
    expect(chevron).toHaveAttribute('aria-hidden', 'true')
    expect(chevron?.parentElement).toHaveClass('pointer-events-none')
  })

  it('reports changes to the caller', () => {
    const onChange = vi.fn()
    render(
      <FormSelect label="Amount" name="amount" value="1" onChange={onChange}>
        <option value="1">1</option>
        <option value="2">2</option>
      </FormSelect>
    )

    fireEvent.change(screen.getByLabelText('Amount'), { target: { value: '2' } })

    expect(onChange).toHaveBeenCalledOnce()
  })
})

describe('FormRange', () => {
  const price = (onChange?: () => void) => (
    <form>
      <FormRange
        label="Select Price"
        name="price"
        min={0}
        max={100000}
        step={100}
        defaultValue={50000}
        formatValue={formatPrice}
        onChange={onChange}
      />
    </form>
  )

  it('shows the current value and the limits', () => {
    render(price())

    expect(screen.getByLabelText('Select Price')).toHaveValue('50000')
    expect(screen.getByText('$500.00')).toBeInTheDocument()
    expect(screen.getByText('0')).toBeInTheDocument()
    expect(screen.getByText('Max: $1,000.00')).toBeInTheDocument()
  })

  it('updates the value label while the slider moves', () => {
    const onChange = vi.fn()
    const { container } = render(price(onChange))

    fireEvent.change(screen.getByLabelText('Select Price'), { target: { value: '25000' } })

    expect(screen.getByText('$250.00')).toBeInTheDocument()
    expect(screen.queryByText('$500.00')).not.toBeInTheDocument()
    expect(formValues(container)).toEqual({ price: '25000' })
    expect(onChange).toHaveBeenCalledOnce()
  })

  it('reads the formatted value to screen readers', () => {
    render(price())

    const slider = screen.getByRole('slider', { name: 'Select Price' })
    expect(slider).toHaveAttribute('aria-valuetext', '$500.00')

    fireEvent.change(slider, { target: { value: '0' } })

    expect(slider).toHaveAttribute('aria-valuetext', '$0.00')
  })
})

describe('FormCheckbox', () => {
  it('is toggled by its label and submits only when checked', () => {
    const { container } = render(
      <form>
        <FormCheckbox label="Free Shipping" name="shipping" />
      </form>
    )
    expect(formValues(container)).toEqual({})

    fireEvent.click(screen.getByText('Free Shipping'))

    expect(screen.getByRole('checkbox', { name: 'Free Shipping' })).toBeChecked()
    expect(formValues(container)).toEqual({ shipping: 'on' })
  })

  it('can start checked', () => {
    render(<FormCheckbox label="Free Shipping" name="shipping" defaultChecked />)

    expect(screen.getByLabelText('Free Shipping')).toBeChecked()
  })
})
