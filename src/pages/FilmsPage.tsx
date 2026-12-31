import { useMemo, useState } from 'react'
import { StoryCard } from '../components/programs/StoryCard'
import { buttonStyle } from '../components/ui/button'
import { LoadProblem } from '../components/ui/LoadProblem'
import { PageHeader } from '../components/ui/PageHeader'
import { RowsSkeleton } from '../components/ui/RowsSkeleton'
import { Segment } from '../components/ui/Segment'
import { SelectField } from '../components/ui/SelectField'
import { StateMessage } from '../components/ui/StateMessage'
import { useGuide, useHomeSchedule } from '../context/guide'
import { useNow } from '../hooks/useNow'
import { useProgramSheet } from '../hooks/useProgramSheet'
import { HOUR, MINUTE } from '../utils/time'

type Kind = 'tout' | 'film' | 'serie'
type Order = 'date' | 'titre' | 'annee'

const KINDS: { value: Kind; label: string }[] = [
  { value: 'tout', label: 'Tout' },
  { value: 'film', label: 'Films' },
  { value: 'serie', label: 'Séries' },
]

const ORDERS: { value: Order; label: string }[] = [
  { value: 'date', label: 'Prochaine diffusion' },
  { value: 'titre', label: 'Titre' },
  { value: 'annee', label: 'Année' },
]

const PAGE_SIZE = 36

export const FilmsPage = () => {
  const index = useGuide()
  const { channels, status, retry } = useHomeSchedule('week')
  const now = useNow()
  const { open } = useProgramSheet()
  const [kind, setKind] = useState<Kind>('tout')
  const [genre, setGenre] = useState('')
  const [order, setOrder] = useState<Order>('date')
  const [limit, setLimit] = useState(PAGE_SIZE)
  const refreshTime = Math.floor(now / (5 * MINUTE)) * 5 * MINUTE

  const stories = useMemo(() => {
    const seen = new Set<string>()
    return channels
      .flatMap((channel) => index.between(channel.id, refreshTime, refreshTime + 14 * 24 * HOUR))
      .sort((a, b) => a.broadcast.start - b.broadcast.start)
      .filter(({ program }) => {
        const isStory = program.category === 'film' || program.category === 'serie'
        return isStory && !seen.has(program.id) && seen.add(program.id)
      })
  }, [index, channels, refreshTime])

  const ofKind = useMemo(() => stories.filter(({ program }) => kind === 'tout' || program.category === kind), [stories, kind])

  const genres = useMemo(() => {
    const names = [...new Set(ofKind.map(({ program }) => program.genre))].sort((a, b) => a.localeCompare(b, 'fr'))
    return [{ value: '', label: 'Tous les genres' }, ...names.map((name) => ({ value: name, label: name }))]
  }, [ofKind])

  const airings = useMemo(() => {
    const matching = ofKind.filter(({ program }) => !genre || program.genre === genre)
    if (order === 'titre') return matching.toSorted((a, b) => a.program.title.localeCompare(b.program.title, 'fr'))
    if (order === 'annee') return matching.toSorted((a, b) => (b.program.year ?? 0) - (a.program.year ?? 0))
    return matching
  }, [ofKind, genre, order])

  const changeKind = (next: Kind) => {
    setKind(next)
    setLimit(PAGE_SIZE)
    setGenre('')
  }

  return (
    <div className="page-gutter">
      <PageHeader title="Films & Séries">Tout ce qui passe dans les prochains jours, avec la prochaine diffusion.</PageHeader>
      <div className="mb-8 flex flex-wrap items-center gap-3">
        <Segment label="Type" options={KINDS} value={kind} onChange={changeKind} />
        <SelectField label="Genre" options={genres} value={genre} onChange={setGenre} />
        <SelectField label="Trier par" options={ORDERS} value={order} onChange={setOrder} />
      </div>
      {status === 'error' ? <LoadProblem onRetry={retry} /> : null}
      {airings.length > 0 ? (
        <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 xl:grid-cols-4 xl:gap-y-10">
          {airings.slice(0, limit).map((airing) => (
            <StoryCard key={airing.program.id} airing={airing} now={now} onOpen={open} />
          ))}
        </ul>
      ) : status === 'loading' ? (
        <RowsSkeleton />
      ) : (
        <StateMessage role="status" title="Aucune diffusion prévue">
          Choisissez un autre genre pour voir les films et séries de la semaine.
        </StateMessage>
      )}
      {airings.length > limit ? (
        <button type="button" onClick={() => setLimit((current) => current + PAGE_SIZE)} className={`${buttonStyle.quiet} mt-10`}>
          Afficher plus de titres
        </button>
      ) : null}
    </div>
  )
}
