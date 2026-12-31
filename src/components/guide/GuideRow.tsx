import { memo } from 'react'
import { Link } from 'react-router'
import type { Airing, Channel, ProgramCategory } from '../../types/tv'
import { formatHour } from '../../utils/time'
import { CHANNEL_WIDTH, MIN_LABEL_WIDTH, ROW_HEIGHT, toPixels } from './geometry'

interface GuideRowProps {
  channel: Channel
  airings: Airing[]
  dayStart: number
  liveId: string | undefined
  pastBefore: number
  tabStopId: string | undefined
  category: ProgramCategory | null
  row: number
  isLoading: boolean
  onOpen: (broadcastId: string) => void
}

export const GuideRow = memo(
  ({ channel, airings, dayStart, liveId, pastBefore, tabStopId, category, row, isLoading, onOpen }: GuideRowProps) => (
    <div role="row" aria-rowindex={row + 2} className="absolute left-0 flex w-full" style={{ top: row * ROW_HEIGHT, height: ROW_HEIGHT }}>
      <div role="rowheader" className="sticky left-0 z-10 shrink-0 bg-night pr-1.5 pb-1.5" style={{ width: CHANNEL_WIDTH }}>
        <Link
          to={`/chaine/${channel.id}`}
          className="flex h-full items-center gap-2.5 rounded-xl px-3 transition-colors hover:bg-panel"
        >
          <span className="w-5 shrink-0 text-sm text-muted">{channel.number}</span>
          <span className="line-clamp-2 leading-tight font-semibold narrow-text" style={{ color: channel.color }}>
            {channel.name}
          </span>
        </Link>
      </div>
      <div className="relative flex-1">
        {airings.length === 0 ? (
          <span className={`absolute inset-x-0 top-0 bottom-1.5 flex items-center rounded-xl ${isLoading ? 'skeleton' : 'bg-panel/50'}`}>
            <span className="sticky px-4 text-sm text-muted" style={{ left: CHANNEL_WIDTH }}>
              {isLoading ? null : 'Horaires non communiqués'}
            </span>
          </span>
        ) : null}
        {airings.map(({ broadcast, program }) => {
          const width = toPixels(broadcast.end - broadcast.start) - 4
          const isLive = broadcast.id === liveId
          const isPast = broadcast.end <= pastBefore
          const isDimmed = category !== null && program.category !== category
          return (
            <button
              key={broadcast.id}
              type="button"
              role="gridcell"
              data-broadcast={broadcast.id}
              tabIndex={broadcast.id === tabStopId ? 0 : -1}
              onClick={() => onOpen(broadcast.id)}
              title={`${program.title}, de ${formatHour(broadcast.start)} à ${formatHour(broadcast.end)}`}
              aria-label={`${program.title}, ${channel.name}, de ${formatHour(broadcast.start)} à ${formatHour(broadcast.end)}`}
              className={`absolute top-0 bottom-1.5 text-left ${width < 24 ? 'rounded-[3px]' : 'rounded-xl'} transition-[background-color,opacity] duration-200 focus-visible:z-[5] focus-visible:-outline-offset-2 ${
                isLive ? 'bg-lifted hover:bg-[#344056]' : 'bg-panel hover:bg-raised'
              } ${isDimmed ? 'opacity-25' : isPast ? 'opacity-55' : ''}`}
              style={{ left: toPixels(broadcast.start - dayStart), width: Math.max(width, 3) }}
            >
              {width >= MIN_LABEL_WIDTH ? (
              <span className="sticky block w-fit max-w-full overflow-hidden px-2.5 narrow-text" style={{ left: CHANNEL_WIDTH }}>
                <span className="block truncate font-semibold">{program.title}</span>
                <span className="block truncate text-sm text-muted">
                  {formatHour(broadcast.start)} {program.genre}
                </span>
              </span>
              ) : null}
            </button>
          )
        })}
      </div>
    </div>
  ),
)
