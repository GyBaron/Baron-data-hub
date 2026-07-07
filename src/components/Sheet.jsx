import { X } from 'lucide-react'

export default function Sheet({ open, title, onClose, children }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative w-full max-w-md bg-ink-850 rounded-t-xl3 border-t border-ink-600 max-h-[85vh] overflow-y-auto safe-bottom">
        <div className="sticky top-0 bg-ink-850 flex items-center justify-between px-5 pt-5 pb-3 border-b border-ink-700/60">
          <h2 className="font-display text-lg text-ink-100 font-semibold">{title}</h2>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-ink-700 flex items-center justify-center text-ink-200">
            <X size={16} />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}
