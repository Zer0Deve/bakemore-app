// Central hash routes keep one-page navigation targets consistent across components.
export const sectionRoutes = {
  home: { id: 'top', href: '#top' },
  browse: { id: 'browse', href: '#browse' },
  catalog: { id: 'catalog', href: '#catalog' },
  promise: { id: 'promise', href: '#promise' },
} as const

// Header navigation links to sections instead of introducing separate page routes.
export const sectionLinks = [
  { label: 'Find by moment', href: sectionRoutes.browse.href },
  { label: 'Browse cakes', href: sectionRoutes.catalog.href },
  { label: 'The Bake More promise', href: sectionRoutes.promise.href },
] as const
