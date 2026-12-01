import { UserRound } from 'lucide-react'
import { firebaseConfigured } from '../lib/firebase'
import type { Order } from '../types'

type Props = {
  busy: boolean
  guestOrders: Order[]
  onGoogleSignIn: () => void
}

// Provides Google sign-in guidance and guest-order context for signed-out users.
export default function SignInPanel({ busy, guestOrders, onGoogleSignIn }: Props) {
  return (
    <>
      <div className="signin-card">
        <span className="account-placeholder signin-placeholder"><UserRound size={24} /></span>
        <h3 className="signin-title">Good things, remembered.</h3>
        <p className="signin-copy">Sign in to keep your cart, profile, and order history with you whenever you come back.</p>
        <button onClick={onGoogleSignIn} disabled={busy || !firebaseConfigured} className="google-button">
          <GoogleMark /> {busy ? 'Opening Google…' : 'Continue with Google'}
        </button>
        {!firebaseConfigured && <p className="firebase-help">Google sign-in is ready to connect. Add your Firebase web app values to <code>.env</code> (or GitHub Actions secrets) to enable it.</p>}
      </div>
      {guestOrders.length > 0 && (
        <div className="guest-order-note">
          <p className="guest-order-title">Guest orders on this device</p>
          <p className="guest-order-copy">{guestOrders.length} order(s). Sign in to attach them to your profile.</p>
        </div>
      )}
    </>
  )
}

// Displays Google's familiar mark beside the sign-in action.
function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className="google-logo">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" transform="translate(2 2) scale(.92)" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.73 7.18l7.64 5.93c4.46-4.12 7.13-10.2 7.13-17.58Z" transform="translate(1 1) scale(.94)" />
      <path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.77 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.54 2.56 10.78l7.97-6.19Z" transform="translate(2 2) scale(.92)" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.8l-7.64-5.93c-2.13 1.43-4.86 2.27-8.26 2.27-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z" transform="translate(2 2) scale(.92)" />
    </svg>
  )
}
