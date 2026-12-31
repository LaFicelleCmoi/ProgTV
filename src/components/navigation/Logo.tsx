import { Link } from 'react-router'

export const Logo = () => (
  <Link to="/" aria-label="TVora, accueil" className="flex items-center gap-2.5 rounded-md">
    <svg viewBox="0 0 24 18" className="h-[1.1rem] w-6" aria-hidden="true">
      <rect width="24" height="7" rx="3.5" fill="var(--color-accent)" />
      <rect x="6" y="11" width="11" height="7" rx="3.5" fill="var(--color-ink)" />
    </svg>
    <span className="text-xl font-extrabold tracking-tight [font-stretch:122%]">TVora</span>
  </Link>
)
