import type { User } from 'firebase/auth'
import { CakeSlice, Search, ShoppingBag, UserRound } from 'lucide-react'
import { sectionLinks, sectionRoutes } from '../router'

type Props = {
  search: string
  cartCount: number
  user: User | null
  avatarUrl: string
  onSearchChange: (value: string) => void
  onOpenAccount: () => void
  onOpenCart: () => void
}

// Provides reusable branding, section navigation, search, profile, and cart controls.
export default function SiteHeader({
  search,
  cartCount,
  user,
  avatarUrl,
  onSearchChange,
  onOpenAccount,
  onOpenCart,
}: Props) {
  return (
    <header className="site-header">
      <div className="page-shell header-inner">
        <a href={sectionRoutes.home.href} className="brand" aria-label="Bake More home">
          <span className="brand-icon"><CakeSlice size={21} /></span>
          <span className="brand-copy">
            <span className="brand-name">bake more</span>
            <span className="brand-tagline">little moments, sweeter</span>
          </span>
        </a>

        <nav className="site-nav" aria-label="Store sections">
          {sectionLinks.map((link) => <a key={link.href} href={link.href}>{link.label}</a>)}
        </nav>

        <div className="header-actions">
          <label className="header-search">
            <Search size={16} />
            <input
              aria-label="Search cakes"
              value={search}
              onChange={(event) => {
                onSearchChange(event.target.value)
                document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })
              }}
              placeholder="Find your sweet thing"
            />
          </label>
          <button onClick={onOpenAccount} aria-label="Your profile" className="icon-button">
            {avatarUrl || user?.photoURL
              ? <img src={avatarUrl || user?.photoURL || ''} alt="" className="profile-avatar" />
              : <UserRound size={20} />}
          </button>
          <button onClick={onOpenCart} aria-label={`Shopping bag, ${cartCount} items`} className="bag-button">
            <ShoppingBag size={18} />
            {cartCount > 0 && <span className="bag-count">{cartCount}</span>}
          </button>
        </div>
      </div>
    </header>
  )
}
