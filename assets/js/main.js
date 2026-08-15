/* ==========================================================================
   RNVJC — interactions
   Vanilla, dependency-free, motion-preference aware.
   ========================================================================== */
(function () {
  "use strict";

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* --- Preloader -------------------------------------------------------- */
  function bootPreloader() {
    var pre = $(".preloader");
    document.documentElement.classList.add("is-ready");

    if (!pre) return;

    var dismiss = function () {
      pre.classList.add("is-done");
      document.body.classList.add("is-ready");
      window.setTimeout(function () {
        if (pre.parentNode) pre.parentNode.removeChild(pre);
      }, 1200);
    };

    window.setTimeout(dismiss, reduced ? 0 : 1500);
  }

  /* --- Scroll reveal ---------------------------------------------------- */
  function bootReveal() {
    var targets = $$("[data-reveal]");
    if (!targets.length) return;

    if (reduced || !("IntersectionObserver" in window)) {
      targets.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.08 });

    targets.forEach(function (el) { io.observe(el); });
  }

  /* --- Header: shrink + hide on scroll down ----------------------------- */
  function bootHeader() {
    var header = $(".header");
    if (!header) return;

    var last = window.scrollY;
    var ticking = false;

    var update = function () {
      var y = window.scrollY;
      header.classList.toggle("is-stuck", y > 24);

      var menuOpen = document.body.classList.contains("is-locked");
      var hide = !menuOpen && y > last && y > 240;
      header.classList.toggle("is-hidden", hide);

      last = y;
      ticking = false;
    };

    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }, { passive: true });

    update();
  }

  /* --- Menu overlay ----------------------------------------------------- */
  function bootMenu() {
    var burger = $(".burger");
    var menu = $(".menu");
    if (!burger || !menu) return;

    var links = $$(".menu__list a", menu);

    var setStagger = function (open) {
      links.forEach(function (link, i) {
        link.style.transitionDelay = open ? (120 + i * 70) + "ms" : "0ms";
      });
    };

    var toggle = function (force) {
      var open = typeof force === "boolean" ? force : !menu.classList.contains("is-open");
      setStagger(open);
      menu.classList.toggle("is-open", open);
      burger.classList.toggle("is-open", open);
      burger.setAttribute("aria-expanded", String(open));
      menu.setAttribute("aria-hidden", String(!open));
      document.body.classList.toggle("is-locked", open);
    };

    burger.addEventListener("click", function () { toggle(); });
    links.forEach(function (link) {
      link.addEventListener("click", function () { toggle(false); });
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("is-open")) {
        toggle(false);
        burger.focus();
      }
    });
  }

  /* --- Marquee: duplicate track for a seamless loop ---------------------- */
  function bootMarquee() {
    $$(".marquee").forEach(function (marquee) {
      var track = $(".marquee__track", marquee);
      if (!track) return;
      var clone = track.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      marquee.appendChild(clone);
    });
  }

  /* --- Counters --------------------------------------------------------- */
  function bootCounters() {
    var nums = $$("[data-count]");
    if (!nums.length) return;

    var run = function (el) {
      var target = parseFloat(el.getAttribute("data-count"));
      var suffix = el.getAttribute("data-suffix") || "";
      var decimals = (el.getAttribute("data-count").split(".")[1] || "").length;

      if (reduced) {
        el.textContent = target.toFixed(decimals) + suffix;
        return;
      }

      var start = null;
      var duration = 1600;

      var step = function (ts) {
        if (start === null) start = ts;
        var p = Math.min((ts - start) / duration, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = (target * eased).toFixed(decimals) + suffix;
        if (p < 1) window.requestAnimationFrame(step);
      };

      window.requestAnimationFrame(step);
    };

    if (!("IntersectionObserver" in window)) {
      nums.forEach(run);
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        run(entry.target);
        io.unobserve(entry.target);
      });
    }, { threshold: 0.4 });

    nums.forEach(function (el) { io.observe(el); });
  }

  /* --- Collection filters ----------------------------------------------- */
  function bootFilters() {
    var filters = $$("[data-filter]");
    var pieces = $$("[data-category]");
    if (!filters.length || !pieces.length) return;

    filters.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var value = btn.getAttribute("data-filter");

        filters.forEach(function (b) {
          b.setAttribute("aria-pressed", String(b === btn));
        });

        pieces.forEach(function (piece) {
          var match = value === "all" || piece.getAttribute("data-category") === value;
          piece.classList.toggle("is-hidden", !match);
        });
      });
    });
  }

  /* --- Forms ------------------------------------------------------------ */
  function bootForms() {
    $$("form[data-validate]").forEach(function (form) {
      var status = $(".form__status", form);

      var fail = function (field, message) {
        field.classList.add("has-error");
        var slot = $(".field__error", field);
        if (slot) slot.textContent = message;
      };

      var clear = function (field) {
        field.classList.remove("has-error");
        var slot = $(".field__error", field);
        if (slot) slot.textContent = "";
      };

      form.addEventListener("submit", function (e) {
        e.preventDefault();

        var fields = $$(".field", form);
        var firstBad = null;

        fields.forEach(function (field) {
          var input = $("input, textarea, select", field);
          if (!input) return;

          clear(field);
          var value = (input.value || "").trim();

          if (input.required && !value) {
            fail(field, "This field is required.");
            firstBad = firstBad || input;
            return;
          }

          if (input.type === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
            fail(field, "Please enter a valid email address.");
            firstBad = firstBad || input;
          }
        });

        if (firstBad) {
          if (status) status.textContent = "";
          firstBad.focus();
          return;
        }

        // No backend in a static site — acknowledge, then reset.
        if (status) {
          status.textContent = "Thank you. A client advisor will respond within two business days.";
        }
        form.reset();
      });

      $$(".field input, .field textarea, .field select", form).forEach(function (input) {
        input.addEventListener("input", function () {
          var field = input.closest(".field");
          if (field) clear(field);
        });
      });
    });
  }

  /* --- Cursor ----------------------------------------------------------- */
  function bootCursor() {
    if (reduced || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    var cursor = document.createElement("div");
    cursor.className = "cursor";
    cursor.setAttribute("aria-hidden", "true");
    document.body.appendChild(cursor);

    var x = window.innerWidth / 2;
    var y = window.innerHeight / 2;
    var tx = x;
    var ty = y;

    document.addEventListener("mousemove", function (e) {
      tx = e.clientX;
      ty = e.clientY;
      cursor.classList.add("is-active");
    }, { passive: true });

    document.addEventListener("mouseleave", function () { cursor.classList.remove("is-active"); });

    var loop = function () {
      x += (tx - x) * 0.16;
      y += (ty - y) * 0.16;
      cursor.style.transform = "translate3d(" + x.toFixed(2) + "px," + y.toFixed(2) + "px,0)";
      window.requestAnimationFrame(loop);
    };

    window.requestAnimationFrame(loop);

    document.addEventListener("mouseover", function (e) {
      var target = e.target.closest("a, button, [data-cursor]");
      cursor.classList.toggle("is-hover", !!target);
    });
  }

  /* --- Footer year ------------------------------------------------------ */
  function bootYear() {
    $$("[data-year]").forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });
  }

  /* --- Init ------------------------------------------------------------- */
  function init() {
    bootPreloader();
    bootReveal();
    bootHeader();
    bootMenu();
    bootMarquee();
    bootCounters();
    bootFilters();
    bootForms();
    bootCursor();
    bootYear();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
