// Directory data for all blog posts.
// Scheduled publishing: a post whose `date` is still in the future is hidden
// (not output, not in the blog list, not in the sitemap). The weekly GitHub
// Actions build (cron, Mondays) re-evaluates "now", so each queued post goes
// live automatically on schedule. Set INCLUDE_FUTURE=true to preview locally.
// Picture on the blog list (names from _data/pics.js). The first match on the
// file name wins. A post can set its own with `picture: name` in its front matter.
const PICTURES = [
  [/salary|cost-of/, "pay"],
  [/-vs-/, "compare"],
  [/board-meeting|communication-support|fundraise/, "board"],
  [/calendar|day-in-the-life/, "week"],
  [/reclaim-15/, "month3"],
  [/inbox/, "inbox"],
  [/decision/, "decisions"],
  [/meeting-agenda/, "meeting"],
  [/market-entry|nairobi-is-best/, "market"],
  [/time-zones/, "clocks"],
  [/sops/, "sop"],
  [/confidentiality/, "lock"],
  [/measure|shows-results|quarterly/, "scorecard"],
  [/faster-team-response/, "response"],
  [/cross-functional/, "timeline"],
  [/january/, "month1"],
  [/onboard/, "team"],
  [/delegate/, "delegate"],
  [/vet-a|mistakes|what-to-look-for/, "vet"],
  [/leadership-team|promote|when-to-hire|what-is-a-chief/, "org"],
  [/fractional-chief-of-staff-do/, "month2"],
  [/operations-manager/, "tracker"],
  [/hir(e|ing)/, "hire"],
];

module.exports = {
  layout: "base.njk",
  tags: ["post"],
  pageKey: "blog",
  eleventyComputed: {
    picture: (data) => data.picture || (PICTURES.find(([re]) => re.test(data.page.fileSlug)) || [0, "week"])[1],
    eleventyExcludeFromCollections: (data) => {
      const future = data.date && new Date(data.date) > new Date();
      if (future && process.env.INCLUDE_FUTURE !== "true") return true;
      return data.eleventyExcludeFromCollections || false;
    },
    permalink: (data) => {
      const future = data.date && new Date(data.date) > new Date();
      if (future && process.env.INCLUDE_FUTURE !== "true") return false;
      return data.permalink; // undefined → Eleventy uses the default file-based permalink
    },
  },
};
