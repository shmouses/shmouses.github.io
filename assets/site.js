/* shmouses.github.io: header state and mobile menu. */
(function () {
  "use strict";

  var head = document.querySelector(".site-head");
  if (head) {
    var onScroll = function () { head.classList.toggle("is-scrolled", window.scrollY > 8); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  var btn = document.querySelector(".menu-btn");
  var nav = document.getElementById("site-nav");
  if (!btn || !nav) return;

  var setOpen = function (open) {
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    nav.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
  };
  btn.addEventListener("click", function () { setOpen(btn.getAttribute("aria-expanded") !== "true"); });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("is-open")) { setOpen(false); btn.focus(); }
  });
  window.matchMedia("(min-width: 801px)").addEventListener("change", function (m) { if (m.matches) setOpen(false); });
})();

/* Harness dashboard filters: stage buttons and status chips. Without JS every card shows. */
(function () {
  "use strict";
  var root = document.querySelector("[data-filter-root]");
  if (!root) return;
  var cards = root.querySelectorAll(".hcard");
  var stages = root.querySelectorAll("[data-filter-stage]");
  var chips = root.querySelectorAll("[data-filter-status]");
  var countEl = root.querySelector("[data-filter-count]");
  var reset = root.querySelector("[data-filter-reset]");
  var state = { stage: null, status: "all" };
  var each = function (list, fn) { Array.prototype.forEach.call(list, fn); };

  function apply() {
    var shown = 0;
    each(cards, function (c) {
      var ok = (!state.stage || c.getAttribute("data-stage") === state.stage) &&
               (state.status === "all" || c.getAttribute("data-status") === state.status);
      c.hidden = !ok;
      if (ok) shown++;
    });
    each(stages, function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-filter-stage") === state.stage)); });
    each(chips, function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-filter-status") === state.status)); });
    countEl.textContent = String(shown);
    var noun = root.querySelector("[data-filter-noun]");
    if (noun) noun.textContent = shown === 1 ? "harness" : "harnesses";
    reset.hidden = !(state.stage || state.status !== "all");
  }

  each(stages, function (b) {
    b.addEventListener("click", function () {
      var id = b.getAttribute("data-filter-stage");
      state.stage = state.stage === id ? null : id;
      apply();
    });
  });
  each(chips, function (b) {
    b.addEventListener("click", function () { state.status = b.getAttribute("data-filter-status"); apply(); });
  });
  reset.addEventListener("click", function () { state.stage = null; state.status = "all"; apply(); });
})();

/* Live agent: the hero loop steps through design, make, test, learn, then asks the scientist.
   The ScrumScribe terminal replays its session once when scrolled into view.
   Both rest in their final state under reduced motion. */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var steps = document.querySelectorAll(".loop [data-step]");
  var s1 = document.querySelector("[data-agent-status]");
  var s2 = document.querySelector("[data-agent-status2]");
  var human = document.querySelector("[data-human]");
  if (steps.length && s1 && s2 && !reduce) {
    var lines = [
      ["proposing candidates", "from the model"],
      ["sending the batch", "to the robots"],
      ["reading assays", "and spectra"],
      ["updating the model", "with new data"],
      ["asking the scientist", "to approve"]
    ];
    var i = 0;
    var tick = function () {
      Array.prototype.forEach.call(steps, function (g) { g.classList.toggle("is-active", Number(g.getAttribute("data-step")) === i); });
      if (human) {
        human.classList.toggle("is-active", i === 4);
        if (human.nextElementSibling) human.nextElementSibling.classList.toggle("is-active", i === 4);
      }
      s1.textContent = lines[i][0];
      s2.textContent = lines[i][1];
      i = (i + 1) % lines.length;
    };
    var timer = null;
    var start = function () { if (!timer) { tick(); timer = setInterval(tick, 1900); } };
    var stop = function () { clearInterval(timer); timer = null; };
    var fig = document.querySelector(".loop");
    if ("IntersectionObserver" in window && fig) {
      new IntersectionObserver(function (en) { en[0].isIntersecting ? start() : stop(); }, { threshold: 0.3 }).observe(fig);
    } else start();
    document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); });
  }

  var term = document.querySelector("[data-term]");
  if (term && !reduce && "IntersectionObserver" in window) {
    term.setAttribute("data-ready", "");
    var tl = term.querySelectorAll("[data-line]");
    var io = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) return;
      io.disconnect();
      Array.prototype.forEach.call(tl, function (l, n) { setTimeout(function () { l.classList.add("is-on"); }, 250 + n * 520); });
    }, { threshold: 0.35 });
    io.observe(term);
  }
})();

/* Bento tiles: a soft spotlight follows the pointer. Pointer devices only. */
(function () {
  "use strict";
  if (!window.matchMedia("(hover: hover)").matches) return;
  Array.prototype.forEach.call(document.querySelectorAll("[data-spot]"), function (el) {
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect();
      el.style.setProperty("--mx", (e.clientX - r.left) + "px");
      el.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  });
})();
