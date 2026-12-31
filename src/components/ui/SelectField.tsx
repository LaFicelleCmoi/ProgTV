import { ChevronDown } from 'lucide-react'

interface SelectFieldProps<T extends string> {
  label: string
  options: { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
}

export const SelectField = <T extends string>({ label, options, value, onChange }: SelectFieldProps<T>) => (
  <label className="relative inline-flex h-11 min-w-0 items-center rounded-[0.875rem] bg-panel transition-colors hover:bg-raised">
    <span className="sr-only">{label}</span>
    <select
      value={value}
      onChange={(event) => onChange(event.target.value as T)}
      className="h-full w-full appearance-none truncate rounded-[inherit] bg-transparent pr-10 pl-4 text-base font-medium sm:text-sm"
    >
      {options.map((option) => (
        <option key={option.value} value={option.value} className="bg-panel text-ink">
          {option.label}
        </option>
      ))}
    </select>
    <ChevronDown className="pointer-events-none absolute right-3.5 size-4 text-muted" />
  </label>
)
