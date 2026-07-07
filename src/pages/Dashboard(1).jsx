import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../lib/db'
import { summarize, bundleBreakdown, isToday, formatMoney } from '../lib/calc'
import TopBar from '../components/TopBar'
import StatCard from '../components/StatCard'
import BundleRow from '../components/BundleRow'
import { Link } from 'react-router-dom'
import { PlusCircle, ClipboardPaste } from 'lucide-react'

export default function Dashboard() {
  const orders = useLiveQuery(() => db.orders.toArray(), []) ?? []
  const bundles = useLiveQuery(() => db.bundles.toArray(), []) ?? []

  const todaysOrders = orders.filter((o) => isToday(o.createdAt))
  const { totalCollected, totalProfit, amountToSupplier, orderCount } = summarize(todaysOrders)
  const breakdown = bundleBreakdown(todaysOrders, bundles)

  const today = new Date()
  const dateLabel = today.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <div className="pb-4">
      <TopBar eyebrow={dateLabel} title="Today's Business" />

      <div className="max-w-md mx-auto px-5 pt-5 space-y-4">
        <StatCard label="Total Collected Today" value={formatMoney(totalCollected)} tone="gold" hero />

        <div className="grid grid-cols-2 gap-4">
          <StatCard label="Profit Today" value={formatMoney(totalProfit)} tone="teal" />
          <StatCard label="To Send Supplier" value={formatMoney(amountToSupplier)} tone="rust" />
        </div>

        <StatCard label="Orders Today" value={orderCount} />

        <div className="grid grid-cols-2 gap-3 pt-1">
          <Link to="/add" className="btn-primary flex items-center justify-center gap-2">
            <PlusCircle size={18} /> New Order
          </Link>
          <Link to="/add?mode=paste" className="btn-secondary flex items-center justify-center gap-2">
            <ClipboardPaste size={18} /> Paste Orders
          </Link>
        </div>

        <div className="card p-4 mt-2">
          <p className="label mb-1">Bundle Breakdown — Today</p>
          {breakdown.length === 0 ? (
            <p className="text-ink-400 text-sm py-4 text-center">No orders yet today. Add your first sale.</p>
          ) : (
            <div>
              {breakdown.map((entry) => (
                <BundleRow key={entry.bundle?.id ?? Math.random()} entry={entry} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
