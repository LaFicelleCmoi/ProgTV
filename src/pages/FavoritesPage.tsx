import { X } from 'lucide-react'
import { Link } from 'react-router'
import { AiringRow } from '../components/programs/AiringRow'
import { buttonStyle } from '../components/ui/button'
import { LoadProblem } from '../components/ui/LoadProblem'
import { PageHeader } from '../components/ui/PageHeader'
import { RowsSkeleton } from '../components/ui/RowsSkeleton'
import { StateMessage } from '../components/ui/StateMessage'
import { useFavoriteActions } from '../context/favoriteActions'
import { useGuide, useSchedule } from '../context/guide'
import { useFavorites } from '../hooks/useFavorites'
import { useNow } from '../hooks/useNow'
import { useProgramSheet } from '../hooks/useProgramSheet'
import { broadcastDay, dayKey, formatWhen } from '../utils/time'

export const FavoritesPage = () => {
  const index = useGuide()
  const favorites = useFavorites()
  const now = useNow()
  const { open } = useProgramSheet()
  const { toggle } = useFavoriteActions()
  const today = dayKey(broadcastDay(now))
  const groups = [...new Set(['tnt', ...favorites.flatMap(({ channelId }) => index.channelById.get(channelId)?.group ?? [])])]
  const { status, retry } = useSchedule(index.days.filter((day) => day >= today), groups)

  const entries = favorites.map((favorite) => ({ favorite, airing: index.nextOfProgram(favorite.programId, now, favorite.channelId) }))
  const upcoming = entries
    .flatMap(({ airing }) => airing ?? [])
    .sort((a, b) => a.broadcast.start - b.broadcast.start)
  const unscheduled = entries.filter(({ airing }) => !airing)

  if (favorites.length === 0) {
    return (
      <div className="page-gutter">
        <PageHeader title="Favoris" />
        <StateMessage
          title="Gardez ici ce que vous voulez voir"
          action={
            <Link to="/ce-soir" className={buttonStyle.primary}>
              Choisir un programme pour ce soir
            </Link>
          }
        >
          Touchez le cœur d'un programme pour l'enregistrer. Vous retrouverez ici sa prochaine diffusion, même après avoir
          fermé TVora.
        </StateMessage>
      </div>
    )
  }

  return (
    <div className="page-gutter">
      <PageHeader title="Favoris">Classés par prochaine diffusion. Ils restent enregistrés sur cet appareil.</PageHeader>
      {status === 'error' ? <LoadProblem onRetry={retry} /> : null}
      {status === 'loading' && upcoming.length === 0 ? <RowsSkeleton count={favorites.length} /> : null}
      <ul className="grid grid-cols-1 gap-x-10 gap-y-3 xl:grid-cols-2">
        {upcoming.map((airing) => (
          <AiringRow
            key={airing.program.id}
            airing={airing}
            when={formatWhen(airing.broadcast.start, airing.broadcast.end, now)}
            showSummary
            onOpen={open}
          />
        ))}
      </ul>
      {status === 'ready' && unscheduled.length > 0 ? (
        <section className="mt-12">
          <h2 className="text-xl font-semibold">Pas de diffusion annoncée pour le moment</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {unscheduled.map(({ favorite }) => (
              <li key={favorite.programId} className="flex h-11 items-center rounded-xl bg-panel pl-4">
                {favorite.title}
                <button type="button" onClick={() => toggle(favorite)} aria-label={`Retirer ${favorite.title} des favoris`} className="grid size-11 place-items-center text-muted hover:text-ink">
                  <X className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  )
}
