/* Three candidate hero diagrams, same footprint as the current loop figure (480 x 500).
   A: discovery stack. B: orbital. C: control system. All colours come from theme tokens. */

const f = (n) => Math.round(n * 10) / 10;
const T = (x, y, s, cls = 'hv-t', a = 'middle') => `<text class="${cls}" x="${f(x)}" y="${f(y)}" text-anchor="${a}">${s}</text>`;
const R = (x, y, w, h, cls, rx = 8) => `<rect class="${cls}" x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${rx}"/>`;
const pol = (cx, cy, r, deg) => [cx + r * Math.cos((deg * Math.PI) / 180), cy + r * Math.sin((deg * Math.PI) / 180)];
const arc = (cx, cy, r, a1, a2) => { const [x1, y1] = pol(cx, cy, r, a1), [x2, y2] = pol(cx, cy, r, a2); return `M${f(x1)} ${f(y1)}A${r} ${r} 0 0 1 ${f(x2)} ${f(y2)}`; };
const DEFS = (id) => `<defs><marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path class="hv-head" d="M0 0L10 5L0 10z"/></marker></defs>`;
const chip = (x, y, w, label, cls = 'hv-chip') => R(x, y, w, 22, cls, 11) + T(x + w / 2, y + 15, label, 'hv-ct');
const shield = (x, y) => `<g class="hv-shield" transform="translate(${f(x - 8)} ${f(y - 9)})"><path d="M8 1l7 3v5c0 3.9-3 6.8-7 8-4-1.2-7-4.1-7-8V4z"/><path class="tick" d="M5 9.2l2.2 2.2L11.2 7"/></g>`;
const molecule = (x, y, s = 1) => { // benzene-like glyph
  const pts = [0, 60, 120, 180, 240, 300].map((d) => pol(x, y, 9 * s, d - 90));
  return `<path class="hv-mol" d="M${pts.map(([a, b]) => `${f(a)} ${f(b)}`).join('L')}Z"/><circle class="hv-mol-o" cx="${f(pts[0][0])}" cy="${f(pts[0][1] - 7 * s)}" r="${f(2.6 * s)}"/><path class="hv-mol" d="M${f(pts[0][0])} ${f(pts[0][1])}V${f(pts[0][1] - 4.5 * s)}"/>`;
};
const lattice = (x, y) => { let s = ''; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) s += `<circle class="${(i + j) % 2 ? 'hv-at-a' : 'hv-at-b'}" cx="${x + i * 7}" cy="${y + j * 7}" r="${(i + j) % 2 ? 2 : 2.8}"/>`; return s; };
const spark = (x, y, w, h) => { let d = ''; for (let i = 0; i <= 24; i++) { const t = i / 24; const v = 0.5 + 0.35 * Math.sin(t * 9) * Math.exp(-t * 1.2) + (t > 0.62 && t < 0.78 ? 0.25 * Math.sin((t - 0.62) * 19.6) : 0); d += `${i ? 'L' : 'M'}${f(x + t * w)} ${f(y + h - v * h)}`; } return `<path class="hv-spark" d="${d}"/>`; };
const pulse = (d, delay = 0, cls = 'hv-pulse') => `<path class="${cls}" style="animation-delay:${delay}s" d="${d}" pathLength="100"/>`;
const figure = (key, label, svg) => `<figure class="loop hv hv-${key}" aria-label="${label}"><svg viewBox="0 0 480 500" role="img" aria-label="${label}">${svg}</svg><figcaption><span><i class="sw-bio"></i>Drug discovery</span><span><i class="sw-mat"></i>Materials discovery</span></figcaption></figure>`;

/* ---------- A: discovery stack ---------- */
export function heroA() {
  let s = DEFS('hvA');
  const cx = 240, cy = 134, r = 104;
  s += `<circle class="hv-ring" cx="${cx}" cy="${cy}" r="${r}"/>`;
  s += `<circle class="hv-orbit" cx="${cx}" cy="${cy}" r="${r}" transform="rotate(-90 ${cx} ${cy})" pathLength="1000"/>`;
  [[-60, -30], [30, 60], [120, 150], [210, 240]].forEach(([a, b]) => { s += `<path class="hv-arc" d="${arc(cx, cy, r, a, b)}" marker-end="url(#hvA)"/>`; });
  const st = [['Design', 'generative models', -90, 'bio'], ['Make', 'robot synthesis', 0, 'mat'], ['Test', 'assays, spectra', 90, 'mat'], ['Learn', 'GNN, GP update', 180, 'bio']];
  st.forEach(([t, sub, d, k], i) => { const [x, y] = pol(cx, cy, r, d); s += `<g class="hv-st" data-step="${i}">${R(x - 50, y - 19, 100, 38, `hv-node ${k}`, 10)}${T(x, y - 2, t)}${T(x, y + 12, sub, 'hv-s')}</g>`; });
  s += `<circle class="hv-hub" cx="${cx}" cy="${cy}" r="38"/>${T(cx, cy - 3, 'AI agent', 'hv-hub-t')}${T(cx, cy + 12, 'plans, decides', 'hv-hub-s')}`;
  const [gx, gy] = pol(cx, cy, r, 45);
  s += shield(gx, gy) + T(gx + 14, gy + 4, 'scientist gate', 'hv-gt', 'start');
  // layers, joined by one spine
  const L = [
    ['Agents', ['Orchestrator', 'Planner', 'Lab agent', 'Analyst'], 'bio'],
    ['ML models', ['Diffusion', 'GNN', 'GP / BO', 'LLM'], 'mat'],
    ['Knowledge', ['ELN / LIMS', 'Knowledge graph', 'Vector index'], ''],
    ['Platform', ['AWS', 'Bedrock', 'MLOps', 'GxP audit'], ''],
  ];
  const y0 = 272, bh = 52;
  s += `<path class="hv-wire" d="M${cx} ${cy + r + 19}V${y0 + 4}"/>` + pulse(`M${cx} ${y0 + 4}V${cy + r + 19}`, 0.9);
  s += `<path class="hv-wire dash" d="M110 ${y0 + 4}V${y0 + 4 * bh - 4}"/>` + pulse(`M110 ${y0 + 4 * bh - 4}V${y0 + 4}`, 0);
  L.forEach(([name, items, k], i) => {
    const y = y0 + i * bh;
    s += R(16, y + 4, 448, bh - 8, `hv-layer ${k}`, 10) + T(28, y + bh / 2 + 4, name, 'hv-lt', 'start');
    const w = (448 - 108) / items.length;
    items.forEach((it, j) => { s += chip(122 + j * w, y + bh / 2 - 11, w - 10, it, `hv-chip ${k}`); });
  });
  return figure('a', 'Discovery stack: an AI agent runs the design, make, test, learn loop with a scientist gate, on top of agent, ML model, knowledge and platform layers', s);
}

/* ---------- B: orbital ---------- */
export function heroB() {
  let s = DEFS('hvB');
  const cx = 240, cy = 238;
  // corner infrastructure
  const corners = [[18, 16, 'Knowledge graph', 'ontologies, ELN'], [338, 16, 'Self-driving lab', 'robots, sensors'], [18, 438, 'AWS + Bedrock', 'AgentCore, MLOps'], [338, 438, 'Observability', 'traces, drift, GxP']];
  corners.forEach(([x, y, t, sub]) => { s += R(x, y, 124, 44, 'hv-infra', 10) + T(x + 62, y + 19, t) + T(x + 62, y + 33, sub, 'hv-s'); });
  [[142, 38, 178, 92], [338, 38, 302, 92], [142, 460, 178, 400], [338, 460, 302, 400]].forEach(([a, b, c, d], i) => { s += `<path class="hv-wire dash" d="M${a} ${b}L${c} ${d}"/>`; });
  // outer DMTL ring
  const r2 = 170;
  s += `<circle class="hv-ring" cx="${cx}" cy="${cy}" r="${r2}"/>`;
  s += `<circle class="hv-orbit" cx="${cx}" cy="${cy}" r="${r2}" transform="rotate(-90 ${cx} ${cy})" pathLength="1000"/>`;
  [[-68, -22], [22, 68], [112, 158], [202, 248]].forEach(([a, b]) => { s += `<path class="hv-arc" d="${arc(cx, cy, r2, a, b)}" marker-end="url(#hvB)"/>`; });
  const st = [['Design', 'drugs, materials', -90, 'bio'], ['Make', 'synthesis', 0, 'mat'], ['Test', 'assays, spectra', 90, 'mat'], ['Learn', 'update models', 180, 'bio']];
  st.forEach(([t, sub, d, k], i) => { const [x, y] = pol(cx, cy, r2, d); s += `<g class="hv-st" data-step="${i}">${R(x - 52, y - 20, 104, 40, `hv-node ${k}`, 11)}${T(x, y - 2, t)}${T(x, y + 12, sub, 'hv-s')}</g>`; });
  // model ring
  const r1 = 92;
  s += `<circle class="hv-ring inner" cx="${cx}" cy="${cy}" r="${r1}"/>`;
  const models = [['Generative', 'diffusion', -135], ['GNN', 'properties ± σ', -45], ['GP surrogate', 'acquisition', 45], ['LLM planner', 'tools, RAG', 135]];
  models.forEach(([t, sub, d], i) => {
    const [x, y] = pol(cx, cy, r1, d);
    s += `<path class="hv-wire" d="M${cx} ${cy}L${f(x)} ${f(y)}"/>${pulse(`M${f(x)} ${f(y)}L${cx} ${cy}`, i * 0.5, 'hv-pulse mat')}`;
    s += R(x - 44, y - 17, 88, 34, 'hv-model', 9) + T(x, y - 2, t, 'hv-t sm') + T(x, y + 11, sub, 'hv-s');
  });
  s += `<circle class="hv-hub" cx="${cx}" cy="${cy}" r="40"/>${T(cx, cy - 3, 'AI agent', 'hv-hub-t')}${T(cx, cy + 12, 'orchestrates', 'hv-hub-s')}`;
  // gate between Test and Learn
  const [gx, gy] = pol(cx, cy, r2, 135);
  s += shield(gx, gy) + T(gx + 14, gy + 4, 'scientist approves', 'hv-gt', 'start');
  return figure('b', 'Orbital: an AI agent at the centre, a ring of ML models, the design, make, test, learn ring around them with a scientist gate, and infrastructure at the corners', s);
}

/* ---------- C: control system ---------- */
export function heroC() {
  let s = DEFS('hvC');
  // agent bar
  s += R(16, 14, 448, 54, 'hv-agentbar', 12);
  s += `<circle class="hv-hub" cx="48" cy="41" r="17"/>${T(48, 45, 'AI', 'hv-hub-t')}`;
  s += T(76, 37, 'Orchestrator agent', 'hv-t', 'start') + T(76, 52, 'plans campaigns, calls models and robots, logs every step', 'hv-s', 'start');
  // row 1: generate -> predict -> select
  const B = (x, y, w, h, t, sub, cls, i) => `<g class="hv-st" data-step="${i}">${R(x, y, w, h, cls, 10)}${T(x + w / 2, y + 18, t)}${T(x + w / 2, y + 31, sub, 'hv-s')}</g>`;
  const r1 = 96, r2 = 228;
  s += B(16, r1, 136, 104, 'Generate', 'diffusion model', 'hv-node bio', 0) + molecule(66, r1 + 70) + lattice(94, r1 + 63);
  s += B(172, r1, 136, 104, 'Predict', 'GNN, mean ± σ', 'hv-node mat', 1);
  // tiny distribution in predict
  let dist = ''; for (let i = 0; i <= 30; i++) { const t = i / 30, z = (t - 0.5) / 0.17; dist += `${i ? 'L' : 'M'}${f(200 + t * 80)} ${f(r1 + 88 - 34 * Math.exp(-z * z / 2))}`; }
  s += `<path class="hv-dist" d="${dist}L280 ${r1 + 88}L200 ${r1 + 88}Z"/><line class="hv-axis" x1="200" y1="${r1 + 88}" x2="280" y2="${r1 + 88}"/>`;
  s += B(328, r1, 136, 104, 'Select', 'Bayesian acquisition', 'hv-node mat', 2) + spark(344, r1 + 48, 104, 38) + `<line class="hv-next" x1="${f(344 + 0.7 * 104)}" y1="${r1 + 44}" x2="${f(344 + 0.7 * 104)}" y2="${r1 + 88}"/>`;
  // row 2: learn <- test <- make
  s += B(328, r2, 136, 92, 'Make', 'robot synthesis', 'hv-node mat', 3);
  s += B(172, r2, 136, 92, 'Test', 'assays, XRD, spectra', 'hv-node mat', 4);
  s += B(16, r2, 136, 92, 'Learn', 'retrain, recalibrate', 'hv-node bio', 5);
  // flows
  const flow = (d, i) => `<path class="hv-arc" d="${d}" marker-end="url(#hvC)"/>${pulse(d, i * 0.45)}`;
  s += flow(`M152 ${r1 + 52}H170`, 0) + flow(`M308 ${r1 + 52}H326`, 1);
  s += flow(`M396 ${r1 + 104}V${r2 - 2}`, 2);
  s += flow(`M328 ${r2 + 46}H310`, 3) + flow(`M172 ${r2 + 46}H154`, 4);
  s += flow(`M84 ${r2}V${r1 + 106}`, 5);
  // gate on select -> make
  s += shield(378, r2 - 14) + T(366, r2 - 10, 'scientist gate', 'hv-gt', 'end');
  // glyphs: robot arm (make), spectrum (test), falling training loss (learn)
  s += `<path class="hv-glyph" d="M372 ${r2 + 80}H420M384 ${r2 + 80}V${r2 + 66}L398 ${r2 + 52}L414 ${r2 + 58}M414 ${r2 + 58}l6 -4M414 ${r2 + 58}l5 5"/><circle class="hv-joint" cx="384" cy="${r2 + 66}" r="2.6"/><circle class="hv-joint" cx="398" cy="${r2 + 52}" r="2.6"/>`;
  let sp = '';
  for (let i = 0; i <= 40; i++) { const t = i / 40; const v = 0.08 + 0.9 * Math.exp(-((t - 0.3) ** 2) / 0.002) + 0.55 * Math.exp(-((t - 0.62) ** 2) / 0.003) + 0.3 * Math.exp(-((t - 0.8) ** 2) / 0.002); sp += `${i ? 'L' : 'M'}${f(196 + t * 88)} ${f(r2 + 82 - v * 34)}`; }
  s += `<path class="hv-spark bio" d="${sp}"/><line class="hv-axis" x1="196" y1="${r2 + 82}" x2="284" y2="${r2 + 82}"/>`;
  let ls = '';
  for (let i = 0; i <= 24; i++) { const t = i / 24; ls += `${i ? 'L' : 'M'}${f(40 + t * 88)} ${f(r2 + 50 + 30 * (1 - Math.exp(-t * 3.2)))}`; }
  s += `<path class="hv-spark" d="${ls}"/><line class="hv-axis" x1="40" y1="${r2 + 82}" x2="128" y2="${r2 + 82}"/>`;
  // agent taps
  [84, 240, 396].forEach((x, i) => { s += `<path class="hv-wire dash" d="M${x} 68V${r1}"/>`; });
  // infra rail
  const rail = ['ELN / LIMS', 'Knowledge graph', 'Vector index', 'Bedrock', 'MLOps', 'GxP audit'];
  s += R(16, 340, 448, 82, 'hv-layer', 12) + T(30, 357, 'Infrastructure', 'hv-lt', 'start');
  const w = 448 / 3;
  rail.forEach((t, i) => { s += chip(24 + (i % 3) * w, i < 3 ? 364 : 391, w - 16, t, 'hv-chip'); });
  s += `<path class="hv-wire dash" d="M240 ${r2 + 92}V340"/>`;
  s += T(240, 444, 'monitoring and new data feed the next campaign', 'hv-s');
  s += `<path class="hv-wire dash" d="M24 454H456" />`;
  return figure('c', 'Control system: an orchestrator agent above a generate, predict, select row and a make, test, learn row with a scientist gate, over an infrastructure rail', s);
}

export const HV_CSS = `
.hv svg text { font-family: var(--sans); }
.hv .hv-t { fill: var(--ink); font-size: 13px; font-weight: 600; }
.hv .hv-t.sm { font-size: 12px; }
.hv .hv-s { fill: var(--muted); font-size: 10.5px; }
.hv .hv-ct { fill: var(--ink-2); font-size: 10.5px; font-weight: 500; }
.hv .hv-lt { fill: var(--faint); font-size: 11px; font-weight: 600; }
.hv .hv-gt { fill: var(--amber); font-size: 10.5px; font-weight: 600; }
.hv .hv-ring { fill: none; stroke: var(--rule-strong); stroke-width: 1.4; stroke-dasharray: 2 6; stroke-linecap: round; }
.hv .hv-ring.inner { stroke: rgba(var(--mat-rgb), .35); stroke-dasharray: 3 5; }
.hv .hv-orbit { fill: none; stroke: var(--bio); stroke-width: 3; stroke-linecap: round; stroke-dasharray: 34 1000; animation: hv-orbit 7s linear infinite; filter: drop-shadow(0 0 4px rgba(var(--bio-rgb), calc(.8 * var(--glow-k)))); }
@keyframes hv-orbit { to { stroke-dashoffset: -1034; } }
.hv .hv-arc { fill: none; stroke: var(--muted); stroke-width: 1.5; }
.hv .hv-head { fill: var(--muted); }
.hv .hv-wire { fill: none; stroke: var(--rule-strong); stroke-width: 1.3; }
.hv .hv-wire.dash { stroke-dasharray: 3 4; }
.hv .hv-pulse { fill: none; stroke: var(--bio); stroke-width: 2.4; stroke-linecap: round; stroke-dasharray: 10 100; stroke-dashoffset: 10; animation: hv-pulse 2.4s var(--ease) infinite; }
.hv .hv-pulse.mat { stroke: var(--mat); }
@keyframes hv-pulse { 0% { stroke-dashoffset: 10; opacity: 0; } 15% { opacity: 1; } 85% { opacity: 1; } 100% { stroke-dashoffset: -90; opacity: 0; } }
.hv .hv-node { fill: var(--surface-2); stroke: var(--rule-strong); transition: fill .35s var(--ease), stroke .35s var(--ease); }
.hv .hv-node.bio { stroke: rgba(var(--bio-rgb), .55); }
.hv .hv-node.mat { stroke: rgba(var(--mat-rgb), .5); }
.hv .hv-st.is-active .hv-node { fill: var(--active-fill); stroke: var(--bio); stroke-width: 1.6; }
.hv .hv-model { fill: var(--mat-soft); stroke: rgba(var(--mat-rgb), .5); }
.hv .hv-hub { fill: var(--bio); filter: drop-shadow(0 0 16px rgba(var(--bio-rgb), calc(.45 * var(--glow-k)))); }
.hv .hv-hub-t { fill: var(--on-accent); font-size: 14px; font-weight: 700; }
.hv .hv-hub-s { fill: var(--hub-sub); font-size: 10.5px; font-weight: 500; }
.hv .hv-chip { fill: var(--surface); stroke: var(--rule); }
.hv .hv-chip.bio { fill: var(--bio-soft); stroke: rgba(var(--bio-rgb), .35); }
.hv .hv-chip.mat { fill: var(--mat-soft); stroke: rgba(var(--mat-rgb), .35); }
.hv .hv-chip.hv-gate { fill: var(--gate-fill); stroke: var(--amber); }
.hv .hv-chip.hv-gate + .hv-ct { fill: var(--amber); font-weight: 600; }
.hv .hv-layer { fill: rgba(var(--lift-rgb), .025); stroke: var(--rule); }
.hv .hv-layer.bio { stroke: rgba(var(--bio-rgb), .3); }
.hv .hv-layer.mat { stroke: rgba(var(--mat-rgb), .3); }
.hv .hv-infra { fill: rgba(var(--mat-rgb), .06); stroke: rgba(var(--mat-rgb), .35); stroke-dasharray: 4 3; }
.hv .hv-agentbar { fill: var(--active-fill); stroke: rgba(var(--bio-rgb), .45); }
.hv .hv-shield path { fill: var(--gate-fill); stroke: var(--amber); stroke-width: 1.3; stroke-linejoin: round; }
.hv .hv-shield .tick { fill: none; stroke: var(--amber); stroke-width: 1.5; stroke-linecap: round; }
.hv .hv-mol { fill: none; stroke: var(--bio); stroke-width: 1.5; stroke-linejoin: round; }
.hv .hv-mol-o { fill: var(--el-O); }
.hv .hv-at-a { fill: var(--el-Li); }
.hv .hv-at-b { fill: var(--el-F); }
.hv .hv-dist { fill: rgba(var(--mat-rgb), .18); stroke: var(--mat); stroke-width: 1.4; }
.hv .hv-axis { stroke: var(--rule-strong); }
.hv .hv-spark { fill: none; stroke: var(--mat); stroke-width: 1.6; }
.hv .hv-spark.bio { stroke: var(--bio); }
.hv .hv-glyph { fill: none; stroke: var(--mat); stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
.hv .hv-joint { fill: var(--surface-2); stroke: var(--mat); stroke-width: 1.4; }
.hv .hv-next { stroke: var(--bio); stroke-width: 1.3; stroke-dasharray: 3 3; }
`;
