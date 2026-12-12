/*
  Founder/CEO Check mailer (Cloudflare Worker).
  Receives the visitor's results and PDF from /founder-check/, emails the PDF to the
  visitor and a copy to Abraham through Resend. Stores nothing.

  Secrets / vars (set in the Cloudflare dashboard or with `wrangler secret put`):
    RESEND_API_KEY  secret, from resend.com
    TURNSTILE_SECRET secret, from the Turnstile widget in the Cloudflare dashboard (required)
    FROM_EMAIL      e.g. "Abraham Otieno <hello@abrahamotieno.com>" (domain verified in Resend)
    OWNER_EMAIL     where your copy goes, e.g. "hello@abrahamotieno.com"
    ALLOWED_ORIGINS comma-separated, e.g. "https://abrahamotieno.com,https://www.abrahamotieno.com"
*/

const MAX_BODY = 1_500_000;      // bytes of JSON accepted
const MAX_PDF_B64 = 1_000_000;   // about 750 KB of PDF
const WA_LINK = "https://wa.me/254757272468";
const BOOKING = "https://abrahamotieno.com/booking/";
const BANDS = ["Light load", "Stretched", "Overloaded", "You are the bottleneck"];
const HOURS = ["1", "3.5", "7.5", "12"];
/* PDF features a genuine report never uses; any of them means the file is rejected. */
const PDF_BLOCK = /\/(JavaScript|JS|Launch|EmbeddedFile|EmbeddedFiles|AA|RichMedia|XFA|SubmitForm|ImportData|GoToR|GoToE)\b/;
const URI_OK = /^https:\/\/(wa\.me\/254757272468|abrahamotieno\.com\/booking\/)$/;

function checkPdf(b64) {
  let raw;
  try { raw = atob(b64); } catch { return false; }
  if (!raw.startsWith("%PDF-") || !raw.includes("Founder load report") || PDF_BLOCK.test(raw)) return false;
  // jsPDF sets an opening view (/OpenAction [page /FitH ...]); any other kind of open action is refused.
  for (const m of raw.matchAll(/\/OpenAction\s*(.)/g)) if (m[1] !== "[") return false;
  for (const m of raw.matchAll(/\/URI\s*\(([^)]*)\)/g)) if (!URI_OK.test(m[1])) return false;
  return true;
}

async function human(env, token, ip) {
  if (!env.TURNSTILE_SECRET || !token) return false;
  const form = new FormData();
  form.append("secret", env.TURNSTILE_SECRET);
  form.append("response", String(token).slice(0, 2048));
  if (ip) form.append("remoteip", ip);
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: form });
  const out = await res.json().catch(() => ({}));
  return out.success === true;
}

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function clip(s, n) { return String(s ?? "").replace(/[\r\n\t]+/g, " ").trim().slice(0, n); }

function cors(origin, env) {
  const allowed = (env.ALLOWED_ORIGINS || "https://abrahamotieno.com").split(",").map((s) => s.trim());
  const ok = allowed.includes(origin);
  return {
    ok,
    headers: {
      "Access-Control-Allow-Origin": ok ? origin : allowed[0],
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
      Vary: "Origin",
    },
  };
}
function json(body, status, headers) {
  return new Response(JSON.stringify(body), { status, headers: { ...headers, "Content-Type": "application/json" } });
}

async function send(env, mail) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(mail),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const c = cors(origin, env);
    if (request.method === "OPTIONS") return new Response(null, { status: c.ok ? 204 : 403, headers: c.headers });
    if (request.method !== "POST") return json({ ok: false, error: "method" }, 405, c.headers);
    if (!c.ok) return json({ ok: false, error: "origin" }, 403, c.headers);

    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    if (env.LIMITER && !(await env.LIMITER.limit({ key: ip })).success) return json({ ok: false, error: "rate" }, 429, c.headers);
    if (env.GLOBAL_LIMITER && !(await env.GLOBAL_LIMITER.limit({ key: "all" })).success) return json({ ok: false, error: "rate" }, 429, c.headers);

    const len = Number(request.headers.get("Content-Length") || 0);
    if (len > MAX_BODY) return json({ ok: false, error: "size" }, 413, c.headers);
    let d;
    try {
      const raw = await request.text();
      if (raw.length > MAX_BODY) return json({ ok: false, error: "size" }, 413, c.headers);
      d = JSON.parse(raw);
    } catch { return json({ ok: false, error: "json" }, 400, c.headers); }

    if (d.website) return json({ ok: true }, 200, c.headers); // honeypot filled: quietly drop
    if (!(await human(env, d.token, ip))) return json({ ok: false, error: "bot" }, 403, c.headers);

    const email = clip(d.email, 160);
    if (!/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]{2,}$/.test(email)) return json({ ok: false, error: "email" }, 400, c.headers);
    const pdf = String(d.pdf || "");
    if (!pdf.startsWith("JVBERi") || pdf.length > MAX_PDF_B64 || !/^[A-Za-z0-9+/=]+$/.test(pdf) || !checkPdf(pdf)) {
      return json({ ok: false, error: "pdf" }, 400, c.headers);
    }
    const name = clip(d.name, 80), company = clip(d.company, 100);
    const score = Math.max(0, Math.min(100, Math.round(Number(d.score) || 0)));
    const band = BANDS.includes(d.band) ? d.band : "";
    const hours = String(d.hours);
    if (!band || !HOURS.includes(hours)) return json({ ok: false, error: "data" }, 400, c.headers);
    const summary = String(d.summary || "").slice(0, 2000);
    const hoursText = hours === "1" ? "1 hour" : `${hours} hours`;
    const attachment = [{ filename: "founder-check-results.pdf", content: pdf }];

    /* The visitor's email contains no text they typed, so it can't be used to send someone else a message. */
    const greet = "Hi,";
    const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#11131D;max-width:560px">
<p>${greet}</p>
<p>Thanks for taking the 5-Minute Founder/CEO Check. Your report is attached.</p>
<p><strong>Your score: ${score}/100 (${esc(band)})</strong><br>You could get back about ${esc(hoursText)} a week.</p>
<p>If you'd like my take on what to fix first, reply to this email or <a href="${WA_LINK}">message me on WhatsApp</a>. You can also <a href="${BOOKING}">request a free 30-minute call</a>.</p>
<p>Abraham Otieno<br><a href="https://abrahamotieno.com">abrahamotieno.com</a></p>
</div>`;
    const text = `Hi,

Thanks for taking the 5-Minute Founder/CEO Check. Your report is attached.

Your score: ${score}/100 (${band})
You could get back about ${hoursText} a week.

If you'd like my take on what to fix first, reply to this email or message me on WhatsApp: ${WA_LINK}
Request a free 30-minute call: ${BOOKING}

Abraham Otieno
abrahamotieno.com`;

    try {
      await send(env, {
        from: env.FROM_EMAIL,
        to: [email],
        reply_to: [env.OWNER_EMAIL],
        subject: "Your Founder/CEO Check report",
        html, text, attachments: attachment,
      });
      await send(env, {
        from: env.FROM_EMAIL,
        to: [env.OWNER_EMAIL],
        reply_to: [email],
        subject: `Founder Check: ${score}/100 ${band}${name ? ` · ${name}` : ""}${company ? ` (${company})` : ""}`,
        text: `New Founder/CEO Check report sent to ${email}.\n\n${summary}`,
        attachments: attachment,
      });
    } catch (err) {
      console.error(String(err));
      return json({ ok: false, error: "send" }, 502, c.headers);
    }
    return json({ ok: true }, 200, c.headers);
  },
};
