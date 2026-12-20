// Drawn pictures that show a piece of work. One source for Home, Hire Me,
// How I work and the blog list. Use: <div class="card-photo" aria-hidden="true">{{ pics.week | safe }}</div>
// They are illustrations, so never put a result or a client figure in one.
const INK = "#11131D", RUST = "#A84F24", SOFT = "#E3C8B5", LINE = "#EADFD5", PALE = "#F8F3EE", WHITE = "#fff";

const r = (x, y, w, h, f, rx = 5) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}"/>`;
const t = (x, y, s, f = INK, a = "start", size = 12, weight = 600) =>
  `<text x="${x}" y="${y}" fill="${f}" text-anchor="${a}" font-size="${size}" font-weight="${weight}">${s}</text>`;
const c = (x, y, q, f) => `<circle cx="${x}" cy="${y}" r="${q}" fill="${f}"/>`;
const p = (d, color = RUST, w = 2.5, extra = "") =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
const person = (x, y, f, k = 1) =>
  c(x, y - 5 * k, 5 * k, f) + `<path d="M${x - 9 * k} ${y + 11 * k}a${9 * k} ${9 * k} 0 0 1 ${18 * k} 0z" fill="${f}"/>`;
const tick = (x, y, on = true) =>
  on ? c(x, y, 8, RUST) + p(`M${x - 3.5} ${y}l2.5 2.5 4.5-5`, WHITE, 2) : c(x, y, 8, SOFT);
const bars = (x, y, ws, gap = 12) => ws.map((w, i) => r(x, y + i * gap, w, 6, LINE, 3)).join("");
const card = r(20, 18, 260, 164, WHITE, 10);
const tag = (x, y, w, s) => r(x - w / 2, y - 14, w, 28, WHITE, 14) + t(x, y + 4, s, INK, "middle");
const svg = (...parts) => `<svg viewBox="0 0 300 200">${parts.flat().join("")}</svg>`;

const checklist = (title, rows) =>
  svg(card, t(38, 46, title, INK, "start", 14, 700), rows.map(([s, on], i) => tick(46, 72 + i * 28, on) + t(64, 76 + i * 28, s, INK, "start", 12, 500)));

const roleCard = (x, color, rows) =>
  r(x, 26, 112, 148, WHITE, 10) + person(x + 56, 58, color, 1.6) + r(x + 16, 88, 80, 2, LINE, 0) +
  rows.map((w, i) => c(x + 22, 108 + i * 20, 3.5, color) + r(x + 32, 105 + i * 20, w, 6, LINE, 3)).join("");

module.exports = {
  // The six services
  week: svg(
    card,
    ["Mon", "Tue", "Wed", "Thu", "Fri"].map((d, i) => t(54 + i * 48, 40, d, INK, "middle", 11, 500) + r(32 + i * 48, 50, 44, 120, PALE)),
    [32, 80, 176].map((x) => r(x, 50, 44, 54, RUST) + t(x + 22, 81, "Focus", WHITE, "middle", 11)),
    [[32, 120, 30], [128, 62, 44], [80, 128, 36], [176, 120, 30], [224, 78, 44]].map(([x, y, h]) => r(x, y, 44, h, SOFT) + t(x + 22, y + h / 2 + 4, "Calls", INK, "middle", 11, 500))
  ),
  tracker: svg(
    card, t(34, 42, "Task", INK, "start", 12, 500), t(150, 42, "Owner", INK, "start", 12, 500), t(206, 42, "Status", INK, "start", 12, 500), r(32, 50, 236, 1.5, INK, 0),
    [[92, "Done", RUST, WHITE], [72, "On track", SOFT, INK], [84, "On track", SOFT, INK], [60, "Due today", INK, WHITE]].map(([w, s, f, tc], i) => {
      const y = 60 + i * 29;
      return r(34, y + 6, w, 8, LINE, 4) + person(167, y + 10, i % 2 ? INK : RUST, 0.9) + r(202, y, 66, 20, f, 10) + t(235, y + 14, s, tc, "middle", 11);
    })
  ),
  market: svg(
    ["M150 142C120 90 92 66 58 62", "M150 142C150 100 160 70 176 52", "M150 142C180 120 210 112 242 112"].map((d) => p(d, RUST, 2.5, ' stroke-dasharray="1 7"')),
    tag(72, 54, 108, "North America"), tag(184, 44, 66, "Europe"), tag(246, 112, 62, "Africa"), c(150, 142, 17, RUST), c(150, 142, 6, WHITE), t(150, 180, "Nairobi", INK, "middle", 13, 700)
  ),
  team: svg(
    card,
    [["Onboard", 6], ["Train", 5], ["Quality check", 4]].map(([s, n], i) => {
      const y = 42 + i * 48;
      return t(34, y + 10, s) + [0, 1, 2, 3, 4, 5].map((k) => person(146 + k * 22, y + 8, k < n ? RUST : SOFT, 0.9)).join("") + (i < 2 ? r(34, y + 30, 232, 1, LINE, 0) : "");
    })
  ),
  board: svg(
    r(52, 14, 150, 172, WHITE, 8), t(68, 42, "Board update", INK, "start", 14, 700), bars(68, 54, [118, 96]), r(68, 84, 4, 30, RUST, 2), r(80, 86, 104, 7, SOFT, 3), r(80, 100, 80, 7, SOFT, 3), bars(68, 128, [118, 108, 70]),
    `<path d="M172 108h78a12 12 0 0 1 12 12v22a12 12 0 0 1-12 12h-52l-16 14v-14h-10a12 12 0 0 1-12-12v-22a12 12 0 0 1 12-12z" fill="${RUST}"/>`, t(211, 136, "Ready to send", WHITE, "middle")
  ),
  timeline: svg(
    card, [100, 142, 184, 226, 268].map((x) => r(x, 32, 1, 136, LINE, 0)),
    [["Plan", 100, 58, INK], ["Build", 132, 80, RUST], ["Review", 190, 48, SOFT], ["Launch"]].map(([s, x, w, f], i) => t(34, 51 + i * 34, s) + (w ? r(x, 36 + i * 34, w, 22, f, 6) : "")),
    `<path d="M252 137l12 12-12 12-12-12z" fill="${RUST}"/>`
  ),

  // The first month
  month1: checklist("Getting started", [["Kickoff", true], ["Systems audit", true], ["Decision-rights doc", true], ["Triage rules live", true]]),
  month2: svg(
    [["Tracker", 20], ["Decisions", 110], ["Report", 200]].map(([s, x], i) =>
      r(x, 30, 80, 140, WHITE, 10) + t(x + 40, 54, s, INK, "middle", 12, 700) + r(x + 12, 64, 56, 1.5, INK, 0) +
      [0, 1, 2].map((k) => {
        const y = 86 + k * 26;
        if (i === 0) return tick(x + 20, y, k < 2) + r(x + 34, y - 3, 34, 6, LINE, 3);
        if (i === 1) return c(x + 17, y, 4, RUST) + r(x + 28, y - 3, 40, 6, LINE, 3);
        return "";
      }).join("") +
      (i === 2 ? [26, 44, 60].map((h, k) => r(x + 14 + k * 19, 154 - h, 14, h, k === 2 ? RUST : SOFT, 3)).join("") : ""))
  ),
  month3: svg(
    card, t(38, 46, "Your week", INK, "start", 14, 700),
    [["Before", [1, 1, 1, 1, 1, 1, 1, 0]], ["Now", [1, 1, 1, 1, 0, 0, 0, 0]]].map(([s, v], i) =>
      t(38, 85 + i * 42, s, INK, "start", 12, 500) + v.map((on, k) => r(90 + k * 22, 68 + i * 42, 18, 26, on ? SOFT : RUST, 4)).join("")),
    r(90, 154, 12, 12, SOFT, 3), t(107, 164, "Coordination", INK, "start", 11, 500), r(190, 154, 12, 12, RUST, 3), t(207, 164, "Your time", INK, "start", 11, 500)
  ),

  // Blog topics
  compare: svg(roleCard(26, RUST, [60, 48, 54]), roleCard(162, INK, [50, 60, 44]), c(150, 100, 17, SOFT), t(150, 104, "or", INK, "middle", 13, 700)),
  hire: svg(
    card, t(38, 46, "Shortlist", INK, "start", 14, 700),
    [[RUST, 92, true], [INK, 78, false], [INK, 86, false]].map(([f, w, on], i) => {
      const y = 62 + i * 38;
      return (on ? r(30, y - 2, 240, 34, PALE, 8) : "") + person(52, y + 13, f) + r(74, y + 7, w, 7, LINE, 3) + r(74, y + 19, w - 30, 5, LINE, 2.5) + (on ? r(206, y + 5, 56, 20, RUST, 10) + t(234, y + 19, "Hire", WHITE, "middle", 11) : "");
    })
  ),
  vet: checklist("Interview", [["Work sample", true], ["References", true], ["Paid trial", false], ["Working hours", false]]),
  pay: svg(
    card, t(38, 46, "Pay range", INK, "start", 14, 700),
    [["Junior", 100, 44, SOFT], ["Mid", 128, 64, RUST], ["Senior", 174, 88, INK]].map(([s, x, w, f], i) => t(38, 80 + i * 32, s, INK, "start", 12, 500) + r(100, 74 + i * 32, 162, 4, LINE, 2) + r(x, 68 + i * 32, w, 16, f, 8))
  ),
  inbox: svg(
    [["Now", RUST, WHITE], ["This week", SOFT, INK], ["Handled for you", WHITE, INK]].map(([s, f, tc], i) => {
      const y = 22 + i * 54;
      return r(96, y, 178, 46, f, 10) + t(114, y + 28, s, tc, "start", 13) + p(`M72 100C84 100 80 ${y + 23} 92 ${y + 23}`, INK, 2);
    }),
    r(18, 80, 56, 40, WHITE, 6), p("M22 86l24 18 24-18", RUST, 2.5)
  ),
  decisions: svg(
    card, t(38, 46, "Decision log", INK, "start", 14, 700), r(38, 56, 224, 1.5, INK, 0),
    [[88, true], [104, true], [72, false]].map(([w, on], i) => {
      const y = 78 + i * 34;
      return c(46, y, 5, on ? RUST : SOFT) + r(60, y - 4, w, 8, LINE, 4) + r(194, y - 11, 68, 22, on ? RUST : SOFT, 11) + t(228, y + 4, on ? "Decided" : "Open", on ? WHITE : INK, "middle", 11);
    })
  ),
  meeting: svg(
    card, t(38, 46, "Agenda", INK, "start", 14, 700),
    [["9:00", "Numbers", 1], ["9:15", "Blockers", 1], ["9:30", "Decisions", 1], ["9:55", "Owners", 0]].map(([a, b], i) => {
      const y = 72 + i * 27;
      return t(38, y + 4, a, RUST, "start", 12, 700) + t(88, y + 4, b, INK, "start", 12, 500) + r(168, y - 3, 94, 6, LINE, 3) + r(168, y - 3, [94, 70, 50, 24][i], 6, SOFT, 3);
    })
  ),
  delegate: svg(
    person(58, 94, INK, 2.6), person(242, 94, RUST, 2.6), t(58, 148, "You", INK, "middle", 13, 700), t(242, 148, "Your EA", INK, "middle", 13, 700),
    r(106, 46, 88, 72, WHITE, 8), [0, 1, 2].map((i) => c(120, 64 + i * 18, 4, RUST) + r(132, 61 + i * 18, [48, 38, 44][i], 6, LINE, 3)), p("M108 136h80m-10-9l10 9-10 9", RUST, 3)
  ),
  clocks: svg(
    [[58, "New York", -90, 8], [150, "London", 60, 13], [242, "Nairobi", 120, 16]].map(([x, s, , h]) => {
      const a = ((h % 12) / 12) * 2 * Math.PI - Math.PI / 2;
      return c(x, 88, 38, WHITE) + [0, 1, 2, 3].map((k) => c(x + 31 * Math.cos((k * Math.PI) / 2), 88 + 31 * Math.sin((k * Math.PI) / 2), 2, INK)).join("") +
        p(`M${x} 88V62`, INK, 3) + p(`M${x} 88L${(x + 18 * Math.cos(a)).toFixed(1)} ${(88 + 18 * Math.sin(a)).toFixed(1)}`, RUST, 4) + t(x, 150, s, INK, "middle", 13, 700);
    })
  ),
  sop: svg(
    r(64, 14, 172, 172, WHITE, 8), t(82, 42, "How we do it", INK, "start", 14, 700),
    [100, 84, 92, 70].map((w, i) => c(91, 66 + i * 30, 10, i === 3 ? SOFT : RUST) + t(91, 70 + i * 30, i + 1, i === 3 ? INK : WHITE, "middle", 11, 700) + r(112, 63 + i * 30, w, 7, LINE, 3))
  ),
  lock: svg(
    r(40, 24, 142, 152, WHITE, 8), bars(58, 48, [104, 84, 96, 70, 100, 78, 90, 60], 14),
    p("M184 104V84a24 24 0 0 1 48 0v20", INK, 9), r(170, 102, 76, 62, RUST, 10), c(208, 128, 7, WHITE), r(205, 130, 6, 18, WHITE, 3)
  ),
  scorecard: svg(
    card, t(38, 46, "Scorecard", INK, "start", 14, 700), [70, 102, 134].map((y) => r(38, y, 224, 1, LINE, 0)), r(38, 164, 224, 1.5, INK, 0),
    p("M46 150L92 138L138 142L184 108L250 78", RUST, 3.5), [[46, 150], [92, 138], [138, 142], [184, 108]].map(([x, y]) => c(x, y, 4.5, RUST)), c(250, 78, 8, RUST), c(250, 78, 3, WHITE)
  ),
  response: svg(
    r(24, 34, 178, 46, WHITE, 12), bars(42, 50, [130, 92]), r(98, 100, 178, 46, RUST, 12), r(116, 116, 130, 6, SOFT, 3), r(116, 128, 84, 6, SOFT, 3),
    t(276, 168, "Answered on time", INK, "end", 12), t(24, 26, "Question", INK, "start", 12)
  ),
  org: svg(
    p("M150 70V92M62 126V106H238V126M150 92V126", INK, 2), r(104, 24, 92, 46, INK, 10), t(150, 52, "CEO", WHITE, "middle", 13, 700),
    r(96, 84, 108, 30, RUST, 15), t(150, 103, "Chief of Staff", WHITE, "middle", 12), [["Sales", 62], ["Operations", 150], ["Finance", 238]].map(([s, x]) => r(x - 40, 132, 80, 38, WHITE, 8) + t(x, 155, s, INK, "middle", 12))
  ),
};
