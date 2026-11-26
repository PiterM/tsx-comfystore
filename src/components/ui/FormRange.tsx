import { useId, useState } from 'react'
import type { ComponentProps } from 'react'
import type { formatPrice } from '../../utils/formatPrice'
import { CHOICE_ACCENT, LABEL_TEXT } from './fieldClasses'

type FormRangeProps = Omit<
  ComponentProps<'input'>,
  'type' | 'value' | 'defaultValue' | 'min' | 'max'
> & {
  label: string
  name: string
  min: number
  max: number
  defaultValue: number
  // Typ wzięty z formatPrice: lint bierze nazwę parametru we własnym typie funkcji za nieużytą
  formatValue: typeof formatPrice
}

// Jak pozostałe pola przyjmuje tylko wartość początkową; nową trzeba podać razem z nowym "key".
// Stan jest potrzebny wyłącznie po to, żeby napis nadążał za suwakiem.
const FormRange = ({
  label,
  min,
  max,
  defaultValue,
  formatValue,
  onChange,
  id,
  className,
  ...props
}: FormRangeProps) => {
  const generatedId = useId()
  const rangeId = id ?? generatedId
  const [value, setValue] = useState(defaultValue)
  const text = formatValue(value)

  return (
    <div className={className}>
      <div className={`mb-2 flex justify-between ${LABEL_TEXT}`}>
        <label htmlFor={rangeId}>{label}</label>
        <span>{text}</span>
      </div>
      <input
        {...props}
        id={rangeId}
        type="range"
        min={min}
        max={max}
        value={value}
        // Bez tego czytnik ekranu odczytałby surową liczbę, np. liczbę centów
        aria-valuetext={text}
        className={`w-full ${CHOICE_ACCENT}`}
        onChange={(event) => {
          setValue(event.target.valueAsNumber)
          onChange?.(event)
        }}
      />
      <div className="mt-1 flex justify-between font-sans text-xs text-surface">
        <span>{min}</span>
        <span>Max: {formatValue(max)}</span>
      </div>
    </div>
  )
}

export default FormRange
