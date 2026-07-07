import { Link } from 'react-router-dom'
import { Users, SlidersHorizontal, ChevronRight } from 'lucide-react'
import TopBar from '../components/TopBar'

const items = [
  { to: '/more/resellers', label: 'Resellers', desc: 'Manage who sells for you and what they owe', icon: Users },
  { to: '/more/settings', label: 'Settings', desc: 'Edit prices and bundle availability', icon: SlidersHorizontal }
]

export default function More() {
  return (
    <div>
      <TopBar eyebrow="Manage" title="More" />
      <div className="max-w-md mx-auto px-5 pt-5 space-y-3">
        {items.map(({ to, label, desc, icon: Icon }) => (
          <Link key={to} to={to} className="card p-4 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl2 bg-ink-700 flex items-center justify-center text-gold-400">
              <Icon size={20} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-ink-100 font-semibold text-sm">{label}</p>
              <p className="text-ink-400 text-xs">{desc}</p>
            </div>
            <ChevronRight size={18} className="text-ink-400" />
          </Link>
        ))}
      </div>
    </div>
  )
}
