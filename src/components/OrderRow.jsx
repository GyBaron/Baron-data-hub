import { Pencil, Trash2 } from 'lucide-react'
import { formatMoney, formatDateShort } from '../lib/calc'

export default function OrderRow({ order, bundle, reseller, onEdit, onDelete }) {
  return (
    <div className="card p-4 flex items-center gap-3">
      <div className="w-11 h-11 rounded-xl2 bg-ink-700 flex items-center justify-center font-display text-gold-400 text-[11px] font-semibold shrink-0">
        {bundle ? bundle.label : '—'}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-ink-100 font-medium font-tabular truncate">{order.phone}</p>
        <p className="text-ink-400 text-xs truncate">
          {reseller ? reseller.name : 'Unassigned'} · {formatDateShort(order.createdAt)}
        </p>
      </div>
      <div className="text-right shrink-0">
        <p className="text-ink-100 font-tabular text-sm font-semibold">{formatMoney(order.sellPrice)}</p>
        <p className="text-teal-400 font-tabular text-xs">+{formatMoney(order.sellPrice - order.supplierPrice)}</p>
      </div>
      <div className="flex flex-col gap-1.5 shrink-0 pl-1">
        <button onClick={() => onEdit(order)} className="w-8 h-8 rounded-lg bg-ink-700 flex items-center justify-center text-ink-200 active:scale-95">
          <Pencil size={14} />
        </button>
        <button onClick={() => onDelete(order)} className="w-8 h-8 rounded-lg bg-rust-500/20 flex items-center justify-center text-rust-500 active:scale-95">
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  )
}
