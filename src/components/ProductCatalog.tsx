import { useMemo, useState } from 'react'
import { ArrowDown, X } from 'lucide-react'
import { products, type CatalogFacet } from '../data/products'
import { sectionRoutes } from '../router'
import type { Product } from '../types'
import BrowseCategoryMenu from './BrowseCategoryMenu'
import CatalogControls from './CatalogControls'
import CatalogFilterSidebar from './CatalogFilterSidebar'
import EmptyCatalogState from './EmptyCatalogState'
import ProductGrid from './ProductGrid'

type Props = {
  search: string
  onSearchChange: (value: string) => void
  onAdd: (product: Product) => void
}

// Coordinates catalog filter state and composes the reusable browsing components.
function ProductCatalog({ search, onSearchChange, onAdd }: Props) {
  const [activeFacet, setActiveFacet] = useState<{ facet: CatalogFacet; value: string } | null>(null)
  const [delivery, setDelivery] = useState('')
  const [priceRange, setPriceRange] = useState('any')
  const [egglessOnly, setEgglessOnly] = useState(false)
  const [sort, setSort] = useState('recommended')
  const [showAll, setShowAll] = useState(false)
  const [saved, setSaved] = useState<string[]>([])

  const matchingProducts = useMemo(() => {
    const query = search.trim().toLowerCase()
    const filtered = products.filter((product) => {
      const matchesFacet = !activeFacet || product[activeFacet.facet].includes(activeFacet.value)
      const matchesDelivery = !delivery || product.delivery.includes(delivery)
      const matchesPrice = priceRange === 'any'
        || (priceRange === 'under-750' && product.price < 750)
        || (priceRange === '750-1200' && product.price >= 750 && product.price <= 1200)
        || (priceRange === 'over-1200' && product.price > 1200)
      const matchesDiet = !egglessOnly || product.dietary.includes('Eggless')
      const matchesSearch = !query || [
        product.name,
        product.category,
        product.description,
        ...product.occasions,
        ...product.styles,
        ...product.flavours,
        ...product.dietary,
      ].join(' ').toLowerCase().includes(query)
      return matchesFacet && matchesDelivery && matchesPrice && matchesDiet && matchesSearch
    })

    return filtered.sort((a, b) => {
      switch (sort) {
        case 'price-low': return a.price - b.price
        case 'price-high': return b.price - a.price
        case 'top-rated': return Number(b.rating) - Number(a.rating)
        case 'name': return a.name.localeCompare(b.name)
        default: return 0
      }
    })
  }, [activeFacet, delivery, egglessOnly, priceRange, search, sort])

  const hasFilters = Boolean(activeFacet || delivery || priceRange !== 'any' || egglessOnly || search)
  const displayedProducts = showAll ? matchingProducts : matchingProducts.slice(0, 9)

  function chooseFacet(facet: CatalogFacet, value: string) {
    setActiveFacet((current) => current?.facet === facet && current.value === value ? null : { facet, value })
    setShowAll(true)
    document.getElementById(sectionRoutes.catalog.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function clearFilters() {
    setActiveFacet(null)
    setDelivery('')
    setPriceRange('any')
    setEgglessOnly(false)
    onSearchChange('')
    setShowAll(false)
  }

  function toggleSaved(productId: string) {
    setSaved((current) => current.includes(productId)
      ? current.filter((id) => id !== productId)
      : [...current, productId])
  }

  return (
    <>
      <BrowseCategoryMenu activeFacet={activeFacet} onChoose={chooseFacet} />

      <section id={sectionRoutes.catalog.id} className="catalog-section">
        <div className="page-shell catalog-inner">
          <div className="catalog-heading-row">
            <div>
              <p className="catalog-eyebrow">Fresh from the Bake More kitchen</p>
              <h2 className="catalog-title">The cake shelf</h2>
            </div>
            <span className="catalog-count">{matchingProducts.length} cakes to explore</span>
          </div>

          <CatalogControls
            search={search}
            delivery={delivery}
            priceRange={priceRange}
            sort={sort}
            onSearchChange={onSearchChange}
            onDeliveryChange={(value) => { setDelivery(value); setShowAll(false) }}
            onPriceRangeChange={(value) => { setPriceRange(value); setShowAll(false) }}
            onSortChange={setSort}
          />

          <div className="catalog-layout">
            <CatalogFilterSidebar
              activeFacet={activeFacet}
              hasFilters={hasFilters}
              egglessOnly={egglessOnly}
              onChooseFacet={chooseFacet}
              onEgglessChange={(value) => { setEgglessOnly(value); setShowAll(false) }}
              onClearFilters={clearFilters}
            />

            <div className="catalog-results">
              {activeFacet && (
                <div className="active-filter">
                  <span>Showing <strong>{activeFacet.value}</strong> cakes</span>
                  <button onClick={() => setActiveFacet(null)} aria-label="Clear category filter" className="active-filter-clear"><X size={14} /></button>
                </div>
              )}
              {displayedProducts.length ? (
                <ProductGrid
                  products={displayedProducts}
                  savedProductIds={saved}
                  onToggleSaved={toggleSaved}
                  onAdd={onAdd}
                />
              ) : (
                <EmptyCatalogState onClearFilters={clearFilters} />
              )}
              {matchingProducts.length > 9 && (
                <div className="load-more-row">
                  <button onClick={() => setShowAll((value) => !value)} className="load-more-button">
                    {showAll ? 'Show fewer cakes' : 'Load more cakes'}
                    <ArrowDown size={14} data-expanded={showAll} className="load-more-icon" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

export default ProductCatalog
