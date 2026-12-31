import { Search, UserRound } from 'lucide-react'
import { NavLink } from 'react-router'
import { useFavorites } from '../../hooks/useFavorites'
import { usePreferences } from '../../hooks/usePreferences'
import { initialsOf } from '../../utils/text'
import { NAV_LINKS } from './links'
import { Logo } from './Logo'

export const TopBar = ({ onSearch }: { onSearch: () => void }) => {
  const favorites = useFavorites()
  const { name } = usePreferences()

  return (
    <header className="page-gutter sticky top-0 z-30 flex h-16 items-center gap-6 bg-night/92 lg:h-20">
      <Logo />
      <nav aria-label="Navigation principale" className="ml-4 hidden lg:block">
        <ul className="flex items-center gap-1">
          {NAV_LINKS.map(({ to, label }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `flex h-11 items-center gap-2 rounded-xl px-3.5 text-[0.95rem] font-medium transition-colors ${
                    isActive ? 'bg-raised text-ink' : 'text-muted hover:text-ink'
                  }`
                }
              >
                {label}
                {to === '/favoris' && favorites.length > 0 ? (
                  <span className="grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1.5 text-xs font-bold text-night">
                    {favorites.length}
                  </span>
                ) : null}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={onSearch}
          aria-label="Rechercher un programme ou une chaîne"
          className="flex h-11 min-w-11 items-center justify-center gap-3 rounded-xl text-muted transition-colors hover:text-ink sm:w-72 sm:justify-start sm:bg-panel sm:px-4 sm:hover:bg-raised"
        >
          <Search className="size-5 shrink-0 text-ink sm:text-current" />
          <span className="hidden truncate text-[0.95rem] sm:inline">Programme, chaîne</span>
          <kbd className="ml-auto hidden whitespace-nowrap rounded-md bg-lifted px-1.5 py-0.5 font-sans text-xs text-ink xl:inline">Ctrl K</kbd>
        </button>
        <NavLink
          to="/profil"
          aria-label="Profil"
          className={({ isActive }) =>
            `grid size-11 shrink-0 place-items-center rounded-full font-semibold transition-colors ${
              isActive ? 'bg-accent text-night' : 'bg-raised text-ink hover:bg-lifted'
            }`
          }
        >
          {name.trim() ? initialsOf(name) : <UserRound className="size-5" />}
        </NavLink>
      </div>
    </header>
  )
}
