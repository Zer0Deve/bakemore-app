import { Minus, Plus } from 'lucide-react'
import { money } from '../lib/format'
import type { Product } from '../types'

type Props = {
  product: Product
  quantity: number
  onChangeQuantity: (productId: string, delta: number) => void
}

// Shows one cart line with quantity controls and its calculated line total.
export default function CartItemRow({ product, quantity, onChangeQuantity }: Props) {
  return (
    <div className="cart-item">
      <img src={product.image} alt="" className="cart-item-image" />
      <div className="cart-item-details">
        <div>
          <h3 className="cart-item-name">{product.name}</h3>
          <p className="cart-item-unit-price">{money.format(product.price)} each</p>
        </div>
        <div className="cart-item-bottom">
          <div className="quantity-controls">
            <button onClick={() => onChangeQuantity(product.id, -1)} aria-label={`Remove one ${product.name}`} className="quantity-button"><Minus size={13} /></button>
            <span className="quantity-value">{quantity}</span>
            <button onClick={() => onChangeQuantity(product.id, 1)} aria-label={`Add one ${product.name}`} className="quantity-button"><Plus size={13} /></button>
          </div>
          <span className="cart-item-total">{money.format(product.price * quantity)}</span>
        </div>
      </div>
    </div>
  )
}
