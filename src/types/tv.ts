export type ProgramCategory =
  | 'film'
  | 'serie'
  | 'divertissement'
  | 'documentaire'
  | 'sport'
  | 'info'
  | 'jeunesse'

export type ChannelOffer = 'tnt' | 'thematique' | 'local' | 'outremer' | 'etranger'

export type ChannelTheme =
  | 'generaliste'
  | 'divertissement'
  | 'series'
  | 'cinema'
  | 'sport'
  | 'musique'
  | 'documentaire'
  | 'info'
  | 'jeunesse'
  | 'culture'
  | 'jeune-adulte'
  | 'local'
  | 'outremer'

export interface Channel {
  id: string
  name: string
  offer: ChannelOffer
  theme: ChannelTheme
  color: string
  group: string
  number?: number
  area?: string
  isSilent?: boolean
}

export interface Program {
  id: string
  title: string
  category: ProgramCategory
  genre: string
  summary: string
  description: string
  subtitle?: string
  image?: string
  year?: number
  episode?: string
  director?: string
  cast?: string[]
  rating?: string
}

export interface Broadcast {
  id: string
  programId: string
  channelId: string
  start: number
  end: number
}

export interface Favorite {
  programId: string
  title: string
  channelId: string
  addedAt: number
}

export interface Airing {
  broadcast: Broadcast
  program: Program
  channel: Channel
}
