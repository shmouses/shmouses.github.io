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

/* Grounded RAG demo: replays a precomputed run stage by stage, lights the matching part of the
   architecture, and builds an answer whose every sentence links to its supporting passage. */
(function () {
  "use strict";
  var root = document.querySelector("[data-rag]");
  var dataEl = document.getElementById("rag-data");
  if (!root || !dataEl) return;
  var DATA = JSON.parse(dataEl.textContent);
  var arch = document.querySelector(".rag-arch");
  var trace = root.querySelector("[data-trace]");
  var answer = root.querySelector("[data-answer]");
  var buttons = root.querySelectorAll("[data-run]");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var timers = [];
  var esc = function (s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); };
  var srcChip = function (id) { return '<span class="rag-src">' + id + "</span>"; };

  function light(stage) {
    if (!arch) return;
    Array.prototype.forEach.call(arch.querySelectorAll("[data-stage]"), function (n) {
      n.classList.toggle("is-active", stage && n.getAttribute("data-stage") === stage);
    });
  }

  function steps(run) {
    var supported = run.claims.filter(function (c) { return c.src; });
    var kept = run.evidence.length;
    return [
      { stage: "plan", label: "Plan", html: "Planner split the question into " + run.plan.length + " sub-queries<ul>" + run.plan.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + "</ul>" },
      { stage: "retrieve", label: "Retrieve", html: "Keyword " + run.kw.map(srcChip).join(" ") + " &nbsp; Vector " + run.vec.map(srcChip).join(" ") + "<br>Knowledge graph " + run.kg.map(function (k) { return '<span class="rag-ent">' + esc(k) + "</span>"; }).join(" ") },
      { stage: "rerank", label: "Rerank", html: "Kept " + kept + " passage" + (kept > 1 ? "s" : "") + " from " + run.evidence.filter(function (v, i, a) { return a.indexOf(v) === i; }).map(srcChip).join(" ") },
      { stage: "draft", label: "Draft", html: run.abstain ? "Answer agent drafted the supported facts and flagged one it could not cite" : "Answer agent drafted " + run.claims.length + " claims, each with a citation" },
      { stage: "verify", label: "Verify", html: "<ul class=\"rag-claims\">" + run.claims.map(function (c) {
        return c.src ? '<li class="ok"><span class="rag-mark">&#10003;</span>' + esc(c.text) + " " + srcChip(c.src) + "</li>" : '<li class="no"><span class="rag-mark">&#10005;</span>' + esc(c.text) + " <em>no source states this</em></li>";
      }).join("") + "</ul>" },
      { stage: run.abstain ? "loop" : "answer", label: run.abstain ? "Abstain" : "Answer", html: run.abstain ? "Re-retrieval found no supporting passage, so the system declines instead of guessing" : "All " + supported.length + " claims supported. Trace saved for review." },
    ];
  }

  function renderAnswer(run) {
    var ok = run.claims.filter(function (c) { return c.src; });
    var html = "";
    if (run.abstain) {
      html += '<p class="rag-abstain"><b>The sources do not report a purity figure for this process.</b> What they do support:</p>';
    }
    html += "<p class=\"rag-text\">" + ok.map(function (c, i) {
      return esc(c.text) + ' <a class="rag-cite" href="#rag-ev-' + (i + 1) + '" data-ev="' + (i + 1) + '">[' + (i + 1) + "]</a>";
    }).join(" ") + "</p>";
    html += '<ol class="rag-evidence">' + ok.map(function (c, i) {
      var s = DATA.sources[c.src];
      return '<li id="rag-ev-' + (i + 1) + '"><span class="rag-ev-n">[' + (i + 1) + "]</span><div>" + (s.lic === "paraphrased" ? '<p class="rag-para"><span>Paraphrased</span> ' + esc(c.quote) + "</p>" : "<q>" + esc(c.quote) + "</q>") + '<a href="' + s.url + '">' + esc(s.title) + "</a><span class=\"rag-ev-meta\">" + esc(s.venue) + ", " + esc(s.lic) + "</span></div></li>";
    }).join("") + "</ol>";
    html += '<p class="rag-score">' + (run.abstain ? "1 claim supported, 1 unsupported and withheld" : ok.length + " of " + ok.length + " claims grounded in the sources") + "</p>";
    answer.innerHTML = html;
    answer.hidden = false;
  }

  function play(id) {
    timers.forEach(clearTimeout); timers = [];
    var run = DATA.runs.filter(function (r) { return r.id === id; })[0];
    Array.prototype.forEach.call(buttons, function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-run") === id)); });
    trace.innerHTML = ""; answer.hidden = true; answer.innerHTML = "";
    var list = steps(run);
    var gap = reduce ? 0 : 750;
    list.forEach(function (st, i) {
      timers.push(setTimeout(function () {
        light(st.stage);
        var li = document.createElement("li");
        li.className = "rag-step" + (st.stage === "loop" ? " warn" : "");
        li.innerHTML = '<span class="rag-step-h">' + st.label + '</span><div class="rag-step-b">' + st.html + "</div>";
        trace.appendChild(li);
        if (i === list.length - 1) { renderAnswer(run); timers.push(setTimeout(function () { light(null); }, reduce ? 0 : 2400)); }
      }, gap * i));
    });
  }

  Array.prototype.forEach.call(buttons, function (b) { b.addEventListener("click", function () { play(b.getAttribute("data-run")); }); });
  root.addEventListener("mouseover", function (e) {
    var c = e.target.closest && e.target.closest("[data-ev]");
    Array.prototype.forEach.call(root.querySelectorAll(".rag-evidence li"), function (li) { li.classList.toggle("is-hot", !!c && li.id === "rag-ev-" + c.getAttribute("data-ev")); });
  });

  var started = false;
  var start = function () { if (!started) { started = true; play(DATA.runs[0].id); } };
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { io.disconnect(); start(); } }, { threshold: 0.3 });
    io.observe(root);
  } else start();
})();
