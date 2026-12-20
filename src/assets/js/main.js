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
        // Threshold 0: a share of the height would never be reached by very tall blocks (the blog list).
        { threshold: 0, rootMargin: "0px 0px -40px 0px" }
      );
      reveals.forEach(function (el) { io.observe(el); });
    } else {
      reveals.forEach(function (el) { el.classList.add("is-visible"); });
    }

    // ---- Business card turns over by itself ----
    // Details show for 7s, the logo side for 3s. It waits while the pointer is on it or it is off screen.
    // With reduced motion it stays still and the button turns it by hand.
    const card = document.querySelector("[data-bizcard]");
    const cardBtn = document.querySelector("[data-card-flip]");
    if (card && cardBtn) {
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      let turning = !still;
      let seen = !("IntersectionObserver" in window);
      let timer = 0;
      const label = function () {
        cardBtn.textContent = still
          ? (card.classList.contains("is-flipped") ? "Show the details" : "Turn the card over")
          : (turning ? "Stop the card turning" : "Let the card turn");
      };
      const plan = function () {
        clearTimeout(timer);
        if (!turning || !seen) return;
        timer = setTimeout(function () {
          if (!card.matches(":hover")) card.classList.toggle("is-flipped");
          plan();
        }, card.classList.contains("is-flipped") ? 3000 : 7000);
      };
      cardBtn.hidden = false;
      label();
      cardBtn.addEventListener("click", function () {
        if (still) { card.classList.toggle("is-flipped"); label(); return; }
        turning = !turning;
        card.classList.toggle("is-flipped", turning);
        label();
        plan();
      });
      if (!seen) {
        new IntersectionObserver(function (entries) {
          seen = entries[entries.length - 1].isIntersecting;
          plan();
        }, { threshold: 0.4 }).observe(card);
      } else { plan(); }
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

// Live city clocks on How I work
(function () {
  const els = [...document.querySelectorAll("[data-clock-zone]")];
  if (!els.length || !window.Intl) return;
  const tick = () => els.forEach((el) => {
    el.textContent = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: el.dataset.clockZone }).format(new Date());
  });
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
  let current = 0;
  const show = (i) => {
    current = i;
    const s = stops[i];
    const h = +s.dataset.hour;
    const now = new Date();
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), h - 3, 0));
    stops.forEach((b, k) => { b.classList.toggle("is-active", k === i); b.setAttribute("aria-pressed", k === i ? "true" : "false"); });
    photos.forEach((p, k) => {
      p.classList.toggle("is-active", k === i);
      p.setAttribute("aria-hidden", k === i ? "false" : "true");
      if (k === i || k === i + 1) { const img = p.querySelector("img"); if (img) img.loading = "eager"; }
    });
    root.dataset.tone = s.dataset.tone;
    root.querySelector("[data-arc-label]").textContent = s.dataset.label;
    root.querySelector("[data-arc-time]").textContent = fmt("Africa/Nairobi", d);
    root.querySelectorAll("[data-arc-zone]").forEach((el) => { el.textContent = fmt(el.dataset.arcZone, d); });
  };
  // Moves on by itself while on screen, until the visitor pauses or picks an hour
  const play = root.querySelector("[data-arc-play]");
  const readout = root.querySelector(".arc-readout");
  let on = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let seen = false, hover = false;
  const setPlay = (v) => {
    on = v;
    play.textContent = on ? "Pause photos" : "Play photos";
    readout.setAttribute("aria-live", on ? "off" : "polite");
  };
  play.hidden = false;
  setPlay(on);
  play.addEventListener("click", () => setPlay(!on));
  new IntersectionObserver((e) => { seen = e[0].isIntersecting; }, { threshold: 0.35 }).observe(root.querySelector(".arc-stage"));
  const track = root.querySelector(".arc-track");
  track.addEventListener("focusin", (e) => { if (e.target.matches(":focus-visible")) setPlay(false); });
  track.addEventListener("pointerenter", () => { hover = true; });
  track.addEventListener("pointerleave", () => { hover = false; });
  setInterval(() => { if (on && seen && !hover && !document.hidden) show((current + 1) % stops.length); }, 4000);
  stops.forEach((b, i) => b.addEventListener("click", () => { setPlay(false); show(i); }));
  track.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const at = Math.max(0, stops.indexOf(document.activeElement));
    const n = (at + (e.key === "ArrowRight" ? 1 : stops.length - 1)) % stops.length;
    setPlay(false); show(n); stops[n].focus();
  });
  show(0);
})();
