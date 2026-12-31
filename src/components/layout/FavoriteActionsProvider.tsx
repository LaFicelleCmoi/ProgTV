import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { Heart } from 'lucide-react'
import { FavoriteActionsContext, type FavoriteTarget } from '../../context/favoriteActions'
import { addFavorite, findFavorite, removeFavorite } from '../../hooks/useFavorites'
import type { Favorite } from '../../types/tv'
import SwipeToast from '../reactbits/SwipeToast'

interface Removed {
  key: number
  favorite: Favorite
}

export const FavoriteActionsProvider = ({ children }: { children: ReactNode }) => {
  const [removed, setRemoved] = useState<Removed | null>(null)

  const toggle = useCallback((target: FavoriteTarget) => {
    const existing = findFavorite(target.programId)
    if (existing) {
      removeFavorite(target.programId)
      setRemoved({ key: Date.now(), favorite: existing })
    } else {
      addFavorite({ ...target, addedAt: Date.now() })
      setRemoved(null)
    }
  }, [])

  const actions = useMemo(() => ({ toggle }), [toggle])

  return (
    <FavoriteActionsContext value={actions}>
      {children}
      {removed ? (
        <div className="fixed inset-x-4 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-50 flex justify-center lg:bottom-8">
          <SwipeToast
            key={removed.key}
            inline
            title="Retiré des favoris"
            description={removed.favorite.title}
            icon={<Heart />}
            actionLabel="Annuler"
            onAction={() => addFavorite(removed.favorite)}
            onClose={() => setRemoved((current) => (current?.key === removed.key ? null : current))}
            background="var(--color-raised)"
            color="var(--color-ink)"
            fuseColor="var(--color-accent)"
            duration={5000}
            width={380}
            radius={16}
          />
        </div>
      ) : null}
    </FavoriteActionsContext>
  )
}
