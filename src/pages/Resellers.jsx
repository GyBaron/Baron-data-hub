import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../lib/db'
import { resellerBreakdown, formatMoney } from '../lib/calc'
import TopBar from '../components/TopBar'
import Sheet from '../components/Sheet'
import { UserPlus, Trash2 } from 'lucide-react'

export default function Resellers() {
  const resellers = useLiveQuery(() => db.resellers.toArray(), []) ?? []
  const orders = useLiveQuery(() => db.orders.toArray(), []) ?? []
  const [adding, setAdding] = useState(false)
  const [name, setName] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(null)

  const stats = resellerBreakdown(orders, resellers)
  const statsById = new Map(stats.map((s) => [s.reseller?.id, s]))

  async function handleAdd() {
    if (!name.trim()) return
    await db.resellers.add({ name: name.trim() })
    setName('')
    setAdding(false)
  }

  async function handleDelete() {
    if (!confirmDelete) return
    await db.resellers.delete(confirmDelete.id)
    setConfirmDelete(null)
  }

  return (
    <div>
      <TopBar
        eyebrow="All-time"
        title="Resellers"
        right={
          <button className="btn-secondary !py-2.5 !px-4 text-sm flex items-center gap-1.5" onClick={() => setAdding(true)}>
            <UserPlus size={16} /> Add
          </button>
        }
      />

      <div className="max-w-md mx-auto px-5 pt-5 space-y-3">
        {resellers.length === 0 && <p className="text-ink-400 text-sm text-center py-10">No resellers yet. Add your first one.</p>}
        {resellers.map((r) => {
          const s = statsById.get(r.id)
          return (
            <div key={r.id} className="card p-4">
              <div className="flex items-center justify-between mb-3">
                <p className="text-ink-100 font-display font-semibold">{r.name}</p>
                <button onClick={() => setConfirmDelete(r)} className="w-8 h-8 rounded-lg bg-rust-500/20 flex items-center justify-center text-rust-500 active:scale-95">
                  <Trash2 size={14} />
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-ink-850 rounded-xl2 p-2.5">
                  <p className="text-[10px] text-ink-400 uppercase">Sales</p>
                  <p className="font-tabular font-semibold text-gold-400 text-sm">{formatMoney(s?.sales ?? 0)}</p>
                </div>
                <div className="bg-ink-850 rounded-xl2 p-2.5">
                  <p className="text-[10px] text-ink-400 uppercase">Profit</p>
                  <p className="font-tabular font-semibold text-teal-400 text-sm">{formatMoney(s?.profit ?? 0)}</p>
                </div>
                <div className="bg-ink-850 rounded-xl2 p-2.5">
                  <p className="text-[10px] text-ink-400 uppercase">Owed</p>
                  <p className="font-tabular font-semibold text-rust-500 text-sm">{formatMoney(s?.owed ?? 0)}</p>
                </div>
              </div>
              <p className="text-ink-400 text-xs mt-2">{s?.count ?? 0} orders</p>
            </div>
          )
        })}
      </div>

      <Sheet open={adding} title="Add Reseller" onClose={() => setAdding(false)}>
        <div className="space-y-4">
          <div>
            <label className="label">Name</label>
            <input className="input" placeholder="e.g. Kwame" value={name} onChange={(e) => setName(e.target.value)} autoFocus />
          </div>
          <button className="btn-primary w-full" onClick={handleAdd} disabled={!name.trim()}>Save Reseller</button>
        </div>
      </Sheet>

      <Sheet open={!!confirmDelete} title="Remove Reseller" onClose={() => setConfirmDelete(null)}>
        {confirmDelete && (
          <div className="space-y-4">
            <p className="text-ink-300 text-sm">
              Remove <span className="text-ink-100 font-medium">{confirmDelete.name}</span>? Their past orders will stay in history as unassigned.
            </p>
            <div className="flex gap-3">
              <button className="btn-ghost flex-1" onClick={() => setConfirmDelete(null)}>Cancel</button>
              <button className="btn-primary flex-1 !bg-rust-500 !text-ink-100 !shadow-none" onClick={handleDelete}>Remove</button>
            </div>
          </div>
        )}
      </Sheet>
    </div>
  )
}
