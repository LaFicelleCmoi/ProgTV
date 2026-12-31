import { useMemo } from 'react'
import { useGuide, useHomeSchedule } from '../../context/guide'
import { useNow } from '../../hooks/useNow'
import { useProgramSheet } from '../../hooks/useProgramSheet'
import { weekHighlights } from '../../services/recommendations'
import { broadcastDay, formatWhen } from '../../utils/time'
import { sizedImage } from '../../utils/images'
import AccordionGallery from '../reactbits/AccordionGallery'
import { SectionHeading } from '../ui/SectionHeading'

const HIGHLIGHT_COUNT = 5

const WeekSection = () => {
  const index = useGuide()
  const { channels, status } = useHomeSchedule('week')
  const now = useNow()
  const { open } = useProgramSheet()
  const today = broadcastDay(now).getTime()

  const items = useMemo(() => {
    const reference = today + 12 * 3_600_000
    return weekHighlights(index, channels, new Date(today), HIGHLIGHT_COUNT).map(({ program, channel, broadcast }) => ({
      image: program.image ? sizedImage(program.image, 'large') : '',
      alt: '',
      label: program.title,
      meta: `${channel.name}, ${formatWhen(broadcast.start, broadcast.end, reference).toLowerCase()}`,
      onSelect: () => open(broadcast.id),
    }))
  }, [index, channels, today, open])

  if (status === 'loading') {
    return (
      <div className="page-gutter">
        <div className="skeleton h-[32rem] rounded-3xl" />
      </div>
    )
  }

  if (items.length < 2) return null

  return (
    <section className="page-gutter">
      <SectionHeading title="À ne pas manquer cette semaine" />
      <AccordionGallery
        items={items}
        defaultIndex={0}
        accentColor="var(--color-accent)"
        overlayColor="#0b0d12"
        height={440}
        gap={8}
        radius={20}
        expandRatio={0.5}
        tilt={0}
        parallax={0.4}
        grayscale={false}
      />
    </section>
  )
}

export default WeekSection
