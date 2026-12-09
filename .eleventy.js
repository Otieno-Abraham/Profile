const eleventyNavigationPlugin = require("@11ty/eleventy-navigation");

module.exports = function (eleventyConfig) {
  eleventyConfig.addPlugin(eleventyNavigationPlugin);

  // Pass-through: /assets/* keeps its path; /static/* lands at root
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy({ "src/static": "/" });
  // Static HTML (e.g. /wotech/) is copied as-is, never rendered as a template.
  eleventyConfig.ignores.add("src/static/**");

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
