import type { SavedAddress } from '../types'

export const supportedIndianPincodes = new Set([
  '516101', '516104', '516105', '516107', '516127',
  '517101', '517102', '517112', '517193', '517194',
  '517501', '517502', '517503', '517504', '517505', '517506', '517507',
  '517520', '517536', '517541', '517551', '517561', '517581', '517583',
  '517587', '517588', '517589', '517619', '517640', '517643', '517645',
  '524121', '524123', '524126', '524127', '524129', '524132', '524134',
  '524401', '524402', '524404', '524415',
])

export function isSupportedIndianPincode(value: string) {
  return /^\d{6}$/.test(value) && supportedIndianPincodes.has(value)
}

export function isSavedAddress(value: unknown): value is SavedAddress {
  if (typeof value !== 'object' || value === null) return false
  if (!('id' in value) || !('label' in value) || !('line1' in value) ||
      !('line2' in value) || !('city' in value) || !('state' in value) ||
      !('postalCode' in value) || !('isDefault' in value)) return false

  return typeof value.id === 'string' &&
    typeof value.label === 'string' &&
    typeof value.line1 === 'string' &&
    typeof value.line2 === 'string' &&
    typeof value.city === 'string' &&
    typeof value.state === 'string' &&
    typeof value.postalCode === 'string' &&
    typeof value.isDefault === 'boolean'
}

export function describeDeliveryEstimate(postalCode: string) {
  if (!isSupportedIndianPincode(postalCode)) return null

  return [
    'Same day: estimated 6–7 hours',
    'Midnight: order by 8pm IST for listed cakes',
    'Pre-order: allow at least 48 hours',
  ]
}
