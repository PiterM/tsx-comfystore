import { useId } from 'react'
import type { ComponentProps } from 'react'
import ChevronDownIcon from '../icons/ChevronDownIcon'
import { CONTROL, LABEL_TEXT } from './fieldClasses'

type FormSelectProps = ComponentProps<'select'> & {
  label: string
  name: string
  // Mniejszy odstęp pod etykietą, jak w wierszu koszyka
  compact?: boolean
}

const FormSelect = ({ label, compact = false, id, className, ...props }: FormSelectProps) => {
  const generatedId = useId()
  const selectId = id ?? generatedId

  return (
    <div className={className}>
      <label htmlFor={selectId} className={`block ${compact ? 'mb-1' : 'mb-2'} ${LABEL_TEXT}`}>
        {label}
      </label>
      <div className="relative">
        <select
          {...props}
          id={selectId}
          className={`${CONTROL} cursor-pointer appearance-none bg-[#efefef] pr-10`}
        />
        <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-surface dark:text-surface/90">
          <ChevronDownIcon className="h-4 w-4" />
        </div>
      </div>
    </div>
  )
}

export default FormSelect
