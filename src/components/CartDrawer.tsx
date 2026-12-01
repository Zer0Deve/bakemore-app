import { PackageCheck, ShoppingBag, X } from 'lucide-react'
import { products } from '../data/products'
import { sectionRoutes } from '../router'
import type { CartLine } from '../types'
import CartItemRow from './CartItemRow'
import CartSummary from './CartSummary'

type Props = {
  cart: CartLine[]
  cartCount: number
  subtotal: number
  busy: boolean
  signedIn: boolean
  checkoutDisabled: boolean
  onClose: () => void
  onChangeQuantity: (productId: string, delta: number) => void
  onCheckout: () => void
}

// Presents cart contents and checkout actions without owning cart persistence.
export default function CartDrawer({
  cart,
  cartCount,
  subtotal,
  busy,
  signedIn,
  checkoutDisabled,
  onClose,
  onChangeQuantity,
  onCheckout,
}: Props) {
  return (
    <aside aria-label="Shopping bag" className="drawer">
      <div className="drawer-header">
        <div>
          <p className="drawer-eyebrow">Your picks</p>
          <h2 className="drawer-title">Your bag <span className="drawer-count">({cartCount})</span></h2>
        </div>
        <button onClick={onClose} aria-label="Close bag" className="drawer-close"><X size={19} /></button>
      </div>
      {cart.length ? (
        <>
          <div className="cart-items">
            {cart.map((line) => {
              const product = products.find((item) => item.id === line.productId)
              if (!product) return null
              return <CartItemRow key={line.productId} product={product} quantity={line.quantity} onChangeQuantity={onChangeQuantity} />
            })}
            <div className="demo-checkout-note"><PackageCheck size={16} className="demo-checkout-icon" /> Demo orders are saved to your account, but no payment is processed.</div>
          </div>
          <CartSummary
            subtotal={subtotal}
            busy={busy}
            signedIn={signedIn}
            checkoutDisabled={checkoutDisabled}
            onCheckout={onCheckout}
          />
        </>
      ) : (
        <div className="empty-cart">
          <span className="empty-cart-icon"><ShoppingBag size={24} /></span>
          <h3 className="empty-cart-title">Your bag is taking a breather</h3>
          <p className="empty-cart-copy">Add a cake to get the good times rolling.</p>
          <button
            onClick={() => {
              onClose()
              document.getElementById(sectionRoutes.browse.id)?.scrollIntoView({ behavior: 'smooth' })
            }}
            className="dark-button"
          >
            Explore cakes
          </button>
        </div>
      )}
    </aside>
  )
}
