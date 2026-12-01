import { Heart, Plus, Star } from 'lucide-react'
import { money } from '../lib/format'
import type { Product } from '../types'

const fallbackImage = 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=720&q=85'

type Props = {
  product: Product
  saved: boolean
  onToggleSaved: (productId: string) => void
  onAdd: (product: Product) => void
}

// Renders one reusable cake card with its price, details, save, and add actions.
export default function ProductCard({ product, saved, onToggleSaved, onAdd }: Props) {
  return (
    <article className="product-card">
      <div className="product-image-wrap">
        <img src={product.image} alt={product.name} loading="lazy" onError={(event) => { event.currentTarget.src = fallbackImage }} className="product-image" />
        {product.badge && <span className="product-badge">{product.badge}</span>}
        {product.compareAt && <span className="product-discount">{Math.round((1 - product.price / product.compareAt) * 100)}% less</span>}
        <button onClick={() => onToggleSaved(product.id)} aria-label={`${saved ? 'Remove' : 'Save'} ${product.name}`} data-saved={saved} className="favorite-button">
          <Heart size={16} fill={saved ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="product-details">
        <div className="product-meta">
          <span className="product-category">{product.category}</span>
          <span className="product-rating"><Star size={11} fill="#d58b39" stroke="#d58b39" /> {product.rating}</span>
        </div>
        <h3 className="product-name">{product.name}</h3>
        <p className="product-description">{product.description}</p>
        <div className="product-tags">
          {product.dietary.includes('Eggless') && <span className="product-tag-dietary">Eggless</span>}
          <span className="product-tag">{product.weight}</span>
          <span className="product-tag">{product.delivery[0]}</span>
        </div>
        <div className="product-footer">
          <span className="product-price">
            {money.format(product.price)}
            {product.compareAt && <del className="product-compare-price">{money.format(product.compareAt)}</del>}
          </span>
          <button onClick={() => onAdd(product)} className="add-to-cart-button"><Plus size={13} /> Add</button>
        </div>
      </div>
    </article>
  )
}
