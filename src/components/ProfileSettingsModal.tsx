import type { MouseEvent } from 'react'
import { useEffect } from 'react'
import { X } from 'lucide-react'
import type { User } from 'firebase/auth'
import type { AccountProfile, ProfileDetails, SavedAddress } from '../types'
import ProfileSettings from './ProfileSettings'

type Props = {
  user: User
  profile: AccountProfile
  onClose: () => void
  onSaveProfile: (profile: ProfileDetails) => Promise<boolean>
  onSaveAddresses: (addresses: SavedAddress[]) => Promise<boolean>
  onUploadAvatar: (file: File) => Promise<boolean>
  onResetAvatar: () => Promise<boolean>
}

export default function ProfileSettingsModal({
  user,
  profile,
  onClose,
  onSaveProfile,
  onSaveAddresses,
  onUploadAvatar,
  onResetAvatar,
}: Props) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  function handleBackdropMouseDown(event: MouseEvent<HTMLDivElement>) {
    if (event.target === event.currentTarget) onClose()
  }

  return (
    <div className="order-modal-backdrop profile-settings-modal-backdrop" onMouseDown={handleBackdropMouseDown}>
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-settings-title"
        className="order-modal profile-settings-modal"
      >
        <header className="order-modal-header">
          <div>
            <p className="drawer-eyebrow">Your Bake More account</p>
            <h2 id="profile-settings-title" className="order-modal-title">Personal details</h2>
          </div>
          <button onClick={onClose} aria-label="Close personal details" className="drawer-close">
            <X size={19} />
          </button>
        </header>
        <div className="profile-settings-modal-content">
          <ProfileSettings
            user={user}
            profile={profile}
            onSaveProfile={onSaveProfile}
            onSaveAddresses={onSaveAddresses}
            onUploadAvatar={onUploadAvatar}
            onResetAvatar={onResetAvatar}
          />
        </div>
      </section>
    </div>
  )
}
