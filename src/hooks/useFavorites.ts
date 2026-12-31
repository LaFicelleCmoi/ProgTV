import { useSyncExternalStore } from 'react'
import { createPersistentStore } from '../services/persistentStore'
import type { Favorite } from '../types/tv'

const isFavorite = (value: unknown): value is Favorite => {
  if (typeof value !== 'object' || value === null) return false
  const { programId, title, channelId, addedAt } = value as Partial<Favorite>
  return typeof programId === 'string' && typeof title === 'string' && typeof channelId === 'string' && typeof addedAt === 'number'
}

const isFavorites = (value: unknown): value is Favorite[] => Array.isArray(value) && value.every(isFavorite)

const store = createPersistentStore<Favorite[]>('tvora:favorites:v2', [], isFavorites)

export const findFavorite = (programId: string) => store.get().find((item) => item.programId === programId)

export const addFavorite = (favorite: Favorite) =>
  store.set((favorites) => [favorite, ...favorites.filter((item) => item.programId !== favorite.programId)])

export const removeFavorite = (programId: string) =>
  store.set((favorites) => favorites.filter((item) => item.programId !== programId))

export const clearFavorites = () => store.set(() => [])

export const useFavorites = () => useSyncExternalStore(store.subscribe, store.get)

export const useIsFavorite = (programId: string) =>
  useSyncExternalStore(store.subscribe, () => store.get().some((item) => item.programId === programId))
