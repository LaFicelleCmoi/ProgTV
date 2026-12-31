import { memo } from 'react'
import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import { useGuide } from '../../context/guide'
import type { Channel, ProgramCategory } from '../../types/tv'
import { formatHour, HOUR } from '../../utils/time'
import { ProgramImage } from '../ui/ProgramImage'
import { RowsSkeleton } from '../ui/RowsSkeleton'
import { ProgressBar } from '../ui/ProgressBar'

interface GuideListProps {
  channels: Channel[]
  time: number
  now: number
  category: ProgramCategory | null
  isLoading: boolean
  onOpen: (broadcastId: string) => void
}

const NEXT_WINDOW = 6 * HOUR

export const GuideList = memo(({ channels, time, now, category, isLoading, onOpen }: GuideListProps) => {
  const index = useGuide()
  const rows = channels.flatMap((channel) => {
    const [current, ...later] = index.between(channel.id, time, time + NEXT_WINDOW)
    return current && (category === null || current.program.category === category) ? [{ channel, current, later: later.slice(0, 2) }] : []
  })

  if (rows.length === 0 && isLoading) return <RowsSkeleton count={6} />

  if (rows.length === 0) {
    return (
      <p role="status" className="py-12 leading-relaxed text-muted">
        Aucun programme annoncé à {formatHour(time)} avec ces filtres. Changez d'horaire, de chaînes ou de catégorie.
      </p>
    )
  }

  return (
    <ul className="grid grid-cols-1 gap-x-8 md:grid-cols-2">
      {rows.map(({ channel, current, later }) => {
        const { broadcast, program } = current
        const isLive = broadcast.start <= now && now < broadcast.end
        return (
          <li key={channel.id} className="py-4 [contain-intrinsic-size:auto_13rem] [content-visibility:auto]">
            <Link to={`/chaine/${channel.id}`} className="flex min-h-11 items-center gap-2">
              {channel.number ? <span className="text-sm text-muted">{channel.number}</span> : null}
              <span className="font-semibold" style={{ color: channel.color }}>
                {channel.name}
              </span>
              <ChevronRight className="ml-auto size-5 text-muted" />
            </Link>
            <button type="button" onClick={() => onOpen(broadcast.id)} className="flex w-full items-center gap-4 rounded-xl text-left">
              <ProgramImage program={program} size="thumb" className="h-[4.5rem] w-28 shrink-0 rounded-xl" />
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 leading-snug font-semibold">{program.title}</span>
                <span className="mt-0.5 block text-sm text-muted">
                  De {formatHour(broadcast.start)} à {formatHour(broadcast.end)}
                </span>
                {isLive ? <ProgressBar start={broadcast.start} end={broadcast.end} now={now} className="mt-2" /> : null}
              </span>
            </button>
            {later.map((next) => (
              <button
                key={next.broadcast.id}
                type="button"
                onClick={() => onOpen(next.broadcast.id)}
                className="flex min-h-11 w-full items-center gap-4 text-left"
              >
                <span className="w-28 shrink-0 text-right text-sm text-muted">{formatHour(next.broadcast.start)}</span>
                <span className="truncate">{next.program.title}</span>
              </button>
            ))}
          </li>
        )
      })}
    </ul>
  )
})
