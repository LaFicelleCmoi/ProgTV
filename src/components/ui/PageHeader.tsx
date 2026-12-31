import type { ReactNode } from 'react'

interface PageHeaderProps {
  title: string
  children?: ReactNode
}

export const PageHeader = ({ title, children }: PageHeaderProps) => (
  <header className="relative pt-8 pb-8 sm:pt-12 sm:pb-10">
    <h1 className="display-title text-4xl sm:text-6xl">{title}</h1>
    {children ? <div className="mt-3 max-w-2xl text-lg leading-relaxed text-muted">{children}</div> : null}
  </header>
)
