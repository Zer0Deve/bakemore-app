import type { MouseEvent } from 'react'
import { X } from 'lucide-react'
import type { Order } from '../types'
import OrderHistoryEntry from './OrderHistoryEntry'

type Props = {
  orders: Order[]
  onClose: () => void
  onViewInvoice: (order: Order) => void
}

// Shows the complete saved order list in a modal and opens a selected invoice.
export default function OrderHistoryModal({ orders, onClose, onViewInvoice }: Props) {
  function handleBackdropMouseDown(event: MouseEvent<HTMLDivElement>) {
    if (event.target === event.currentTarget) onClose()
  }

  return (
    <div className="order-modal-backdrop" onMouseDown={handleBackdropMouseDown}>
      <section role="dialog" aria-modal="true" aria-labelledby="order-history-modal-title" className="order-modal">
        <header className="order-modal-header">
          <div>
            <p className="drawer-eyebrow">Every celebration, remembered</p>
            <h2 id="order-history-modal-title" className="order-modal-title">Order history</h2>
          </div>
          <button onClick={onClose} aria-label="Close order history" className="drawer-close"><X size={19} /></button>
        </header>
        <div className="order-modal-content">
          {orders.length ? (
            <div className="order-list">
              {orders.map((order) => <OrderHistoryEntry key={order.id} order={order} onViewInvoice={onViewInvoice} />)}
            </div>
          ) : (
            <div className="empty-orders">
              <p className="empty-orders-title">Your next celebration starts here</p>
              <p className="empty-orders-copy">Orders you place will show up right here.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
