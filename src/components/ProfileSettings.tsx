import { useEffect, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { Camera, RotateCcw, UserRound } from 'lucide-react'
import type { User } from 'firebase/auth'
import { products } from '../data/products'
import type { AccountProfile, ProfileDetails, SavedAddress } from '../types'
import AddressBook from './AddressBook'

type Props = {
  user: User
  profile: AccountProfile
  onSaveProfile: (profile: ProfileDetails) => Promise<boolean>
  onSaveAddresses: (addresses: SavedAddress[]) => Promise<boolean>
  onUploadAvatar: (file: File) => Promise<boolean>
  onResetAvatar: () => Promise<boolean>
}

const flavourOptions = [...new Set(products.flatMap((product) => product.flavours))].sort()
const occasionOptions = [...new Set(products.flatMap((product) => product.occasions))].sort()
const today = new Date()
const maxBirthday = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

export default function ProfileSettings({
  user,
  profile,
  onSaveProfile,
  onSaveAddresses,
  onUploadAvatar,
  onResetAvatar,
}: Props) {
  const [draft, setDraft] = useState<ProfileDetails>({
    displayName: profile.displayName,
    phone: profile.phone,
    birthday: profile.birthday,
    favoriteFlavours: profile.favoriteFlavours,
    favoriteOccasions: profile.favoriteOccasions,
  })
  const [saving, setSaving] = useState(false)
  const [imageBusy, setImageBusy] = useState(false)
  const [message, setMessage] = useState('')
  const avatar = profile.avatarUrl || user.photoURL

  useEffect(() => {
    setDraft({
      displayName: profile.displayName,
      phone: profile.phone,
      birthday: profile.birthday,
      favoriteFlavours: profile.favoriteFlavours,
      favoriteOccasions: profile.favoriteOccasions,
    })
  }, [profile])

  function togglePreference(field: 'favoriteFlavours' | 'favoriteOccasions', value: string) {
    setDraft((current) => {
      const selected = current[field]
      return {
        ...current,
        [field]: selected.includes(value)
          ? selected.filter((item) => item !== value)
          : [...selected, value],
      }
    })
    setMessage('')
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const phone = draft.phone.trim()
    if (phone && !/^(?:\+91[\s-]?)?[6-9]\d{9}$/.test(phone)) {
      setMessage('Enter a valid 10-digit Indian mobile number, optionally with +91.')
      return
    }
    if (draft.birthday && draft.birthday > maxBirthday) {
      setMessage('Birthday cannot be in the future.')
      return
    }

    setSaving(true)
    setMessage('')
    try {
      if (await onSaveProfile({ ...draft, phone })) setMessage('Your profile has been saved.')
      else setMessage('We could not save your profile. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  async function handleAvatarChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (!file) return
    setImageBusy(true)
    setMessage('')
    try {
      if (await onUploadAvatar(file)) setMessage('Your profile photo has been updated.')
      else setMessage('We could not update your photo. Check the image and Firebase Storage setup.')
    } finally {
      setImageBusy(false)
    }
  }

  async function handleResetAvatar() {
    setImageBusy(true)
    setMessage('')
    try {
      if (await onResetAvatar()) setMessage('Your Google profile photo is now being used.')
      else setMessage('We could not update your photo. Please try again.')
    } finally {
      setImageBusy(false)
    }
  }

  return (
    <div className="profile-settings">
      <section className="profile-settings-section">
        <div className="profile-section-heading">
          <div>
            <h3>Personal details</h3>
            <p>Your details and addresses are saved with your Firebase account.</p>
          </div>
        </div>
        <div className="profile-photo-editor">
          {avatar
            ? <img src={avatar} alt="" className="profile-avatar-large" />
            : <span className="account-placeholder"><UserRound size={23} /></span>}
          <div className="profile-photo-actions">
            <label className="profile-photo-button">
              <Camera size={15} /> {imageBusy ? 'Updating…' : 'Change photo'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={imageBusy}
                onChange={(event) => void handleAvatarChange(event)}
              />
            </label>
            {profile.avatarUrl && (
              <button type="button" className="profile-photo-reset" disabled={imageBusy} onClick={() => void handleResetAvatar()}>
                <RotateCcw size={13} /> Use Google photo
              </button>
            )}
            <small>JPG, PNG, or WebP · up to 5 MB</small>
          </div>
        </div>

        <form className="profile-details-form" onSubmit={(event) => void handleSubmit(event)}>
          <label className="profile-field">
            Display name
            <input
              maxLength={80}
              value={draft.displayName}
              onChange={(event) => {
                setDraft((current) => ({ ...current, displayName: event.target.value }))
                setMessage('')
              }}
              placeholder={user.displayName || 'Your name'}
            />
          </label>
          <label className="profile-field">
            Phone number
            <input
              type="tel"
              inputMode="tel"
              value={draft.phone}
              onChange={(event) => {
                setDraft((current) => ({ ...current, phone: event.target.value }))
                setMessage('')
              }}
              placeholder="+91 98765 43210"
            />
          </label>
          <label className="profile-field">
            Birthday <span>Optional</span>
            <input
              type="date"
              max={maxBirthday}
              value={draft.birthday}
              onChange={(event) => {
                setDraft((current) => ({ ...current, birthday: event.target.value }))
                setMessage('')
              }}
            />
          </label>

          {/* <PreferenceGroup
            title="Favourite flavours"
            options={flavourOptions}
            selected={draft.favoriteFlavours}
            onToggle={(value) => togglePreference('favoriteFlavours', value)}
          />
          <PreferenceGroup
            title="Favourite occasions"
            options={occasionOptions}
            selected={draft.favoriteOccasions}
            onToggle={(value) => togglePreference('favoriteOccasions', value)}
          /> */}

          {message && <p className="profile-form-message" role="status">{message}</p>}
          <button type="submit" className="profile-save-button" disabled={saving}>
            {saving ? 'Saving…' : 'Save profile'}
          </button>
        </form>
      </section>

      <AddressBook addresses={profile.addresses} onSaveAddresses={onSaveAddresses} />
    </div>
  )
}

type PreferenceGroupProps = {
  title: string
  options: string[]
  selected: string[]
  onToggle: (value: string) => void
}

function PreferenceGroup({ title, options, selected, onToggle }: PreferenceGroupProps) {
  return (
    <fieldset className="profile-preferences">
      <legend>{title}</legend>
      <div className="profile-checkbox-grid">
        {options.map((option) => (
          <label key={option} className="profile-checkbox">
            <input type="checkbox" checked={selected.includes(option)} onChange={() => onToggle(option)} />
            <span>{option}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
