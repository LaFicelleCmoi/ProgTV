import type { Airing, Channel, ProgramCategory } from '../types/tv'
import type { ScheduledProgram } from './programmeFeed'

export class GuideIndex {
  readonly channels: Channel[]
  readonly days: string[]
  readonly channelById: ReadonlyMap<string, Channel>
  private readonly byChannel: ReadonlyMap<string, Airing[]>
  private readonly byId: ReadonlyMap<string, Airing>
  private programs: Map<string, Airing[]> | null = null

  constructor(channels: Channel[], days: string[], byChannel: ReadonlyMap<string, Airing[]> = new Map(), byId: ReadonlyMap<string, Airing> = new Map()) {
    this.channels = channels
    this.days = days
    this.channelById = new Map(channels.map((channel) => [channel.id, channel]))
    this.byChannel = byChannel
    this.byId = byId
  }

  extend(chunks: ReadonlyMap<string, ScheduledProgram[]>[]) {
    const byChannel = new Map(this.byChannel)
    const byId = new Map(this.byId)
    const touched = new Set<string>()
    for (const chunk of chunks) {
      for (const [channelId, items] of chunk) {
        const channel = this.channelById.get(channelId)
        if (!channel) continue
        const added = items.flatMap((item) => {
          if (byId.has(item.broadcast.id)) return []
          const airing: Airing = { ...item, channel }
          byId.set(item.broadcast.id, airing)
          return [airing]
        })
        byChannel.set(channelId, [...(byChannel.get(channelId) ?? []), ...added])
        touched.add(channelId)
      }
    }
    for (const channelId of touched) byChannel.get(channelId)?.sort((a, b) => a.broadcast.start - b.broadcast.start)
    return new GuideIndex(this.channels, this.days, byChannel, byId)
  }

  airingById(id: string): Airing | null {
    return this.byId.get(id) ?? null
  }

  between(channelId: string, from: number, to: number): Airing[] {
    const found: Airing[] = []
    for (const airing of this.byChannel.get(channelId) ?? []) {
      if (airing.broadcast.start >= to) break
      if (airing.broadcast.end > from) found.push(airing)
    }
    return found
  }

  startingBetween(channels: Channel[], from: number, to: number, category?: ProgramCategory): Airing[] {
    return channels
      .flatMap((channel) => this.between(channel.id, from, to))
      .filter(({ broadcast, program }) => broadcast.start >= from && (!category || program.category === category))
      .sort((a, b) => a.broadcast.start - b.broadcast.start)
  }

  liveOn(channels: Channel[], time: number): Airing[] {
    return channels.flatMap((channel) => this.between(channel.id, time, time + 1))
  }

  ofProgram(programId: string): Airing[] {
    if (!this.programs) {
      const programs = new Map<string, Airing[]>()
      for (const { id } of this.channels) {
        for (const airing of this.byChannel.get(id) ?? []) {
          const list = programs.get(airing.program.id)
          if (list) list.push(airing)
          else programs.set(airing.program.id, [airing])
        }
      }
      for (const list of programs.values()) list.sort((a, b) => a.broadcast.start - b.broadcast.start)
      this.programs = programs
    }
    return this.programs.get(programId) ?? []
  }

  nextOfProgram(programId: string, now: number, preferredChannel?: string): Airing | null {
    const upcoming = this.ofProgram(programId).filter(({ broadcast }) => broadcast.end > now)
    return upcoming.find(({ channel }) => channel.id === preferredChannel) ?? upcoming[0] ?? null
  }
}
