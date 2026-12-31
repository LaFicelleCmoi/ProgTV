import { lazy, Suspense, useMemo, useState } from 'react'
import { AiringRow } from '../components/programs/AiringRow'
import { LoadProblem } from '../components/ui/LoadProblem'
import { PageHeader } from '../components/ui/PageHeader'
import { RowsSkeleton } from '../components/ui/RowsSkeleton'
import { Segment } from '../components/ui/Segment'
import { StateMessage } from '../components/ui/StateMessage'
import { useGuide, useHomeSchedule } from '../context/guide'
import { CATEGORY_LABELS } from '../data/labels'
import { useIsDesktop, useMediaQuery } from '../hooks/useMediaQuery'
import { useNow } from '../hooks/useNow'
import { useProgramSheet } from '../hooks/useProgramSheet'
import { eveningBounds } from '../services/recommendations'
import type { ProgramCategory } from '../types/tv'
import { broadcastDay, formatHour, formatLongDay, HOUR } from '../utils/time'

const SideRays = lazy(() => import('../components/reactbits/SideRays'))

type Part = 'prime' | 'late'
type Filter = 'tout' | ProgramCategory

const PARTS: { value: Part; label: string }[] = [
  { value: 'prime', label: 'Première partie' },
  { value: 'late', label: 'Deuxième partie' },
]

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'tout', label: 'Tout' },
  ...(['film', 'serie', 'divertissement', 'documentaire', 'sport'] as const).map((value) => ({
    value,
    label: CATEGORY_LABELS[value],
  })),
]

export const TonightPage = () => {
  const index = useGuide()
  const { channels, status, retry } = useHomeSchedule('today')
  const now = useNow()
  const { open } = useProgramSheet()
  const isDesktop = useIsDesktop()
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')
  const [part, setPart] = useState<Part>('prime')
  const [filter, setFilter] = useState<Filter>('tout')
  const today = broadcastDay(now).getTime()

  const airings = useMemo(() => {
    const evening = eveningBounds(new Date(today))
    const [from, to] = part === 'prime' ? [evening.prime, evening.late] : [evening.late, evening.end - HOUR]
    return channels.flatMap((channel) => {
      const first = index
        .startingBetween([channel], from, to)
        .toSorted((a, b) => b.broadcast.end - b.broadcast.start - (a.broadcast.end - a.broadcast.start))[0]
      return first && (filter === 'tout' || first.program.category === filter) ? [first] : []
    })
  }, [index, channels, today, part, filter])

  return (
    <div className="page-gutter relative">
      {isDesktop && !reduced ? (
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[34rem] [mask-image:linear-gradient(#000_30%,transparent)]">
          <Suspense fallback={null}>
            <SideRays origin="top-right" rayColor1="#8b7cff" rayColor2="#ff6b57" blend={0.35} speed={0.6} intensity={1.3} opacity={0.6} followMouse={false} />
          </Suspense>
        </div>
      ) : null}
      <PageHeader title="Ce soir">{formatLongDay(now)}, chaîne par chaîne.</PageHeader>
      <div className="mb-8 flex flex-col gap-3 xl:flex-row xl:justify-between">
        <Segment label="Moment de la soirée" options={PARTS} value={part} onChange={setPart} />
        <Segment label="Catégorie" options={FILTERS} value={filter} onChange={setFilter} />
      </div>
      {status === 'error' ? <LoadProblem onRetry={retry} /> : null}
      {status === 'loading' ? (
        <RowsSkeleton />
      ) : airings.length > 0 ? (
        <ul className="grid grid-cols-1 gap-x-10 gap-y-3 xl:grid-cols-2">
          {airings.map((airing) => (
            <AiringRow
              key={airing.broadcast.id}
              airing={airing}
              when={`De ${formatHour(airing.broadcast.start)} à ${formatHour(airing.broadcast.end)}`}
              showSummary
              onOpen={open}
            />
          ))}
        </ul>
      ) : (
        <StateMessage role="status" title="Rien dans cette catégorie">
          Aucune de vos chaînes ne propose ce genre à ce moment de la soirée. Changez de catégorie ou de partie de soirée.
        </StateMessage>
      )}
    </div>
  )
}
