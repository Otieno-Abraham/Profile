# Site hosting on Cloudflare

Publishes the built site (`_site`) to the Cloudflare Worker `abrahamotieno-site`.

- `prepare.mjs` adds the headers and redirects Cloudflare needs. `worker.js` serves `/media/` in pieces, which iPhones need for video.
- `.github/workflows/cloudflare.yml` runs on every push to `main`, every Monday 09:00 Nairobi (queued blog posts) and by hand.
- It needs one repository secret, `CLOUDFLARE_API_TOKEN` (permission: Account, Workers Scripts, Edit). Never write the key in a file.
- By hand: `npm run build`, `node workers/site-hosting/prepare.mjs`, `npx wrangler deploy --config workers/site-hosting/wrangler.jsonc`.
