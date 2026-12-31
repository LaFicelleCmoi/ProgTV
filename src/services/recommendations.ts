import type { Airing, Channel, ProgramCategory } from '../types/tv'
import { isSharpImage } from '../utils/images'
import { addDays, broadcastDay, MINUTE, timeOn } from '../utils/time'
import type { GuideIndex } from './guideIndex'

const EVENING_START = 18
const MAX_STEPS = 5
const MAX_WAIT = 50 * MINUTE

const CATEGORY_WEIGHT: Record<ProgramCategory, number> = {
  film: 5,
  serie: 3,
  documentaire: 3,
  divertissement: 3,
  sport: 3,
  info: 0,
  jeunesse: 0,
}

const scoreOf = ({ program, broadcast, channel }: Airing) => {
  const minutes = (broadcast.end - broadcast.start) / MINUTE
  return (
    CATEGORY_WEIGHT[program.category] +
    (isSharpImage(program.image) ? 4 : program.image ? 0 : -4) +
    (minutes >= 45 ? 2 : -1) +
    (program.description.length > 120 ? 2 : 0) +
    (channel.number ? Math.max(0, 13 - channel.number) / 3 : 0)
  )
}

const best = (airings: Airing[], bonus: (airing: Airing) => number = () => 0) =>
  airings.reduce<{ airing: Airing; score: number } | null>((top, airing) => {
    const score = scoreOf(airing) + bonus(airing)
    return top && top.score >= score ? top : { airing, score }
  }, null)?.airing ?? null

export const eveningBounds = (day: Date) => ({
  start: timeOn(day, EVENING_START),
  prime: timeOn(day, 20, 45),
  late: timeOn(day, 22, 15),
  end: timeOn(addDays(day, 1), 2),
})

export const planEvening = (index: GuideIndex, channels: Channel[], now: number): Airing[] => {
  const evening = eveningBounds(broadcastDay(now))
  const plan: Airing[] = []
  const seen = new Set<string>()
  const fresh = (airing: Airing) => !seen.has(airing.program.id)
  const variety = (airing: Airing) => (plan.at(-1)?.channel.id === airing.channel.id ? -1.5 : 0)
  const add = (airing: Airing) => {
    plan.push(airing)
    seen.add(airing.program.id)
  }

  if (now > evening.start) {
    const hidesPrimeTime = ({ broadcast }: Airing) => broadcast.start < evening.prime && broadcast.end > evening.prime + 30 * MINUTE
    const live = best(
      index.liveOn(channels, now).filter(({ broadcast }) => broadcast.end - now > 15 * MINUTE),
      (airing) => (hidesPrimeTime(airing) ? -8 : 0),
    )
    if (live) add(live)
  }

  while (plan.length < MAX_STEPS) {
    const cursor = plan.at(-1)?.broadcast.end ?? Math.max(evening.start, now)
    if (cursor >= evening.end && plan.length > 1) break
    const next = best(index.startingBetween(channels, cursor - 6 * MINUTE, cursor + MAX_WAIT).filter(fresh), variety)
    if (!next) break
    add(next)
  }

  return plan
}

export const headlineIndex = (plan: Airing[]) => {
  const top = best(plan, ({ broadcast }) => {
    const hour = new Date(broadcast.start).getHours()
    if (hour >= 20 && hour < 22) return 3
    return hour >= 23 || hour < 6 ? -5 : 0
  })
  return top ? plan.indexOf(top) : 0
}

export const bestOf = (airings: Airing[], count: number) => {
  const seen = new Set<string>()
  return airings
    .toSorted((a, b) => scoreOf(b) - scoreOf(a))
    .filter(({ program }) => !seen.has(program.id) && seen.add(program.id))
    .slice(0, count)
}

export const weekHighlights = (index: GuideIndex, channels: Channel[], today: Date, count: number) => {
  const seen = new Set<string>()
  const picks: Airing[] = []
  for (let offset = 1; offset <= count; offset += 1) {
    const day = addDays(today, offset)
    const previous = picks.at(-1)
    const pick = best(
      index
        .startingBetween(channels, timeOn(day, 20, 40), timeOn(day, 22))
        .filter(({ program }) => isSharpImage(program.image) && !seen.has(program.id)),
      ({ program, channel }) => (program.category === previous?.program.category ? -3 : 0) + (channel.id === previous?.channel.id ? -3 : 0),
    )
    if (!pick) continue
    seen.add(pick.program.id)
    picks.push(pick)
  }
  return picks
}
