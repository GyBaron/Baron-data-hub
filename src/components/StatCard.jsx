export default function StatCard({ label, value, tone = 'default', hero = false, sub }) {
  const toneMap = {
    default: 'text-ink-100',
    gold: 'text-gold-400',
    teal: 'text-teal-400',
    rust: 'text-rust-500'
  }
  return (
    <div className={`card ${hero ? 'p-6' : 'p-4'} flex flex-col justify-between`}>
      <p className="label mb-1">{label}</p>
      <p className={`font-display font-tabular ${hero ? 'text-4xl' : 'text-2xl'} ${toneMap[tone]} leading-tight`}>
        {value}
      </p>
      {sub && <p className="text-xs text-ink-400 mt-1">{sub}</p>}
    </div>
  )
}
