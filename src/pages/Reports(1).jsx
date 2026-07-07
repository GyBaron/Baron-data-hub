import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../lib/db'
import { filterByRange, summarize, bundleBreakdown, resellerBreakdown, formatMoney } from '../lib/calc'
import { printReport } from '../lib/print'
import TopBar from '../components/TopBar'
import SegmentedControl from '../components/SegmentedControl'
import StatCard from '../components/StatCard'
import BundleRow from '../components/BundleRow'
import { Printer } from 'lucide-react'

const RANGE_LABEL = { day: 'Daily', week: 'Weekly', month: 'Monthly' }

export default function Reports() {
  const [range, setRange] = useState('day')
  const orders = useLiveQuery(() => db.orders.toArray(), []) ?? []
  const bundles = useLiveQuery(() => db.bundles.toArray(), []) ?? []
  const resellers = useLiveQuery(() => db.resellers.toArray(), []) ?? []

  const rangeOrders = filterByRange(orders, range)
  const summary = summarize(rangeOrders)
  const bRows = bundleBreakdown(rangeOrders, bundles)
  const rRows = resellerBreakdown(rangeOrders, resellers)

  return (
    <div>
      <TopBar eyebrow="Business reports" title="Reports" />
      <div className="max-w-md mx-auto px-5 pt-5 space-y-5">
        <SegmentedControl
          value={range}
          onChange={setRange}
          options={[
            { value: 'day', label: 'Daily' },
            { value: 'week', label: 'Weekly' },
            { value: 'month', label: 'Monthly' }
          ]}
        />

        <div className="grid grid-cols-2 gap-4">
          <StatCard label="Collected" value={formatMoney(summary.totalCollected)} tone="gold" />
          <StatCard label="Profit" value={formatMoney(summary.totalProfit)} tone="teal" />
          <StatCard label="To Supplier" value={formatMoney(summary.amountToSupplier)} tone="rust" />
          <StatCard label="Orders" value={summary.orderCount} />
        </div>

        <div className="card p-4">
          <p className="label mb-1">Bundle Breakdown</p>
          {bRows.length === 0 ? (
            <p className="text-ink-400 text-sm py-3 text-center">No orders in this period.</p>
          ) : (
            bRows.map((entry) => <BundleRow key={entry.bundle?.id ?? Math.random()} entry={entry} />)
          )}
        </div>

        <div className="card p-4">
          <p className="label mb-1">Reseller Breakdown</p>
          {rRows.length === 0 ? (
            <p className="text-ink-400 text-sm py-3 text-center">No orders in this period.</p>
          ) : (
            rRows.map((entry, i) => (
              <div key={i} className="flex items-center justify-between py-3 border-b border-ink-700/50 last:border-b-0">
                <div>
                  <p className="text-ink-100 font-medium text-sm">{entry.reseller?.name ?? 'Unassigned'}</p>
                  <p className="text-ink-400 text-xs">{entry.count} orders</p>
                </div>
                <div className="text-right">
                  <p className="text-ink-100 font-tabular text-sm font-semibold">{formatMoney(entry.sales)}</p>
                  <p className="text-teal-400 font-tabular text-xs">+{formatMoney(entry.profit)}</p>
                </div>
              </div>
            ))
          )}
        </div>

        <button
          className="btn-primary w-full flex items-center justify-center gap-2"
          onClick={() =>
            printReport({
              rangeLabel: RANGE_LABEL[range],
              summary,
              bundleRows: bRows,
              resellerRows: rRows
            })
          }
        >
          <Printer size={18} /> Print {RANGE_LABEL[range]} Report
        </button>
      </div>
    </div>
  )
}
