import { Link } from 'react-router'
import { useGuide, useHomeChannels } from '../../context/guide'
import { useNow } from '../../hooks/useNow'
import { useProgramSheet } from '../../hooks/useProgramSheet'
import { formatCountdown, formatHour, HOUR } from '../../utils/time'
import { buttonStyle } from '../ui/button'
import { ChannelName } from '../ui/ChannelName'
import { SectionHeading } from '../ui/SectionHeading'

const UPCOMING_COUNT = 9

export const UpcomingSection = () => {
  const index = useGuide()
  const channels = useHomeChannels()
  const now = useNow()
  const { open } = useProgramSheet()
  const upcoming = index.startingBetween(channels, now + 1, now + 6 * HOUR).slice(0, UPCOMING_COUNT)

  return (
    <section className="page-gutter">
      <SectionHeading title="Les programmes à venir" />
      <ul className="grid grid-cols-1 gap-x-10 sm:grid-cols-2 xl:grid-cols-3">
        {upcoming.map(({ broadcast, program, channel }) => (
          <li key={broadcast.id}>
            <button
              type="button"
              onClick={() => open(broadcast.id)}
              className="-mx-3 grid w-[calc(100%+1.5rem)] grid-cols-[4.25rem_1fr] items-baseline gap-x-4 rounded-2xl px-3 py-4 text-left transition-colors hover:bg-panel"
            >
              <span className="text-xl font-bold">{formatHour(broadcast.start)}</span>
              <span className="min-w-0">
                <span className="block truncate text-lg font-semibold">{program.title}</span>
                <span className="flex flex-wrap gap-x-3 text-sm">
                  <ChannelName channel={channel} />
                  <span className="text-muted">{formatCountdown(broadcast.start, now)}</span>
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <Link to="/guide" className={`${buttonStyle.quiet} mt-6`}>
        Ouvrir le guide TV
      </Link>
    </section>
  )
}
