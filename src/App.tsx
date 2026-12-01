import { useEffect, useState } from 'react'
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth'
import { products } from './data/products'
import AnnouncementBar from './components/AnnouncementBar'
import CartDrawer from './components/CartDrawer'
import DrawerBackdrop from './components/DrawerBackdrop'
import HeroBanner from './components/HeroBanner'
import ProductCatalog from './components/ProductCatalog'
import ProfileDrawer from './components/ProfileDrawer'
import PromiseSection from './components/PromiseSection'
import SiteFooter from './components/SiteFooter'
import SiteHeader from './components/SiteHeader'
import StatusNotice from './components/StatusNotice'
import {
  deleteAccountAvatar,
  loadAccount,
  saveAccountCart,
  saveAccountOrder,
  saveAccountAddresses,
  saveAccountAvatarUrl,
  saveAccountProfile,
  uploadAccountAvatar,
} from './lib/account'
import { auth, firebaseConfigured, googleProvider } from './lib/firebase'
import { sectionRoutes } from './router'
import { emptyAccountProfile } from './types'
import type { AccountProfile, CartLine, Order, Product, ProfileDetails, SavedAddress } from './types'

const GUEST_ORDERS_KEY = 'bakemore.guest-orders'
const GUEST_CART_KEY = 'bakemore.guest-cart'

function readGuestCart(): CartLine[] {
  try {
    return JSON.parse(localStorage.getItem(GUEST_CART_KEY) ?? '[]') as CartLine[]
  } catch {
    return []
  }
}

function readGuestOrders(): Order[] {
  try {
    return JSON.parse(localStorage.getItem(GUEST_ORDERS_KEY) ?? '[]') as Order[]
  } catch {
    return []
  }
}

function mergeCart(first: CartLine[], second: CartLine[]) {
  const quantities = new Map<string, number>()
  for (const line of [...first, ...second]) {
    quantities.set(line.productId, (quantities.get(line.productId) ?? 0) + line.quantity)
  }
  return [...quantities].map(([productId, quantity]) => ({ productId, quantity }))
}

function App() {
  const [user, setUser] = useState<User | null>(null)
  const [authReady, setAuthReady] = useState(!firebaseConfigured)
  const [accountReady, setAccountReady] = useState(false)
  const [profile, setProfile] = useState<AccountProfile>(emptyAccountProfile)
  const [cart, setCart] = useState<CartLine[]>(readGuestCart)
  const [orders, setOrders] = useState<Order[]>(readGuestOrders)
  const [search, setSearch] = useState('')
  const [panel, setPanel] = useState<'cart' | 'account' | null>(null)
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!auth) return
    return onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser)
      setAuthReady(true)
    })
  }, [])

  useEffect(() => {
    let active = true
    if (!user) {
      setAccountReady(false)
      setProfile(emptyAccountProfile)
      setOrders(readGuestOrders())
      return
    }

    setAccountReady(false)
    setProfile(emptyAccountProfile)
    const load = async () => {
      try {
        const account = await loadAccount(user)
        const guestCart = readGuestCart()
        const mergedCart = mergeCart(account.cart, guestCart)
        const guestOrders = readGuestOrders()
        const existingIds = new Set(account.orders.map((order) => order.id))
        const newGuestOrders = guestOrders.filter((order) => !existingIds.has(order.id))

        await Promise.all(newGuestOrders.map((order) => saveAccountOrder(user.uid, order)))
        if (guestCart.length) localStorage.setItem(GUEST_CART_KEY, '[]')
        if (guestOrders.length) localStorage.setItem(GUEST_ORDERS_KEY, '[]')
        await saveAccountCart(user.uid, mergedCart)
        if (!active) return
        setCart(mergedCart)
        setOrders([...account.orders, ...newGuestOrders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)))
        setProfile(account.profile)
        setAccountReady(true)
      } catch (error) {
        console.error('Unable to load your Bake More account.', error)
        if (active) {
          setNotice('We could not load your saved account data. Check your Firebase setup and try again.')
          setAccountReady(false)
        }
      }
    }
    void load()
    return () => { active = false }
  }, [user])

  useEffect(() => {
    if (!notice) return
    const timeout = window.setTimeout(() => setNotice(''), 3500)
    return () => window.clearTimeout(timeout)
  }, [notice])

  const cartCount = cart.reduce((total, line) => total + line.quantity, 0)
  const subtotal = cart.reduce((total, line) => {
    const product = products.find((item) => item.id === line.productId)
    return total + (product?.price ?? 0) * line.quantity
  }, 0)

  function persistCart(nextCart: CartLine[]) {
    setCart(nextCart)
    if (!user || !accountReady) {
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(nextCart))
    } else if (accountReady) {
      void saveAccountCart(user.uid, nextCart).catch((error: unknown) => {
        console.error('Unable to save your cart.', error)
        setNotice('Your cart could not sync. Please check your connection and try again.')
      })
    }
  }

  function addToCart(product: Product) {
    const existing = cart.find((line) => line.productId === product.id)
    const next = existing
      ? cart.map((line) => line.productId === product.id ? { ...line, quantity: line.quantity + 1 } : line)
      : [...cart, { productId: product.id, quantity: 1 }]
    persistCart(next)
    setNotice(`${product.name} added to your bag`)
  }

  function changeQuantity(productId: string, delta: number) {
    const next = cart
      .map((line) => line.productId === productId ? { ...line, quantity: line.quantity + delta } : line)
      .filter((line) => line.quantity > 0)
    persistCart(next)
  }

  async function handleGoogleSignIn() {
    if (!auth || !firebaseConfigured) {
      setNotice('Google sign-in needs Firebase web config. Add the values from .env.example to your deployment secrets.')
      return
    }
    setBusy(true)
    try {
      await signInWithPopup(auth, googleProvider)
    } catch (error) {
      console.error('Google sign-in failed.', error)
      setNotice('Google sign-in did not finish. Check your Firebase authorized domains and try again.')
    } finally {
      setBusy(false)
    }
  }

  async function handleSignOut() {
    if (!auth) return
    try {
      await signOut(auth)
      setPanel(null)
      setNotice('You have signed out.')
    } catch (error) {
      console.error('Sign-out failed.', error)
      setNotice('We could not sign you out. Please try again.')
    }
  }

  async function handleSaveProfile(nextProfile: ProfileDetails) {
    if (!user || !accountReady) {
      setNotice('Your saved profile is still loading. Please try again in a moment.')
      return false
    }
    try {
      await saveAccountProfile(user.uid, nextProfile)
      setProfile((current) => ({ ...current, ...nextProfile }))
      return true
    } catch (error) {
      console.error('Unable to save your profile.', error)
      setNotice('We could not save your profile. Check your connection and try again.')
      return false
    }
  }

  async function handleSaveAddresses(addresses: SavedAddress[]) {
    if (!user || !accountReady) {
      setNotice('Your saved profile is still loading. Please try again in a moment.')
      return false
    }
    try {
      await saveAccountAddresses(user.uid, addresses)
      setProfile((current) => ({ ...current, addresses }))
      return true
    } catch (error) {
      console.error('Unable to save your delivery addresses.', error)
      setNotice('We could not save your addresses. Check your connection and try again.')
      return false
    }
  }

  async function handleUploadAvatar(file: File) {
    if (!user || !accountReady) {
      setNotice('Your saved profile is still loading. Please try again in a moment.')
      return false
    }
    try {
      const avatarUrl = await uploadAccountAvatar(user.uid, file)
      await saveAccountAvatarUrl(user.uid, avatarUrl)
      setProfile((current) => ({ ...current, avatarUrl }))
      return true
    } catch (error) {
      console.error('Unable to update your profile photo.', error)
      setNotice(error instanceof Error
        ? error.message
        : 'We could not update your photo. Check your Firebase Storage setup and try again.')
      return false
    }
  }

  async function handleResetAvatar() {
    if (!user || !accountReady) {
      setNotice('Your saved profile is still loading. Please try again in a moment.')
      return false
    }
    try {
      await deleteAccountAvatar(user.uid)
      await saveAccountAvatarUrl(user.uid, '')
      setProfile((current) => ({ ...current, avatarUrl: '' }))
      return true
    } catch (error) {
      console.error('Unable to reset your profile photo.', error)
      setNotice('We could not reset your photo. Check your Firebase Storage setup and try again.')
      return false
    }
  }

  async function handleCheckout() {
    if (!cart.length || busy) return
    setBusy(true)
    const order: Order = {
      id: `BM-${Date.now().toString(36).toUpperCase()}`,
      createdAt: new Date().toISOString(),
      items: cart.map((line) => {
        const product = products.find((item) => item.id === line.productId)
        return product ? { ...line, name: product.name, unitPrice: product.price } : line
      }),
      total: subtotal,
      status: 'Confirmed',
    }
    try {
      if (user) {
        if (!accountReady) throw new Error('Your saved account is still loading.')
        await saveAccountOrder(user.uid, order)
        await saveAccountCart(user.uid, [])
      } else {
        localStorage.setItem(GUEST_ORDERS_KEY, JSON.stringify([order, ...readGuestOrders()]))
        localStorage.setItem(GUEST_CART_KEY, '[]')
      }
      setOrders((current) => [order, ...current])
      setCart([])
      setPanel(null)
      setNotice(`Order ${order.id} confirmed. This is a demo checkout; no payment was taken.`)
    } catch (error) {
      console.error('Unable to place your order.', error)
      setNotice('We could not save your order. Your cart is unchanged; please try again.')
    } finally {
      setBusy(false)
    }
  }

  if (!authReady) {
    return <div className="loading-state">Opening your bakery…</div>
  }

  return (
    <div id={sectionRoutes.home.id} className="app-shell">
      {/* Page regions stay independent while account and cart state remain centralized. */}
      <AnnouncementBar />
      <SiteHeader
        search={search}
        cartCount={cartCount}
        user={user}
        avatarUrl={profile.avatarUrl}
        onSearchChange={setSearch}
        onOpenAccount={() => setPanel('account')}
        onOpenCart={() => setPanel('cart')}
      />

      <main>
        <HeroBanner />
        <ProductCatalog search={search} onSearchChange={setSearch} onAdd={addToCart} />
        <PromiseSection />
      </main>

      <SiteFooter />
      {notice && <StatusNotice message={notice} />}

      {panel && (
        <DrawerBackdrop onClose={() => setPanel(null)}>
          {panel === 'cart' ? (
            <CartDrawer
              cart={cart}
              cartCount={cartCount}
              subtotal={subtotal}
              busy={busy}
              signedIn={user !== null}
              checkoutDisabled={busy || (user !== null && !accountReady)}
              onClose={() => setPanel(null)}
              onChangeQuantity={changeQuantity}
              onCheckout={() => void handleCheckout()}
            />
          ) : (
            <ProfileDrawer
              user={user}
              orders={orders}
              profile={profile}
              profileReady={accountReady}
              busy={busy}
              onClose={() => setPanel(null)}
              onGoogleSignIn={() => void handleGoogleSignIn()}
              onSignOut={() => void handleSignOut()}
              onSaveProfile={handleSaveProfile}
              onSaveAddresses={handleSaveAddresses}
              onUploadAvatar={handleUploadAvatar}
              onResetAvatar={handleResetAvatar}
            />
          )}
        </DrawerBackdrop>
      )}
    </div>
  )
}

export default App
