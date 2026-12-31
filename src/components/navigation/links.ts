import { CalendarDays, Clapperboard, Heart, House, Moon } from 'lucide-react'

export const NAV_LINKS = [
  { to: '/', label: 'Accueil', icon: House },
  { to: '/guide', label: 'Guide TV', icon: CalendarDays },
  { to: '/films-series', label: 'Films & Séries', icon: Clapperboard },
  { to: '/ce-soir', label: 'Ce soir', icon: Moon },
  { to: '/favoris', label: 'Favoris', icon: Heart },
]
