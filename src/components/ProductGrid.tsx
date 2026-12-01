import ProductCard from './ProductCard'
import type { Product } from '../types'

type Props = {
  products: Product[]
  savedProductIds: string[]
  onToggleSaved: (productId: string) => void
  onAdd: (product: Product) => void
}

// Lays out product cards and passes each card only the data and actions it needs.
export default function ProductGrid({ products, savedProductIds, onToggleSaved, onAdd }: Props) {
  return (
    <div className="product-grid">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          saved={savedProductIds.includes(product.id)}
          onToggleSaved={onToggleSaved}
          onAdd={onAdd}
        />
      ))}
    </div>
  )
}
