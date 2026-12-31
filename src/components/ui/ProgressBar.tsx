import { progressOf } from '../../utils/time'

interface ProgressBarProps {
  start: number
  end: number
  now: number
  className?: string
}

export const ProgressBar = ({ start, end, now, className = '' }: ProgressBarProps) => {
  const progress = progressOf(start, end, now)
  return (
    <span
      role="progressbar"
      aria-label="Avancement de la diffusion"
      aria-valuenow={Math.round(progress * 100)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={`block h-1 overflow-hidden rounded-full bg-lifted ${className}`}
    >
      <span
        className="block h-full origin-left rounded-full bg-live transition-transform duration-500"
        style={{ transform: `scaleX(${progress})` }}
      />
    </span>
  )
}
