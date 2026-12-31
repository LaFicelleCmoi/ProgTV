import { createContext, useContext } from 'react'
import type { Favorite } from '../types/tv'

export type FavoriteTarget = Omit<Favorite, 'addedAt'>

export interface FavoriteActions {
  toggle: (target: FavoriteTarget) => void
}

export const FavoriteActionsContext = createContext<FavoriteActions | null>(null)

export const useFavoriteActions = () => {
  const actions = useContext(FavoriteActionsContext)
  if (!actions) throw new Error('useFavoriteActions doit être appelé dans FavoriteActionsProvider')
  return actions
}
