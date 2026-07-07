# Baron Data Hub

Mobile-first PWA for managing a mobile data bundle reselling business. No login, no backend — all data lives in your browser's IndexedDB.

## Run locally

```bash
npm install
npm run dev
```

Open the printed local URL on your phone (same Wi-Fi network) or in your desktop browser.

## Build for production

```bash
npm run build
npm run preview
```

## Install on iPhone

1. Deploy the `dist/` folder to any static host (Vercel, Netlify, GitHub Pages, etc.) — PWA install requires HTTPS.
2. Open the site in Safari on iPhone.
3. Tap the Share icon → **Add to Home Screen**.
4. Launch Baron Data Hub from your home screen like a native app.

## Data

All bundles, resellers, and orders are stored locally in IndexedDB (via Dexie). Clearing your browser's site data will erase everything, so back up periodically using the Print Report feature in Reports.

## Tech

React 18 + Vite + Tailwind CSS + Dexie (IndexedDB) + React Router + vite-plugin-pwa.
