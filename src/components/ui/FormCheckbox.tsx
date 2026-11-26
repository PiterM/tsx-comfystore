import { useId } from 'react'
import type { ComponentProps } from 'react'
import { CHOICE_ACCENT, LABEL_TEXT } from './fieldClasses'

type FormCheckboxProps = Omit<ComponentProps<'input'>, 'type'> & {
  label: string
  name: string
}

const FormCheckbox = ({ label, id, className = '', ...props }: FormCheckboxProps) => {
  const generatedId = useId()
  const checkboxId = id ?? generatedId

  return (
    <div className={`flex flex-col items-start sm:items-center ${className}`}>
      <label htmlFor={checkboxId} className={`mb-2 block ${LABEL_TEXT}`}>
        {label}
      </label>
      <input
        {...props}
        id={checkboxId}
        type="checkbox"
        className={`h-5 w-5 rounded-sm ${CHOICE_ACCENT}`}
      />
    </div>
  )
}

export default FormCheckbox
