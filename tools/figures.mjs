/* Scientific figures for the home page, generated as static SVG at build time.
   Chemistry is real: aspirin (CC(=O)OC1=CC=CC=C1C(=O)O, 13 heavy atoms, 13 bonds) and
   lithium fluoride (rock salt, Fm-3m, a = 4.03 A). The Bayesian optimisation panel is an
   actual Gaussian-process posterior and expected-improvement curve computed below. */

const f = (n) => Math.round(n * 10) / 10;

/* ---------- Aspirin geometry (shared by the three molecule panels) ---------- */
const A = {
  r0: [90, 70], r1: [116, 85], r2: [116, 115], r3: [90, 130], r4: [64, 115], r5: [64, 85],
  cc: [90, 40], co: [64, 25], coh: [116, 25],          // carboxylic acid: C, =O, OH
  eo: [142, 70], ec: [168, 85], eod: [168, 115], me: [194, 70], // ester O, C, =O, CH3
};
const EL = { r0: 'C', r1: 'C', r2: 'C', r3: 'C', r4: 'C', r5: 'C', cc: 'C', co: 'O', coh: 'O', eo: 'O', ec: 'C', eod: 'O', me: 'C' };
const BONDS = [
  ['r0', 'r1', 1], ['r1', 'r2', 2], ['r2', 'r3', 1], ['r3', 'r4', 2], ['r4', 'r5', 1], ['r5', 'r0', 2],
  ['r0', 'cc', 1], ['cc', 'co', 2], ['cc', 'coh', 1], ['r1', 'eo', 1], ['eo', 'ec', 1], ['ec', 'eod', 2], ['ec', 'me', 1],
];
const RING_C = [90, 100];
const line = (a, b, cls = 'bond') => `<line class="${cls}" x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}"/>`;
const toward = (p, c, k) => [c[0] + (p[0] - c[0]) * k, c[1] + (p[1] - c[1]) * k];

/* Skeletal formula: implicit carbons, labelled heteroatoms, Kekule double bonds. */
function skeletal() {
  let s = '';
  for (const [a, b, o] of BONDS) {
    const p = A[a], q = A[b];
    s += line(p, q);
    if (o === 2) {
      if (a.startsWith('r') && b.startsWith('r')) {
        const p2 = toward(p, RING_C, 0.78), q2 = toward(q, RING_C, 0.78);
        const lerp = (u, w, t) => [u[0] + (w[0] - u[0]) * t, u[1] + (w[1] - u[1]) * t];
        s += line(lerp(p2, q2, 0.12), lerp(q2, p2, 0.12));
      } else {
        const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy);
        const nx = (-dy / L) * 5, ny = (dx / L) * 5;
        s += line([p[0] + nx + dx * 0.12, p[1] + ny + dy * 0.12], [q[0] + nx - dx * 0.05, q[1] + ny - dy * 0.05]);
      }
    }
  }
  const label = (k, t, dx = 0) => `<circle class="lbl-bg" cx="${A[k][0]}" cy="${A[k][1]}" r="9"/><text class="atom-o" x="${A[k][0] + dx}" y="${A[k][1] + 4.5}" text-anchor="middle">${t}</text>`;
  s += label('co', 'O') + label('coh', 'OH', 4) + label('eo', 'O') + label('eod', 'O');
  return `<svg viewBox="0 0 240 150" role="img" aria-label="Skeletal formula of aspirin">${s}</svg>`;
}

/* Molecular graph: every heavy atom a node, every bond an edge. */
function molGraph({ focus = null } = {}) {
  let e = '', n = '', pulses = '';
  const nb = focus ? BONDS.filter(([a, b]) => a === focus || b === focus).map(([a, b]) => (a === focus ? b : a)) : [];
  for (const [a, b, o] of BONDS) {
    const hot = focus && (a === focus || b === focus);
    e += line(A[a], A[b], `edge${o === 2 ? ' edge-2' : ''}${focus && !hot ? ' dim' : ''}${hot ? ' hot' : ''}`);
  }
  for (const k of Object.keys(A)) {
    const cls = `node el-${EL[k]}${focus && k !== focus && !nb.includes(k) ? ' dim' : ''}${k === focus ? ' target' : ''}`;
    n += `<circle class="${cls}" cx="${A[k][0]}" cy="${A[k][1]}" r="${k === focus ? 9 : 6.5}"/>`;
  }
  if (focus) {
    nb.forEach((k, i) => {
      pulses += `<path class="msg" style="animation-delay:${i * 0.45}s" d="M${A[k][0]} ${A[k][1]}L${A[focus][0]} ${A[focus][1]}" pathLength="100"/>`;
    });
    const [tx, ty] = A[focus];
    const bars = [0.9, 0.45, 0.7, 0.3, 0.6].map((h, i) => `<rect class="hvec" x="${tx + 14 + i * 6}" y="${ty + 6 + (1 - h) * 18}" width="4" height="${f(h * 18)}" rx="1"/>`).join('');
    pulses += `<g class="hstate">${bars}<text x="${tx + 28}" y="${ty + 36}" text-anchor="middle">h<tspan baseline-shift="sub" font-size="8">v</tspan></text></g>`;
  }
  const label = focus ? 'Message passing on the aspirin graph: neighbouring atoms send messages that update the highlighted atom’s hidden state' : 'Aspirin as a graph of 13 atoms and 13 bonds, carbon and oxygen nodes';
  return `<svg viewBox="0 0 240 150" role="img" aria-label="${label}">${e}${pulses}${n}</svg>`;
}

/* Candidate ranking with uncertainty: the model scores a shortlist. Illustrative values. */
function ranking() {
  const rows = [['Candidate A', 0.82, 0.05], ['Candidate B', 0.74, 0.16, true], ['Candidate C', 0.69, 0.04], ['Candidate D', 0.55, 0.09], ['Candidate E', 0.41, 0.06]];
  const x0 = 82, w = 140;
  let s = `<line class="axis" x1="${x0}" y1="16" x2="${x0}" y2="132"/>`;
  rows.forEach(([name, m, sd, pick], i) => {
    const y = 24 + i * 22;
    s += `<text class="rk-name${pick ? ' pick' : ''}" x="${x0 - 8}" y="${y + 4}" text-anchor="end">${name}</text>`;
    s += `<rect class="rk-bar${pick ? ' pick' : ''}" x="${x0}" y="${y - 6}" width="${f(m * w)}" height="12" rx="3"/>`;
    s += `<line class="rk-err" x1="${f(x0 + (m - 2 * sd) * w)}" y1="${y}" x2="${f(x0 + (m + 2 * sd) * w)}" y2="${y}"/>`;
    s += `<line class="rk-err" x1="${f(x0 + (m - 2 * sd) * w)}" y1="${y - 4}" x2="${f(x0 + (m - 2 * sd) * w)}" y2="${y + 4}"/><line class="rk-err" x1="${f(x0 + (m + 2 * sd) * w)}" y1="${y - 4}" x2="${f(x0 + (m + 2 * sd) * w)}" y2="${y + 4}"/>`;
  });
  s += `<text class="ax-t" x="${x0 + w / 2}" y="146" text-anchor="middle">predicted property, mean &#177; 2&#963;</text>`;
  return `<svg viewBox="0 0 240 150" role="img" aria-label="Five candidate molecules ranked by predicted property with uncertainty bars; candidate B is selected because its uncertainty is highest">${s}</svg>`;
}

/* ---------- Lithium fluoride, rock salt, (001) plane ---------- */
const GRID = { cols: 6, rows: 4, x0: 45, y0: 30, d: 30 };
const site = (c, r) => [GRID.x0 + c * GRID.d, GRID.y0 + r * GRID.d];
const isLi = (c, r) => (c + r) % 2 === 0;

function crystal() {
  let s = '';
  const [ux, uy] = site(1, 0);
  s += `<rect class="cell" x="${ux}" y="${uy}" width="${GRID.d * 2}" height="${GRID.d * 2}"/>`;
  for (let r = 0; r < GRID.rows; r++) for (let c = 0; c < GRID.cols; c++) {
    const [x, y] = site(c, r);
    s += isLi(c, r) ? `<circle class="ion el-Li" cx="${x}" cy="${y}" r="5"/>` : `<circle class="ion el-F" cx="${x}" cy="${y}" r="9"/>`;
  }
  s += `<text class="ax-t" x="${ux + GRID.d}" y="${uy - 13}" text-anchor="middle">a = 4.03 &#8491;</text>`;
  s += `<g class="legend-el"><circle class="el-Li" cx="60" cy="136" r="4"/><text x="68" y="140">Li&#8314;</text><circle class="el-F" cx="104" cy="136" r="6"/><text x="114" y="140">F&#8315;</text></g>`;
  return `<svg viewBox="0 0 240 150" role="img" aria-label="Lithium fluoride rock-salt structure, (001) plane, with the conventional unit cell of edge 4.03 angstrom outlined">${s}</svg>`;
}

function crystalGraph({ focus = null } = {}) {
  let e = '', n = '', extra = '';
  const fc = focus;
  const near = (c, r) => fc && Math.abs(c - fc[0]) + Math.abs(r - fc[1]) === 1;
  for (let r = 0; r < GRID.rows; r++) for (let c = 0; c < GRID.cols; c++) {
    const p = site(c, r);
    if (c + 1 < GRID.cols) { const hot = fc && ((c === fc[0] && r === fc[1]) || (c + 1 === fc[0] && r === fc[1])); e += line(p, site(c + 1, r), `edge${fc && !hot ? ' dim' : ''}${hot ? ' hot' : ''}`); }
    if (r + 1 < GRID.rows) { const hot = fc && ((c === fc[0] && r === fc[1]) || (c === fc[0] && r + 1 === fc[1])); e += line(p, site(c, r + 1), `edge${fc && !hot ? ' dim' : ''}${hot ? ' hot' : ''}`); }
  }
  if (!fc) {
    // periodic images: edges that leave the drawn cell wrap to the opposite side
    for (let r = 0; r < GRID.rows; r++) { const [x, y] = site(0, r); const [x2] = site(GRID.cols - 1, r); e += `<line class="edge pbc" x1="${x}" y1="${y}" x2="${x - 22}" y2="${y}"/><line class="edge pbc" x1="${x2}" y1="${y}" x2="${x2 + 22}" y2="${y}"/>`; }
    for (let c = 0; c < GRID.cols; c++) { const [x, y] = site(c, 0); const [, y2] = site(c, GRID.rows - 1); e += `<line class="edge pbc" x1="${x}" y1="${y}" x2="${x}" y2="${y - 18}"/><line class="edge pbc" x1="${x}" y1="${y2}" x2="${x}" y2="${y2 + 18}"/>`; }
  }
  for (let r = 0; r < GRID.rows; r++) for (let c = 0; c < GRID.cols; c++) {
    const [x, y] = site(c, r);
    const tgt = fc && c === fc[0] && r === fc[1];
    const cls = `node el-${isLi(c, r) ? 'Li' : 'F'}${fc && !tgt && !near(c, r) ? ' dim' : ''}${tgt ? ' target' : ''}`;
    n += `<circle class="${cls}" cx="${x}" cy="${y}" r="${tgt ? 9 : 6}"/>`;
  }
  if (fc) {
    const [tx, ty] = site(fc[0], fc[1]);
    extra += `<circle class="cutoff" cx="${tx}" cy="${ty}" r="${GRID.d * 1.25}"/>`;
    extra += `<text class="ax-t" x="${tx + GRID.d * 0.95}" y="${ty - GRID.d * 0.95}">r<tspan baseline-shift="sub" font-size="8">c</tspan></text>`;
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dc, dr], i) => {
      const [x, y] = site(fc[0] + dc, fc[1] + dr);
      extra += `<path class="msg" style="animation-delay:${i * 0.4}s" d="M${x} ${y}L${tx} ${ty}" pathLength="100"/>`;
    });
  }
  const label = fc ? 'Graph neural network on the crystal graph: neighbours within the cutoff radius send messages to the highlighted ion' : 'Periodic crystal graph of lithium fluoride: ions as nodes, nearest-neighbour bonds as edges, dashed edges wrap to periodic images';
  return `<svg viewBox="0 0 240 150" role="img" aria-label="${label}">${e}${extra}${n}</svg>`;
}

/* ---------- Gaussian process + expected improvement (computed, not drawn) ---------- */
function gpPanel() {
  const X = [0.08, 0.27, 0.46, 0.63, 0.9];
  const Y = [0.30, 0.55, 0.42, 0.70, 0.35];
  const ell = 0.12, sf2 = 0.06, sn2 = 1e-4;
  const k = (a, b) => sf2 * Math.exp(-((a - b) ** 2) / (2 * ell * ell));
  const n = X.length;
  const K = X.map((a, i) => X.map((b, j) => k(a, b) + (i === j ? sn2 : 0)));
  const mu0 = Y.reduce((s, v) => s + v, 0) / n;
  // Solve K alpha = y - mu0 by Gaussian elimination, and keep K^-1 for variances.
  const inv = (M) => {
    const m = M.length, a = M.map((r, i) => [...r, ...Array.from({ length: m }, (_, j) => (i === j ? 1 : 0))]);
    for (let i = 0; i < m; i++) {
      let p = i; for (let r = i + 1; r < m; r++) if (Math.abs(a[r][i]) > Math.abs(a[p][i])) p = r;
      [a[i], a[p]] = [a[p], a[i]];
      const d = a[i][i]; for (let j = 0; j < 2 * m; j++) a[i][j] /= d;
      for (let r = 0; r < m; r++) if (r !== i) { const fct = a[r][i]; for (let j = 0; j < 2 * m; j++) a[r][j] -= fct * a[i][j]; }
    }
    return a.map((r) => r.slice(m));
  };
  const Ki = inv(K);
  const alpha = Ki.map((r) => r.reduce((s, v, j) => s + v * (Y[j] - mu0), 0));
  const best = Math.max(...Y);
  const phi = (z) => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
  const Phi = (z) => { const t = 1 / (1 + 0.2316419 * Math.abs(z)); const d = 0.3989423 * Math.exp(-z * z / 2); const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; };
  const pts = [];
  for (let i = 0; i <= 120; i++) {
    const x = i / 120;
    const ks = X.map((a) => k(x, a));
    const m = mu0 + ks.reduce((s, v, j) => s + v * alpha[j], 0);
    const v = Math.max(1e-9, sf2 - ks.reduce((s, a, p) => s + a * Ki[p].reduce((t, b, q) => t + b * ks[q], 0), 0));
    const sd = Math.sqrt(v), z = (m - best - 0.01) / sd;
    pts.push({ x, m, sd, ei: (m - best - 0.01) * Phi(z) + sd * phi(z) });
  }
  const eiMax = Math.max(...pts.map((p) => p.ei));
  const nxt = pts.reduce((a, b) => (b.ei > a.ei ? b : a));
  // plot frames
  const L = 18, Rr = 228, T1 = 10, B1 = 92, T2 = 104, B2 = 134;
  const px = (x) => L + x * (Rr - L);
  const py = (y) => B1 - ((y - 0.0) / 1.0) * (B1 - T1);
  const pe = (e) => B2 - (e / eiMax) * (B2 - T2);
  const band = pts.map((p) => `${f(px(p.x))} ${f(py(p.m + 2 * p.sd))}`).join('L') + 'L' + [...pts].reverse().map((p) => `${f(px(p.x))} ${f(py(p.m - 2 * p.sd))}`).join('L');
  const mean = pts.map((p, i) => `${i ? 'L' : 'M'}${f(px(p.x))} ${f(py(p.m))}`).join('');
  const ei = pts.map((p, i) => `${i ? 'L' : 'M'}${f(px(p.x))} ${f(pe(p.ei))}`).join('') + `L${px(1)} ${B2}L${px(0)} ${B2}Z`;
  let s = `<path class="gp-band" d="M${band}Z"/><path class="gp-mean" d="${mean}"/>`;
  s += X.map((x, i) => `<circle class="gp-obs" cx="${f(px(x))}" cy="${f(py(Y[i]))}" r="3.5"/>`).join('');
  s += `<line class="axis" x1="${L}" y1="${B1}" x2="${Rr}" y2="${B1}"/><line class="axis" x1="${L}" y1="${B2}" x2="${Rr}" y2="${B2}"/>`;
  s += `<path class="gp-ei" d="${ei}"/>`;
  s += `<line class="gp-next" x1="${f(px(nxt.x))}" y1="${T1}" x2="${f(px(nxt.x))}" y2="${B2}"/><circle class="gp-next-dot" cx="${f(px(nxt.x))}" cy="${f(pe(nxt.ei))}" r="3.5"/>`;
  s += `<text class="ax-t" x="${L}" y="${T2 - 3}">expected improvement</text><text class="ax-t" x="${L + 2}" y="${T1 + 8}">model &#177; 2&#963;</text><text class="ax-t next-t" x="${f(px(nxt.x) + (nxt.x > 0.55 ? -5 : 5))}" y="${B2 + 12}" text-anchor="${nxt.x > 0.55 ? 'end' : 'start'}">next experiment</text>`;
  return `<svg viewBox="0 0 240 150" role="img" aria-label="Bayesian optimisation: a Gaussian process fitted to five measurements with its uncertainty band, and the expected-improvement curve whose peak marks the next experiment">${s}</svg>`;
}

const SMILES = '<code class="smiles" aria-label="SMILES for aspirin"><span class="tk-c">CC</span>(=<span class="tk-o">O</span>)<span class="tk-o">O</span><span class="tk-c">C1=CC=CC=C1C</span>(=<span class="tk-o">O</span>)<span class="tk-o">O</span></code>';

export function discoverySection() {
  const card = (title, sub, svg, foot = '') => `
          <figure class="sci-card">
            <figcaption><b>${title}</b><span>${sub}</span></figcaption>
            ${svg}
            ${foot}
          </figure>`;
  return `
  <section id="discovery" aria-labelledby="disc-title">
    <div class="wrap">
      <div class="sec-head">
        <h2 class="h2" id="disc-title">How models find new molecules and materials</h2>
        <div class="body"><p>The pattern behind most of my work, shown with aspirin and lithium fluoride: turn a structure into a graph, learn its properties with a message-passing network, and let Bayesian optimisation choose what the lab makes next. Agents then run that loop end to end.</p></div>
      </div>

      <div class="lane">
        <h3 class="lane-h"><i class="lane-dot bio"></i>Molecules</h3>
        <div class="lane-grid">${card('1. SMILES', 'A molecule as a string', skeletal(), SMILES)}${card('2. Molecular graph', 'Atoms are nodes, bonds are edges', molGraph(), '<p class="sci-note"><span class="key el-C"></span>C <span class="key el-O"></span>O &nbsp;13 nodes, 13 edges</p>')}${card('3. Message passing', 'MPNN updates each atom from its neighbours', molGraph({ focus: 'r1' }), '<p class="sci-note eq">m<sub>v</sub> = &Sigma;<sub>w&isin;N(v)</sub> M(h<sub>v</sub>, h<sub>w</sub>, e<sub>vw</sub>), &nbsp;h&prime;<sub>v</sub> = U(h<sub>v</sub>, m<sub>v</sub>)</p>')}${card('4. Prediction', 'Score a shortlist, keep the uncertainty', ranking(), '<p class="sci-note">Pick on mean and uncertainty, not the mean alone</p>')}
        </div>
      </div>

      <div class="lane">
        <h3 class="lane-h"><i class="lane-dot mat"></i>Materials</h3>
        <div class="lane-grid">${card('1. Crystal structure', 'LiF, rock salt, Fm-3m', crystal())}${card('2. Crystal graph', 'Periodic edges wrap across the cell', crystalGraph())}${card('3. Graph neural network', 'Neighbours within a cutoff radius', crystalGraph({ focus: [2, 1] }), '<p class="sci-note eq">edges carry interatomic distance r<sub>ij</sub> &lt; r<sub>c</sub></p>')}${card('4. Bayesian optimisation', 'Choose the next experiment', gpPanel(), '<p class="sci-note">Gaussian process and expected improvement</p>')}
        </div>
      </div>
    </div>
  </section>`;
}
