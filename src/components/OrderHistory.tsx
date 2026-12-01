import { useEffect, useState } from 'react'
import { Clock3 } from 'lucide-react'
import type { Order } from '../types'
import OrderHistoryEntry from './OrderHistoryEntry'
import OrderHistoryModal from './OrderHistoryModal'
import OrderInvoiceModal from './OrderInvoiceModal'

type Props = {
  orders: Order[]
}

// Keeps order previews in the profile drawer and manages the history and invoice modals.
export default function OrderHistory({ orders }: Props) {
  const [historyOpen, setHistoryOpen] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [returnToHistory, setReturnToHistory] = useState(false)

  function openInvoice(order: Order, fromHistory = false) {
    setSelectedOrder(order)
    setHistoryOpen(false)
    setReturnToHistory(fromHistory)
  }

  function closeInvoice() {
    setSelectedOrder(null)
    if (returnToHistory) setHistoryOpen(true)
    setReturnToHistory(false)
  }

  function returnToOrderList() {
    setSelectedOrder(null)
    setHistoryOpen(true)
    setReturnToHistory(false)
  }

  useEffect(() => {
    if (!historyOpen && !selectedOrder) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      if (selectedOrder) closeInvoice()
      else setHistoryOpen(false)
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [historyOpen, returnToHistory, selectedOrder])

  return (
    <>
      <div className="order-heading">
        <h3 className="order-heading-title">Order history</h3>
        <span className="order-count">{orders.length} orders</span>
      </div>
      {orders.length ? (
        <div className="order-list">
          {orders.map((order) => <OrderHistoryEntry key={order.id} order={order} onViewInvoice={openInvoice} />)}
        </div>
      ) : (
        <div className="empty-orders">
          <p className="empty-orders-title">Your next celebration starts here</p>
          <p className="empty-orders-copy">Orders you place will show up right here.</p>
        </div>
      )}
      <button onClick={() => setHistoryOpen(true)} className="order-history-button">
        <Clock3 size={14} /> View order history
      </button>
      {historyOpen && (
        <OrderHistoryModal
          orders={orders}
          onClose={() => setHistoryOpen(false)}
          onViewInvoice={(order) => openInvoice(order, true)}
        />
      )}
      {selectedOrder && (
        <OrderInvoiceModal
          order={selectedOrder}
          onClose={closeInvoice}
          onBack={returnToHistory ? returnToOrderList : undefined}
        />
      )}
    </>
  )
}
