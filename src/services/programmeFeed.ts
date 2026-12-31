import type { Broadcast, Channel, Program } from '../types/tv'
import { MINUTE } from '../utils/time'
import { slugify } from '../utils/text'
import type { FeedChunk, ListingEntry, Manifest, RawBroadcast } from './feedFormat'

const BASE = `${import.meta.env.BASE_URL}programmes`

export interface ScheduledProgram {
  broadcast: Broadcast
  program: Program
}

const getJson = async <T,>(path: string): Promise<T> => {
  const response = await fetch(`${BASE}/${path}`, { cache: 'no-cache' })
  if (!response.ok) throw new Error(`${path} indisponible (${response.status})`)
  return (await response.json()) as T
}

export const broadcastId = (channelId: string, startMinute: number) => `${channelId}-${startMinute}`

export const parseBroadcastId = (id: string) => {
  const match = id.match(/^(.+)-(\d+)$/)
  return match ? { channelId: match[1], start: Number(match[2]) * MINUTE } : null
}

const toScheduled = (channelId: string, raw: RawBroadcast): ScheduledProgram => {
  const { start, end, description, ...details } = raw
  const programId = slugify(raw.title)
  const text = description ?? raw.subtitle ?? ''
  return {
    broadcast: {
      id: broadcastId(channelId, start),
      programId,
      channelId,
      start: start * MINUTE,
      end: end * MINUTE,
    },
    program: { ...details, id: programId, summary: text, description: text },
  }
}

export const loadManifest = () => getJson<Manifest>('index.json')

export const loadListing = () => getJson<ListingEntry[]>('titres.json')

export const loadChunk = async (day: string, group: Channel['group']) => {
  const chunk = await getJson<FeedChunk>(`${day}/${group}.json`)
  return new Map(
    Object.entries(chunk).map(([channelId, broadcasts]) => [channelId, broadcasts.map((raw) => toScheduled(channelId, raw))]),
  )
}
