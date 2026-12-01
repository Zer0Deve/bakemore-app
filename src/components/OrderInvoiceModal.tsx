import type { MouseEvent } from 'react'
import { ArrowLeft, X } from 'lucide-react'
import { money } from '../lib/format'
import { getOrderItemDetails } from '../lib/order-display'
import type { Order } from '../types'

type Props = {
  order: Order
  onClose: () => void
  onBack?: () => void
}

// Presents an itemized invoice for a saved order without changing its history record.
export default function OrderInvoiceModal({ order, onClose, onBack }: Props) {
  const hasLegacyPrices = order.items.some((item) => item.unitPrice === undefined)

  function handleBackdropMouseDown(event: MouseEvent<HTMLDivElement>) {
    if (event.target === event.currentTarget) onClose()
  }

  return (
    <div className="order-modal-backdrop" onMouseDown={handleBackdropMouseDown}>
      <section role="dialog" aria-modal="true" aria-labelledby="order-invoice-title" className="order-modal invoice-modal">
        <header className="order-modal-header">
          <div>
            <p className="drawer-eyebrow">Bake More · order invoice</p>
            <h2 id="order-invoice-title" className="order-modal-title">Your order</h2>
          </div>
          <div className="order-modal-actions">
            {onBack && <button onClick={onBack} aria-label="Back to order history" className="drawer-close"><ArrowLeft size={18} /></button>}
            <button onClick={onClose} aria-label="Close invoice" className="drawer-close"><X size={19} /></button>
          </div>
        </header>
        <div className="order-modal-content invoice-content">
          <div className="invoice-summary">
            <div>
              <span className="invoice-label">Order reference</span>
              <strong>{order.id}</strong>
            </div>
            <div>
              <span className="invoice-label">Date</span>
              <strong>{new Date(order.createdAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</strong>
            </div>
            <div>
              <span className="invoice-label">Status</span>
              <span className="order-status">{order.status}</span>
            </div>
          </div>

          <div className="invoice-table" role="table" aria-label="Order items">
            <div className="invoice-row invoice-table-heading" role="row">
              <span role="columnheader">Cake</span>
              <span role="columnheader">Qty</span>
              <span role="columnheader">Price</span>
              <span role="columnheader">Amount</span>
            </div>
            {order.items.map((item, index) => {
              const details = getOrderItemDetails(item)
              const amount = details.unitPrice === null ? null : details.unitPrice * item.quantity
              return (
                <div key={`${item.productId}-${index}`} className="invoice-row" role="row">
                  <span className="invoice-product-name" role="cell">{details.name}</span>
                  <span role="cell">{item.quantity}</span>
                  <span role="cell">{details.unitPrice === null ? '—' : money.format(details.unitPrice)}</span>
                  <span role="cell">{amount === null ? '—' : money.format(amount)}</span>
                </div>
              )
            })}
          </div>

          <div className="invoice-total">
            <span>Order total</span>
            <strong>{money.format(order.total)}</strong>
          </div>
          <p className="invoice-note">
            {hasLegacyPrices
              ? 'Original item prices were not saved for this order; displayed item prices use the current catalog. The saved order total is unchanged.'
              : 'This is a demo order receipt. No payment was collected.'}
          </p>
        </div>
      </section>
    </div>
  )
}
