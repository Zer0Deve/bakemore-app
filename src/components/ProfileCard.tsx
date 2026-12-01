import { UserRound } from 'lucide-react'
import type { User } from 'firebase/auth'

type Props = {
  user: User
}

// Presents the signed-in user's name, email, and avatar in the profile drawer.
export default function ProfileCard({ user }: Props) {
  return (
    <div className="profile-card">
      {user.photoURL ? <img src={user.photoURL} alt="" className="profile-avatar-large" /> : <span className="account-placeholder"><UserRound size={23} /></span>}
      <div className="profile-copy">
        <h3 className="profile-name">{user.displayName || 'Hello, sweet tooth'}</h3>
        <p className="profile-email">{user.email}</p>
      </div>
    </div>
  )
}
