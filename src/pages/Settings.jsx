import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../lib/db'
import TopBar from '../components/TopBar'
import { formatMoney } from '../lib/calc'

export default function Settings() {
  const bundles = useLiveQuery(
    () => db.bundles.toArray().then((list) => list.sort((a, b) => a.sellPrice - b.sellPrice)),
    []
  ) ?? []
  const [editValues, setEditValues] = useState({})

  function getValue(bundle, field) {
    const key = `${bundle.id}-${field}`
    return editValues[key] ?? bundle[field]
  }

  function setValue(bundle, field, value) {
    setEditValues((prev) => ({ ...prev, [`${bundle.id}-${field}`]: value }))
  }

  async function commit(bundle, field) {
    const key = `${bundle.id}-${field}`
    const raw = editValues[key]
    if (raw === undefined) return
    const num = parseFloat(raw)
    if (isNaN(num) || num < 0) return
    await db.bundles.update(bundle.id, { [field]: num })
  }

  async function toggleStock(bundle) {
    await db.bundles.update(bundle.id, { inStock: !bundle.inStock })
  }

  return (
    <div>
      <TopBar eyebrow="Pricing & stock" title="Settings" />
      <div className="max-w-md mx-auto px-5 pt-5 space-y-3 pb-6">
        {bundles.map((b) => {
          const sell = getValue(b, 'sellPrice')
          const supplier = getValue(b, 'supplierPrice')
          const profit = (parseFloat(sell) || 0) - (parseFloat(supplier) || 0)
          return (
            <div key={b.id} className="card p-4 space-y-3">
              <div className="flex items-center justify-between">
                <p className="font-display font-semibold text-ink-100">{b.label}</p>
                <button
                  onClick={() => toggleStock(b)}
                  className={`pill ${b.inStock ? 'bg-teal-500/20 text-teal-400' : 'bg-rust-500/20 text-rust-500'}`}
                >
                  {b.inStock ? 'In Stock' : 'Out of Stock'}
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Sell Price</label>
                  <input
                    className="input font-tabular"
                    type="number"
                    inputMode="decimal"
                    value={sell}
                    onChange={(e) => setValue(b, 'sellPrice', e.target.value)}
                    onBlur={() => commit(b, 'sellPrice')}
                  />
                </div>
                <div>
                  <label className="label">Supplier Price</label>
                  <input
                    className="input font-tabular"
                    type="number"
                    inputMode="decimal"
                    value={supplier}
                    onChange={(e) => setValue(b, 'supplierPrice', e.target.value)}
                    onBlur={() => commit(b, 'supplierPrice')}
                  />
                </div>
              </div>
              <p className="text-xs text-ink-400">
                Profit per sale: <span className="text-teal-400 font-tabular font-semibold">{formatMoney(profit)}</span>
              </p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
