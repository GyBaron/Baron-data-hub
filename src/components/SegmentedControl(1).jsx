export default function SegmentedControl({ options, value, onChange }) {
  return (
    <div className="flex bg-ink-850 border border-ink-700 rounded-xl2 p-1">
      {options.map((opt) => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
            value === opt.value ? 'bg-gold-500 text-ink-950' : 'text-ink-300'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}
