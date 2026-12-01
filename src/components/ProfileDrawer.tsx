import type { User } from 'firebase/auth'
import { X } from 'lucide-react'
import type { Order } from '../types'
import OrderHistory from './OrderHistory'
import ProfileCard from './ProfileCard'
import SignInPanel from './SignInPanel'

type Props = {
  user: User | null
  orders: Order[]
  busy: boolean
  onClose: () => void
  onGoogleSignIn: () => void
  onSignOut: () => void
}

// Shows sign-in guidance or the signed-in profile and order history.
export default function ProfileDrawer({ user, orders, busy, onClose, onGoogleSignIn, onSignOut }: Props) {
  return (
    <aside aria-label="Your profile" className="drawer">
      <div className="drawer-header">
        <div>
          <p className="drawer-eyebrow">Your little corner</p>
          <h2 className="drawer-title">Your profile</h2>
        </div>
        <button onClick={onClose} aria-label="Close profile" className="drawer-close"><X size={19} /></button>
      </div>
      <div className="drawer-scroll">
        {user ? (
          <>
            <ProfileCard user={user} />
            <OrderHistory orders={orders} />
            <button onClick={onSignOut} className="signout-button">Sign out</button>
          </>
        ) : (
          <SignInPanel busy={busy} guestOrders={orders} onGoogleSignIn={onGoogleSignIn} />
        )}
      </div>
    </aside>
  )
}
