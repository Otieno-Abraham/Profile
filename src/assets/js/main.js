/* ============================================================
   main.js: mobile nav, scroll reveal
   No frameworks. Defer-loaded.
   ============================================================ */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    // ---- Mobile nav drawer ----
    const navToggle = document.querySelector("[data-nav-toggle]");
    const drawer = document.querySelector("[data-nav-drawer]");
    if (navToggle && drawer) {
      const isOpen = function () { return drawer.getAttribute("data-open") === "true"; };
      const setOpen = function (open) {
        drawer.setAttribute("data-open", String(open));
        navToggle.setAttribute("aria-expanded", String(open));
        navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
        document.body.style.overflow = open ? "hidden" : "";
      };
      navToggle.addEventListener("click", function () { setOpen(!isOpen()); });
      drawer.addEventListener("click", function (e) {
        if (e.target.tagName === "A") setOpen(false);
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && isOpen()) {
          setOpen(false);
          navToggle.focus();
        }
      });
    }

    // ---- Scroll reveal (IntersectionObserver) ----
    const reveals = document.querySelectorAll(".reveal");
    if (reveals.length && "IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
      );
      reveals.forEach(function (el) { io.observe(el); });
    } else {
      reveals.forEach(function (el) { el.classList.add("is-visible"); });
    }

    // ---- Lazy, silent background video ----
    // The poster shows first. data-rate slows playback (no bigger file). The file is fetched only when the frame comes
    // near the screen, and never on Save-Data or reduced-motion.
    const vids = document.querySelectorAll("video[data-src]");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      (navigator.connection && navigator.connection.saveData);
    if (vids.length && !calm && "IntersectionObserver" in window) {
      const vio = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          const v = entry.target;
          if (entry.isIntersecting) {
            if (!v.src) { v.src = v.dataset.src; }
            v.defaultPlaybackRate = v.playbackRate = +(v.dataset.rate || 1);
            const p = v.play(); if (p && p.catch) { p.catch(function () {}); }
          } else if (v.src) { v.pause(); }
        });
      }, { rootMargin: "200px 0px" });
      vids.forEach(function (v) { vio.observe(v); });
    } else {
      vids.forEach(function (v) {
        v.setAttribute("controls", "");
        v.addEventListener("play", function () { if (!v.src) { v.src = v.dataset.src; v.play(); } }, { once: true });
      });
    }

    // ---- Donut chart (Experience page): drawn from the legend's data ----
    document.querySelectorAll("[data-donut]").forEach(function (wrap) {
      const svg = wrap.querySelector("svg");
      const items = Array.prototype.slice.call(wrap.querySelectorAll("li[data-v]"));
      const total = items.reduce(function (a, li) { return a + +li.dataset.v; }, 0);
      const num = wrap.querySelector("[data-donut-num]");
      const lab = wrap.querySelector("[data-donut-label]");
      const ns = "http://www.w3.org/2000/svg";
      let offset = 0;
      const segs = items.map(function (li) {
        const pct = (+li.dataset.v / total) * 100;
        const c = document.createElementNS(ns, "circle");
        c.setAttribute("class", "seg"); c.setAttribute("cx", "21"); c.setAttribute("cy", "21"); c.setAttribute("r", "15.915");
        c.setAttribute("stroke", li.dataset.c);
        c.setAttribute("stroke-dasharray", Math.max(pct - 0.8, 0.1) + " " + (100 - Math.max(pct - 0.8, 0.1)));
        c.setAttribute("stroke-dashoffset", String(-offset));
        offset += pct;
        svg.appendChild(c);
        li.querySelector("button").style.setProperty("--c", li.dataset.c);
        return c;
      });
      const reset = function () {
        svg.classList.remove("has-focus"); segs.forEach(function (c) { c.classList.remove("is-on"); });
        items.forEach(function (li) { li.classList.remove("is-on"); });
        num.textContent = total; lab.textContent = "companies";
      };
      const show = function (i) {
        reset(); svg.classList.add("has-focus"); segs[i].classList.add("is-on"); items[i].classList.add("is-on");
        num.textContent = items[i].dataset.v;
        lab.textContent = items[i].querySelector("button").firstChild.textContent.trim();
      };
      items.forEach(function (li, i) {
        const b = li.querySelector("button");
        b.addEventListener("mouseenter", function () { show(i); });
        b.addEventListener("focus", function () { show(i); });
        b.addEventListener("click", function () { show(i); });
        segs[i].addEventListener("mouseenter", function () { show(i); });
      });
      wrap.addEventListener("mouseleave", reset);
    });

    // ---- Time-zone board (Nairobi page) ----
    const board = document.querySelector("[data-tz-board]");
    if (board && window.Intl) {
      const offsetOf = function (zone, d) {
        const parts = new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(d);
        const g = function (t) { return +parts.find(function (p) { return p.type === t; }).value; };
        return (Date.UTC(g("year"), g("month") - 1, g("day"), g("hour"), g("minute")) - d.getTime()) / 3600000;
      };
      const draw = function () {
        const now = new Date();
        const home = offsetOf("Africa/Nairobi", now);
        const nowNbo = ((now.getUTCHours() + now.getUTCMinutes() / 60 + home) % 24 + 24) % 24;
        board.querySelectorAll("[data-zone]").forEach(function (row) {
          const zone = row.dataset.zone;
          const diff = offsetOf(zone, now) - home;
          const start = ((9 - diff) % 24 + 24) % 24;
          const track = row.querySelector(".tz-track");
          track.querySelectorAll(".tz-work").forEach(function (n) { n.remove(); });
          const seg = function (a, b) {
            const s = document.createElement("span");
            s.className = "tz-work";
            s.style.left = (a / 24 * 100) + "%";
            s.style.width = ((b - a) / 24 * 100) + "%";
            track.appendChild(s);
          };
          if (start + 8 <= 24) { seg(start, start + 8); } else { seg(start, 24); seg(0, start + 8 - 24); }
          let mark = track.querySelector(".tz-now");
          if (!mark) { mark = document.createElement("span"); mark.className = "tz-now"; track.appendChild(mark); }
          mark.style.left = (nowNbo / 24 * 100) + "%";
          row.querySelector(".tz-time").textContent = new Intl.DateTimeFormat("en-GB", { timeZone: zone, hour: "2-digit", minute: "2-digit" }).format(now);
        });
      };
      draw();
      setInterval(draw, 60000);
    }
  });
})();

// Live Nairobi clock on How I work (EAT, UTC+3, no daylight saving)
(function () {
  const el = document.querySelector("[data-eat-clock]");
  if (!el) return;
  const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Nairobi" });
  const tick = () => { el.textContent = fmt.format(new Date()); };
  tick();
  setInterval(tick, 30000);
})();

// Nairobi, hour by hour: switch photo and show live times in client cities
(function () {
  const root = document.querySelector("[data-day-arc]");
  if (!root) return;
  const stops = [...root.querySelectorAll(".arc-stop")];
  const photos = [...root.querySelectorAll(".arc-photo")];
  const fmt = (zone, d) => new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: zone }).format(d);
  let current = 0, timer = null;
  const show = (i) => {
    current = i;
    const s = stops[i];
    const h = +s.dataset.hour;
    const now = new Date();
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), h - 3, 0));
    stops.forEach((b, k) => { b.classList.toggle("is-active", k === i); b.setAttribute("aria-pressed", k === i ? "true" : "false"); });
    photos.forEach((p, k) => {
      p.classList.toggle("is-active", k === i);
      if (k === i || k === i + 1) { const img = p.querySelector("img"); if (img) img.loading = "eager"; }
    });
    root.dataset.tone = s.dataset.tone;
    root.querySelector("[data-arc-label]").textContent = s.dataset.label;
    root.querySelector("[data-arc-time]").textContent = fmt("Africa/Nairobi", d);
    root.querySelectorAll("[data-arc-zone]").forEach((el) => { el.textContent = fmt(el.dataset.arcZone, d); });
  };
  stops.forEach((b, i) => b.addEventListener("click", () => { clearInterval(timer); timer = null; show(i); }));
  root.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const n = (current + (e.key === "ArrowRight" ? 1 : stops.length - 1)) % stops.length;
    clearInterval(timer); timer = null; show(n); stops[n].focus();
  });
  show(0);
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce && "IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting && timer === null && !root.dataset.touched) {
          timer = setInterval(() => show((current + 1) % stops.length), 4500);
        } else if (!en.isIntersecting && timer) { clearInterval(timer); timer = null; }
      });
    }, { threshold: 0.4 }).observe(root);
    stops.forEach((b) => b.addEventListener("click", () => { root.dataset.touched = "1"; }));
  }
})();
