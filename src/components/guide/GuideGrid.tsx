import { useCallback, useEffect, useEffectEvent, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type Ref } from 'react'
import { useGuide } from '../../context/guide'
import type { Channel, ProgramCategory } from '../../types/tv'
import { formatHour, HOUR } from '../../utils/time'
import { CHANNEL_WIDTH, HEADER_HEIGHT, HOUR_WIDTH, ROW_HEIGHT, toPixels } from './geometry'
import { GuideRow } from './GuideRow'

export interface GuideGridHandle {
  scrollToTime: (time: number) => void
  shift: (hours: number) => void
}

interface GuideGridProps {
  ref: Ref<GuideGridHandle>
  channels: Channel[]
  dayStart: number
  dayEnd: number
  anchor: number
  now: number
  category: ProgramCategory | null
  isLoading: boolean
  onOpen: (broadcastId: string) => void
}

const OVERSCAN = 4
const LEAD = 0.5 * HOUR

export const GuideGrid = ({ ref, channels, dayStart, dayEnd, anchor, now, category, isLoading, onOpen }: GuideGridProps) => {
  const index = useGuide()
  const scroller = useRef<HTMLDivElement>(null)
  const pendingFocus = useRef<string | null>(null)
  const [range, setRange] = useState({ first: 0, last: 14 })
  const isToday = now >= dayStart && now < dayEnd

  const measure = useCallback(() => {
    const element = scroller.current
    if (!element) return
    const first = Math.max(0, Math.floor(element.scrollTop / ROW_HEIGHT) - OVERSCAN)
    const last = Math.ceil((element.scrollTop + element.clientHeight) / ROW_HEIGHT) + OVERSCAN
    setRange((current) => (current.first === first && current.last === last ? current : { first, last }))
  }, [])

  const scrollToTime = useCallback(
    (time: number, behavior: ScrollBehavior = 'smooth') =>
      scroller.current?.scrollTo({ left: toPixels(Math.max(0, time - LEAD - dayStart)), behavior }),
    [dayStart],
  )

  useImperativeHandle(
    ref,
    () => ({
      scrollToTime,
      shift: (hours) => scroller.current?.scrollBy({ left: hours * HOUR_WIDTH, behavior: 'smooth' }),
    }),
    [scrollToTime],
  )

  const showAnchor = useEffectEvent(() => scrollToTime(anchor, 'instant'))

  useLayoutEffect(() => {
    showAnchor()
  }, [dayStart])

  useLayoutEffect(() => {
    scroller.current?.scrollTo({ top: 0, behavior: 'instant' })
    measure()
  }, [channels, measure])

  useEffect(() => {
    const observer = new ResizeObserver(measure)
    if (scroller.current) observer.observe(scroller.current)
    return () => observer.disconnect()
  }, [measure])

  const focusBroadcast = useCallback((id: string) => {
    const target = scroller.current?.querySelector<HTMLElement>(`[data-broadcast="${CSS.escape(id)}"]`)
    if (!target || !scroller.current) return false
    target.focus({ preventScroll: true })
    const view = scroller.current
    const left = target.offsetLeft
    const visibleWidth = view.clientWidth - CHANNEL_WIDTH
    if (left < view.scrollLeft || left > view.scrollLeft + visibleWidth - 120) view.scrollTo({ left: left - 40 })
    return true
  }, [])

  useEffect(() => {
    if (pendingFocus.current && focusBroadcast(pendingFocus.current)) pendingFocus.current = null
  }, [range, focusBroadcast])

  const rows = useMemo(
    () =>
      channels.slice(range.first, range.last).map((channel, position) => ({
        channel,
        row: range.first + position,
        airings: index.between(channel.id, dayStart, dayEnd),
      })),
    [index, channels, range, dayStart, dayEnd],
  )

  const onKeyDown = (event: KeyboardEvent) => {
    const id = (event.target as HTMLElement).dataset.broadcast
    const current = id ? index.airingById(id)?.broadcast : undefined
    if (!current) return
    const row = channels.findIndex((channel) => channel.id === current.channelId)
    let next: string | undefined
    if (event.key === 'ArrowRight') next = index.between(current.channelId, current.end, Math.min(current.end + 1, dayEnd))[0]?.broadcast.id
    else if (event.key === 'ArrowLeft') next = current.start > dayStart ? index.between(current.channelId, current.start - 1, current.start)[0]?.broadcast.id : undefined
    else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      const channel = channels[row + (event.key === 'ArrowDown' ? 1 : -1)]
      const time = Math.max(current.start, dayStart) + 1
      next = channel && index.between(channel.id, time, time + 1)[0]?.broadcast.id
      if (next && scroller.current) {
        const top = (row + (event.key === 'ArrowDown' ? 1 : -1)) * ROW_HEIGHT
        const view = scroller.current
        const bottom = top + ROW_HEIGHT * 2 + HEADER_HEIGHT
        if (top < view.scrollTop) view.scrollTo({ top })
        else if (bottom > view.scrollTop + view.clientHeight) view.scrollTo({ top: bottom - view.clientHeight })
      }
    } else return
    event.preventDefault()
    if (next && !focusBroadcast(next)) pendingFocus.current = next
  }

  const hours = Array.from({ length: Math.round((dayEnd - dayStart) / HOUR) }, (_, hour) => dayStart + hour * HOUR)

  return (
    <div
      ref={scroller}
      role="grid"
      aria-label="Grille des programmes"
      aria-rowcount={channels.length + 1}
      onScroll={measure}
      onKeyDown={onKeyDown}
      className="relative min-h-0 flex-1 overflow-auto overscroll-contain"
    >
      <div className="relative" style={{ width: CHANNEL_WIDTH + toPixels(dayEnd - dayStart), height: HEADER_HEIGHT + channels.length * ROW_HEIGHT }}>
        <div role="row" className="sticky top-0 z-20 flex bg-night" style={{ height: HEADER_HEIGHT }}>
          <span className="sticky left-0 z-10 shrink-0 bg-night" style={{ width: CHANNEL_WIDTH }} />
          {hours.map((hour) => (
            <span key={hour} role="columnheader" className="shrink-0 self-center pl-3 text-base font-semibold text-muted" style={{ width: HOUR_WIDTH }}>
              {formatHour(hour)}
            </span>
          ))}
          {isToday ? (
            <span
              className="absolute top-1.5 -z-0 -translate-x-1/2 rounded-md bg-live px-2 py-1 text-sm font-bold text-night"
              style={{ left: CHANNEL_WIDTH + toPixels(now - dayStart) }}
            >
              {formatHour(now)}
            </span>
          ) : null}
        </div>
        <div className="relative">
          {rows.map(({ channel, row, airings }) => {
            const live = isToday ? airings.find(({ broadcast }) => broadcast.start <= now && now < broadcast.end) : undefined
            const tabStop = airings.find(({ broadcast }) => broadcast.start <= anchor && anchor < broadcast.end)
            const past = airings.findLast(({ broadcast }) => broadcast.end <= now)
            return (
              <GuideRow
                key={channel.id}
                channel={channel}
                airings={airings}
                row={row}
                dayStart={dayStart}
                liveId={live?.broadcast.id}
                pastBefore={past?.broadcast.end ?? 0}
                tabStopId={(tabStop ?? airings[0])?.broadcast.id}
                category={category}
                isLoading={isLoading}
                onOpen={onOpen}
              />
            )
          })}
        </div>
        {isToday ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute z-[6] w-0.5 bg-live"
            style={{ left: CHANNEL_WIDTH + toPixels(now - dayStart), top: HEADER_HEIGHT, bottom: 0 }}
          />
        ) : null}
      </div>
    </div>
  )
}
