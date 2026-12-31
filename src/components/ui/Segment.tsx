import RubberSegment from '../reactbits/RubberSegment'

interface SegmentProps<T extends string> {
  label: string
  options: { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
}

export const Segment = <T extends string>({ label, options, value, onChange }: SegmentProps<T>) => (
  <div className="no-scrollbar -mx-5 overflow-x-auto px-5 py-1 sm:-mx-1 sm:px-1">
    <RubberSegment
      aria-label={label}
      items={options}
      value={value}
      onChange={(next) => onChange(next as T)}
      draggable={false}
      equalSlots={false}
      trackColor="var(--color-panel)"
      thumbColor="var(--color-ink)"
      textColor="var(--color-ink)"
      activeTextColor="var(--color-night)"
      size="lg"
      className="min-w-max"
      radius={14}
      inset={4}
    />
  </div>
)
