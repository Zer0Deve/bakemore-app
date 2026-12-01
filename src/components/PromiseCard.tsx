import type { ReactNode } from 'react'

type Props = {
  icon: ReactNode
  title: string
  description: string
}

// Renders one service-promise card so the same card pattern can be reused.
export default function PromiseCard({ icon, title, description }: Props) {
  return (
    <div className="promise-card">
      <div className="promise-icon">{icon}</div>
      <h3 className="promise-title">{title}</h3>
      <p className="promise-copy">{description}</p>
    </div>
  )
}
