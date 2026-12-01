import { useState } from 'react'
import type { User } from 'firebase/auth'
import { X } from 'lucide-react'
import type { AccountProfile, Order, ProfileDetails, SavedAddress } from '../types'
import OrderHistory from './OrderHistory'
import ProfileCard from './ProfileCard'
import ProfileSettingsModal from './ProfileSettingsModal'
import SignInPanel from './SignInPanel'

type Props = {
  user: User | null
  orders: Order[]
  profile: AccountProfile
  profileReady: boolean
  busy: boolean
  onClose: () => void
  onGoogleSignIn: () => void
  onSignOut: () => void
  onSaveProfile: (profile: ProfileDetails) => Promise<boolean>
  onSaveAddresses: (addresses: SavedAddress[]) => Promise<boolean>
  onUploadAvatar: (file: File) => Promise<boolean>
  onResetAvatar: () => Promise<boolean>
}

// Shows sign-in guidance or the signed-in profile and order history.
export default function ProfileDrawer({
  user,
  orders,
  profile,
  profileReady,
  busy,
  onClose,
  onGoogleSignIn,
  onSignOut,
  onSaveProfile,
  onSaveAddresses,
  onUploadAvatar,
  onResetAvatar,
}: Props) {
  const [settingsOpen, setSettingsOpen] = useState(false)

  return (
    <>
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
              <ProfileCard
                user={user}
                profile={profile}
                disabled={!profileReady}
                onClick={() => setSettingsOpen(true)}
              />
              {!profileReady && <p className="profile-loading">Loading your saved profile…</p>}
              <OrderHistory orders={orders} />
              <button onClick={onSignOut} className="signout-button">Sign out</button>
            </>
          ) : (
            <SignInPanel busy={busy} guestOrders={orders} onGoogleSignIn={onGoogleSignIn} />
          )}
        </div>
      </aside>
      {user && profileReady && settingsOpen && (
        <ProfileSettingsModal
          user={user}
          profile={profile}
          onClose={() => setSettingsOpen(false)}
          onSaveProfile={onSaveProfile}
          onSaveAddresses={onSaveAddresses}
          onUploadAvatar={onUploadAvatar}
          onResetAvatar={onResetAvatar}
        />
      )}
    </>
  )
}
