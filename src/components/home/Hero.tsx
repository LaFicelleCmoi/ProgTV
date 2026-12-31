import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Heart } from 'lucide-react'
import { useFavoriteActions } from '../../context/favoriteActions'
import { useGuide, useHomeSchedule } from '../../context/guide'
import { useIsFavorite } from '../../hooks/useFavorites'
import { useNow } from '../../hooks/useNow'
import { useProgramSheet } from '../../hooks/useProgramSheet'
import { headlineIndex, planEvening } from '../../services/recommendations'
import type { Airing } from '../../types/tv'
import { formatWhen, MINUTE } from '../../utils/time'
import { sizedImage } from '../../utils/images'
import BlurText from '../reactbits/BlurText'
import { buttonStyle } from '../ui/button'
import { ProgramImage } from '../ui/ProgramImage'
import { EveningTrack } from './EveningTrack'

const REPLAN_EVERY = 15 * MINUTE

export const Hero = () => {
  const index = useGuide()
  const { channels, status } = useHomeSchedule('today')
  const now = useNow()
  const planTime = Math.floor(now / REPLAN_EVERY) * REPLAN_EVERY
  const plan = useMemo(() => planEvening(index, channels, planTime), [index, channels, planTime])
  const [chosenId, setChosenId] = useState<string | null>(null)
  const current = plan.find(({ broadcast }) => broadcast.id === chosenId) ?? plan[headlineIndex(plan)]

  if (!current) return status === 'loading' ? <HeroSkeleton /> : null

  return (
    <section aria-label="Votre soirée" className="page-gutter -mb-20 overflow-x-clip pb-20 pt-3 lg:pt-4">
      <div className="relative">
        <Ambilight airing={current} />
        <HeroScreen airing={current} now={now} />
      </div>
      <EveningTrack plan={plan} currentId={current.broadcast.id} now={now} onSelect={setChosenId} />
    </section>
  )
}

const HeroSkeleton = () => (
  <div className="page-gutter pt-3 lg:pt-4">
    <div className="skeleton h-[min(66svh,42rem)] rounded-3xl" />
  </div>
)

const Ambilight = ({ airing }: { airing: Airing }) => (
  <div aria-hidden="true" className="pointer-events-none absolute -inset-x-6 -top-4 -bottom-20 overflow-visible">
    <AnimatePresence initial={false}>
      <motion.img
        key={airing.program.id}
        src={airing.program.image ? sizedImage(airing.program.image, 'thumb') : undefined}
        alt=""
        referrerPolicy="no-referrer"
        className="absolute inset-0 size-full object-cover opacity-55 blur-3xl saturate-150"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.55 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.9 }}
      />
    </AnimatePresence>
  </div>
)

const HeroScreen = ({ airing, now }: { airing: Airing; now: number }) => {
  const { program, channel, broadcast } = airing
  const { open } = useProgramSheet()
  const { toggle } = useFavoriteActions()
  const isFavorite = useIsFavorite(program.id)

  return (
    <div className="relative isolate flex flex-col justify-end overflow-hidden pt-[52vw] sm:pt-[44vw] lg:h-[min(74svh,42rem)] lg:min-h-[32rem] lg:justify-center lg:pt-0 rounded-3xl bg-panel lg:rounded-[2rem]">
      <AnimatePresence initial={false}>
        <motion.div
          key={program.id}
          className="absolute inset-x-0 top-0 -z-10 aspect-video lg:right-0 lg:left-auto lg:aspect-auto lg:h-full lg:w-[64%]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7, ease: [0.23, 1, 0.32, 1] }}
        >
          <ProgramImage program={program} size="large" priority className="size-full" />
          <div className="absolute inset-0 bg-linear-to-t from-panel via-panel/15 via-35% to-transparent lg:bg-linear-to-r lg:from-panel lg:via-panel/50 lg:via-18% lg:to-45%" />
        </motion.div>
      </AnimatePresence>
      <div className="w-full p-6 pt-0 sm:p-10 sm:pt-0 lg:w-[44%] lg:p-14 lg:pr-6">
        <p className="text-lg font-semibold sm:text-xl">
          {channel.name}, {formatWhen(broadcast.start, broadcast.end, now).toLowerCase()}
        </p>
        <h1 className="mt-3">
          <BlurText
            key={program.id}
            text={program.title}
            animateBy="words"
            direction="bottom"
            effect="focus"
            delay={60}
            stepDuration={0.3}
            blur={8}
            distance={14}
            className={`display-title ${program.title.length > 26 ? 'text-[clamp(1.75rem,3.4vw,3rem)]' : 'text-[clamp(2.2rem,4.8vw,4.5rem)]'}`}
          />
        </h1>
        <p className="mt-4 line-clamp-3 max-w-xl text-base leading-relaxed text-ink/90 sm:text-lg">
          <span className="font-semibold text-ink">{program.genre}.</span> {program.summary}
        </p>
        <div className="mt-6 flex flex-wrap gap-3 sm:mt-8">
          <button type="button" onClick={() => open(broadcast.id)} className={buttonStyle.primary}>
            Découvrir
          </button>
          <button type="button" onClick={() => toggle({ programId: program.id, title: program.title, channelId: channel.id })} aria-pressed={isFavorite} className={buttonStyle.quiet}>
            <Heart className={`size-5 ${isFavorite ? 'fill-accent-soft text-accent-soft' : ''}`} />
            {isFavorite ? 'Dans vos favoris' : 'Ajouter aux favoris'}
          </button>
        </div>
      </div>
    </div>
  )
}
