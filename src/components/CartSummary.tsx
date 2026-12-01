import { ArrowRight } from 'lucide-react'
import { money } from '../lib/format'

type Props = {
  subtotal: number
  busy: boolean
  signedIn: boolean
  checkoutDisabled: boolean
  onCheckout: () => void
}

// Displays the cart subtotal and checkout action separately from cart line items.
export default function CartSummary({ subtotal, busy, signedIn, checkoutDisabled, onCheckout }: Props) {
  return (
    <div className="cart-summary">
      <div className="subtotal-row"><span className="subtotal-label">Subtotal</span><strong>{money.format(subtotal)}</strong></div>
      <button onClick={onCheckout} disabled={checkoutDisabled} className="checkout-button">
        {busy ? 'Saving your order…' : 'Place demo order'} <ArrowRight size={16} />
      </button>
      <p className="checkout-caption">No payment details required · {signedIn ? 'Saved to your profile' : 'Order saved on this device'}</p>
    </div>
  )
}
