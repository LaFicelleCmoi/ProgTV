import type { ReactNode } from 'react'

interface SectionHeadingProps {
  title: string
  children?: ReactNode
}

export const SectionHeading = ({ title, children }: SectionHeadingProps) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 sm:mb-8">
    <h2 className="display-title text-[1.75rem] sm:text-4xl">{title}</h2>
    {children}
  </div>
)
