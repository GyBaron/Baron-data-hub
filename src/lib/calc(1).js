import { startOfDay, startOfWeek, startOfMonth, isWithinInterval, endOfDay, endOfWeek, endOfMonth, format } from 'date-fns'
import { normalizeBundleLabel } from './db'

export function orderProfit(order) {
  return (order.sellPrice ?? 0) - (order.supplierPrice ?? 0)
}

export function summarize(orders) {
  const totalCollected = orders.reduce((sum, o) => sum + (o.sellPrice || 0), 0)
  const totalProfit = orders.reduce((sum, o) => sum + orderProfit(o), 0)
  const amountToSupplier = orders.reduce((sum, o) => sum + (o.supplierPrice || 0), 0)
  return {
    totalCollected,
    totalProfit,
    amountToSupplier,
    orderCount: orders.length
  }
}

export function bundleBreakdown(orders, bundles) {
  const byId = new Map(bundles.map((b) => [b.id, b]))
  const counts = new Map()
  for (const o of orders) {
    const key = o.bundleId
    if (!counts.has(key)) counts.set(key, { bundle: byId.get(key), count: 0, collected: 0, profit: 0 })
    const entry = counts.get(key)
    entry.count += 1
    entry.collected += o.sellPrice || 0
    entry.profit += orderProfit(o)
  }
  return Array.from(counts.values()).sort((a, b) => (b.count || 0) - (a.count || 0))
}

export function resellerBreakdown(orders, resellers) {
  const byId = new Map(resellers.map((r) => [r.id, r]))
  const groups = new Map()
  for (const o of orders) {
    const key = o.resellerId
    if (!groups.has(key)) groups.set(key, { reseller: byId.get(key), count: 0, sales: 0, profit: 0, owed: 0 })
    const entry = groups.get(key)
    entry.count += 1
    entry.sales += o.sellPrice || 0
    entry.profit += orderProfit(o)
    entry.owed += o.supplierPrice || 0
  }
  return Array.from(groups.values()).sort((a, b) => b.sales - a.sales)
}

export function isToday(dateIso) {
  const d = new Date(dateIso)
  return isWithinInterval(d, { start: startOfDay(new Date()), end: endOfDay(new Date()) })
}

export function filterByRange(orders, range) {
  const now = new Date()
  let interval
  if (range === 'day') interval = { start: startOfDay(now), end: endOfDay(now) }
  if (range === 'week') interval = { start: startOfWeek(now, { weekStartsOn: 1 }), end: endOfWeek(now, { weekStartsOn: 1 }) }
  if (range === 'month') interval = { start: startOfMonth(now), end: endOfMonth(now) }
  return orders.filter((o) => isWithinInterval(new Date(o.createdAt), interval))
}

export function formatMoney(n) {
  const val = Number(n || 0)
  return `GH₵${val.toFixed(2)}`
}

export function formatDateShort(iso) {
  return format(new Date(iso), 'd MMM, h:mm a')
}

// Parses lines like "0201234567 10gb" or "0501111111 50GB Kwame"
export function parsePastedOrders(text, bundles, resellers) {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean)
  const bundleByLabel = new Map(bundles.map((b) => [b.label.toUpperCase(), b]))
  const resellerByName = new Map(resellers.map((r) => [r.name.toLowerCase(), r]))

  const results = []
  const errors = []

  for (const line of lines) {
    const parts = line.split(/\s+/).filter(Boolean)
    if (parts.length < 2) {
      errors.push({ line, reason: 'Could not read phone number and bundle' })
      continue
    }
    const phone = parts[0]
    const bundleLabel = normalizeBundleLabel(parts[1])
    const bundle = bundleLabel ? bundleByLabel.get(bundleLabel) : null

    if (!/^\d{9,12}$/.test(phone.replace(/\D/g, ''))) {
      errors.push({ line, reason: 'Phone number looks invalid' })
      continue
    }
    if (!bundle) {
      errors.push({ line, reason: `Unknown bundle "${parts[1]}"` })
      continue
    }

    let reseller = null
    if (parts[2]) {
      reseller = resellerByName.get(parts.slice(2).join(' ').toLowerCase()) || null
    }

    results.push({
      phone,
      bundleId: bundle.id,
      bundleLabel: bundle.label,
      resellerId: reseller ? reseller.id : null,
      sellPrice: bundle.sellPrice,
      supplierPrice: bundle.supplierPrice
    })
  }

  return { results, errors }
}
