import { useEffect, useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import BottomNav from './components/BottomNav'
import Dashboard from './pages/Dashboard'
import AddOrder from './pages/AddOrder'
import HistoryPage from './pages/HistoryPage'
import Reports from './pages/Reports'
import More from './pages/More'
import Resellers from './pages/Resellers'
import Settings from './pages/Settings'
import { seedIfEmpty } from './lib/db'

export default function App() {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    seedIfEmpty().then(() => setReady(true))
  }, [])

  if (!ready) {
    return (
      <div className="min-h-screen bg-ink-900 flex items-center justify-center">
        <p className="font-display text-gold-400 text-lg">Baron Data Hub</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-ink-900 text-ink-100 pb-24">
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/add" element={<AddOrder />} />
        <Route path="/history" element={<HistoryPage />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/more" element={<More />} />
        <Route path="/more/resellers" element={<Resellers />} />
        <Route path="/more/settings" element={<Settings />} />
      </Routes>
      <BottomNav />
    </div>
  )
}
