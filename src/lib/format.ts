// Shared Indian rupee formatter for product, cart, and order displays.
export const money = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})
