import type { ReactNode } from 'react'

interface StateMessageProps {
  title: string
  children: ReactNode
  action?: ReactNode
  role?: 'alert' | 'status'
}

export const StateMessage = ({ title, children, action, role }: StateMessageProps) => (
  <div role={role} className="max-w-xl py-14">
    <h2 className="display-title text-2xl sm:text-3xl">{title}</h2>
    <p className="mt-3 leading-relaxed text-muted">{children}</p>
    {action ? <div className="mt-6">{action}</div> : null}
  </div>
)
