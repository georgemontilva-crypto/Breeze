export type Side = 'white'

export interface Flavor {
  id: string
  name: string
  color: string // accent
  tint: string // soft background tint
  glow: string // rim light / glow color
}

export interface Product {
  side: Side
  slug: string
  base: string // route base
  name: string
  short: string
  tagline: string
  price: string
  count: number
  perTablet: number
  total: number
  totalLabel: string
  flavors: Flavor[]
}

export const products: Record<Side, Product> = {
  white: {
    side: 'white',
    slug: 'botanical',
    base: '/botanical',
    name: 'Botanical Tablets',
    short: 'Botanical',
    tagline: 'Light as a breeze.',
    price: '$59.99',
    count: 10,
    perTablet: 150,
    total: 1500,
    totalLabel: 'Total',
    flavors: [
      { id: 'bluerazz', name: 'Blue Razz', color: '#3b3fb3', tint: '#e3e7fb', glow: '#8fa2ff' },
      { id: 'strawberry', name: 'Strawberry', color: '#d9243f', tint: '#fde4e9', glow: '#ff8fa3' },
      { id: 'raspberry', name: 'Raspberry', color: '#cf1a77', tint: '#fbe1ef', glow: '#ff86c1' },
      { id: 'watermelon', name: 'Watermelon', color: '#23824a', tint: '#e5f3e6', glow: '#ff9aa8' },
      { id: 'cherry', name: 'Cherry', color: '#8c1d2b', tint: '#f9e2e5', glow: '#ff7a8a' },
    ],
  },
}

export const labelUrl = (side: Side, flavorId: string) => `/labels/${side}-${flavorId}.webp`
export const photoUrl = (side: Side, flavorId: string) => `/img/${side}-${flavorId}.webp`

export const sideFromPath = (path: string): Side | null =>
  path.startsWith('/botanical') ? 'white' : null

/* ---------- Lab reports (PharmLabs San Diego COAs) ---------- */
export interface Coa {
  sampleId: string
  result: string // headline result
  detail: string
}
export const coaLab = { name: 'PharmLabs San Diego', accreditation: 'ISO/IEC 17025:2017 · Acc. 85368', received: 'Oct 09, 2026', reported: 'Oct 16, 2026' }

const ND = { result: 'ND', detail: 'Kratom alkaloid panel (7-OH, MGM-15, mitragynine, speciogynine, speciociliatine): not detected' }
export const coas: Record<Side, Record<string, Coa>> = {
  white: {
    bluerazz: { sampleId: 'SD261009-001', ...ND },
    strawberry: { sampleId: 'SD261009-002', ...ND },
    watermelon: { sampleId: 'SD261009-003', ...ND },
    cherry: { sampleId: 'SD261009-004', ...ND },
    raspberry: { sampleId: 'SD261009-006', ...ND },
  },
}
export const coaUrl = (side: Side, id: string, kind: 'pdf' | 'img' | 'thumb') =>
  `/coa/${side}-${id}${kind === 'pdf' ? '.pdf' : kind === 'img' ? '.webp' : '-thumb.webp'}`
