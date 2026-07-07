import { useState, useMemo } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../lib/db'
import TopBar from '../components/TopBar'
import OrderRow from '../components/OrderRow'
import Sheet from '../components/Sheet'
import { Search } from 'lucide-react'

export default function HistoryPage() {
  const orders = useLiveQuery(() => db.orders.orderBy('createdAt').reverse().toArray(), []) ?? []
  const bundles = useLiveQuery(() => db.bundles.toArray(), []) ?? []
  const resellers = useLiveQuery(() => db.resellers.toArray(), []) ?? []

  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null)

  const bundleById = useMemo(() => new Map(bundles.map((b) => [b.id, b])), [bundles])
  const resellerById = useMemo(() => new Map(resellers.map((r) => [r.id, r])), [resellers])

  const filtered = useMemo(() => {
    if (!query.trim()) return orders
    const q = query.replace(/\D/g, '')
    return orders.filter((o) => o.phone.replace(/\D/g, '').includes(q))
  }, [orders, query])

  async function handleDeleteConfirmed() {
    if (!confirmDelete) return
    await db.orders.delete(confirmDelete.id)
    setConfirmDelete(null)
  }

  async function handleSaveEdit(updated) {
    await db.orders.update(updated.id, {
      phone: updated.phone,
      bundleId: Number(updated.bundleId),
      resellerId: updated.resellerId ? Number(updated.resellerId) : null,
      sellPrice: bundleById.get(Number(updated.bundleId))?.sellPrice ?? updated.sellPrice,
      supplierPrice: bundleById.get(Number(updated.bundleId))?.supplierPrice ?? updated.supplierPrice
    })
    setEditing(null)
  }

  return (
    <div>
      <TopBar eyebrow={`${orders.length} total orders`} title="History" />
      <div className="max-w-md mx-auto px-5 pt-5 space-y-4">
        <div className="relative">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            className="input pl-11 font-tabular"
            placeholder="Search by phone number"
            inputMode="tel"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        {filtered.length === 0 ? (
          <p className="text-ink-400 text-sm text-center py-10">No orders found.</p>
        ) : (
          <div className="space-y-3">
            {filtered.map((o) => (
              <OrderRow
                key={o.id}
                order={o}
                bundle={bundleById.get(o.bundleId)}
                reseller={resellerById.get(o.resellerId)}
                onEdit={setEditing}
                onDelete={setConfirmDelete}
              />
            ))}
          </div>
        )}
      </div>

      <Sheet open={!!editing} title="Edit Order" onClose={() => setEditing(null)}>
        {editing && (
          <EditOrderForm
            order={editing}
            bundles={bundles}
            resellers={resellers}
            onCancel={() => setEditing(null)}
            onSave={handleSaveEdit}
          />
        )}
      </Sheet>

      <Sheet open={!!confirmDelete} title="Delete Order" onClose={() => setConfirmDelete(null)}>
        {confirmDelete && (
          <div className="space-y-4">
            <p className="text-ink-300 text-sm">
              Delete the order for <span className="font-tabular text-ink-100">{confirmDelete.phone}</span>? This cannot be undone.
            </p>
            <div className="flex gap-3">
              <button className="btn-ghost flex-1" onClick={() => setConfirmDelete(null)}>Cancel</button>
              <button className="btn-primary flex-1 !bg-rust-500 !text-ink-100 !shadow-none" onClick={handleDeleteConfirmed}>Delete</button>
            </div>
          </div>
        )}
      </Sheet>
    </div>
  )
}

function EditOrderForm({ order, bundles, resellers, onCancel, onSave }) {
  const [phone, setPhone] = useState(order.phone)
  const [bundleId, setBundleId] = useState(order.bundleId)
  const [resellerId, setResellerId] = useState(order.resellerId ?? '')

  return (
    <div className="space-y-4">
      <div>
        <label className="label">Phone Number</label>
        <input className="input font-tabular" value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" />
      </div>
      <div>
        <label className="label">Bundle</label>
        <select className="input" value={bundleId} onChange={(e) => setBundleId(e.target.value)}>
          {bundles.map((b) => (
            <option key={b.id} value={b.id}>{b.label}</option>
          ))}
        </select>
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
      <div className="flex gap-3 pt-1">
        <button className="btn-ghost flex-1" onClick={onCancel}>Cancel</button>
        <button className="btn-primary flex-1" onClick={() => onSave({ id: order.id, phone, bundleId, resellerId })}>
          Save Changes
        </button>
      </div>
    </div>
  )
}
