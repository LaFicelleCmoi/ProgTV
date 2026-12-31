import { Check, Plus } from 'lucide-react'
import { useParams } from 'react-router'
import { buttonStyle } from '../components/ui/button'
import { DayPicker } from '../components/ui/DayPicker'
import { LiveTag } from '../components/ui/LiveTag'
import { LoadProblem } from '../components/ui/LoadProblem'
import { PageHeader } from '../components/ui/PageHeader'
import { ProgramImage } from '../components/ui/ProgramImage'
import { ProgressBar } from '../components/ui/ProgressBar'
import { RowsSkeleton } from '../components/ui/RowsSkeleton'
import { StateMessage } from '../components/ui/StateMessage'
import { useGuide, useSchedule } from '../context/guide'
import { OFFER_LABELS, THEME_LABELS } from '../data/labels'
import { useGuideDay } from '../hooks/useGuideDay'
import { toggleChannel, usePreferences } from '../hooks/usePreferences'
import { useProgramSheet } from '../hooks/useProgramSheet'
import { addDays, DAY_START_HOUR, formatHour, parseDayKey, timeOn } from '../utils/time'
import { NotFoundPage } from './NotFoundPage'

export const ChannelPage = () => {
  const { channelId = '' } = useParams()
  const index = useGuide()
  const { key, now, setDay } = useGuideDay()
  const { open } = useProgramSheet()
  const { channelIds } = usePreferences()
  const channel = index.channelById.get(channelId)
  const day = parseDayKey(key)
  const { status, retry } = useSchedule([key], channel ? [channel.group] : [])

  if (!channel || !day) return <NotFoundPage />

  const airings = index.between(channel.id, timeOn(day, DAY_START_HOUR), timeOn(addDays(day, 1), DAY_START_HOUR))
  const isChosen = channelIds.includes(channel.id)
  const position = channel.number ? `Canal ${channel.number}. ` : ''

  return (
    <div className="page-gutter max-w-6xl">
      <PageHeader title={channel.name}>
        {position}
        {channel.area ? `${OFFER_LABELS[channel.offer]}, ${channel.area}.` : `${THEME_LABELS[channel.theme]}, ${OFFER_LABELS[channel.offer]}.`}
      </PageHeader>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <DayPicker value={key} now={now} onChange={setDay} />
        <button type="button" aria-pressed={isChosen} onClick={() => toggleChannel(channel.id)} className={buttonStyle.quiet}>
          {isChosen ? <Check className="size-5" /> : <Plus className="size-5" />}
          {isChosen ? 'Dans mes chaînes' : 'Ajouter à mes chaînes'}
        </button>
      </div>
      {status === 'error' ? <LoadProblem onRetry={retry} /> : null}
      {status === 'loading' && airings.length === 0 ? <RowsSkeleton count={6} /> : null}
      {status === 'ready' && airings.length === 0 ? (
        <StateMessage role="status" title="Horaires non communiqués">
          {channel.name} n'a pas transmis ses programmes pour cette journée. Essayez un autre jour.
        </StateMessage>
      ) : null}
      <ol>
        {airings.map(({ broadcast, program }) => {
          const isLive = broadcast.start <= now && now < broadcast.end
          const isPast = broadcast.end <= now
          return (
            <li key={broadcast.id}>
              <button
                type="button"
                onClick={() => open(broadcast.id)}
                className={`-mx-3 grid w-[calc(100%+1.5rem)] grid-cols-[4rem_1fr_auto] items-center gap-4 rounded-2xl px-3 py-3 text-left transition-colors sm:grid-cols-[5.5rem_1fr_auto] sm:gap-6 ${isLive ? 'bg-panel' : 'hover:bg-panel'} ${isPast ? 'text-muted' : ''}`}
              >
                <span className="self-start pt-1 text-xl font-bold sm:text-2xl">{formatHour(broadcast.start)}</span>
                <span className="min-w-0">
                  <span className="flex items-center gap-3">
                    <span className="truncate text-lg font-semibold">{program.title}</span>
                    {isLive ? <LiveTag className="shrink-0" /> : null}
                  </span>
                  <span className="line-clamp-2 text-sm leading-snug text-muted">{program.genre}. {program.summary}</span>
                  {isLive ? <ProgressBar start={broadcast.start} end={broadcast.end} now={now} className="mt-3" /> : null}
                </span>
                <ProgramImage program={program} size="thumb" className={`h-16 w-20 rounded-xl sm:h-20 sm:w-36 ${isPast ? 'opacity-50' : ''}`} />
              </button>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
