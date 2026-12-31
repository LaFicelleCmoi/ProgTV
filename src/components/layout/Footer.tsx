import { useGuideStore } from '../../context/guide'
import { formatHour, formatLongDay } from '../../utils/time'

export const Footer = () => {
  const { updatedAt } = useGuideStore()
  return (
    <footer className="page-gutter mt-24 bg-panel pt-10 pb-28 text-sm text-muted lg:pb-10">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:gap-12">
        <p className="max-w-2xl leading-relaxed">
          Programmes fournis par{' '}
          <a href="https://xmltvfr.fr/" target="_blank" rel="noreferrer" className="text-ink underline underline-offset-4">
            XML TV Fr
          </a>
          . Les chaînes peuvent modifier leurs horaires à tout moment. Les images appartiennent à leurs ayants droit.
        </p>
        <p className="shrink-0">
          Mis à jour le {formatLongDay(updatedAt).toLowerCase()} à {formatHour(updatedAt)}
        </p>
      </div>
    </footer>
  )
}
