import Dexie from 'dexie'

export const DEFAULT_BUNDLES = [
  { label: '5GB', sellPrice: 16, supplierPrice: 10, inStock: true },
  { label: '6GB', sellPrice: 18, supplierPrice: 12, inStock: true },
  { label: '8GB', sellPrice: 24, supplierPrice: 16, inStock: true },
  { label: '10GB', sellPrice: 32, supplierPrice: 20, inStock: true },
  { label: '15GB', sellPrice: 42, supplierPrice: 30, inStock: true },
  { label: '20GB', sellPrice: 60, supplierPrice: 40, inStock: true },
  { label: '30GB', sellPrice: 80, supplierPrice: 50, inStock: true },
  { label: '40GB', sellPrice: 100, supplierPrice: 60, inStock: true },
  { label: '50GB', sellPrice: 110, supplierPrice: 65, inStock: true },
  { label: '100GB', sellPrice: 185, supplierPrice: 140, inStock: true }
]

class BaronDB extends Dexie {
  constructor() {
    super('BaronDataHub')
    this.version(1).stores({
      bundles: '++id, label',
      resellers: '++id, name',
      orders: '++id, phone, bundleId, resellerId, createdAt'
    })
  }
}

export const db = new BaronDB()

export async function seedIfEmpty() {
  const bundleCount = await db.bundles.count()
  if (bundleCount === 0) {
    await db.bundles.bulkAdd(DEFAULT_BUNDLES)
  }
  const resellerCount = await db.resellers.count()
  if (resellerCount === 0) {
    await db.resellers.bulkAdd([{ name: 'Myself' }])
  }
}

export function normalizeBundleLabel(raw) {
  if (!raw) return null
  const cleaned = raw.trim().toUpperCase().replace(/\s+/g, '')
  const match = cleaned.match(/^(\d+)(GB|MB)$/)
  if (!match) return null
  return `${match[1]}${match[2]}`
}
