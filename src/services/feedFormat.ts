import type { Channel, ProgramCategory } from '../types/tv.ts'

export interface RawBroadcast {
  start: number
  end: number
  title: string
  category: ProgramCategory
  genre: string
  description?: string
  subtitle?: string
  episode?: string
  image?: string
  year?: number
  rating?: string
  director?: string
  cast?: string[]
}

export type FeedChunk = Record<string, RawBroadcast[]>

export type ListingEntry = [title: string, category: ProgramCategory, genre: string, airings: [channel: number, start: number][]]

export interface Manifest {
  generatedAt: number
  source: string
  days: string[]
  groupsByDay: Record<string, string[]>
  channels: Channel[]
}
