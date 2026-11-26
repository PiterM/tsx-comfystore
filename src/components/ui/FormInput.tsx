import { useId } from 'react'
import type { ComponentProps } from 'react'
import { CONTROL, LABEL_TEXT } from './fieldClasses'

type FormInputProps = ComponentProps<'input'> & {
  label: string
  name: string
  error?: string
}

// "className" trafia na blok z etykietą, bo to on dostaje w makietach odstępy
const FormInput = ({ label, error, id, className, type = 'text', ...props }: FormInputProps) => {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const errorId = `${inputId}-error`

  return (
    <div className={className}>
      <label htmlFor={inputId} className={`mb-2 block ${LABEL_TEXT}`}>
        {label}
      </label>
      <input
        {...props}
        id={inputId}
        type={type}
        className={`${CONTROL} bg-white`}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
      />
      {/* Makiety nie pokazują błędów; te odcienie mają kontrast co najmniej 4.5:1 na tle strony
          i karty */}
      {error && (
        <p id={errorId} className="mt-1 font-sans text-xs text-red-700 dark:text-red-300">
          {error}
        </p>
      )}
    </div>
  )
}

export default FormInput
