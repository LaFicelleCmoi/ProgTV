import { memo } from 'react'
import type { Airing } from '../../types/tv'
import { formatHour } from '../../utils/time'
import { ChannelName } from '../ui/ChannelName'
import { FavoriteButton } from '../ui/FavoriteButton'
import { LiveTag } from '../ui/LiveTag'
import { ProgramImage } from '../ui/ProgramImage'
import { ProgressBar } from '../ui/ProgressBar'

interface LiveCardProps {
  airing: Airing
  now: number
  onOpen: (broadcastId: string) => void
}

export const LiveCard = memo(({ airing, now, onOpen }: LiveCardProps) => {
  const { broadcast, program, channel } = airing
  return (
    <li className="group relative w-[78vw] max-w-[21rem] shrink-0 snap-start sm:w-80">
      <button type="button" onClick={() => onOpen(broadcast.id)} className="block w-full rounded-2xl text-left">
        <span className="relative block overflow-hidden rounded-2xl">
          <ProgramImage
            program={program}
            className="aspect-video w-full transition-transform duration-500 ease-out-soft group-hover:scale-[1.04]"
          />
          <LiveTag className="absolute top-3 left-3" />
        </span>
        <ProgressBar start={broadcast.start} end={broadcast.end} now={now} className="mt-3" />
        <span className="mt-3 flex items-baseline justify-between gap-4">
          <ChannelName channel={channel} />
          <span className="shrink-0 text-sm text-muted">Fin à {formatHour(broadcast.end)}</span>
        </span>
        <span className="mt-1 block truncate text-lg font-semibold">{program.title}</span>
      </button>
      <FavoriteButton airing={airing} className="!absolute top-2 right-2" />
    </li>
  )
})
