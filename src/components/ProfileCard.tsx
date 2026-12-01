import { ChevronRight, UserRound } from 'lucide-react'
import type { User } from 'firebase/auth'
import type { AccountProfile } from '../types'

type Props = {
  user: User
  profile: AccountProfile
  disabled: boolean
  onClick: () => void
}

// Presents the signed-in user's name, email, and avatar in the profile drawer.
export default function ProfileCard({ user, profile, disabled, onClick }: Props) {
  const avatar = profile.avatarUrl || user.photoURL

  return (
    <button
      type="button"
      className="profile-card profile-card-trigger"
      disabled={disabled}
      aria-haspopup="dialog"
      aria-label="Edit personal details"
      onClick={onClick}
    >
      {avatar ? <img src={avatar} alt="" className="profile-avatar-large" /> : <span className="account-placeholder"><UserRound size={23} /></span>}
      <div className="profile-copy">
        <h3 className="profile-name">{profile.displayName || user.displayName || 'Hello, sweet tooth'}</h3>
        <p className="profile-email">{user.email}</p>
      </div>
      <ChevronRight className="profile-card-chevron" size={18} />
    </button>
  )
}
