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
