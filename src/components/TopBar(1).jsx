export default function TopBar({ title, eyebrow, right }) {
  return (
    <header className="safe-top sticky top-0 z-30 bg-ink-900/95 backdrop-blur border-b border-ink-700/60">
      <div className="max-w-md mx-auto px-5 pt-4 pb-4 flex items-end justify-between">
        <div>
          {eyebrow && <p className="text-xs uppercase tracking-[0.2em] text-gold-400 font-semibold mb-1">{eyebrow}</p>}
          <h1 className="font-display text-2xl text-ink-100 font-semibold leading-none">{title}</h1>
        </div>
        {right}
      </div>
    </header>
  )
}
