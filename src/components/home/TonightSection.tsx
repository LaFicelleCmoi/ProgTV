import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { useGuide, useHomeChannels } from '../../context/guide'
import { CATEGORY_LABELS } from '../../data/labels'
import { useNow } from '../../hooks/useNow'
import { useProgramSheet } from '../../hooks/useProgramSheet'
import { bestOf, eveningBounds } from '../../services/recommendations'
import type { Airing, ProgramCategory } from '../../types/tv'
import { broadcastDay, formatHour, MINUTE } from '../../utils/time'
import { AiringRow } from '../programs/AiringRow'
import { buttonStyle } from '../ui/button'
import { ChannelName } from '../ui/ChannelName'
import { FavoriteButton } from '../ui/FavoriteButton'
import { ProgramImage } from '../ui/ProgramImage'
import { SectionHeading } from '../ui/SectionHeading'
import { Segment } from '../ui/Segment'

type Filter = 'tout' | ProgramCategory

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'tout', label: 'Tout' },
  ...(['film', 'serie', 'divertissement', 'documentaire', 'sport'] as const).map((value) => ({
    value,
    label: CATEGORY_LABELS[value],
  })),
]

const PICK_COUNT = 5

export const TonightSection = () => {
  const index = useGuide()
  const channels = useHomeChannels()
  const now = useNow()
  const { open } = useProgramSheet()
  const [filter, setFilter] = useState<Filter>('tout')
  const today = broadcastDay(now).getTime()

  const picks = useMemo(() => {
    const evening = eveningBounds(new Date(today))
    const category = filter === 'tout' ? undefined : filter
    return bestOf(index.startingBetween(channels, evening.prime, evening.late + 45 * MINUTE, category), PICK_COUNT)
  }, [index, channels, filter, today])

  const [lead, ...others] = picks

  return (
    <section className="page-gutter">
      <SectionHeading title="Ce soir à la télévision">
        <Segment label="Catégorie" options={FILTERS} value={filter} onChange={setFilter} />
      </SectionHeading>
      {lead ? (
        <div className="grid grid-cols-1 gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          <TonightLead airing={lead} onOpen={open} />
          <ul className="flex min-w-0 flex-col gap-3">
            {others.map((airing) => (
              <AiringRow key={airing.broadcast.id} airing={airing} when={formatHour(airing.broadcast.start)} onOpen={open} />
            ))}
          </ul>
        </div>
      ) : (
        <p role="status" className="py-10 text-muted">
          Rien dans cette catégorie ce soir sur vos chaînes. Choisissez-en une autre.
        </p>
      )}
      <Link to="/ce-soir" className={`${buttonStyle.quiet} mt-8`}>
        Voir toute la soirée
      </Link>
    </section>
  )
}

const TonightLead = ({ airing, onOpen }: { airing: Airing; onOpen: (broadcastId: string) => void }) => {
  const { broadcast, program, channel } = airing
  return (
    <article className="group relative min-w-0">
      <button type="button" onClick={() => onOpen(broadcast.id)} className="block w-full rounded-3xl text-left">
        <span className="block overflow-hidden rounded-3xl">
          <ProgramImage
            program={program}
            size="large"
            className="aspect-video w-full transition-transform duration-700 ease-out-soft group-hover:scale-[1.03]"
          />
        </span>
        <span className="mt-5 flex gap-3 text-lg">
          <span className="font-bold">{formatHour(broadcast.start)}</span>
          <ChannelName channel={channel} />
        </span>
        <span className="display-title mt-1 block text-3xl sm:text-4xl">{program.title}</span>
        <span className="mt-2 line-clamp-2 max-w-xl leading-relaxed text-muted">{program.summary}</span>
      </button>
      <FavoriteButton airing={airing} size={22} className="!absolute top-3 right-3" />
    </article>
  )
}
