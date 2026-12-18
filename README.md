# WheatherWarning

Radar storm-alert PWA — React + TypeScript (Vite). Converted from the original
vanilla-JS app kept in [.skeleton/](.skeleton/) for reference.

## What it does

Watches the sky over your saved locations and warns you when a dangerous storm
cell is overhead or closing in: status banner, in-app alert pop, browser
notification, alarm sound, and vibration. Bulgarian (default) + English.

## Architecture

- **Map + radar — [Leaflet](https://leafletjs.com/) + [RainViewer](https://www.rainviewer.com/).**
  A free Esri Light Gray basemap with an animated RainViewer radar overlay.
  No API key needed. Esri's public tile server is meant for light use and has
  no uptime promise. If the basemap goes blank or the app gets real public
  traffic, move to [OpenFreeMap](https://openfreemap.org/) (free, no key, but
  vector tiles, so it needs `maplibre-gl-leaflet`) or a free MapTiler account
  (needs a key). The app draws its own location pin,
  alert-radius circle, and storm-cell marker on top. See
  [src/features/map/MapView.tsx](src/features/map/MapView.tsx).
- **Warning analysis — RainViewer tile sampling.** The dBZ math that powers the
  alerts (overhead value, nearest cell, trend, ETA) samples RainViewer radar
  tiles pixel-by-pixel. See [src/features/radar/radar.ts](src/features/radar/radar.ts).

Other pieces: [src/features/radar/core.ts](src/features/radar/core.ts) (geo + colour→dBZ math),
[src/features/alerts/notify.ts](src/features/alerts/notify.ts) (notifications/sound/vibration/SW),
[src/shared/i18n/](src/shared/i18n/) (translations), [src/shared/store/](src/shared/store/)
(localStorage-backed settings + locations).

## Setup

```bash
npm install
npm run dev
```

No API keys or environment variables are required.

## Deploying to Vercel

It's a static Vite app, so Vercel works out of the box:

- **Build command:** `npm run build`
- **Output directory:** `dist`

Vercel auto-detects Vite; just import the repo. All map/radar/geocoding
services used (RainViewer, Esri, OpenStreetMap/Nominatim) are free and need no
keys.

## Scripts

- `npm run dev` — dev server
- `npm run build` — type-check + production build to `dist/`
- `npm run preview` — preview the production build
