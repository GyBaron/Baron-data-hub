import { useState, useMemo } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../lib/db'
import { parsePastedOrders, formatMoney, summarize } from '../lib/calc'
import TopBar from '../components/TopBar'
import SegmentedControl from '../components/SegmentedControl'
import { CheckCircle2, AlertTriangle } from 'lucide-react'

export default function AddOrder() {
  const [params, setParams] = useSearchParams()
  const mode = params.get('mode') === 'paste' ? 'paste' : 'single'
  const navigate = useNavigate()

  const bundles = useLiveQuery(() => db.bundles.toArray(), []) ?? []
  const resellers = useLiveQuery(() => db.resellers.toArray(), []) ?? []
  const inStockBundles = bundles.filter((b) => b.inStock)

  return (
    <div>
      <TopBar eyebrow="New sale" title="Add Order" />
      <div className="max-w-md mx-auto px-5 pt-5 space-y-5">
        <SegmentedControl
          value={mode}
          onChange={(v) => setParams({ mode: v })}
          options={[
            { value: 'single', label: 'Single Order' },
            { value: 'paste', label: 'Paste Orders' }
          ]}
        />
        {mode === 'single' ? (
          <SingleOrderForm bundles={inStockBundles} resellers={resellers} onDone={() => navigate('/')} />
        ) : (
          <PasteOrdersForm bundles={bundles} resellers={resellers} onDone={() => navigate('/')} />
        )}
      </div>
    </div>
  )
}

function SingleOrderForm({ bundles, resellers, onDone }) {
  const [phone, setPhone] = useState('')
  const [bundleId, setBundleId] = useState('')
  const [resellerId, setResellerId] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const canSave = phone.trim().length >= 9 && bundleId

  async function handleSave() {
    setError('')
    if (!canSave) {
      setError('Enter a valid phone number and choose a bundle.')
      return
    }
    setSaving(true)
    const bundle = bundles.find((b) => String(b.id) === String(bundleId))
    await db.orders.add({
      phone: phone.trim(),
      bundleId: bundle.id,
      resellerId: resellerId ? Number(resellerId) : null,
      sellPrice: bundle.sellPrice,
      supplierPrice: bundle.supplierPrice,
      createdAt: new Date().toISOString()
    })
    setSaving(false)
    setPhone('')
    setBundleId('')
    setResellerId('')
    onDone()
  }

  return (
    <div className="card p-5 space-y-4">
      <div>
        <label className="label">Phone Number</label>
        <input
          className="input font-tabular"
          inputMode="tel"
          placeholder="0201234567"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
      </div>

      <div>
        <label className="label">Bundle</label>
        <div className="grid grid-cols-3 gap-2">
          {bundles.map((b) => (
            <button
              key={b.id}
              onClick={() => setBundleId(b.id)}
              className={`py-3 rounded-xl2 text-sm font-semibold border ${
                String(bundleId) === String(b.id)
                  ? 'bg-gold-500 text-ink-950 border-gold-500'
                  : 'bg-ink-850 text-ink-200 border-ink-600'
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>
        {bundles.length === 0 && <p className="text-rust-500 text-sm mt-2">No bundles in stock. Update Settings.</p>}
      </div>

      <div>
        <label className="label">Reseller</label>
        <select className="input" value={resellerId} onChange={(e) => setResellerId(e.target.value)}>
          <option value="">Unassigned</option>
          {resellers.map((r) => (
            <option key={r.id} value={r.id}>{r.name}</option>
          ))}
        </select>
      </div>

      {error && <p className="text-rust-500 text-sm">{error}</p>}

      <button className="btn-primary w-full" disabled={!canSave || saving} onClick={handleSave}>
        {saving ? 'Saving…' : 'Save Order'}
      </button>
    </div>
  )
}

function PasteOrdersForm({ bundles, resellers, onDone }) {
  const [text, setText] = useState('')
  const [parsed, setParsed] = useState(null)
  const [saving, setSaving] = useState(false)

  function handleParse() {
    const result = parsePastedOrders(text, bundles, resellers)
    setParsed(result)
  }

  const preview = useMemo(() => {
    if (!parsed) return null
    return summarize(parsed.results)
  }, [parsed])

  async function handleConfirm() {
    if (!parsed || parsed.results.length === 0) return
    setSaving(true)
    const now = new Date().toISOString()
    await db.orders.bulkAdd(
      parsed.results.map((r) => ({
        phone: r.phone,
        bundleId: r.bundleId,
        resellerId: r.resellerId,
        sellPrice: r.sellPrice,
        supplierPrice: r.supplierPrice,
        createdAt: now
      }))
    )
    setSaving(false)
    setText('')
    setParsed(null)
    onDone()
  }

  return (
    <div className="space-y-4">
      <div className="card p-5 space-y-3">
        <label className="label mb-0">Paste order list</label>
        <p className="text-ink-400 text-xs -mt-2">One order per line: phone number, bundle, and optionally a reseller name.</p>
        <textarea
          className="input font-tabular min-h-[140px] resize-none"
          placeholder={'0201234567 10gb\n0501111111 50gb Kwame\n0242222222 20gb'}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button className="btn-secondary w-full" onClick={handleParse} disabled={!text.trim()}>
          Parse Orders
        </button>
      </div>

      {parsed && (
        <div className="card p-5 space-y-4">
          <div className="flex items-center gap-2 text-teal-400">
            <CheckCircle2 size={18} />
            <p className="text-sm font-semibold">{parsed.results.length} order{parsed.results.length === 1 ? '' : 's'} ready</p>
          </div>

          {preview && (
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-ink-850 rounded-xl2 p-3">
                <p className="text-[10px] text-ink-400 uppercase">Collected</p>
                <p className="font-tabular font-semibold text-gold-400 text-sm">{formatMoney(preview.totalCollected)}</p>
              </div>
              <div className="bg-ink-850 rounded-xl2 p-3">
                <p className="text-[10px] text-ink-400 uppercase">Profit</p>
                <p className="font-tabular font-semibold text-teal-400 text-sm">{formatMoney(preview.totalProfit)}</p>
              </div>
              <div className="bg-ink-850 rounded-xl2 p-3">
                <p className="text-[10px] text-ink-400 uppercase">To Supplier</p>
                <p className="font-tabular font-semibold text-rust-500 text-sm">{formatMoney(preview.amountToSupplier)}</p>
              </div>
            </div>
          )}

          {parsed.errors.length > 0 && (
            <div className="bg-rust-500/10 border border-rust-500/30 rounded-xl2 p-3 space-y-1.5">
              <div className="flex items-center gap-2 text-rust-500">
                <AlertTriangle size={16} />
                <p className="text-sm font-semibold">{parsed.errors.length} line{parsed.errors.length === 1 ? '' : 's'} skipped</p>
              </div>
              {parsed.errors.map((e, i) => (
                <p key={i} className="text-xs text-ink-300 font-tabular">"{e.line}" — {e.reason}</p>
              ))}
            </div>
          )}

          <button className="btn-primary w-full" disabled={parsed.results.length === 0 || saving} onClick={handleConfirm}>
            {saving ? 'Saving…' : `Save ${parsed.results.length} Order${parsed.results.length === 1 ? '' : 's'}`}
          </button>
        </div>
      )}
    </div>
  )
}
