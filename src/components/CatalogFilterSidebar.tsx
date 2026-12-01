import { X } from 'lucide-react'
import { browseSections, type CatalogFacet } from '../data/products'

type Props = {
  activeFacet: { facet: CatalogFacet; value: string } | null
  hasFilters: boolean
  egglessOnly: boolean
  onChooseFacet: (facet: CatalogFacet, value: string) => void
  onEgglessChange: (value: boolean) => void
  onClearFilters: () => void
}

// Provides the category and dietary filters shown beside the product results.
export default function CatalogFilterSidebar({
  activeFacet,
  hasFilters,
  egglessOnly,
  onChooseFacet,
  onEgglessChange,
  onClearFilters,
}: Props) {
  return (
    <aside className="filter-sidebar">
      <div className="filter-sidebar-top">
        <h3 className="filter-sidebar-heading">Narrow it down</h3>
        {hasFilters && <button onClick={onClearFilters} className="clear-filters">Clear all</button>}
      </div>
      {browseSections.map((section) => (
        <fieldset key={section.facet} className="filter-group">
          <legend className="filter-group-title">{section.title.replace('Find a cake for the moment', 'Occasion').replace('Choose your cake style', 'Cake style').replace('Pick a flavour to love', 'Flavour')}</legend>
          <div className="filter-chips">
            {section.items.map((item) => {
              const selected = activeFacet?.facet === section.facet && activeFacet.value === item.name
              return (
                <button
                  key={item.name}
                  onClick={() => onChooseFacet(section.facet, item.name)}
                  aria-pressed={selected}
                  data-selected={selected}
                  className="filter-chip"
                >
                  {item.name}
                </button>
              )
            })}
          </div>
        </fieldset>
      ))}
      <fieldset className="filter-group">
        <legend className="filter-group-title">Dietary</legend>
        <label className="dietary-option">
          <input type="checkbox" checked={egglessOnly} onChange={(event) => onEgglessChange(event.target.checked)} />
          Eggless
        </label>
      </fieldset>
      {hasFilters && <button onClick={onClearFilters} className="reset-filters"><X size={12} /> Reset filters</button>}
    </aside>
  )
}
