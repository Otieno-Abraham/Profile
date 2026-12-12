# Founder/CEO Check mailer

A small Cloudflare Worker that emails the Founder/CEO Check PDF to the visitor and sends a copy to you, through Resend. It stores nothing. Both services are free at this volume (Resend: 3,000 emails a month, 100 a day; each request sends two emails).

Until it's set up, the email option on /founder-check/ stays hidden. WhatsApp and "Download the PDF report" work without it.

## One-time setup (about 20 minutes)

1. **Resend:** sign up at resend.com.
   - Go to Domains, add `abrahamotieno.com`, and add the DNS records it shows (usually one TXT for SPF and one or more for DKIM) at your current DNS provider. Your DNS does not move to Cloudflare. Wait until the domain shows "Verified".
   - Go to API Keys, create a key with "Sending access", and copy it.
2. **Cloudflare:** sign up at dash.cloudflare.com (the free plan is enough).
   - Go to Turnstile, add a widget for `abrahamotieno.com` (mode "Managed"), and copy the **site key** and the **secret key**. This is the free bot check that stops anyone using the mailer to send spam.
3. **Deploy**, from this folder in a terminal:
   ```powershell
   npx wrangler login
   ```
   ```powershell
   npx wrangler secret put RESEND_API_KEY
   ```
   (paste the Resend key when asked; it is never stored in the repo)
   ```powershell
   npx wrangler secret put TURNSTILE_SECRET
   ```
   (paste the Turnstile secret key)
   ```powershell
   npx wrangler deploy
   ```
   Wrangler prints the Worker's address, for example `https://founder-check-mailer.<your-name>.workers.dev`.
4. **Switch it on:** in `src/founder-check.njk`, set `var MAILER_URL = "https://founder-check-mailer.<your-name>.workers.dev";` and `var TURNSTILE_SITEKEY = "<your site key>";`, then commit and push. The email option appears only when both are filled in.
5. **Test:** on your phone, take the check, enter your own email, and confirm both emails arrive (the report to you as a visitor, plus your copy).

## Settings (`wrangler.toml`)
- `FROM_EMAIL`: the sender. It must use the domain you verified in Resend.
- `OWNER_EMAIL`: where your copy goes.
- `ALLOWED_ORIGINS`: only these sites can use the mailer.
- Rate limits: 2 sends a minute per visitor IP, and 4 a minute across everyone.

## Safety
- Every request must pass Cloudflare Turnstile, checked on the server, so scripts can't use it.
- The visitor's email has fixed wording only: no name or other typed text, so it can't carry someone else's message.
- The PDF must be a genuine report: under about 750 KB, containing "Founder load report", with no scripts, embedded files or auto-actions, and links only to your WhatsApp and booking page.
- Score, band and hours must be real values from the check.
- Requests from other sites are refused, and the rate limits cap volume.
