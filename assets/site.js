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
  window.matchMedia("(min-width: 961px)").addEventListener("change", function (m) { if (m.matches) setOpen(false); });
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

  /* Hero loop: each [data-order] element is one state (a step or the human sign-off). The active one
     lights up, the agent's hand turns to its data-angle, and the hub shows its data-status. */
  var fig = document.querySelector(".loop");
  var states = fig ? Array.prototype.slice.call(fig.querySelectorAll("[data-order]")) : [];
  states.sort(function (a, b) { return a.getAttribute("data-order") - b.getAttribute("data-order"); });
  var s1 = document.querySelector("[data-agent-status]");
  var s2 = document.querySelector("[data-agent-status2]");
  var hand = fig && fig.querySelector(".hv-hand");
  if (states.length && s1 && s2 && !reduce) {
    var i = 0, angle = null;
    var tick = function () {
      var cur = states[i];
      states.forEach(function (el) { el.classList.toggle("is-active", el === cur); });
      var target = Number(cur.getAttribute("data-angle"));
      if (angle === null) angle = target;
      else angle += (((target - angle) % 360) + 360) % 360; // always turn forward
      if (hand) hand.style.setProperty("--a", angle + "deg");
      var lines = (cur.getAttribute("data-status") || "|").split("|");
      s1.textContent = lines[0];
      s2.textContent = lines[1];
      i = (i + 1) % states.length;
    };
    var timer = null;
    var start = function () { if (!timer) { tick(); timer = setInterval(tick, 2000); } };
    var stop = function () { clearInterval(timer); timer = null; };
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
  /* A live question cancels any replay in progress, and stops the autoplay from starting later. */
  root.addEventListener("rag:cancel", function () { timers.forEach(clearTimeout); timers = []; started = true; light(null); });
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

/* Live mode for the grounded RAG demo: shown only when the page names a deployed endpoint.
   Sends the visitor's question to the worker and renders its trace, cited answer and evidence
   with the same components as the replays. */
(function () {
  "use strict";
  var root = document.querySelector("[data-rag]");
  if (!root) return;
  var endpoint = root.getAttribute("data-endpoint");
  var form = root.querySelector("[data-rag-ask]");
  if (!endpoint || !form) return;
  var DATA = JSON.parse(document.getElementById("rag-data").textContent);
  var trace = root.querySelector("[data-trace]");
  var answer = root.querySelector("[data-answer]");
  var arch = document.querySelector(".rag-arch");
  var input = form.querySelector("input");
  var submit = form.querySelector("button");
  var seq = 0;
  Array.prototype.forEach.call(root.querySelectorAll("[data-run]"), function (b) { b.addEventListener("click", function () { seq++; submit.disabled = false; submit.textContent = "Ask"; }); });
  form.hidden = false;
  root.querySelector("[data-note-replay]").hidden = true;
  root.querySelector("[data-note-live]").hidden = false;

  var esc = function (s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); };
  var chip = function (id) { return '<span class="rag-src" title="' + esc(DATA.labels[id] || id) + '">' + esc(DATA.labels[id] || id) + "</span>"; };
  var light = function (stage) {
    if (!arch) return;
    Array.prototype.forEach.call(arch.querySelectorAll("[data-stage]"), function (n) { n.classList.toggle("is-active", !!stage && n.getAttribute("data-stage") === stage); });
  };
  var step = function (label, html, warn) {
    var li = document.createElement("li");
    li.className = "rag-step" + (warn ? " warn" : "");
    li.innerHTML = '<span class="rag-step-h">' + label + '</span><div class="rag-step-b">' + html + "</div>";
    trace.appendChild(li);
    return li;
  };

  function render(r) {
    trace.innerHTML = "";
    step("Retrieve", "Keyword " + (r.retrieval.keyword.length ? r.retrieval.keyword.map(chip).join(" ") : "<em>no matches</em>") + "<br>Vector " + (r.retrieval.vector.length ? r.retrieval.vector.map(chip).join(" ") : "<em>unavailable</em>"));
    step("Fuse", "Reciprocal rank fusion kept " + r.retrieval.fused.map(chip).join(" "));
    step("Answer", "Claude answered from those sources only, citing sentence by sentence" + (r.cached ? " <em>(served from the 7-day cache)</em>" : ""));
    var w = r.check.withheld || [];
    step("Verify", r.check.grounded + " of " + Math.max(r.check.claims, r.check.grounded) + " claims cited" + (w.length ? "; " + w.length + " uncited claim" + (w.length > 1 ? "s" : "") + " withheld:<ul class=\"rag-claims\">" + w.map(function (t) { return '<li class="no"><span class="rag-mark">&#10005;</span>' + esc(t) + "</li>"; }).join("") + "</ul>" : ""), w.length > 0);
    if (r.abstained) step("Abstain", "The sources do not answer this, so the system says so instead of guessing", true);
    light(r.abstained ? "loop" : "answer");
    setTimeout(function () { light(null); }, 2600);

    var html = "";
    if (r.abstained) html += '<p class="rag-abstain"><b>' + esc(r.note || "The sources do not answer this question.") + "</b>" + (r.segments.length ? " What they do support:" : "") + "</p>";
    if (r.segments.length) {
      html += '<p class="rag-text">' + r.segments.map(function (s) {
        return esc(s.text) + s.cite.map(function (n) { return ' <a class="rag-cite" href="#rag-ev-' + n + '" data-ev="' + n + '">[' + n + "]</a>"; }).join("");
      }).join("") + "</p>";
    }
    if (r.evidence.length) {
      html += '<ol class="rag-evidence">' + r.evidence.map(function (e) {
        var body = e.licence === "paraphrase" ? '<p class="rag-para"><span>Paraphrased</span> ' + esc(e.quote.replace(/^Paraphrase:\s*/, "")) + "</p>" : "<q>" + esc(e.quote) + "</q>";
        return '<li id="rag-ev-' + e.n + '"><span class="rag-ev-n">[' + e.n + "]</span><div>" + body + '<a href="' + esc(e.source) + '">' + esc(e.title) + '</a><span class="rag-ev-meta">' + esc(e.venue) + ", " + esc(e.licence) + "</span></div></li>";
      }).join("") + "</ol>";
    }
    html += '<p class="rag-score">Live answer from ' + esc(r.model || "Claude") + ": " + r.check.grounded + " claim" + (r.check.grounded === 1 ? "" : "s") + " grounded" + (w.length ? ", " + w.length + " withheld" : "") + "</p>";
    answer.innerHTML = html;
    answer.hidden = false;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var q = input.value.replace(/\s+/g, " ").trim();
    if (q.length < 8) { input.focus(); return; }
    root.dispatchEvent(new Event("rag:cancel"));
    var mine = ++seq;
    Array.prototype.forEach.call(root.querySelectorAll("[data-run]"), function (b) { b.setAttribute("aria-pressed", "false"); });
    trace.innerHTML = ""; answer.hidden = true; answer.innerHTML = "";
    submit.disabled = true; submit.textContent = "Thinking";
    light("retrieve");
    var pending = step("Running", "Retrieving from the corpus and asking Claude. This takes a few seconds.");
    fetch(endpoint + "/ask", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question: q }) })
      .then(function (res) { return res.json().then(function (body) { return { ok: res.ok, body: body }; }); })
      .then(function (r) {
        if (mine !== seq) return; // a preset was chosen while this was in flight
        if (!r.ok) { pending.remove(); step("Stopped", esc(r.body.error || "The live demo is unavailable right now. The preset replays still work."), true); light(null); return; }
        render(r.body);
      })
      .catch(function () { if (mine !== seq) return; pending.remove(); step("Stopped", "Could not reach the live demo. The preset replays still work.", true); light(null); })
      .then(function () { submit.disabled = false; submit.textContent = "Ask"; });
  });
})();

/* Theme switcher: System follows the OS setting; Light and Dark are remembered. */
(function () {
  "use strict";
  var root = document.documentElement;
  var buttons = document.querySelectorAll("[data-theme-set]");
  if (!buttons.length) return;
  function current() { return root.getAttribute("data-theme") || "system"; }
  function sync() {
    var c = current();
    Array.prototype.forEach.call(buttons, function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-theme-set") === c)); });
  }
  Array.prototype.forEach.call(buttons, function (b) {
    b.addEventListener("click", function () {
      var v = b.getAttribute("data-theme-set");
      if (v === "system") { root.removeAttribute("data-theme"); try { localStorage.removeItem("theme"); } catch (e) {} }
      else { root.setAttribute("data-theme", v); try { localStorage.setItem("theme", v); } catch (e) {} }
      sync();
    });
  });
  sync();
})();

/* Copy-link buttons on the study pages. */
(function () {
  "use strict";
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-copy]");
    if (!b || !navigator.clipboard) return;
    var label = b.querySelector("span");
    navigator.clipboard.writeText(b.getAttribute("data-copy")).then(function () {
      b.classList.add("is-done"); if (label) label.textContent = "Link copied";
      setTimeout(function () { b.classList.remove("is-done"); if (label) label.textContent = "Copy link"; }, 2000);
    });
  });
})();
