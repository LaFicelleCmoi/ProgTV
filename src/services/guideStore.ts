import { broadcastDay, dayKey } from '../utils/time'
import type { Manifest } from './feedFormat'
import { GuideIndex } from './guideIndex'
import { loadChunk, loadManifest } from './programmeFeed'

export type ChunkStatus = 'loading' | 'ready' | 'error'

export interface GuideSnapshot {
  status: ChunkStatus
  problem: 'network' | 'outdated' | null
  index: GuideIndex | null
  updatedAt: number
  chunks: ReadonlyMap<string, ChunkStatus>
}

const chunkKey = (day: string, group: string) => `${day}/${group}`
const PRIORITY_GROUP = 'tnt'

let snapshot: GuideSnapshot = { status: 'loading', problem: null, index: null, updatedAt: 0, chunks: new Map() }
let manifest: Manifest | null = null
let hasStarted = false
const listeners = new Set<() => void>()

const publish = (change: Partial<GuideSnapshot>) => {
  snapshot = { ...snapshot, ...change }
  listeners.forEach((listener) => listener())
}

const markChunks = (keys: string[], status: ChunkStatus) => {
  const chunks = new Map(snapshot.chunks)
  for (const key of keys) chunks.set(key, status)
  return chunks
}

export const ensureChunks = async (days: string[], groups: string[]) => {
  const known = manifest
  if (!known) return
  const missing = days
    .flatMap((day) => groups.map((group) => ({ day, group, key: chunkKey(day, group) })))
    .filter(({ key }) => !snapshot.chunks.has(key) || snapshot.chunks.get(key) === 'error')
  const isPublished = ({ day, group }: { day: string; group: string }) => known.groupsByDay[day]?.includes(group) ?? false
  const wanted = missing.filter(isPublished)
  const unpublished = missing.filter((chunk) => !isPublished(chunk))
  if (unpublished.length > 0) publish({ chunks: markChunks(unpublished.map(({ key }) => key), 'ready') })
  if (wanted.length === 0) return

  publish({ chunks: markChunks(wanted.map(({ key }) => key), 'loading') })
  const results = await Promise.allSettled(wanted.map(({ day, group }) => loadChunk(day, group)))
  const loaded = results.flatMap((result) => (result.status === 'fulfilled' ? [result.value] : []))
  const chunks = new Map(snapshot.chunks)
  results.forEach((result, position) => chunks.set(wanted[position].key, result.status === 'fulfilled' ? 'ready' : 'error'))
  publish({ index: snapshot.index?.extend(loaded) ?? null, chunks })
}

export const startGuide = async () => {
  if (hasStarted) return
  hasStarted = true
  publish({ status: 'loading', problem: null })
  try {
    manifest = await loadManifest()
    const today = dayKey(broadcastDay(Date.now()))
    if (!manifest.days.includes(today)) {
      hasStarted = false
      publish({ status: 'error', problem: 'outdated' })
      return
    }
    publish({ index: new GuideIndex(manifest.channels, manifest.days), updatedAt: manifest.generatedAt })
    await ensureChunks([today], [PRIORITY_GROUP])
    if (snapshot.chunks.get(chunkKey(today, PRIORITY_GROUP)) !== 'ready') throw new Error('Journée en cours indisponible')
    publish({ status: 'ready' })
    void ensureChunks(manifest.days.filter((day) => day > today), [PRIORITY_GROUP])
  } catch {
    hasStarted = false
    publish({ status: 'error', problem: 'network', chunks: new Map() })
  }
}

export const guideStore = {
  get: () => snapshot,
  subscribe: (listener: () => void) => {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
}

export const statusOf = (chunks: GuideSnapshot['chunks'], days: string[], groups: string[]): ChunkStatus => {
  const statuses = days.flatMap((day) => groups.map((group) => chunks.get(chunkKey(day, group)) ?? 'loading'))
  if (statuses.includes('loading')) return 'loading'
  return statuses.includes('error') ? 'error' : 'ready'
}
