import { memo } from 'react'
import type { Airing } from '../../types/tv'
import { ChannelName } from '../ui/ChannelName'
import { FavoriteButton } from '../ui/FavoriteButton'
import { ProgramImage } from '../ui/ProgramImage'

interface AiringRowProps {
  airing: Airing
  when: string
  showSummary?: boolean
  onOpen: (broadcastId: string) => void
}

export const AiringRow = memo(({ airing, when, showSummary = false, onOpen }: AiringRowProps) => {
  const { broadcast, program, channel } = airing
  return (
    <li className="defer-paint group flex items-center gap-2 rounded-2xl transition-colors hover:bg-panel sm:-mx-2">
      <button
        type="button"
        onClick={() => onOpen(broadcast.id)}
        className="flex min-w-0 flex-1 items-center gap-4 rounded-2xl py-2 text-left sm:gap-5 sm:p-2"
      >
        <ProgramImage
          program={program}
          size={showSummary ? 'card' : 'thumb'}
          className={`shrink-0 rounded-xl ${showSummary ? 'h-24 w-32 sm:h-28 sm:w-48' : 'h-16 w-24 sm:h-20 sm:w-32'}`}
        />
        <span className="min-w-0">
          <span className="flex flex-wrap gap-x-3 text-sm sm:text-base">
            <ChannelName channel={channel} />
            <span className="text-muted">{when}</span>
          </span>
          <span className="mt-0.5 block truncate text-lg font-semibold">{program.title}</span>
          {showSummary ? <span className="mt-1 line-clamp-2 text-sm leading-snug text-muted">{program.summary}</span> : null}
        </span>
      </button>
      <FavoriteButton airing={airing} className="shrink-0" />
    </li>
  )
})
