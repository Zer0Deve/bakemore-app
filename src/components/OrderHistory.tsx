import { Check } from 'lucide-react'
import { money } from '../lib/format'
import type { Order } from '../types'

type Props = {
  orders: Order[]
}

// Renders the user's order list or its first-order empty state.
export default function OrderHistory({ orders }: Props) {
  return (
    <>
      <div className="order-heading">
        <h3 className="order-heading-title">Order history</h3>
        <span className="order-count">{orders.length} orders</span>
      </div>
      {orders.length ? (
        <div className="order-list">
          {orders.map((order) => (
            <div key={order.id} className="order-card">
              <div className="order-top">
                <div>
                  <p className="order-number">{order.id}</p>
                  <p className="order-date">{new Date(order.createdAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</p>
                </div>
                <span className="order-status"><Check size={11} /> {order.status}</span>
              </div>
              <div className="order-total-row">
                <span className="order-items-count">{order.items.reduce((sum, line) => sum + line.quantity, 0)} cake(s)</span>
                <strong>{money.format(order.total)}</strong>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-orders">
          <p className="empty-orders-title">Your next celebration starts here</p>
          <p className="empty-orders-copy">Orders you place will show up right here.</p>
        </div>
      )}
    </>
  )
}
