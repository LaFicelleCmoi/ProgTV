import type { Airing } from '../../types/tv'
import { formatHour, HOUR, progressOf } from '../../utils/time'

interface EveningTrackProps {
  plan: Airing[]
  currentId: string
  now: number
  onSelect: (broadcastId: string) => void
}

export const EveningTrack = ({ plan, currentId, now, onSelect }: EveningTrackProps) => (
  <div className="relative mt-5">
    <h2 className="mb-3 text-base font-semibold">Votre soirée, d'une chaîne à l'autre</h2>
    <ul className="no-scrollbar -mx-5 flex snap-x scroll-px-5 gap-1.5 overflow-x-auto px-5 pb-1 sm:mx-0 sm:px-0">
      {plan.map(({ broadcast, program, channel }) => {
        const isCurrent = broadcast.id === currentId
        const elapsed = progressOf(broadcast.start, broadcast.end, now)
        return (
          <li
            key={broadcast.id}
            className="min-w-[10.5rem] snap-start"
            style={{ flex: `${Math.max(0.6, (broadcast.end - broadcast.start) / HOUR)} 1 0` }}
          >
            <button
              type="button"
              onClick={() => onSelect(broadcast.id)}
              aria-pressed={isCurrent}
              className={`relative h-full w-full overflow-hidden rounded-xl px-4 py-3 text-left transition-colors duration-200 ${
                isCurrent ? 'bg-ink text-night' : 'bg-night/70 text-ink hover:bg-raised'
              }`}
            >
              {elapsed > 0 ? (
                <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1 origin-left bg-live" style={{ transform: `scaleX(${elapsed})` }} />
              ) : null}
              <span className="flex items-baseline justify-between gap-3">
                <span className="font-bold">{formatHour(broadcast.start)}</span>
                <span className={`truncate text-sm ${isCurrent ? 'text-night/75' : 'text-muted'}`}>{channel.name}</span>
              </span>
              <span className="mt-1 block truncate narrow-text font-medium">{program.title}</span>
            </button>
          </li>
        )
      })}
    </ul>
  </div>
)
