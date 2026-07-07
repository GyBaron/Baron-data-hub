import { formatMoney } from './calc'

export function printReport({ rangeLabel, summary, bundleRows, resellerRows }) {
  const win = window.open('', '_blank')
  if (!win) return

  const bundleHtml = bundleRows
    .map(
      (r) => `<tr>
        <td>${r.bundle?.label ?? '—'}</td>
        <td>${r.count}</td>
        <td>${formatMoney(r.collected)}</td>
        <td>${formatMoney(r.profit)}</td>
      </tr>`
    )
    .join('')

  const resellerHtml = resellerRows
    .map(
      (r) => `<tr>
        <td>${r.reseller?.name ?? 'Unassigned'}</td>
        <td>${r.count}</td>
        <td>${formatMoney(r.sales)}</td>
        <td>${formatMoney(r.profit)}</td>
        <td>${formatMoney(r.owed)}</td>
      </tr>`
    )
    .join('')

  win.document.write(`
    <html>
      <head>
        <title>Baron Data Hub — ${rangeLabel} Report</title>
        <style>
          body { font-family: -apple-system, Helvetica, Arial, sans-serif; padding: 32px; color: #111; }
          h1 { font-size: 20px; margin-bottom: 4px; }
          .sub { color: #666; font-size: 13px; margin-bottom: 24px; }
          .stats { display: flex; gap: 16px; margin-bottom: 28px; }
          .stat { border: 1px solid #ddd; border-radius: 10px; padding: 12px 16px; flex: 1; }
          .stat .lbl { font-size: 11px; text-transform: uppercase; color: #888; }
          .stat .val { font-size: 18px; font-weight: 700; margin-top: 4px; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 28px; }
          th, td { text-align: left; padding: 8px 10px; border-bottom: 1px solid #eee; font-size: 13px; }
          th { color: #888; text-transform: uppercase; font-size: 10px; }
          h2 { font-size: 14px; margin-bottom: 8px; }
        </style>
      </head>
      <body>
        <h1>Baron Data Hub</h1>
        <p class="sub">${rangeLabel} Report — generated ${new Date().toLocaleString()}</p>
        <div class="stats">
          <div class="stat"><div class="lbl">Collected</div><div class="val">${formatMoney(summary.totalCollected)}</div></div>
          <div class="stat"><div class="lbl">Profit</div><div class="val">${formatMoney(summary.totalProfit)}</div></div>
          <div class="stat"><div class="lbl">To Supplier</div><div class="val">${formatMoney(summary.amountToSupplier)}</div></div>
          <div class="stat"><div class="lbl">Orders</div><div class="val">${summary.orderCount}</div></div>
        </div>
        <h2>Bundle Breakdown</h2>
        <table>
          <tr><th>Bundle</th><th>Orders</th><th>Collected</th><th>Profit</th></tr>
          ${bundleHtml || '<tr><td colspan="4">No orders in this period.</td></tr>'}
        </table>
        <h2>Reseller Breakdown</h2>
        <table>
          <tr><th>Reseller</th><th>Orders</th><th>Sales</th><th>Profit</th><th>Owed to Supplier</th></tr>
          ${resellerHtml || '<tr><td colspan="5">No orders in this period.</td></tr>'}
        </table>
        <script>window.onload = () => window.print();</script>
      </body>
    </html>
  `)
  win.document.close()
}
