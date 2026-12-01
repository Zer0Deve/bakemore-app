export type Product = {
  id: string
  name: string
  category: string
  description: string
  price: number
  rating: string
  image: string
  badge?: string
  occasions: string[]
  styles: string[]
  flavours: string[]
  delivery: string[]
  dietary: string[]
  weight: string
  compareAt?: number
}

export type CartLine = { productId: string; quantity: number }

export type OrderItem = CartLine & {
  name?: string
  unitPrice?: number
}

export type Order = {
  id: string
  createdAt: string
  items: OrderItem[]
  total: number
  status: 'Confirmed'
}

export type SavedAddress = {
  id: string
  label: string
  line1: string
  line2: string
  city: string
  state: string
  postalCode: string
  isDefault: boolean
}

export type AccountProfile = {
  displayName: string
  phone: string
  birthday: string
  favoriteFlavours: string[]
  favoriteOccasions: string[]
  avatarUrl: string
  addresses: SavedAddress[]
}

export type ProfileDetails = Omit<AccountProfile, 'addresses' | 'avatarUrl'>

export const emptyAccountProfile: AccountProfile = {
  displayName: '',
  phone: '',
  birthday: '',
  favoriteFlavours: [],
  favoriteOccasions: [],
  avatarUrl: '',
  addresses: [],
}
