// Run after "npm run build". Adds the files Cloudflare reads (_headers, _redirects, .assetsignore) to _site.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const site = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../_site");
if (!fs.existsSync(path.join(site, "index.html"))) throw new Error("Build the site first: npm run build");

// Keep the permanent (301) redirect from /about to /about/, as on GitHub Pages.
const redirects = [];
(function walk(dir, url) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) walk(path.join(dir, entry.name), `${url}/${entry.name}`);
  }
  if (url && fs.existsSync(path.join(dir, "index.html"))) redirects.push(`${url} ${url}/ 301`);
})(site, "");
redirects.sort();
redirects.push("/cv.html /cv/ 301", "/index.html / 301");

// Only the workers.dev address is hidden from Google. The real domain is not.
const headers = `/*
  X-Frame-Options: DENY
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
/*.txt
  Content-Type: text/plain; charset=utf-8
https://:worker.abrahamsalasstaffing.workers.dev/*
  X-Robots-Tag: noindex
`;

fs.writeFileSync(path.join(site, "_redirects"), redirects.join("\n") + "\n");
fs.writeFileSync(path.join(site, "_headers"), headers);
fs.writeFileSync(path.join(site, ".assetsignore"), "CNAME\n");
console.log(`Ready for Cloudflare: ${redirects.length} redirects`);
