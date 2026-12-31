import { NavLink } from 'react-router'
import { NAV_LINKS } from './links'

const SHORT_LABELS: Record<string, string> = { '/guide': 'Guide', '/films-series': 'Films' }

export const TabBar = () => (
  <nav
    aria-label="Navigation principale"
    className="fixed inset-x-0 bottom-0 z-30 bg-panel pb-[env(safe-area-inset-bottom)] lg:hidden"
  >
    <ul className="mx-auto grid max-w-xl grid-cols-5">
      {NAV_LINKS.map(({ to, label, icon: Icon }) => (
        <li key={to}>
          <NavLink
            to={to}
            end={to === '/'}
            aria-label={label}
            className={({ isActive }) =>
              `flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium transition-colors ${
                isActive ? 'text-accent-soft' : 'text-muted'
              }`
            }
          >
            <Icon className="size-[1.35rem]" strokeWidth={1.9} />
            {SHORT_LABELS[to] ?? label}
          </NavLink>
        </li>
      ))}
    </ul>
  </nav>
)
