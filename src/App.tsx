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
import { loadAccount, saveAccountCart, saveAccountOrder } from './lib/account'
import { auth, firebaseConfigured, googleProvider } from './lib/firebase'
import { sectionRoutes } from './router'
import type { CartLine, Order, Product } from './types'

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
      setOrders(readGuestOrders())
      return
    }

    setAccountReady(false)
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

  async function handleCheckout() {
    if (!cart.length || busy) return
    setBusy(true)
    const order: Order = {
      id: `BM-${Date.now().toString(36).toUpperCase()}`,
      createdAt: new Date().toISOString(),
      items: cart,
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
              busy={busy}
              onClose={() => setPanel(null)}
              onGoogleSignIn={() => void handleGoogleSignIn()}
              onSignOut={() => void handleSignOut()}
            />
          )}
        </DrawerBackdrop>
      )}
    </div>
  )
}

export default App
