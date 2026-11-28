/* Home hero figure: the closed discovery loop an AI agent runs.
   Six steps sit on the orbit, each with a small plot of what that step produces. The agent at the
   centre points at the step it is running; a scientist signs off before anything is synthesized.
   Infrastructure sits in the corners, wired to the step that uses it.
   Colour follows the site: emerald is the agent, cobalt is ML models, neutral is lab hardware,
   amber is a human decision. Animated by the hero loop in assets/site.js ([data-order] states). */

const f = (n) => Math.round(n * 10) / 10;
const T = (x, y, s, cls = 'hv-t', a = 'middle') => `<text class="${cls}" x="${f(x)}" y="${f(y)}" text-anchor="${a}">${s}</text>`;
const R = (x, y, w, h, cls, rx = 8) => `<rect class="${cls}" x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${rx}"/>`;
const pol = (cx, cy, r, deg) => [cx + r * Math.cos((deg * Math.PI) / 180), cy + r * Math.sin((deg * Math.PI) / 180)];
const arc = (cx, cy, r, a1, a2) => { const [x1, y1] = pol(cx, cy, r, a1), [x2, y2] = pol(cx, cy, r, a2); return `M${f(x1)} ${f(y1)}A${r} ${r} 0 0 1 ${f(x2)} ${f(y2)}`; };
const P = (pts) => pts.map(([a, b], i) => `${i ? 'L' : 'M'}${f(a)} ${f(b)}`).join('');
const curve = (x, y, w, h, fn, n = 32) => P(Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [x + t * w, y + h - Math.max(0, Math.min(1, fn(t))) * h]; }));
const axis = (x, y, w) => `<line class="hv-axis" x1="${f(x)}" y1="${f(y)}" x2="${f(x + w)}" y2="${f(y)}"/>`;
const pulse = (d, delay = 0) => `<path class="hv-pulse" style="animation-delay:${delay}s" d="${d}" pathLength="100"/>`;

/* ---- what each step produces ---- */
const gGenerate = (x, y, w, h) => { // a ring with O and N substituents, and a rock-salt lattice
  const r = h * 0.3, mx = x + w * 0.26, my = y + h * 0.54;
  const p = [0, 60, 120, 180, 240, 300].map((d) => pol(mx, my, r, d - 90));
  const [ox, oy] = pol(p[1][0], p[1][1], r * 0.85, -30), [nx, ny] = pol(p[4][0], p[4][1], r * 0.85, 210);
  let s = `<path class="hv-mol" d="${P(p)}Z"/><path class="hv-mol" d="M${f(p[1][0])} ${f(p[1][1])}L${f(ox)} ${f(oy)}M${f(p[4][0])} ${f(p[4][1])}L${f(nx)} ${f(ny)}"/>`;
  s += `<circle class="hv-el-o" cx="${f(ox)}" cy="${f(oy)}" r="2.7"/><circle class="hv-el-n" cx="${f(nx)}" cy="${f(ny)}" r="2.7"/>`;
  const d = h * 0.3, lx = x + w * 0.62, ly = y + h * 0.5 - d;
  for (let i = 0; i < 3; i++) s += `<path class="hv-bond" d="M${f(lx)} ${f(ly + i * d)}H${f(lx + 2 * d)}M${f(lx + i * d)} ${f(ly)}V${f(ly + 2 * d)}"/>`;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) s += `<circle class="${(i + j) % 2 ? 'hv-at-a' : 'hv-at-b'}" cx="${f(lx + i * d)}" cy="${f(ly + j * d)}" r="${(i + j) % 2 ? 2.1 : 3}"/>`;
  return s;
};
const gPredict = (x, y, w, h) => { // predictive distributions for two candidates: confident and uncertain
  const g = (mu, sd, a) => (t) => a * Math.exp(-(((t - mu) / sd) ** 2) / 2);
  const fill = (c) => `${c}L${f(x + w)} ${f(y + h)}L${f(x)} ${f(y + h)}Z`;
  return `<path class="hv-dist alt" d="${fill(curve(x, y, w, h, g(0.66, 0.16, 0.5)))}"/><path class="hv-dist" d="${fill(curve(x, y, w, h, g(0.34, 0.08, 0.95)))}"/>` + axis(x, y + h, w);
};
const gSelect = (x, y, w, h) => { // GP posterior band, observations, next query where the upper bound peaks
  const obs = [0.12, 0.36, 0.88], m = (t) => 0.42 + 0.2 * Math.sin(6.2 * t + 0.4) + 0.14 * t;
  const sd = (t) => 0.035 + Math.min(0.24, 0.9 * Math.min(...obs.map((o) => Math.abs(t - o))));
  const n = 40, up = [], lo = [], X = (t) => x + t * w, Y = (v) => y + h - Math.max(0, Math.min(1, v)) * h;
  let best = 0, bt = 0;
  for (let i = 0; i <= n; i++) { const t = i / n, u = m(t) + sd(t); up.push([X(t), Y(u)]); lo.push([X(t), Y(m(t) - sd(t))]); if (u > best) { best = u; bt = t; } }
  let s = `<path class="hv-band" d="${P(up)}${P(lo.reverse()).replace('M', 'L')}Z"/><path class="hv-line" d="${curve(x, y, w, h, m, n)}"/>`;
  obs.forEach((o) => { s += `<circle class="hv-dot" cx="${f(X(o))}" cy="${f(Y(m(o)))}" r="2.3"/>`; });
  s += `<line class="hv-next" x1="${f(X(bt))}" y1="${f(y - 2)}" x2="${f(X(bt))}" y2="${f(y + h)}"/><circle class="hv-q" cx="${f(X(bt))}" cy="${f(Y(best))}" r="3"/>`;
  return s + axis(x, y + h, w);
};
const gMake = (x, y, w, h) => { // robot arm over a vial
  const by = y + h, j0 = [x + w * 0.2, by], j1 = [x + w * 0.2, by - h * 0.45], j2 = [x + w * 0.42, by - h * 0.9], tip = [x + w * 0.64, by - h * 0.62];
  let s = `<path class="hv-glyph" d="M${f(x + w * 0.06)} ${f(by)}H${f(x + w * 0.36)}M${P([j0, j1, j2, tip]).slice(1)}M${f(tip[0])} ${f(tip[1])}l-4 6M${f(tip[0])} ${f(tip[1])}l4 6"/>`;
  s += `<circle class="hv-joint" cx="${f(j1[0])}" cy="${f(j1[1])}" r="2.6"/><circle class="hv-joint" cx="${f(j2[0])}" cy="${f(j2[1])}" r="2.6"/>`;
  const vx = x + w * 0.58, vw = w * 0.13, vt = by - h * 0.4;
  s += `<rect class="hv-liq" x="${f(vx)}" y="${f(by - h * 0.22)}" width="${f(vw)}" height="${f(h * 0.22)}" rx="2"/><path class="hv-vial" d="M${f(vx)} ${f(vt)}V${f(by - 2)}q0 2 2 2h${f(vw - 4)}q2 0 2 -2V${f(vt)}"/>`;
  return s + `<line class="hv-axis" x1="${f(x + w * 0.5)}" y1="${f(by)}" x2="${f(x + w)}" y2="${f(by)}"/>`;
};
const gTest = (x, y, w, h) => { // a measured spectrum with three assigned peaks
  const pk = [[0.3, 0.9, 0.002], [0.62, 0.55, 0.003], [0.8, 0.32, 0.002]];
  let s = `<path class="hv-line" d="${curve(x, y, w, h, (t) => 0.06 + pk.reduce((a, [c, A, v]) => a + A * Math.exp(-((t - c) ** 2) / v), 0), 48)}"/>`;
  pk.forEach(([c, A]) => { const top = y + h - (A + 0.06) * h; s += `<line class="hv-tick" x1="${f(x + c * w)}" y1="${f(top - 4)}" x2="${f(x + c * w)}" y2="${f(top - 9)}"/>`; });
  return s + axis(x, y + h, w);
};
const gLearn = (x, y, w, h) => // validation (dashed) and training loss after retraining on the new data
  `<path class="hv-line alt" d="${curve(x, y, w, h, (t) => 0.24 + 0.68 * Math.exp(-2.6 * t))}"/><path class="hv-line" d="${curve(x, y, w, h, (t) => 0.1 + 0.85 * Math.exp(-3.6 * t))}"/>` + axis(x, y + h, w);

/* step: title, method, kind (model | lab), plot, position on the orbit (degrees), order in the cycle, agent status */
const STEPS = [
  ['Generate', 'generative models', 'model', gGenerate, -90, 0, 'proposing|candidates'],
  ['Predict', 'GNN ensemble, μ ± σ', 'model', gPredict, -30, 1, 'scoring with|uncertainty'],
  ['Select', 'Bayesian optimization', 'model', gSelect, 30, 2, 'choosing the|next batch'],
  ['Make', 'automated synthesis', 'lab', gMake, 90, 4, 'dispatching|to the robots'],
  ['Test', 'assays, XRD, spectra', 'lab', gTest, 150, 5, 'reading assays|and spectra'],
  ['Learn', 'retrain, recalibrate', 'model', gLearn, 210, 6, 'retraining|the models'],
];
const GATE = { angle: 58, order: 3, status: 'waiting for|human approval' };

export function hero() {
  const cx = 240, cy = 240, r = 172, cw = 136, ch = 92;
  let s = '<defs><marker id="hv-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path class="hv-head" d="M0 0L10 5L0 10z"/></marker>';
  s += `<path id="hv-ring-text" d="M${cx} ${cy + 61}A61 61 0 1 1 ${cx} ${cy - 61}A61 61 0 1 1 ${cx} ${cy + 61}"/></defs>`;

  // infrastructure, each wired to the step that reads or writes it
  [
    [12, 12, 'Knowledge graph', 'papers, ELN, results', 'M91 58V108', ''],
    [336, 12, 'Model registry', 'versioned, evaluated', 'M389 58V108', ' model'],
    [12, 442, 'Data + audit trail', 'LIMS, lineage, GxP', 'M91 442V372', ''],
    [336, 442, 'Self-driving lab', 'robots, scheduler', 'M336 450H308', ''],
  ].forEach(([x, y, t, sub, d, k], i) => {
    s += `<path class="hv-wire" d="${d}"/>${pulse(d, 0.7 * i)}` + R(x, y, 132, 46, `hv-infra${k}`, 10) + T(x + 66, y + 20, t, 'hv-t sm') + T(x + 66, y + 34, sub, 'hv-s');
  });

  // the orbit
  s += `<circle class="hv-ring" cx="${cx}" cy="${cy}" r="${r}"/><circle class="hv-orbit" cx="${cx}" cy="${cy}" r="${r}" transform="rotate(-90 ${cx} ${cy})" pathLength="1000"/>`;
  [[-65, -52], [-11, 11], [52, 65], [115, 128], [169, 191], [232, 245]].forEach(([a, b]) => { s += `<path class="hv-arc" d="${arc(cx, cy, r, a, b)}" marker-end="url(#hv-arrow)"/>`; });
  STEPS.forEach(([t, sub, k, g, deg, order, status], i) => {
    const [px, py] = pol(cx, cy, r, deg), x = px - cw / 2, y = py - ch / 2;
    s += `<g class="hv-st k-${k}${order === 2 ? ' is-active' : ''}" data-order="${order}" data-angle="${deg}" data-status="${status}">`;
    s += R(x, y, cw, ch, 'hv-node', 10) + T(x + 12, y + 19, t, 'hv-t', 'start') + T(x + cw - 11, y + 19, `0${i + 1}`, 'hv-n', 'end') + T(x + 12, y + 32, sub, 'hv-s', 'start');
    s += g(x + 12, y + 42, cw - 24, ch - 52) + '</g>';
  });

  // human sign-off before synthesis
  const [gx, gy] = pol(cx, cy, r, GATE.angle);
  s += `<g class="hv-gate" data-order="${GATE.order}" data-angle="${GATE.angle}" data-status="${GATE.status}"><g class="hv-shield" transform="translate(${f(gx - 8)} ${f(gy - 9)})"><path d="M8 1l7 3v5c0 3.9-3 6.8-7 8-4-1.2-7-4.1-7-8V4z"/><path class="tick" d="M5 9.2l2.2 2.2L11.2 7"/></g>${T(gx + 14, gy + 4, 'scientist sign-off', 'hv-gt', 'start')}</g>`;

  // the agent: its harness written round it, a hand on the step it is running
  s += `<text class="hv-harness"><textPath href="#hv-ring-text" startOffset="50%" text-anchor="middle">TOOLS · MEMORY · GUARDRAILS · EVALS · TRACES</textPath></text>`;
  s += `<g class="hv-hand" style="--a:30deg"><line x1="${cx + 73}" y1="${cy}" x2="${cx + 82}" y2="${cy}"/><circle cx="${cx + 85}" cy="${cy}" r="3.4"/></g>`;
  s += `<circle class="hv-hub" cx="${cx}" cy="${cy}" r="48"/>${T(cx, cy - 8, 'AI agent', 'hv-hub-t')}`;
  s += `<text class="hv-hub-s" x="${cx}" y="${cy + 8}" text-anchor="middle" data-agent-status>choosing the</text><text class="hv-hub-s" x="${cx}" y="${cy + 21}" text-anchor="middle" data-agent-status2>next batch</text>`;

  const label = 'A closed discovery loop run by an AI agent: generate candidates with generative models, predict properties with uncertainty, select the next batch by Bayesian optimization, a scientist signs off, robots make and test the batch, and the models retrain on the results. A knowledge graph, model registry, audit trail and self-driving lab support the loop.';
  return `<figure class="loop hv"><svg viewBox="0 0 480 500" role="img" aria-label="${label}">${s}</svg>
          <figcaption><span><i class="sw-bio"></i>AI agent</span><span><i class="sw-mat"></i>ML models</span><span><i class="sw-lab"></i>Lab hardware</span><span><i class="sw-gate"></i>Human decision</span></figcaption></figure>`;
}
