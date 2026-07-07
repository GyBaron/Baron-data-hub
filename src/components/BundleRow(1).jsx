import { formatMoney } from '../lib/calc'

export default function BundleRow({ entry }) {
  const { bundle, count, collected, profit } = entry
  if (!bundle) return null
  return (
    <div className="flex items-center justify-between py-3 border-b border-ink-700/50 last:border-b-0">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl2 bg-ink-700 flex items-center justify-center font-display text-gold-400 text-xs font-semibold">
          {bundle.label}
        </div>
        <div>
          <p className="text-ink-100 font-medium text-sm">{bundle.label} bundle</p>
          <p className="text-ink-400 text-xs">{count} order{count === 1 ? '' : 's'}</p>
        </div>
      </div>
      <div className="text-right">
        <p className="text-ink-100 font-tabular text-sm font-semibold">{formatMoney(collected)}</p>
        <p className="text-teal-400 font-tabular text-xs">+{formatMoney(profit)} profit</p>
      </div>
    </div>
  )
}
