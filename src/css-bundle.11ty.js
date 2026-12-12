const fs = require("fs");
const path = require("path");

// Order matters: utilities.css last so single-declaration utility classes win the cascade.
const FILES = ["fonts", "tokens", "base", "layout", "components", "article", "revamp", "utilities"];
const dir = path.join(__dirname, "assets", "css");

// Conservative minify: comments and layout whitespace only. Single spaces stay, so
// calc(), media queries and descendant selectors are untouched.
const minify = (css) =>
  css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*([{};])\s*/g, "$1")
    .replace(/;}/g, "}")
    .trim();

module.exports = class {
  data() {
    return { permalink: "/assets/css/site.css", eleventyExcludeFromCollections: true };
  }
  render() {
    return FILES.map((f) => minify(fs.readFileSync(path.join(dir, f + ".css"), "utf8"))).join("\n") + "\n";
  }
};
