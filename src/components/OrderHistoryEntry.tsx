import { Check } from 'lucide-react'
import { money } from '../lib/format'
import { getOrderDisplayName } from '../lib/order-display'
import type { Order } from '../types'

type Props = {
  order: Order
  onViewInvoice: (order: Order) => void
}

// Shows an order by cake name and preserves its reference as supporting information.
export default function OrderHistoryEntry({ order, onViewInvoice }: Props) {
  return (
    <article className="order-card">
      <div className="order-top">
        <div className="order-identification">
          <p className="order-display-name">{getOrderDisplayName(order)}</p>
          <p className="order-number">Order ref · {order.id}</p>
          <p className="order-date">{new Date(order.createdAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</p>
        </div>
        <span className="order-status"><Check size={11} /> {order.status}</span>
      </div>
      <div className="order-total-row">
        <span className="order-items-count">{order.items.reduce((sum, line) => sum + line.quantity, 0)} cake(s)</span>
        <strong>{money.format(order.total)}</strong>
      </div>
      <button onClick={() => onViewInvoice(order)} className="order-invoice-link">View invoice</button>
    </article>
  )
}
