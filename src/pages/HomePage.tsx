import { lazy, Suspense } from 'react'
import { Hero } from '../components/home/Hero'
import { LiveSection } from '../components/home/LiveSection'
import { TonightSection } from '../components/home/TonightSection'
import { UpcomingSection } from '../components/home/UpcomingSection'

const WeekSection = lazy(() => import('../components/home/WeekSection'))

export const HomePage = () => (
  <div className="flex flex-col gap-16 sm:gap-24">
    <Hero />
    <LiveSection />
    <TonightSection />
    <Suspense fallback={<div className="page-gutter"><div className="skeleton h-[32rem] rounded-3xl" /></div>}>
      <WeekSection />
    </Suspense>
    <UpcomingSection />
  </div>
)
