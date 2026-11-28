/* Grounded agentic RAG: architecture figure and a replayable demo.
   The demo corpus is four of Shayan's open-access paper abstracts. Every answer sentence is tied
   to the source sentence that supports it; one question has no answer in the sources and the
   system abstains. Runs are precomputed and replayed in the browser: no model is called.
   Sources: S1, S3, S4 are CC BY 4.0 (quoted with attribution); S2 carries arXiv's standard
   licence, so its evidence is paraphrased. */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/* Live endpoint: the deployed worker's URL, read from rag-worker/ENDPOINT when that file exists.
   Without it the demo stays in replay mode and the question box is not shown. */
const ENDPOINT_FILE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../rag-worker/ENDPOINT');
export const RAG_ENDPOINT = fs.existsSync(ENDPOINT_FILE) ? fs.readFileSync(ENDPOINT_FILE, 'utf8').trim().replace(/\/+$/, '') : '';

const f = (n) => Math.round(n * 10) / 10;

/* ---------- Architecture ---------- */
function node(stage, x, y, w, h, title, sub, cls = 'node-box') {
  return `<g class="rag-node" data-stage="${stage}"><rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/>` +
    `<text class="lbl" x="${x + w / 2}" y="${y + h / 2 - 2}" text-anchor="middle">${title}</text>` +
    (sub ? `<text class="lbl-s" x="${x + w / 2}" y="${y + h / 2 + 14}" text-anchor="middle">${sub}</text>` : '') + '</g>';
}
const curve = (x1, y1, x2, y2) => `M${x1} ${y1}C${f((x1 + x2) / 2)} ${y1} ${f((x1 + x2) / 2)} ${y2} ${x2} ${y2}`;

export function ragArchFig() {
  const R = [30, 118, 206]; // retriever rows
  let s = '';
  // wires
  const wires = [
    [100, 157, 130, 157],
    ...R.map((y) => [270, 157, 310, y + 29]),
    ...R.map((y) => [480, y + 29, 520, 157]),
    [640, 157, 680, 157], [820, 157, 860, 157], [1010, 157, 1050, 157],
  ];
  wires.forEach(([a, b, c, d], i) => {
    const p = curve(a, b, c, d);
    s += `<path class="wire" d="${p}"/><path class="pulse" style="animation-delay:${(i % 6) * 0.35}s" d="${p}" pathLength="100"/>`;
  });
  // re-retrieve / abstain loop
  s += `<path class="wire dash rag-loop" data-stage="loop" d="M935 186L935 262Q935 274 923 274L212 274Q200 274 200 262L200 190" marker-end="url(#rag-arrow)"/>`;
  s += `<text class="lbl-s" x="760" y="265" text-anchor="middle">evidence missing: re-retrieve, or abstain and say so</text>`;
  // nodes
  s += node('ask', 10, 135, 90, 44, 'Question', '', 'tool-box');
  s += node('plan', 130, 128, 140, 58, 'Planner agent', 'decomposes, routes', 'hub-box');
  s += node('retrieve', 310, R[0], 170, 58, 'Hybrid search', 'BM25 + dense vectors');
  s += node('retrieve', 310, R[1], 170, 58, 'Knowledge graph', 'ontologies, entities');
  s += node('retrieve', 310, R[2], 170, 58, 'Structured data', 'experiments, assays');
  s += node('rerank', 520, 128, 120, 58, 'Reranker', 'evidence set');
  s += node('draft', 680, 128, 140, 58, 'Answer agent', 'cites every claim');
  s += node('verify', 860, 128, 150, 58, 'Grounding check', 'claim by claim');
  s += node('answer', 1050, 128, 140, 58, 'Grounded answer', 'with sources', 'next-box');
  // human gate on the verify -> answer edge
  s += `<g class="shield" transform="translate(1021 98)"><path d="M9 1l8 3v5.5c0 4.3-3.4 7.5-8 9-4.6-1.5-8-4.7-8-9V4z"/><path class="tick" d="M5.5 10l2.6 2.6L13 7.5"/></g>`;
  s += `<text class="lbl-gs amb" x="1030" y="90" text-anchor="middle">human review for GxP</text>`;
  // observability layer
  s += `<rect class="obs" x="10" y="290" width="1180" height="34" rx="10"/><text class="lbl-s obs-t" x="600" y="312" text-anchor="middle">Observability on every step: traces, drift, token cost, latency, evaluation sets</text>`;
  const defs = '<defs><marker id="rag-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path class="arrowhead" d="M0 0L10 5L0 10z"/></marker></defs>';
  return `<svg class="rag-arch" viewBox="0 0 1200 332" role="img" aria-label="Agentic RAG architecture: a planner agent routes the question to hybrid search, a knowledge graph and structured data; a reranker builds the evidence set; an answer agent cites every claim; a grounding check verifies each claim, loops back to re-retrieve or abstain when evidence is missing, and passes through human review for GxP; observability covers every step">${defs}${s}</svg>`;
}

/* ---------- Corpus ---------- */
const SOURCES = {
  S1: { title: 'Human-AI synergy in adaptive active learning for continuous lithium carbonate crystallization optimization', venue: 'Digital Discovery, 2025', url: 'https://arxiv.org/abs/2507.19316', lic: 'CC BY 4.0' },
  S2: { title: 'Artificial intelligence-enabled optimization of battery-grade lithium carbonate production', venue: 'Digital Discovery, 2024', url: 'https://arxiv.org/abs/2402.07000', lic: 'paraphrased' },
  S3: { title: 'Alignment-invariant signal reality reconstruction in hyperspectral imaging using a deep convolutional neural network architecture', venue: 'Scientific Reports, 2022', url: 'https://www.nature.com/articles/s41598-022-22264-3', lic: 'CC BY 4.0' },
  S4: { title: 'Switching speed limits in electrically driven VO2 structural Mott-Peierls transition', venue: 'Nature Communications, 2026', url: 'https://www.nature.com/articles/s41467-026-69904-0', lic: 'CC BY 4.0' },
};

const RUNS = [
  {
    id: 'mg', q: 'How far did the human-in-the-loop framework raise magnesium tolerance in lithium carbonate crystallization?',
    plan: ['Which process and method does the work use?', 'What was the magnesium tolerance before and after?'],
    kw: ['S1', 'S2'], vec: ['S1', 'S2'], kg: ['lithium carbonate', 'continuous crystallization', 'impurity: magnesium'],
    evidence: ['S1', 'S1'],
    claims: [
      { text: 'A human-in-the-loop active learning framework was used to optimize the continuous crystallization of lithium carbonate.', src: 'S1', quote: 'This study introduces a Human-in-the-Loop (HITL) assisted active learning framework to optimize the continuous crystallization of lithium carbonate.' },
      { text: 'It raised the process’s tolerance to magnesium from a few hundred ppm, the industry standard, to as high as 6000 ppm.', src: 'S1', quote: 'improving the process’s tolerance to critical impurities like magnesium from the industry standard of a few hundred ppm to as high as 6000 ppm.' },
      { text: 'That could make low-grade, impurity-rich lithium sources usable without extensive pre-refinement.', src: 'S1', quote: 'makes the exploitation of low-grade, impurity-rich lithium resources feasible, potentially reducing the need for extensive pre-refinement processes.' },
    ],
  },
  {
    id: 'eels', q: 'What does EELSpecNet remove from spectra, and how does it compare with the Bayesian method?',
    plan: ['What artifacts does EELSpecNet target?', 'How does it compare with the standard Bayesian approach?'],
    kw: ['S3'], vec: ['S3', 'S4'], kg: ['EELSpecNet', 'electron energy loss spectroscopy', 'deconvolution'],
    evidence: ['S3', 'S3'],
    claims: [
      { text: 'EELSpecNet removes several instrumental artifacts at once, including random energy jitter of the source, convolution by the optical transfer function and high-frequency noise, from a single training set.', src: 'S3', quote: 'remove multiple instrumental artifacts such as random energy jitters of the source, signal convolution by the optical transfer function and high frequency noise at once using a single training data set.' },
      { text: 'On near zero-loss EELS signals in STEM it was more efficient and more robust than the widely used Bayesian method, even under heavy broadening and noise.', src: 'S3', quote: 'EELSpecNet demonstrates to be more efficient and more robust than the currently widely used Bayesian statistical method, even in harsh conditions' },
    ],
  },
  {
    id: 'vo2', q: 'How fast does the structural phase front move when VO₂ is switched electrically, and what limits GHz switching?',
    plan: ['How fast does the phase front propagate?', 'What limits reversible switching at GHz?'],
    kw: ['S4'], vec: ['S4', 'S3'], kg: ['vanadium dioxide', 'insulator-to-metal transition', 'pulsed TEM'],
    evidence: ['S4', 'S4'],
    claims: [
      { text: 'After metallic nuclei form beneath the electrodes, a structural phase front propagates at 4.54 nm/ns.', src: 'S4', quote: 'We observe the ultrafast formation of consistent metallic nuclei beneath the electrodes, followed by the propagation of a structural phase front at 4.54 nm/ns.' },
      { text: 'Phonon-mediated structural recovery is what ultimately limits reversible switching at GHz frequencies.', src: 'S4', quote: 'phonon-mediated structural recovery ultimately limits reversible switching of VO2 at GHz frequencies' },
    ],
  },
  {
    id: 'purity', q: 'What lithium carbonate purity did the CO₂-based softening process reach?', abstain: true,
    plan: ['Which work uses CO₂ for lithium softening?', 'What purity figure does it report?'],
    kw: ['S2', 'S1'], vec: ['S2', 'S1'], kg: ['lithium softening', 'CO₂ capture', 'battery-grade lithium carbonate'],
    evidence: ['S2'],
    claims: [
      { text: 'The process uses CO₂ gas as the carbonating reagent in lithium softening, optimized with active-learning-driven high-throughput experiments.', src: 'S2', quote: 'CO₂ gas replaces sodium or potassium salts as the carbonating reagent, and an active-learning high-throughput method optimizes the conversion to lithium carbonate.' },
      { text: 'A purity figure for the product.', src: null, quote: null },
    ],
  },
];

export function ragDemo(tags) {
  const LABELS = { S1: 'Digital Discovery 2025', S2: 'Digital Discovery 2024', S3: 'Scientific Reports 2022', S4: 'Nature Communications 2026', P1: 'Sanofi', P2: 'NRC', P3: 'NRCan', P4: 'PhD', P5: 'Harnesses' };
  const data = JSON.stringify({ sources: SOURCES, runs: RUNS, labels: LABELS }).replace(/</g, '\\u003c');
  return `
          <div class="rag-demo" data-rag data-endpoint="${RAG_ENDPOINT}">
            <div class="rag-qs" role="group" aria-label="Choose a question">
              <span class="tag-h">Ask the corpus</span>
              ${RUNS.map((r, i) => `<button type="button" class="rag-q" data-run="${r.id}" aria-pressed="${i === 0}">${r.q}${r.abstain ? '<span class="rag-q-note">not in the sources</span>' : ''}</button>`).join('\n              ')}
              <form class="rag-ask" data-rag-ask hidden>
                <label class="tag-h" for="rag-input">Or ask your own question <span class="rag-live">live</span></label>
                <div class="rag-ask-row"><input id="rag-input" name="q" type="text" maxlength="300" minlength="8" required placeholder="What did Shayan build at NRC?" autocomplete="off"><button type="submit" class="btn btn-primary">Ask</button></div>
              </form>
              <p class="rag-note" data-note-replay>The preset questions replay recorded runs over four of my open-access paper abstracts. The pipeline and its checks are the ones I build.</p>
              <p class="rag-note" data-note-live hidden>Presets replay recorded runs. Your own question runs live: hybrid retrieval over four of my open-access papers and the work described on this site, Claude answering with a citation on every sentence, and a check that withholds anything uncited. Questions are rate-limited and not stored beyond a 7-day answer cache.</p>
            </div>
            <div class="rag-run" aria-live="polite">
              <ol class="rag-trace" data-trace></ol>
              <div class="rag-answer" data-answer hidden></div>
            </div>
          </div>
          <script type="application/json" id="rag-data">${data}</script>`;
}
