import { Search, SlidersHorizontal } from 'lucide-react'
import { deliveryOptions } from '../data/products'

type Props = {
  search: string
  delivery: string
  priceRange: string
  sort: string
  onSearchChange: (value: string) => void
  onDeliveryChange: (value: string) => void
  onPriceRangeChange: (value: string) => void
  onSortChange: (value: string) => void
}

// Groups catalog search, delivery, price, and sort controls into one reusable toolbar.
export default function CatalogControls({
  search,
  delivery,
  priceRange,
  sort,
  onSearchChange,
  onDeliveryChange,
  onPriceRangeChange,
  onSortChange,
}: Props) {
  return (
    <>
      <label className="catalog-search">
        <Search size={16} />
        <input aria-label="Search cakes" value={search} onChange={(event) => onSearchChange(event.target.value)} placeholder="Search cakes and flavours" />
      </label>

      <div className="refine-bar">
        <div className="refine-title"><SlidersHorizontal size={15} className="refine-title-icon" /> Refine your picks</div>
        <div className="refine-controls">
          <select aria-label="Filter by delivery" value={delivery} onChange={(event) => onDeliveryChange(event.target.value)} className="refine-select">
            <option value="">Any delivery</option>
            {deliveryOptions.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
          <select aria-label="Filter by price" value={priceRange} onChange={(event) => onPriceRangeChange(event.target.value)} className="refine-select">
            <option value="any">Any price</option>
            <option value="under-750">Under ₹750</option>
            <option value="750-1200">₹750 – ₹1,200</option>
            <option value="over-1200">Over ₹1,200</option>
          </select>
          <select aria-label="Sort cakes" value={sort} onChange={(event) => onSortChange(event.target.value)} className="refine-select">
            <option value="recommended">Recommended</option>
            <option value="top-rated">Top rated</option>
            <option value="price-low">Price: low to high</option>
            <option value="price-high">Price: high to low</option>
            <option value="name">Name: A to Z</option>
          </select>
        </div>
      </div>
    </>
  )
}
