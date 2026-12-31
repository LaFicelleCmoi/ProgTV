import type { Airing } from '../../types/tv'
import { formatWhen } from '../../utils/time'
import { ChannelName } from '../ui/ChannelName'
import { FavoriteButton } from '../ui/FavoriteButton'
import { ProgramImage } from '../ui/ProgramImage'

interface StoryCardProps {
  airing: Airing
  now: number
  onOpen: (broadcastId: string) => void
}

export const StoryCard = ({ airing, now, onOpen }: StoryCardProps) => {
  const { broadcast, program, channel } = airing
  return (
    <li className="group relative min-w-0">
      <button type="button" onClick={() => onOpen(broadcast.id)} className="block w-full rounded-2xl text-left">
        <span className="block overflow-hidden rounded-2xl">
          <ProgramImage program={program} className="aspect-video w-full transition-transform duration-500 ease-out-soft group-hover:scale-[1.04]" />
        </span>
        <span className="mt-3 line-clamp-2 text-lg leading-tight font-bold">{program.title}</span>
        <span className="mt-1 block text-sm text-muted">
          {program.genre}
          {program.year ? `, ${program.year}` : null}
        </span>
        <ChannelName channel={channel} className="mt-2 block text-sm" />
        <span className="block text-sm">{formatWhen(broadcast.start, broadcast.end, now)}</span>
      </button>
      <FavoriteButton airing={airing} className="!absolute top-2 right-2" />
    </li>
  )
}
