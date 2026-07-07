import { NavLink } from 'react-router-dom'
import { LayoutGrid, PlusCircle, History, BarChart3, MoreHorizontal } from 'lucide-react'

const tabs = [
  { to: '/', label: 'Home', icon: LayoutGrid, end: true },
  { to: '/add', label: 'Add', icon: PlusCircle },
  { to: '/history', label: 'History', icon: History },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
  { to: '/more', label: 'More', icon: MoreHorizontal }
]

export default function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 safe-bottom bg-ink-900/95 backdrop-blur border-t border-ink-700/60">
      <div className="max-w-md mx-auto flex items-stretch justify-between px-2">
        {tabs.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-1 flex-1 py-2.5 min-w-0 ${
                isActive ? 'text-gold-400' : 'text-ink-400'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={22} strokeWidth={isActive ? 2.4 : 1.8} />
                <span className="text-[11px] font-medium">{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
