import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
} from 'firebase/firestore'
import { deleteObject, getDownloadURL, ref, uploadBytes } from 'firebase/storage'
import type { User } from 'firebase/auth'
import { db, storage } from './firebase'
import type { AccountProfile, CartLine, Order, ProfileDetails, SavedAddress } from '../types'
import { emptyAccountProfile } from '../types'
import { isSavedAddress } from './delivery'

const profileRef = (uid: string) => {
  if (!db) throw new Error('Firebase is not configured.')
  return doc(db, 'users', uid)
}

function stringValue(value: unknown, fallback = '') {
  return typeof value === 'string' ? value : fallback
}

function stringArrayValue(value: unknown) {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []
}

export async function loadAccount(user: User) {
  const profileSnapshot = await getDoc(profileRef(user.uid))
  const orderSnapshot = await getDocs(collection(profileRef(user.uid), 'orders'))
  const profile = profileSnapshot.data() ?? {}
  const orders = orderSnapshot.docs
    .map((item) => item.data() as Order)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  await setDoc(profileRef(user.uid), {
    displayName: user.displayName ?? '',
    email: user.email ?? '',
    photoURL: user.photoURL ?? '',
    updatedAt: new Date().toISOString(),
  }, { merge: true })

  return {
    cart: (Array.isArray(profile.cart) ? profile.cart : []) as CartLine[],
    orders,
    profile: {
      ...emptyAccountProfile,
      displayName: stringValue(profile.profileName, user.displayName ?? ''),
      phone: stringValue(profile.phone),
      birthday: stringValue(profile.birthday),
      favoriteFlavours: stringArrayValue(profile.favoriteFlavours),
      favoriteOccasions: stringArrayValue(profile.favoriteOccasions),
      avatarUrl: stringValue(profile.customAvatarUrl),
      addresses: Array.isArray(profile.addresses) ? profile.addresses.filter(isSavedAddress) : [],
    } satisfies AccountProfile,
  }
}

export async function saveAccountCart(uid: string, cart: CartLine[]) {
  await setDoc(profileRef(uid), { cart }, { merge: true })
}

export async function saveAccountOrder(uid: string, order: Order) {
  await setDoc(doc(collection(profileRef(uid), 'orders'), order.id), order)
}

export async function saveAccountProfile(uid: string, profile: ProfileDetails) {
  await setDoc(profileRef(uid), {
    profileName: profile.displayName,
    phone: profile.phone,
    birthday: profile.birthday,
    favoriteFlavours: profile.favoriteFlavours,
    favoriteOccasions: profile.favoriteOccasions,
    updatedAt: new Date().toISOString(),
  }, { merge: true })
}

export async function saveAccountAddresses(uid: string, addresses: SavedAddress[]) {
  await setDoc(profileRef(uid), { addresses, updatedAt: new Date().toISOString() }, { merge: true })
}

export async function saveAccountAvatarUrl(uid: string, avatarUrl: string) {
  await setDoc(profileRef(uid), { customAvatarUrl: avatarUrl, updatedAt: new Date().toISOString() }, { merge: true })
}

export async function uploadAccountAvatar(uid: string, file: File) {
  if (!storage) throw new Error('Firebase Storage is not configured.')
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new Error('Choose a JPG, PNG, or WebP image.')
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Choose an image smaller than 5 MB.')
  }

  const avatarRef = ref(storage, `users/${uid}/avatar/profile`)
  await uploadBytes(avatarRef, file, { contentType: file.type })
  return getDownloadURL(avatarRef)
}

export async function deleteAccountAvatar(uid: string) {
  if (!storage) throw new Error('Firebase Storage is not configured.')
  try {
    await deleteObject(ref(storage, `users/${uid}/avatar/profile`))
  } catch (error) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 'storage/object-not-found'
    ) return
    throw error
  }
}
