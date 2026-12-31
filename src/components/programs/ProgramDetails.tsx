import { useMemo } from 'react'
import { Heart } from 'lucide-react'
import { Link } from 'react-router'
import { useFavoriteActions } from '../../context/favoriteActions'
import { useGuide } from '../../context/guide'
import { useIsFavorite } from '../../hooks/useFavorites'
import { useNow } from '../../hooks/useNow'
import type { Airing } from '../../types/tv'
import { formatDuration, formatHour, formatLongDay, formatWhen } from '../../utils/time'
import { buttonStyle } from '../ui/button'
import { ChannelName } from '../ui/ChannelName'
import { LiveTag } from '../ui/LiveTag'
import { ProgramImage } from '../ui/ProgramImage'
import { ProgressBar } from '../ui/ProgressBar'

interface ProgramDetailsProps {
  airing: Airing
  onSelect: (broadcastId: string) => void
}

const MAX_OTHER_AIRINGS = 4

export const ProgramDetails = ({ airing, onSelect }: ProgramDetailsProps) => {
  const { program, channel, broadcast } = airing
  const index = useGuide()
  const now = useNow()
  const isFavorite = useIsFavorite(program.id)
  const { toggle } = useFavoriteActions()
  const isLive = broadcast.start <= now && now < broadcast.end

  const others = useMemo(() => {
    const upcoming = index.ofProgram(program.id).filter((item) => item.broadcast.id !== broadcast.id && item.broadcast.start > now)
    return upcoming.slice(0, MAX_OTHER_AIRINGS)
  }, [index, program.id, broadcast.id, now])

  const following = index.between(channel.id, broadcast.end, broadcast.end + 1)[0]

  const facts = [
    ['Date', formatLongDay(broadcast.start)],
    ['Horaire', `De ${formatHour(broadcast.start)} à ${formatHour(broadcast.end)}`],
    ['Durée', formatDuration(broadcast.end - broadcast.start)],
    ['Genre', program.genre],
    ['Épisode', program.episode],
    ['Réalisation', program.director],
    [program.category === 'film' || program.category === 'serie' ? 'Distribution' : 'Avec', program.cast?.join(', ')],
    ['Année', program.year?.toString()],
    ['Public', program.rating === 'Tous publics' ? program.rating : program.rating && `Déconseillé aux moins de ${program.rating.slice(1)} ans`],
  ].filter((fact): fact is [string, string] => Boolean(fact[1]))

  return (
    <article>
      <div className="relative">
        <ProgramImage program={program} size="large" priority className="aspect-[16/10] w-full" />
        <div className="absolute inset-0 bg-linear-to-t from-panel via-panel/10 to-transparent" />
        {isLive ? <LiveTag className="absolute top-6 left-6" /> : null}
      </div>
      <div className="relative -mt-12 px-6 pb-12 sm:px-8">
        <ChannelName channel={channel} className="text-lg" />
        <h2 className="display-title mt-1 text-3xl sm:text-4xl">{program.title}</h2>
        <p className="mt-3 text-lg">{formatWhen(broadcast.start, broadcast.end, now)}</p>
        {isLive ? <ProgressBar start={broadcast.start} end={broadcast.end} now={now} className="mt-4" /> : null}
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={() => toggle({ programId: program.id, title: program.title, channelId: channel.id })} aria-pressed={isFavorite} className={isFavorite ? buttonStyle.quiet : buttonStyle.primary}>
            <Heart className={`size-5 ${isFavorite ? 'fill-accent-soft text-accent-soft' : ''}`} />
            {isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
          </button>
          <Link to={`/chaine/${channel.id}`} className={buttonStyle.quiet}>
            Programme de {channel.name}
          </Link>
        </div>
        {program.subtitle && program.subtitle !== program.description ? <p className="mt-8 text-lg font-semibold">{program.subtitle}</p> : null}
        <p className="mt-4 max-w-prose leading-relaxed text-ink/90">
          {program.description || "La chaîne n'a pas communiqué de résumé pour ce programme."}
        </p>
        <dl className="mt-8 grid grid-cols-[7rem_1fr] gap-x-4 gap-y-3">
          {facts.map(([term, value]) => (
            <div key={term} className="contents">
              <dt className="text-muted">{term}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        {following ? (
          <section className="mt-10">
            <h3 className="text-lg font-semibold">Juste après sur {channel.name}</h3>
            <AiringLine airing={following} time={formatHour(following.broadcast.start)} label={following.program.title} onSelect={onSelect} />
          </section>
        ) : null}
        {others.length > 0 ? (
          <section className="mt-8">
            <h3 className="text-lg font-semibold">Autres diffusions</h3>
            {others.map((item) => (
              <AiringLine
                key={item.broadcast.id}
                airing={item}
                time={formatWhen(item.broadcast.start, item.broadcast.end, now)}
                label={item.channel.name}
                onSelect={onSelect}
              />
            ))}
          </section>
        ) : null}
      </div>
    </article>
  )
}

interface AiringLineProps {
  airing: Airing
  time: string
  label: string
  onSelect: (broadcastId: string) => void
}

const AiringLine = ({ airing, time, label, onSelect }: AiringLineProps) => (
  <button
    type="button"
    onClick={() => onSelect(airing.broadcast.id)}
    className="mt-2 flex min-h-12 w-full items-center justify-between gap-4 rounded-xl bg-raised px-4 py-2 text-left transition-colors hover:bg-lifted"
  >
    <span className="font-medium">{label}</span>
    <span className="shrink-0 text-muted">{time}</span>
  </button>
)
