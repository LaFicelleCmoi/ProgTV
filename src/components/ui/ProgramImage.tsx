import { useState } from 'react'
import { Baby, Clapperboard, Compass, Newspaper, PartyPopper, Trophy, Tv, type LucideIcon } from 'lucide-react'
import type { Program, ProgramCategory } from '../../types/tv'
import { sizedImage, type ImageSize } from '../../utils/images'

interface ProgramImageProps {
  program: Pick<Program, 'image' | 'category'>
  size?: ImageSize
  priority?: boolean
  className?: string
}

const ICONS: Record<ProgramCategory, LucideIcon> = {
  film: Clapperboard,
  serie: Tv,
  divertissement: PartyPopper,
  documentaire: Compass,
  sport: Trophy,
  info: Newspaper,
  jeunesse: Baby,
}

export const ProgramImage = ({ program, size = 'small', priority = false, className = '' }: ProgramImageProps) => {
  const [failedUrl, setFailedUrl] = useState<string | null>(null)

  if (!program.image || failedUrl === program.image) {
    const Icon = ICONS[program.category]
    return (
      <span aria-hidden="true" className={`grid place-items-center bg-raised text-muted ${className}`}>
        <Icon className="h-2/5 max-h-20 w-2/5 max-w-20" strokeWidth={1.25} />
      </span>
    )
  }

  return (
    <img
      key={program.image}
      src={sizedImage(program.image, size)}
      alt=""
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
      referrerPolicy="no-referrer"
      draggable={false}
      onError={() => setFailedUrl(program.image ?? null)}
      className={`bg-raised object-cover ${className}`}
    />
  )
}
