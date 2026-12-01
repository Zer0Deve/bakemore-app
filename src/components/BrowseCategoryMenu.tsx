import { ChevronDown } from 'lucide-react'
import { browseSections, type CatalogFacet } from '../data/products'
import { sectionRoutes } from '../router'

const fallbackImage = 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=720&q=85'

type Props = {
  activeFacet: { facet: CatalogFacet; value: string } | null
  onChoose: (facet: CatalogFacet, value: string) => void
}

// Displays occasion, cake-style, and flavour menus that filter the catalog.
export default function BrowseCategoryMenu({ activeFacet, onChoose }: Props) {
  return (
    <section id={sectionRoutes.browse.id} className="page-shell browse-section">
      <h2 className="browse-heading">A cake for every kind of day</h2>
      <nav aria-label="Browse cakes by category" className="browse-nav">
        {browseSections.map((section) => (
          <details key={section.facet} className="browse-menu">
            <summary className="browse-trigger">
              {section.facet === 'occasions' ? 'Find a cake for the moment' : section.facet === 'styles' ? 'Cake style' : 'Flavour'}
              <ChevronDown size={14} className="browse-chevron" />
            </summary>
            <div className="browse-options">
              {section.items.map((item) => {
                const selected = activeFacet?.facet === section.facet && activeFacet.value === item.name
                return (
                  <button
                    key={item.name}
                    onClick={(event) => {
                      onChoose(section.facet, item.name)
                      event.currentTarget.closest('details')?.removeAttribute('open')
                    }}
                    aria-pressed={selected}
                    data-selected={selected}
                    className="browse-option"
                  >
                    <img src={item.image} alt="" loading="lazy" onError={(event) => { event.currentTarget.src = fallbackImage }} className="browse-thumbnail" />
                    <span className="browse-option-label">{item.name}</span>
                  </button>
                )
              })}
            </div>
          </details>
        ))}
      </nav>
    </section>
  )
}
