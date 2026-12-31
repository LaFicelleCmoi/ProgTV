import { THEME_LABELS } from '../data/labels'
import type { Channel, ProgramCategory } from '../types/tv'
import { normalize } from '../utils/text'
import { MINUTE } from '../utils/time'
import type { ListingEntry } from './feedFormat'
import { broadcastId } from './programmeFeed'

export interface ListedProgram {
  title: string
  category: ProgramCategory
  genre: string
  airings: { id: string; channel: Channel; start: number }[]
}

interface Entry<T> {
  item: T
  title: string
  words: string[]
  context: string
  bonus: number
}

export interface SearchResults {
  programs: ListedProgram[]
  channels: Channel[]
}

const toEntry = <T,>(item: T, title: string, context: string, bonus: number): Entry<T> => {
  const normalized = normalize(title)
  return { item, title: normalized, words: normalized.split(/[^a-z0-9+]+/), context: normalize(context), bonus }
}

const rank = <T,>({ title, words, context, bonus }: Entry<T>, terms: string[], query: string) => {
  if (title === query) return 100 + bonus
  if (title.startsWith(query)) return 80 + bonus
  let score = 0
  for (const term of terms) {
    if (words.some((word) => word.startsWith(term))) score += 40
    else if (title.includes(term)) score += 16
    else if (context.includes(term)) score += 8
    else return 0
  }
  return score / terms.length + bonus
}

const toListed = (channels: Channel[], [title, category, genre, airings]: ListingEntry): ListedProgram => ({
  title,
  category,
  genre,
  airings: airings
    .map(([position, start]) => ({ id: broadcastId(channels[position].id, start), channel: channels[position], start: start * MINUTE }))
    .sort((a, b) => a.start - b.start),
})

export const createSearch = (listing: ListingEntry[], channels: Channel[]) => {
  const programEntries = listing.map((entry) => {
    const item = toListed(channels, entry)
    return toEntry(item, item.title, `${item.genre} ${item.category}`, item.airings.some(({ channel }) => channel.offer === 'tnt') ? 6 : 0)
  })
  const channelEntries = channels.map((channel) =>
    toEntry(channel, channel.name, [THEME_LABELS[channel.theme], channel.area].join(' '), channel.offer === 'tnt' ? 6 : 0),
  )

  const run = <T,>(entries: Entry<T>[], terms: string[], query: string) =>
    entries
      .map((entry) => ({ item: entry.item, score: rank(entry, terms, query) }))
      .filter(({ score }) => score > 6)
      .sort((a, b) => b.score - a.score)
      .map(({ item }) => item)

  return (input: string): SearchResults => {
    const query = normalize(input)
    if (!query) return { programs: [], channels: [] }
    const terms = query.split(/\s+/)
    return { programs: run(programEntries, terms, query), channels: run(channelEntries, terms, query) }
  }
}
