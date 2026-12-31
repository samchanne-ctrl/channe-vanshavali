# चन्ने वंशावळ - Channe Family Tree (PWABuilder-Ready Package)

Deployment target: `https://samchanne-ctrl.github.io/channe-vanshavali/`

## Included Files
- `index.html` — Complete bilingual (Marathi + English) offline-first family tree PWA with Add/Edit/Delete, Search, Tree/List toggle, A4 Print, JSON/CSV backup & restore, install prompt, and Service Worker registration.
- `manifest.json` — W3C & PWABuilder-compliant Web App Manifest configured for `/channe-vanshavali/` with `id`, `start_url`, `scope`, `orientation`, `display_override`, `launch_handler`, `shortcuts`, separated `any` / `maskable` icons, and `wide` / `narrow` screenshots.
- `sw.js` — Service Worker with precaching, `offline.html` navigation fallback, stale-while-revalidate static caching, and same-origin safety (won't interfere with Firebase API calls).
- `offline.html` — Self-contained bilingual offline fallback page.
- `404.html` — Branded GitHub Pages 404 fallback linking back to `/channe-vanshavali/`.
- `favicon.ico` — Multi-resolution root favicon (`16x16`, `32x32`, `48x48`).
- `icons/` — `48, 72, 96, 128, 144, 192, 256, 384, 512` (`any`), `192, 512` (`maskable`), and `180x180` (`apple-touch-icon.png`).
- `screenshots/` — `desktop-wide.png` (`1280x720`) and `mobile-narrow.png` (`720x1280`).
- `pwabuilder-head-snippet.html` — Copy-paste tags & SW registration if you prefer to keep your existing `index.html`.
- `.nojekyll` — Disables Jekyll on GitHub Pages.
- `.gitignore` — Blocks `google-services.json`, `.env`, keystores, and service account keys from being committed.
- `.well-known/assetlinks.json.example` — Template for Android TWA Digital Asset Links after generating your APK via PWABuilder.

## Option A: Deploy Everything Fresh
1. Extract this ZIP.
2. Upload **all contents** (including `icons/`, `screenshots/`, `.nojekyll`, and `.gitignore`) directly into the root of `samchanne-ctrl/channe-vanshavali` on GitHub (`main` branch).
3. Go to **Settings → Pages** and confirm Source is `Deploy from a branch`, Branch is `main`, Folder is `/ (root)`.
4. Wait ~1–2 minutes for GitHub Pages to publish.

## Option B: Keep Your Existing `index.html` (and Firebase Tree Data)
1. Upload `manifest.json`, `sw.js`, `offline.html`, `404.html`, `favicon.ico`, `.nojekyll`, `.gitignore`, `icons/`, and `screenshots/`.
2. Open `pwabuilder-head-snippet.html` and paste those tags into `<head>` and the `<script>` right before `</body>` in your existing `index.html`.
3. Remove any old root-absolute paths like `/manifest.json`, `/sw.js`, or `/icons/...` (use `./manifest.json`, `./sw.js`, `./icons/...` instead so GitHub Pages doesn't return 404).

## Security Action Required (Dec 30 GitHub Alert)
GitHub flagged an exposed Google API key in your Firebase config (`google-services.json`) in `samchanne-ctrl/channe-vanshavali`:
1. Delete `google-services.json` from the repository (Android config files should not be hosted in a public web repo).
2. In **Google Cloud Console → APIs & Services → Credentials**, open your Firebase Web API key, restrict it to **HTTP referrers**: `https://samchanne-ctrl.github.io/*`, and rotate the key if needed.
3. Verify **Firebase Firestore / Realtime Database Security Rules** do not allow unrestricted public write access.

## Pre-PWABuilder Verification Checklist
Open each URL in your browser and confirm HTTP **200** (not 404):
- `https://samchanne-ctrl.github.io/channe-vanshavali/`
- `https://samchanne-ctrl.github.io/channe-vanshavali/manifest.json`
- `https://samchanne-ctrl.github.io/channe-vanshavali/sw.js`
- `https://samchanne-ctrl.github.io/channe-vanshavali/icons/icon-192x192.png`
- `https://samchanne-ctrl.github.io/channe-vanshavali/icons/icon-512x512.png`
- `https://samchanne-ctrl.github.io/channe-vanshavali/icons/icon-maskable-512x512.png`
- `https://samchanne-ctrl.github.io/channe-vanshavali/screenshots/desktop-wide.png`
- `https://samchanne-ctrl.github.io/channe-vanshavali/screenshots/mobile-narrow.png`

Then test `https://samchanne-ctrl.github.io/channe-vanshavali/` in [PWABuilder](https://www.pwabuilder.com/). If PWABuilder shows cached old results right after deployment, wait 2–3 minutes and run a fresh test.
