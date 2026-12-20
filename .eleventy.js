const crypto = require("crypto");
const fs = require("fs");
const eleventyNavigationPlugin = require("@11ty/eleventy-navigation");

module.exports = function (eleventyConfig) {
  eleventyConfig.addPlugin(eleventyNavigationPlugin);

  // Pass-through: /assets/* keeps its path; /static/* lands at root
  // The CSS sources are not copied: pages use the bundled /assets/css/site.css.
  eleventyConfig.addPassthroughCopy({ "src/assets/fonts": "assets/fonts", "src/assets/js": "assets/js" });
  eleventyConfig.addPassthroughCopy({ "src/static": "/" });
  // Static HTML (e.g. /wotech/) is copied as-is, never rendered as a template.
  eleventyConfig.ignores.add("src/static/**");

  // Content-Security-Policy: only the site's own code and the services it uses may run.
  // Inline scripts are allowed by hash, worked out per page at build time.
  eleventyConfig.addTransform("csp", function (content) {
    if (!(this.page.outputPath || "").endsWith(".html")) return content;
    const hashes = new Set();
    for (const m of content.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
      if (/\bsrc=|application\/ld\+json/.test(m[1])) continue;
      const code = m[2].replace(/\r\n/g, "\n");
      hashes.add(`'sha256-${crypto.createHash("sha256").update(code).digest("base64")}'`);
    }
    const policy = [
      "default-src 'self'",
      `script-src 'self' ${[...hashes].join(" ")} https://static.cloudflareinsights.com https://challenges.cloudflare.com`,
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob:",
      "font-src 'self' data:",
      "connect-src 'self' https://cloudflareinsights.com https://static.cloudflareinsights.com https://founder-check-mailer.abrahamsalasstaffing.workers.dev https://challenges.cloudflare.com",
      "frame-src https://challenges.cloudflare.com",
      "form-action 'self' https://formspree.io",
      "object-src 'none'",
      "base-uri 'self'",
    ].join("; ");
    return content.replace(/<meta charset="utf-8">/i, (tag) => `${tag}\n  <meta http-equiv="Content-Security-Policy" content="${policy}">`);
  });

  // Version the stylesheet and script links by content, so a browser never pairs a new page with old files.
  const assetHash = (url) => {
    const files = url.endsWith(".css")
      ? fs.readdirSync("src/assets/css").sort().map((f) => `src/assets/css/${f}`)
      : ["src" + url];
    const h = crypto.createHash("sha256");
    files.forEach((f) => h.update(fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n")));
    return h.digest("hex").slice(0, 8);
  };
  eleventyConfig.addTransform("assetVersion", function (content) {
    if (!(this.page.outputPath || "").endsWith(".html")) return content;
    return content.replace(/(href|src)="(\/assets\/(?:css\/site\.css|js\/main\.js))"/g, (m, attr, url) => `${attr}="${url}?v=${assetHash(url)}"`);
  });

  // ISO date filter for sitemap
  eleventyConfig.addFilter("isoDate", (date) => {
    return new Date(date).toISOString();
  });

  // security.txt must not expire; the weekly scheduled build keeps this a year out.
  eleventyConfig.addFilter("plusOneYear", (date) => {
    const d = new Date(date);
    d.setUTCFullYear(d.getUTCFullYear() + 1);
    return d.toISOString();
  });

  eleventyConfig.addFilter("readableDate", (date) =>
    new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })
  );

  // Same-topic posts first (by eyebrow), then newest; never the current post.
  eleventyConfig.addFilter("relatedPosts", (posts, url, eyebrow, limit = 3) => {
    const others = (posts || []).filter((p) => p.url !== url);
    const byDate = (a, b) => b.date - a.date;
    const same = others.filter((p) => p.data.eyebrow === eyebrow).sort(byDate);
    const rest = others.filter((p) => p.data.eyebrow !== eyebrow).sort(byDate);
    return same.concat(rest).slice(0, limit);
  });

  // Year filter for footer
  eleventyConfig.addShortcode("year", () => `${new Date().getFullYear()}`);

  // Watch CSS for live reload
  eleventyConfig.addWatchTarget("src/assets/css/");

  return {
    dir: {
      input: "src",
      includes: "_includes",
      layouts: "_includes/layouts",
      data: "_data",
      output: "_site",
    },
    templateFormats: ["njk", "md", "html", "11ty.js"],
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk",
  };
};
