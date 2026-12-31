import { useSyncExternalStore } from 'react'
import { createPersistentStore } from '../services/persistentStore'

export interface Preferences {
  name: string
  channelIds: string[]
}

const isPreferences = (value: unknown): value is Preferences => {
  if (typeof value !== 'object' || value === null) return false
  const { name, channelIds } = value as Partial<Preferences>
  return typeof name === 'string' && Array.isArray(channelIds) && channelIds.every((id) => typeof id === 'string')
}

const store = createPersistentStore<Preferences>('tvora:preferences:v1', { name: '', channelIds: [] }, isPreferences)

export const setName = (name: string) => store.set((current) => ({ ...current, name }))

export const toggleChannel = (channelId: string) =>
  store.set((current) => ({
    ...current,
    channelIds: current.channelIds.includes(channelId)
      ? current.channelIds.filter((id) => id !== channelId)
      : [...current.channelIds, channelId],
  }))

export const clearChannels = () => store.set((current) => ({ ...current, channelIds: [] }))

export const usePreferences = () => useSyncExternalStore(store.subscribe, store.get)
