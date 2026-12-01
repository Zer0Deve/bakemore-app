import type { MouseEvent, ReactNode } from 'react'

type Props = {
  children: ReactNode
  onClose: () => void
}

// Hosts a side panel and closes it only when the user clicks the surrounding backdrop.
export default function DrawerBackdrop({ children, onClose }: Props) {
  function handleMouseDown(event: MouseEvent<HTMLDivElement>) {
    if (event.target === event.currentTarget) onClose()
  }

  return <div className="modal-backdrop" onMouseDown={handleMouseDown}>{children}</div>
}
