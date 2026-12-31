import { useIsFavorite } from '../../hooks/useFavorites'
import { useFavoriteActions } from '../../context/favoriteActions'
import type { Airing } from '../../types/tv'
import PulseHeart from '../reactbits/PulseHeart'

interface FavoriteButtonProps {
  airing: Airing
  size?: number
  className?: string
}

export const FavoriteButton = ({ airing: { program, channel }, size = 20, className = '' }: FavoriteButtonProps) => {
  const isFavorite = useIsFavorite(program.id)
  const { toggle } = useFavoriteActions()
  return (
    <PulseHeart
      liked={isFavorite}
      onChange={() => toggle({ programId: program.id, title: program.title, channelId: channel.id })}
      showCount={false}
      size={size}
      corner={999}
      likedColor="var(--color-accent-soft)"
      idleColor="var(--color-ink)"
      pillColor="color-mix(in srgb, var(--color-night) 78%, transparent)"
      label={isFavorite ? `Retirer ${program.title} des favoris` : `Ajouter ${program.title} aux favoris`}
      className={className}
    />
  )
}
