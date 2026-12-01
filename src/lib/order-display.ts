import { products } from '../data/products'
import type { Order, OrderItem } from '../types'

// Reads saved item snapshots first and falls back for orders created before snapshots existed.
export function getOrderItemDetails(item: OrderItem) {
  const product = products.find((entry) => entry.id === item.productId)
  return {
    name: item.name ?? product?.name ?? 'Cake details unavailable',
    unitPrice: item.unitPrice ?? product?.price ?? null,
  }
}

// Uses cake names as the visible order label while keeping the order reference secondary.
export function getOrderDisplayName(order: Order) {
  const firstItem = order.items[0]
  if (!firstItem) return 'Cake order'

  const name = getOrderItemDetails(firstItem).name
  const otherItems = order.items.length - 1
  return otherItems > 0 ? `${name} + ${otherItems} more` : name
}
