import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { SectionHeading } from './SectionHeading'

interface RailProps {
  title: string
  children: ReactNode
}

export const Rail = ({ title, children }: RailProps) => {
  const ref = useRef<HTMLUListElement>(null)
  const [edges, setEdges] = useState({ start: true, end: false })

  const measure = useCallback(() => {
    const list = ref.current
    if (!list) return
    const start = list.scrollLeft < 8
    const end = list.scrollLeft + list.clientWidth > list.scrollWidth - 8
    setEdges((current) => (current.start === start && current.end === end ? current : { start, end }))
  }, [])

  useEffect(() => {
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [measure, children])

  const move = (direction: number) =>
    ref.current?.scrollBy({ left: direction * ref.current.clientWidth * 0.8, behavior: 'smooth' })

  const arrow = 'grid size-11 place-items-center rounded-full bg-raised transition hover:bg-lifted active:scale-95 disabled:opacity-35'

  return (
    <section>
      <div className="page-gutter">
        <SectionHeading title={title}>
          <div className="hidden gap-2 md:flex">
            <button type="button" className={arrow} disabled={edges.start} onClick={() => move(-1)} aria-label="Programmes précédents">
              <ChevronLeft className="size-5" />
            </button>
            <button type="button" className={arrow} disabled={edges.end} onClick={() => move(1)} aria-label="Programmes suivants">
              <ChevronRight className="size-5" />
            </button>
          </div>
        </SectionHeading>
      </div>
      <ul
        ref={ref}
        onScroll={measure}
        className="page-gutter no-scrollbar flex snap-x scroll-px-[clamp(1.25rem,4vw,3.5rem)] gap-4 overflow-x-auto pb-2 sm:gap-6"
      >
        {children}
      </ul>
    </section>
  )
}
