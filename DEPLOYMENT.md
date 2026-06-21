# Deployment & Production Guide (cost-conscious)

This document lists practical steps to deploy the PWA with minimal cost.

1) Prepare repository
  - Push code to GitHub `main` branch.

2) CI: GitHub Actions
  - `.github/workflows/ci.yml` runs tests and builds and deploys to GitHub Pages.
  - For Cloudflare Pages use `.github/workflows/deploy_cloudflare.yml` and set the repo secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.

3) Hosting choices (cheapest first)
  - GitHub Pages: free, simple. Use the included GH Action to publish `dist` folder.
  - Cloudflare Pages: global CDN, free tier, better performance. Connect repo and use the build command `npm run build` and output `dist`.
  - Netlify/Vercel: similar free tiers.

4) Domain & HTTPS
  - Buy cheap domain (Namecheap) and point DNS to provider.
  - Cloudflare provides free TLS and global CDN — recommended.

5) Offline & Sync
  - App is offline-first via `localforage` (no backend costs).
  - To add sync/backup: deploy the `cloudflare-worker/syncWorker/index.js` to a Cloudflare Worker and bind a KV namespace named `SYNC_KV`.

6) Error reporting & analytics
  - Add Sentry free plan (set `SENTRY_DSN` secret) and enable `src/services/errorReporter.ts`.
  - Use GA4 or Plausible (self-host/cheap) for analytics.

7) Mobile packaging (optional)
  - Use PWABuilder or Capacitor to create Android APK from the PWA.

8) Release & Rollout
  - Tag releases and create GitHub Release via Actions if desired.
  - Use `npm run release` after updating `package.json` version to push tags.
  - For GitHub Pages deploy locally use `npm run deploy:gh` (requires `gh-pages` package).
  - Monitor errors and usage after deploy.

9) Post-deploy checklist
  - Run Lighthouse and ensure PWA pass.
  - Verify service-worker caching and content updates.
  - Ensure export/import functions work for backups.
  - Validate `manifest.json` and `sw.js` are served from production.
  - Check that service worker installation succeeds y la app abre en modo standalone.
