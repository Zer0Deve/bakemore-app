import { useState } from 'react'
import type { FormEvent } from 'react'
import { MapPin, Pencil, Plus, Star, Trash2, X } from 'lucide-react'
import { describeDeliveryEstimate, isSupportedIndianPincode } from '../lib/delivery'
import type { SavedAddress } from '../types'

type Props = {
  addresses: SavedAddress[]
  onSaveAddresses: (addresses: SavedAddress[]) => Promise<boolean>
}

type AddressDraft = Omit<SavedAddress, 'id'> & { id?: string }

const emptyAddress: AddressDraft = {
  label: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  postalCode: '',
  isDefault: false,
}

function pinMessage(postalCode: string) {
  if (!/^\d{6}$/.test(postalCode)) return 'Enter a valid six-digit Indian PIN code.'
  if (!isSupportedIndianPincode(postalCode)) return 'Delivery unavailable for this PIN code. Unsupported PINs are not saved.'
  return ''
}

export default function AddressBook({ addresses, onSaveAddresses }: Props) {
  const [draft, setDraft] = useState<AddressDraft | null>(null)
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState('')

  function startNewAddress() {
    setDraft({ ...emptyAddress, isDefault: addresses.length === 0 })
    setMessage('')
  }

  function updateDraft(field: keyof AddressDraft, value: string | boolean) {
    setDraft((current) => current ? { ...current, [field]: value } : current)
    setMessage('')
  }

  async function persist(nextAddresses: SavedAddress[]) {
    setPending(true)
    setMessage('')
    try {
      if (await onSaveAddresses(nextAddresses)) return true
      setMessage('We could not save your addresses. Please try again.')
    } finally {
      setPending(false)
    }
    return false
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!draft) return

    const unavailableMessage = pinMessage(draft.postalCode)
    if (unavailableMessage) {
      setMessage(unavailableMessage)
      return
    }

    const id = draft.id ?? crypto.randomUUID()
    const shouldBeDefault = draft.isDefault || addresses.length === 0
    const updatedAddress: SavedAddress = {
      ...draft,
      id,
      label: draft.label.trim(),
      line1: draft.line1.trim(),
      line2: draft.line2.trim(),
      city: draft.city.trim(),
      state: draft.state.trim(),
      postalCode: draft.postalCode.trim(),
      isDefault: shouldBeDefault,
    }
    const nextAddresses = draft.id
      ? addresses.map((address) => address.id === id ? updatedAddress : { ...address })
      : [...addresses, updatedAddress]
    let defaultAddressId = shouldBeDefault
      ? id
      : nextAddresses.find((address) => address.isDefault)?.id
    if (!defaultAddressId) {
      defaultAddressId = nextAddresses.find((address) => address.id !== id)?.id ?? id
    }
    for (const address of nextAddresses) address.isDefault = address.id === defaultAddressId

    if (await persist(nextAddresses)) setDraft(null)
  }

  async function makeDefault(addressId: string) {
    await persist(addresses.map((address) => ({ ...address, isDefault: address.id === addressId })))
  }

  async function removeAddress(addressId: string) {
    const remaining = addresses.filter((address) => address.id !== addressId)
    if (!remaining.some((address) => address.isDefault) && remaining[0]) {
      remaining[0] = { ...remaining[0], isDefault: true }
    }
    await persist(remaining)
  }

  return (
    <section className="profile-settings-section address-book">
      <div className="profile-section-heading">
        <div>
          <h3>Delivery addresses</h3>
          <p>Saved securely to your signed-in profile.</p>
        </div>
        {!draft && (
          <button type="button" className="address-add-button" onClick={startNewAddress}>
            <Plus size={15} /> Add
          </button>
        )}
      </div>

      {addresses.length > 0 ? (
        <div className="address-list">
          {addresses.map((address) => {
            const estimates = describeDeliveryEstimate(address.postalCode)
            return (
              <article key={address.id} className="address-card">
                <div className="address-card-heading">
                  <div className="address-label">
                    <MapPin size={15} />
                    <strong>{address.label}</strong>
                    {address.isDefault && <span className="address-default-badge">Default</span>}
                  </div>
                  <div className="address-actions">
                    {!address.isDefault && (
                      <button
                        type="button"
                        aria-label={`Set ${address.label} as default`}
                        disabled={pending}
                        onClick={() => void makeDefault(address.id)}
                        className="address-icon-button"
                      >
                        <Star size={15} />
                      </button>
                    )}
                    <button
                      type="button"
                      aria-label={`Edit ${address.label}`}
                      disabled={pending}
                      onClick={() => {
                        setDraft({ ...address })
                        setMessage('')
                      }}
                      className="address-icon-button"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      aria-label={`Remove ${address.label}`}
                      disabled={pending}
                      onClick={() => void removeAddress(address.id)}
                      className="address-icon-button"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <p className="address-lines">
                  {address.line1}{address.line2 ? `, ${address.line2}` : ''}<br />
                  {address.city}, {address.state} {address.postalCode}
                </p>
                {estimates ? (
                  <div className="delivery-estimates">
                    {estimates.map((estimate) => <span key={estimate}>{estimate}</span>)}
                    <small>Indicative windows only; checkout is a demo and does not arrange delivery.</small>
                  </div>
                ) : (
                  <p className="address-unavailable">Delivery unavailable for this saved PIN.</p>
                )}
              </article>
            )
          })}
        </div>
      ) : (
        <p className="address-empty">Add an address to see available delivery windows for your PIN.</p>
      )}

      {draft && (
        <form className="address-form" onSubmit={(event) => void handleSubmit(event)}>
          <div className="profile-section-heading">
            <h4>{draft.id ? 'Edit address' : 'New address'}</h4>
            <button type="button" aria-label="Cancel address editing" className="address-icon-button" onClick={() => setDraft(null)}>
              <X size={16} />
            </button>
          </div>
          <label className="profile-field">
            Address label
            <input required maxLength={24} value={draft.label} onChange={(event) => updateDraft('label', event.target.value)} placeholder="Home, Work…" />
          </label>
          <label className="profile-field">
            Address line 1
            <input required maxLength={120} value={draft.line1} onChange={(event) => updateDraft('line1', event.target.value)} placeholder="House number and street" />
          </label>
          <label className="profile-field">
            Address line 2 <span>Optional</span>
            <input maxLength={120} value={draft.line2} onChange={(event) => updateDraft('line2', event.target.value)} placeholder="Apartment, landmark…" />
          </label>
          <div className="profile-field-grid">
            <label className="profile-field">
              City
              <input required maxLength={60} value={draft.city} onChange={(event) => updateDraft('city', event.target.value)} />
            </label>
            <label className="profile-field">
              State
              <input required maxLength={60} value={draft.state} onChange={(event) => updateDraft('state', event.target.value)} />
            </label>
          </div>
          <label className="profile-field">
            PIN code
            <input
              required
              inputMode="numeric"
              maxLength={6}
              pattern="[0-9]{6}"
              value={draft.postalCode}
              onChange={(event) => updateDraft('postalCode', event.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="Six-digit PIN"
            />
            {draft.postalCode.length === 6 && (
              <span className={isSupportedIndianPincode(draft.postalCode) ? 'pin-available' : 'pin-unavailable'}>
                {isSupportedIndianPincode(draft.postalCode) ? 'Delivery is available in this area.' : 'Delivery unavailable. This PIN will not be saved.'}
              </span>
            )}
          </label>
          <label className="profile-checkbox address-default-toggle">
            <input type="checkbox" checked={draft.isDefault} onChange={(event) => updateDraft('isDefault', event.target.checked)} />
            <span>Make this my default address</span>
          </label>
          {message && <p className="profile-form-error" role="alert">{message}</p>}
          <button type="submit" className="profile-save-button" disabled={pending}>
            {pending ? 'Saving…' : draft.id ? 'Save address' : 'Add address'}
          </button>
        </form>
      )}
    </section>
  )
}
