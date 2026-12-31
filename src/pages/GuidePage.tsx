import { useMemo, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useSearchParams } from 'react-router'
import { GuideGrid, type GuideGridHandle } from '../components/guide/GuideGrid'
import { GuideList } from '../components/guide/GuideList'
import { buttonStyle } from '../components/ui/button'
import { DayPicker } from '../components/ui/DayPicker'
import { LoadProblem } from '../components/ui/LoadProblem'
import { SelectField } from '../components/ui/SelectField'
import { useGuide, useSchedule } from '../context/guide'
import { CATEGORY_LABELS, OFFER_LABELS, THEME_LABELS } from '../data/labels'
import { useGuideDay } from '../hooks/useGuideDay'
import { useIsDesktop } from '../hooks/useMediaQuery'
import { usePreferences } from '../hooks/usePreferences'
import { useProgramSheet } from '../hooks/useProgramSheet'
import type { Channel, ChannelOffer, ChannelTheme, ProgramCategory } from '../types/tv'
import { addDays, DAY_START_HOUR, formatHour, HOUR, MINUTE, timeOn } from '../utils/time'

type Scope = 'miennes' | 'toutes' | ChannelOffer | `theme:${ChannelTheme}`

const CATEGORIES = [
  { value: '', label: 'Toutes les catégories' },
  ...Object.entries(CATEGORY_LABELS).map(([value, label]) => ({ value, label })),
]

const MOMENTS = [
  { label: 'Matin', hour: 7, offset: 0 },
  { label: 'Midi', hour: 12, offset: 0 },
  { label: 'Après-midi', hour: 15, offset: 0 },
  { label: 'Soirée', hour: 21, offset: 0 },
  { label: 'Nuit', hour: 0, offset: 1 },
]

const THEMES: ChannelTheme[] = ['cinema', 'series', 'sport', 'documentaire', 'divertissement', 'jeunesse', 'musique', 'info', 'culture', 'generaliste', 'jeune-adulte']

const inScope = (channel: Channel, scope: Scope, mine: ReadonlySet<string>) => {
  if (scope === 'toutes') return true
  if (scope === 'miennes') return mine.has(channel.id)
  if (scope.startsWith('theme:')) return channel.theme === scope.slice(6)
  return channel.offer === scope
}

export const GuidePage = () => {
  const index = useGuide()
  const isDesktop = useIsDesktop()
  const { key, todayKey, now, setDay } = useGuideDay()
  const { channelIds } = usePreferences()
  const { open } = useProgramSheet()
  const [params, setParams] = useSearchParams()
  const [category, setCategory] = useState('')
  const [pickedTime, setPickedTime] = useState<number | null>(null)
  const grid = useRef<GuideGridHandle>(null)

  const scopes = useMemo(() => {
    const count = (scope: Scope) => index.channels.filter((channel) => inScope(channel, scope, new Set(channelIds))).length
    const option = (value: Scope, label: string) => ({ value, label: `${label} (${count(value)})` })
    return [
      ...(channelIds.length > 0 ? [option('miennes', 'Mes chaînes')] : []),
      ...(Object.keys(OFFER_LABELS) as ChannelOffer[]).map((offer) => option(offer, OFFER_LABELS[offer])),
      option('toutes', 'Toutes les chaînes'),
      ...THEMES.map((theme) => option(`theme:${theme}`, THEME_LABELS[theme])),
    ]
  }, [index, channelIds])

  const requested = params.get('chaines') as Scope | null
  const scope = scopes.find(({ value }) => value === requested)?.value ?? 'tnt'
  const setScope = (next: Scope) =>
    setParams(
      (current) => {
        const updated = new URLSearchParams(current)
        updated.set('chaines', next)
        return updated
      },
      { replace: true, preventScrollReset: true },
    )

  const channels = useMemo(() => {
    const mine = new Set(channelIds)
    return index.channels.filter((channel) => inScope(channel, scope, mine))
  }, [index, scope, channelIds])

  const { dayStart, dayEnd, day } = useMemo(() => {
    const current = new Date(`${key}T00:00`)
    return {
      day: current,
      dayStart: timeOn(current, DAY_START_HOUR),
      dayEnd: timeOn(addDays(current, 1), DAY_START_HOUR),
    }
  }, [key])

  const groups = useMemo(() => [...new Set(channels.map((channel) => channel.group))], [channels])
  const { status, retry } = useSchedule([key], groups)

  const isToday = key === todayKey
  const nowMinute = Math.floor(now / MINUTE) * MINUTE
  const evening = timeOn(day, 21, 15)
  const isPickedValid = pickedTime !== null && pickedTime >= dayStart && pickedTime < dayEnd
  const time = isPickedValid ? pickedTime : isToday ? nowMinute : evening
  const activeCategory = (category || null) as ProgramCategory | null

  const goTo = (target: number) => {
    setPickedTime(target)
    grid.current?.scrollToTime(target)
  }

  const goToNow = () => {
    setPickedTime(null)
    setDay(todayKey)
    if (isToday) grid.current?.scrollToTime(now)
  }

  const filters = (
    <>
      <SelectField label="Chaînes affichées" options={scopes} value={scope} onChange={setScope} />
      <SelectField label="Catégorie" options={CATEGORIES} value={category} onChange={setCategory} />
    </>
  )

  if (!isDesktop) {
    const slots = Array.from({ length: (dayEnd - dayStart) / (HOUR / 2) }, (_, slot) => dayStart + slot * (HOUR / 2))
    return (
      <div className="page-gutter pt-5">
        <h1 className="display-title text-4xl">Guide TV</h1>
        <div className="mt-5 grid max-w-xl grid-cols-2 gap-2">{filters}</div>
        <div className="mt-3">
          <DayPicker value={key} now={now} onChange={(next) => { setPickedTime(null); setDay(next) }} />
        </div>
        <div className="sticky top-16 z-20 -mx-5 flex items-center gap-2 bg-night px-5 py-3">
          <button
            type="button"
            onClick={goToNow}
            className={`h-11 shrink-0 rounded-xl px-4 font-semibold ${isToday && !isPickedValid ? 'bg-live text-night' : 'bg-raised'}`}
          >
            Maintenant
          </button>
          <SelectField
            label="Horaire"
            value={isPickedValid ? String(pickedTime) : ''}
            options={[
              { value: '', label: `À ${formatHour(time)}` },
              ...slots.map((slot) => ({ value: String(slot), label: `À ${formatHour(slot)}` })),
            ]}
            onChange={(value) => setPickedTime(value ? Number(value) : null)}
          />
          <button type="button" onClick={() => setPickedTime(evening)} className={`h-11 shrink-0 rounded-xl px-4 font-semibold ${time === evening ? 'bg-ink text-night' : 'bg-raised'}`}>
            Ce soir
          </button>
        </div>
        {status === 'error' ? <LoadProblem onRetry={retry} /> : null}
        <GuideList isLoading={status === 'loading'} channels={channels} time={time} now={now} category={activeCategory} onOpen={open} />
      </div>
    )
  }

  return (
    <div className="page-gutter flex h-[calc(100dvh-5rem)] min-h-[34rem] flex-col pt-2">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pb-3">
        <h1 className="display-title text-3xl">Guide TV</h1>
        <DayPicker value={key} now={now} onChange={(next) => { setPickedTime(null); setDay(next) }} />
      </div>
      <div className="flex items-center gap-1 pb-3">
        <button type="button" onClick={goToNow} className={`${buttonStyle.primary} mr-3 !min-h-10 px-4`}>
          Maintenant
        </button>
        {MOMENTS.map(({ label, hour, offset }) => (
          <button
            key={label}
            type="button"
            onClick={() => goTo(timeOn(addDays(day, offset), hour))}
            className="h-10 rounded-xl px-3.5 font-medium text-muted transition-colors hover:bg-panel hover:text-ink"
          >
            {label}
          </button>
        ))}
        <div className="ml-auto flex gap-2">{filters}</div>
        <button type="button" onClick={() => grid.current?.shift(-2)} aria-label="Deux heures plus tôt" className="ml-3 grid size-10 place-items-center rounded-full bg-raised hover:bg-lifted">
          <ChevronLeft className="size-5" />
        </button>
        <button type="button" onClick={() => grid.current?.shift(2)} aria-label="Deux heures plus tard" className="grid size-10 place-items-center rounded-full bg-raised hover:bg-lifted">
          <ChevronRight className="size-5" />
        </button>
      </div>
      {status === 'error' ? <LoadProblem onRetry={retry} /> : null}
      <GuideGrid
        ref={grid}
        channels={channels}
        dayStart={dayStart}
        dayEnd={dayEnd}
        anchor={time}
        now={now}
        category={activeCategory}
        isLoading={status === 'loading'}
        onOpen={open}
      />
    </div>
  )
}
