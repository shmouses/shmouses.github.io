import { ragArchFig, ragDemo } from './rag.mjs';
/* Capability figures for the home page "What I build" section, generated as static SVG.
   Each figure depicts a kind of system from the case studies, not a textbook example.
   The molecule graph is aspirin's real heavy-atom graph; the crystal graph is a rock-salt
   lattice; the Bayesian optimisation panel is an actual Gaussian-process posterior and
   expected-improvement curve computed at build time. */

const f = (n) => Math.round(n * 10) / 10;
const W = 400, H = 220;
const svg = (label, body) => `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}">${body}</svg>`;
const box = (x, y, w, h, cls, rx = 8) => `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/>`;
const text = (x, y, t, cls = 'lbl', anchor = 'middle') => `<text class="${cls}" x="${x}" y="${y}" text-anchor="${anchor}">${t}</text>`;

/* 1. Agents: orchestrator, specialists, tools, human gate */
function agentsFig() {
  const ys = [36, 84, 132, 180];
  const specs = ['Literature agent', 'Planning agent', 'Lab agent', 'Analysis agent'];
  const tools = ['Hybrid search', 'Design tools', 'Lab robots', 'ML models'];
  let s = '';
  ys.forEach((y, i) => {
    s += `<path class="wire" d="M120 104C148 104 146 ${y} 172 ${y}"/>`;
    s += `<path class="pulse" style="animation-delay:${i * 0.5}s" d="M120 104C148 104 146 ${y} 172 ${y}" pathLength="100"/>`;
    s += `<line class="wire" x1="272" y1="${y}" x2="306" y2="${y}"/>`;
  });
  ys.forEach((y, i) => {
    s += box(172, y - 16, 100, 32, 'node-box spec s' + i) + text(222, y + 4, specs[i]);
    s += box(306, y - 14, 86, 28, 'tool-box', 14) + text(349, y + 4, tools[i], 'lbl-s');
  });
  s += box(18, 80, 102, 48, 'hub-box', 10) + text(69, 101, 'Orchestrator', 'lbl-w') + text(69, 117, 'plans, delegates', 'lbl-ws');
  s += `<line class="wire" x1="69" y1="128" x2="69" y2="156"/>` + box(22, 156, 94, 26, 'gate-box', 13) + text(69, 173, 'Human review', 'lbl-g amb');
  return svg('An orchestrator agent delegates to literature, planning, lab and analysis agents, each with its own tools, and a human review gate', s);
}

/* 2. Graph neural networks: molecule graph and crystal graph into a GNN, out to property with uncertainty */
const ASP = {
  r0: [90, 70], r1: [116, 85], r2: [116, 115], r3: [90, 130], r4: [64, 115], r5: [64, 85],
  cc: [90, 40], co: [64, 25], coh: [116, 25], eo: [142, 70], ec: [168, 85], eod: [168, 115], me: [194, 70],
};
const ASP_EL = { co: 'O', coh: 'O', eo: 'O', eod: 'O' };
const ASP_B = [['r0', 'r1', 1], ['r1', 'r2', 2], ['r2', 'r3', 1], ['r3', 'r4', 2], ['r4', 'r5', 1], ['r5', 'r0', 2], ['r0', 'cc', 1], ['cc', 'co', 2], ['cc', 'coh', 1], ['r1', 'eo', 1], ['eo', 'ec', 1], ['ec', 'eod', 2], ['ec', 'me', 1]];

function gnnFig() {
  const T = ([x, y]) => [f(28 + (x - 64) * 0.62), f(14 + (y - 25) * 0.62)];
  let s = box(10, 6, 150, 96, 'panel', 10) + box(10, 116, 150, 98, 'panel', 10);
  for (const [a, b, o] of ASP_B) { const p = T(ASP[a]), q = T(ASP[b]); s += `<line class="edge${o === 2 ? ' edge-2' : ''}" x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}"/>`; }
  for (const k of Object.keys(ASP)) { const [x, y] = T(ASP[k]); s += `<circle class="atom el-${ASP_EL[k] || 'C'}" cx="${x}" cy="${y}" r="4.6"/>`; }
  s += text(150, 96, 'molecule', 'lbl-s', 'end');
  // rock-salt crystal graph, 5 x 3
  const site = (c, r) => [34 + c * 24, 136 + r * 26];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) {
    const p = site(c, r);
    if (c < 4) { const q = site(c + 1, r); s += `<line class="edge" x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}"/>`; }
    if (r < 2) { const q = site(c, r + 1); s += `<line class="edge" x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}"/>`; }
  }
  for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) { const [x, y] = site(c, r); const li = (c + r) % 2 === 0; s += `<circle class="atom ${li ? 'el-Li' : 'el-F'}" cx="${x}" cy="${y}" r="${li ? 3.6 : 5.4}"/>`; }
  s += text(150, 208, 'crystal', 'lbl-s', 'end');
  // inputs to GNN
  s += `<path class="wire" d="M160 54C182 54 180 92 200 92"/><path class="wire" d="M160 165C182 165 180 128 200 128"/>`;
  s += `<path class="pulse" d="M160 54C182 54 180 92 200 92" pathLength="100"/><path class="pulse mat" style="animation-delay:.6s" d="M160 165C182 165 180 128 200 128" pathLength="100"/>`;
  // GNN block: three message-passing layers
  s += box(200, 52, 104, 116, 'net-box', 12);
  const cols = [222, 252, 282], rows = [80, 100, 120, 140];
  for (let i = 0; i < 2; i++) for (const a of rows) for (const b of rows) s += `<line class="net-w" x1="${cols[i]}" y1="${a}" x2="${cols[i + 1]}" y2="${b}"/>`;
  cols.forEach((x, ci) => rows.forEach((y) => { s += `<circle class="net-n c${ci}" cx="${x}" cy="${y}" r="4.2"/>`; }));
  s += text(252, 68, 'message passing', 'lbl-s') + text(252, 186, 'graph neural network', 'lbl');
  // output: property with uncertainty
  s += `<line class="wire" x1="304" y1="110" x2="320" y2="110"/>`;
  const gx = (t) => 322 + t * 70, gy = (v) => 150 - v * 62;
  let curve = ''; for (let i = 0; i <= 40; i++) { const t = i / 40, z = (t - 0.5) / 0.16; curve += `${i ? 'L' : 'M'}${f(gx(t))} ${f(gy(Math.exp(-z * z / 2)))}`; }
  s += `<path class="dist" d="${curve}L${gx(1)} 150L${gx(0)} 150Z"/><line class="axis" x1="${gx(0)}" y1="150" x2="${gx(1)}" y2="150"/><line class="mean" x1="${gx(0.5)}" y1="${gy(1) - 6}" x2="${gx(0.5)}" y2="150"/>`;
  s += text(gx(0.5), 76, 'property', 'lbl') + text(gx(0.5), 168, 'mean &#177; &#963;', 'lbl-s');
  return svg('A molecule graph and a crystal graph feed a graph neural network that predicts a property with its uncertainty', s);
}

/* 3. Bayesian active learning: Gaussian process and expected improvement, computed */
function gpFig() {
  const X = [0.07, 0.24, 0.43, 0.6, 0.88];
  const Y = [0.3, 0.55, 0.42, 0.7, 0.36];
  const ell = 0.11, sf2 = 0.06, sn2 = 1e-4;
  const k = (a, b) => sf2 * Math.exp(-((a - b) ** 2) / (2 * ell * ell));
  const n = X.length;
  const K = X.map((a, i) => X.map((b, j) => k(a, b) + (i === j ? sn2 : 0)));
  const mu0 = Y.reduce((s, v) => s + v, 0) / n;
  const m = K.length, aug = K.map((r, i) => [...r, ...Array.from({ length: m }, (_, j) => (i === j ? 1 : 0))]);
  for (let i = 0; i < m; i++) {
    let p = i; for (let r = i + 1; r < m; r++) if (Math.abs(aug[r][i]) > Math.abs(aug[p][i])) p = r;
    [aug[i], aug[p]] = [aug[p], aug[i]];
    const d = aug[i][i]; for (let j = 0; j < 2 * m; j++) aug[i][j] /= d;
    for (let r = 0; r < m; r++) if (r !== i) { const c = aug[r][i]; for (let j = 0; j < 2 * m; j++) aug[r][j] -= c * aug[i][j]; }
  }
  const Ki = aug.map((r) => r.slice(m));
  const alpha = Ki.map((r) => r.reduce((s, v, j) => s + v * (Y[j] - mu0), 0));
  const best = Math.max(...Y);
  const phi = (z) => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
  const Phi = (z) => { const t = 1 / (1 + 0.2316419 * Math.abs(z)); const d = 0.3989423 * Math.exp(-z * z / 2); const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; };
  const pts = [];
  for (let i = 0; i <= 160; i++) {
    const x = i / 160, ks = X.map((a) => k(x, a));
    const mu = mu0 + ks.reduce((s, v, j) => s + v * alpha[j], 0);
    const v = Math.max(1e-9, sf2 - ks.reduce((s, a, p) => s + a * Ki[p].reduce((t, b, q) => t + b * ks[q], 0), 0));
    const sd = Math.sqrt(v), z = (mu - best - 0.01) / sd;
    pts.push({ x, mu, sd, ei: (mu - best - 0.01) * Phi(z) + sd * phi(z) });
  }
  const eiMax = Math.max(...pts.map((p) => p.ei));
  const nx = pts.reduce((a, b) => (b.ei > a.ei ? b : a));
  const L = 16, R = 388, T1 = 22, B1 = 132, T2 = 154, B2 = 198;
  const px = (x) => L + x * (R - L), py = (y) => B1 - y * (B1 - T1), pe = (e) => B2 - (e / eiMax) * (B2 - T2);
  const band = pts.map((p) => `${f(px(p.x))} ${f(py(p.mu + 2 * p.sd))}`).join('L') + 'L' + [...pts].reverse().map((p) => `${f(px(p.x))} ${f(py(p.mu - 2 * p.sd))}`).join('L');
  const mean = pts.map((p, i) => `${i ? 'L' : 'M'}${f(px(p.x))} ${f(py(p.mu))}`).join('');
  const ei = pts.map((p, i) => `${i ? 'L' : 'M'}${f(px(p.x))} ${f(pe(p.ei))}`).join('') + `L${R} ${B2}L${L} ${B2}Z`;
  let s = `<path class="gp-band" d="M${band}Z"/><path class="gp-mean" d="${mean}"/>`;
  s += X.map((x, i) => `<circle class="gp-obs" cx="${f(px(x))}" cy="${f(py(Y[i]))}" r="4"/>`).join('');
  s += `<line class="axis" x1="${L}" y1="${B1}" x2="${R}" y2="${B1}"/><line class="axis" x1="${L}" y1="${B2}" x2="${R}" y2="${B2}"/><path class="gp-ei" d="${ei}"/>`;
  const X0 = f(px(nx.x));
  s += `<line class="gp-next" x1="${X0}" y1="${T1 - 6}" x2="${X0}" y2="${B2}"/><circle class="gp-ring" cx="${X0}" cy="${f(pe(nx.ei))}" r="4.5"/><circle class="gp-next-dot" cx="${X0}" cy="${f(pe(nx.ei))}" r="4.5"/>`;
  const right = nx.x > 0.6;
  s += box(right ? X0 - 104 : X0 + 6, T1 - 14, 98, 22, 'next-box', 11) + text(right ? X0 - 55 : X0 + 55, T1 + 1, 'next experiment', 'lbl-g');
  s += text(L, B1 + 14, 'model &#177; 2&#963; and measurements', 'lbl-s', 'start') + text(L, B2 + 15, 'expected improvement', 'lbl-s', 'start');
  return svg('Bayesian active learning: a Gaussian process fitted to five measurements with its uncertainty band, and an expected-improvement curve whose peak marks the next experiment', s);
}

/* 4. Production: notebook to monitored service, with gates and a feedback loop */
function prodFig() {
  const st = [['Notebook', 'experiment'], ['API', 'FastAPI'], ['CI/CD', 'tests, IaC'], ['Cloud', 'AWS, Bedrock'], ['Monitor', 'drift, cost']];
  const xs = [10, 88, 166, 244, 322], w = 68, y = 78, h = 44;
  let s = `<line class="wire" x1="${xs[0] + w}" y1="${y + h / 2}" x2="${xs[4]}" y2="${y + h / 2}"/>`;
  s += `<path class="pulse long" d="M${xs[0] + w} ${y + h / 2}L${xs[4]} ${y + h / 2}" pathLength="100"/>`;
  st.forEach(([t, sub], i) => {
    s += box(xs[i], y, w, h, i === 4 ? 'hub-box' : 'node-box', 10) + text(xs[i] + w / 2, y + 27, t, i === 4 ? 'lbl-w' : 'lbl');
    s += text(xs[i] + w / 2, y + h + 16, sub, 'lbl-s');
  });
  const gate = (x, t) => `<g class="shield" transform="translate(${x - 9} 36)"><path d="M9 1l8 3v5.5c0 4.3-3.4 7.5-8 9-4.6-1.5-8-4.7-8-9V4z"/><path class="tick" d="M5.5 10l2.6 2.6L13 7.5"/></g>` + text(x, 30, t, 'lbl-gs amb');
  s += gate(xs[1] + w + 5, 'evals') + gate(xs[2] + w + 5, 'GxP review') + gate(xs[3] + w + 5, 'approval');
  s += `<path class="wire dash" d="M${xs[4] + w / 2} ${y + h + 26}C${xs[4] + w / 2} 206 ${xs[0] + w / 2} 206 ${xs[0] + w / 2} ${y + h + 26}" marker-end="url(#fb-arrow)"/>`;
  s += text(200, 214, 'monitoring feeds the next iteration', 'lbl-s');
  const defs = '<defs><marker id="fb-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path class="arrowhead" d="M0 0L10 5L0 10z"/></marker></defs>';
  return svg('A notebook becomes an API, passes CI/CD with evaluation and GxP gates, deploys to AWS and Bedrock, and monitoring feeds back into the next iteration', defs + s);
}

const IC = {
  agents: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><circle cx="4.5" cy="5" r="1.8"/><circle cx="19.5" cy="5" r="1.8"/><circle cx="4.5" cy="19" r="1.8"/><circle cx="19.5" cy="19" r="1.8"/><path d="M6 6.4l3.7 3.4M18 6.4l-3.7 3.4M6 17.6l3.7-3.4M18 17.6l-3.7-3.4"/></svg>',
  gnn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.5l8 4.6v9.3l-8 4.6-8-4.6V7.1z"/><circle cx="12" cy="12" r="2.2"/><path d="M12 9.8V2.5M13.9 13.1l6.1 3.3M10.1 13.1L4 16.4"/></svg>',
  bo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 17c3-1 4-9 7-9s3 6 6 6 3-7 5-9"/><path d="M3 21h18"/><circle cx="16" cy="14" r="1.6"/></svg>',
  prod: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.5l8 3.2v6.1c0 5-3.4 8.7-8 9.7-4.6-1-8-4.7-8-9.7V5.7z"/><path d="M8.5 12l2.4 2.4L15.6 9.6"/></svg>',
};

const CAPS = [
  { key: 'agents', cls: 't-agents', ic: 'agents', fig: agentsFig, title: 'Agents for scientific discovery', body: 'Orchestrator-and-specialist agents that read the literature, plan experiments and drive lab hardware. A person approves every step that matters.', where: [['Sanofi', '#case-sanofi'], ['NRC', '#case-nrc']], tags: [['Multi-agent orchestration', 'bio'], 'Agentic RAG', 'Self-driving labs', 'Bedrock AgentCore'] },
  { key: 'bo', cls: 't-bo', ic: 'bo', mat: true, fig: gpFig, title: 'Bayesian active learning', body: 'Gaussian processes choose the next experiment by weighing what looks best against what is still uncertain, with expert feedback folded in. It lifted a lithium refining process by 20%.', where: [['NRCan', '#case-nrcan'], ['NRC', '#case-nrc'], ['Sanofi', '#case-sanofi']], tags: [['Bayesian optimisation', 'mat'], 'Gaussian processes', 'Human in the loop'] },
  { key: 'gnn', cls: 't-gnn', ic: 'gnn', mat: true, fig: gnnFig, title: 'Graph models for molecules and materials', body: 'Molecules and crystals as graphs, and message-passing networks that predict their properties with an honest uncertainty: the model layer a discovery loop calls.', where: [['Sanofi', '#case-sanofi'], ['NRC', '#case-nrc']], tags: [['Graph neural networks', 'mat'], 'Molecular graphs', 'Crystal graphs'] },
  { key: 'prod', cls: 't-prod', ic: 'prod', fig: prodFig, title: 'Production AI for regulated R&amp;D', body: 'From notebook to monitored service: APIs, CI/CD and Terraform on AWS and Bedrock, with evaluations, GxP review and approval as gates, and monitoring that feeds the next iteration.', where: [['Sanofi', '#case-sanofi']], tags: [['Amazon Bedrock', 'bio'], 'Terraform', 'LLM observability', 'GxP and non-GxP'] },
];

export function capabilitiesSection(tags) {
  return `
  <section id="build" aria-labelledby="build-title">
    <div class="wrap">
      <div class="sec-head">
        <h2 class="h2" id="build-title">What I build</h2>
        <div class="body"><p>Five kinds of system, from grounded answers over the literature to the platform that keeps them running. Each tile links to the work where I built it, and the first one runs.</p></div>
      </div>
      <div class="bento">
        <article class="tile t-rag" data-spot>
          <div class="tile-head">
            <span class="tile-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h10M4 9h7M4 13h5"/><circle cx="16.5" cy="14.5" r="4"/><path d="M19.5 17.5L22 20"/><path d="M14.8 14.6l1.2 1.2 2.3-2.4"/></svg></span>
            <ul class="tile-where" aria-label="Built at"><li><a href="#case-sanofi">Sanofi</a></li><li><a href="#case-nrc">NRC</a></li></ul>
          </div>
          <div class="tile-text rag-text-head">
            <h3>Grounded agentic RAG for scientific products</h3>
            <p>A planner agent routes each question across hybrid search, a knowledge graph and structured experiment data. Every claim in the answer must cite a passage, a grounding check verifies it claim by claim, and when evidence is missing the system retrieves again or declines. This is the pattern behind RE.Inform.ED and the platform at Sanofi.</p>
          </div>
          <figure class="tile-fig rag-fig">${ragArchFig()}</figure>
          ${ragDemo(tags)}
          <div class="tile-foot">${tags([['Agentic RAG', 'bio'], 'Hybrid retrieval', 'Knowledge graphs', 'Claim-level grounding', 'Abstention', 'Human in the loop'])}</div>
        </article>${CAPS.map((c) => `
        <article class="tile ${c.cls}" data-spot>
          <div class="tile-head">
            <span class="tile-ic${c.mat ? ' mat' : ''}">${IC[c.ic]}</span>
            <ul class="tile-where" aria-label="Built at">${c.where.map(([t, h]) => `<li><a href="${h}">${t}</a></li>`).join('')}</ul>
          </div>
          <div class="tile-text">
            <h3>${c.title}</h3>
            <p>${c.body}</p>
          </div>
          <figure class="tile-fig">${c.fig()}</figure>
          <div class="tile-foot">${tags(c.tags)}</div>
        </article>`).join('')}
      </div>
    </div>
  </section>`;
}
