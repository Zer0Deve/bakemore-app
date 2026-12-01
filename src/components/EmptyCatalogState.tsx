type Props = {
  onClearFilters: () => void
}

// Offers a clear-filter action when catalog filters produce no matching cakes.
export default function EmptyCatalogState({ onClearFilters }: Props) {
  return (
    <div className="empty-results">
      <p className="empty-results-title">No cakes in this slice of the shelf</p>
      <p className="empty-results-copy">Try another flavour or clear a filter to see more.</p>
      <button onClick={onClearFilters} className="empty-results-button">Show all cakes</button>
    </div>
  )
}
