/* Builds every page of the site from the data below. Run from the repo root: node tools/build.mjs */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { capabilitiesSection } from './figures.mjs';
import { hero } from './hero.mjs';
import { buildStudy } from './study.mjs';
const R = process.argv[2] || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://shmouses.github.io';
const LI = 'https://www.linkedin.com/in/shayan-mousavi-ai';
const GH = 'https://github.com/shmouses';
const X = 'https://x.com/ShayanMousavi9';
const FONTS = '<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400&family=IBM+Plex+Sans:ital,wght@0,400;0,500;0,600;1,400&family=Newsreader:ital,opsz,wght@0,6..72,400..600;1,6..72,400&display=swap" rel="stylesheet">';
const cur = (path, p) => (path === p || (p !== '/' && path.startsWith(p)) ? ' aria-current="page"' : '');

const MARK = '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x=".5" y=".5" width="31" height="31" rx="8" fill="#0f1916" stroke="#2e403a"/><path d="M16 6.5l8.2 4.75v9.5L16 25.5l-8.2-4.75v-9.5z" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/><circle cx="16" cy="16" r="2.6" fill="#3fd19f"/><path d="M16 16V6.5M16 16l8.2 4.75M16 16l-8.2 4.75" stroke="#3fd19f" stroke-width="1.4" stroke-linecap="round"/></svg>';
const GHI = '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0a8 8 0 0 0-2.53 15.59c.4.07.55-.17.55-.38v-1.34c-2.23.48-2.7-1.07-2.7-1.07-.36-.92-.89-1.17-.89-1.17-.73-.5.06-.49.06-.49.8.06 1.23.83 1.23.83.71 1.22 1.87.87 2.33.66.07-.52.28-.87.5-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.28.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.2c0 .21.15.46.55.38A8 8 0 0 0 8 0z"/></svg>';

const head = ({ title, desc, path, type = 'website', extra = '' }) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<script>try{var t=localStorage.getItem('theme');if(t==='light'||t==='dark')document.documentElement.setAttribute('data-theme',t)}catch(e){}</script>
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${SITE}${path}">
<meta name="color-scheme" content="dark light">
<meta name="theme-color" content="#0a110f" media="(prefers-color-scheme: dark)">
<meta name="theme-color" content="#f3f6f4" media="(prefers-color-scheme: light)">
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="Shayan Mousavi">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:image" content="${SITE}/assets/portrait-560.jpg">
<meta property="og:image:alt" content="Portrait of Shayan Mousavi">
<meta name="twitter:card" content="summary">
<meta name="twitter:creator" content="@ShayanMousavi9">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
${FONTS}
<link rel="stylesheet" href="/assets/site.css">
<script src="/assets/site.js" defer></script>${extra}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>

<header class="site-head">
  <div class="wrap">
    <a class="mark" href="/" aria-label="Shayan Mousavi, home">${MARK}Shayan Mousavi</a>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="Open menu">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 8h16M4 16h16"/></svg>
    </button>
    <nav class="nav" id="site-nav" aria-label="Main">
      <a href="/#work">Work</a>
      <a href="/harnesses/"${cur(path, '/harnesses/')}>Harnesses</a>
      <a href="/open-source/"${cur(path, '/open-source/')}>Open source</a>
      <a href="/writing/"${cur(path, '/writing/')}>Writing</a>
      <a href="/study/"${cur(path, '/study/')}>Study notes</a>
      <a href="/about/"${cur(path, '/about/')}>About</a>
      <a class="nav-cta" href="/#contact">Contact</a>
      <div class="theme-switch" role="group" aria-label="Colour theme">
        <button type="button" data-theme-set="system" aria-pressed="true" aria-label="Match system theme" title="Match system"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg></button>
        <button type="button" data-theme-set="light" aria-pressed="false" aria-label="Light theme" title="Light"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg></button>
        <button type="button" data-theme-set="dark" aria-pressed="false" aria-label="Dark theme" title="Dark"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg></button>
      </div>
    </nav>
  </div>
</header>
`;
const foot = `
<footer class="site-foot">
  <div class="wrap">
    <p>&copy; 2026 Shayan Mousavi, Toronto</p>
    <ul>
      <li><a href="/open-source/">Open source</a></li>
      <li><a href="/writing/">Writing</a></li>
      <li><a href="/study/">Study notes</a></li>
      <li><a href="/about/">About</a></li>
      <li><a href="${GH}">GitHub</a></li>
      <li><a href="${LI}">LinkedIn</a></li>
      <li><a href="${X}">X</a></li>
    </ul>
  </div>
</footer>
</body>
</html>
`;
const tags = (list) => `<ul class="tags">${list.map((t) => (Array.isArray(t) ? `<li class="${t[1]}">${t[0]}</li>` : `<li>${t}</li>`)).join('')}</ul>`;
const repo = ({ name, display, kind, desc, t = [], featured = false }) => `
          <a class="repo${featured ? ' featured' : ''}" href="${GH}/${name}">
            <span class="repo-kind">${kind}</span>
            <span class="repo-name">${GHI}<span>${display || name.replace(/_/g, "_<wbr>")}</span></span>
            <p>${desc}</p>
            ${tags(t)}
          </a>`;

const REPOS = {
  ablation: { name: 'ai-agent-context-ablation', display: 'ai-<wbr>agent-<wbr>context-<wbr>ablation', kind: 'Harness experiment', desc: 'A benchmark for harness choices: the same codebase with no docs, accurate docs, stale docs, or rules written as tests, with and without a code knowledge graph. 80 headless Claude Code sessions, hidden tests, every log published.', t: [['Claude Code', 'bio'], 'Evals', 'Harness engineering', 'Python'] },
  cloudarchriskmap: { name: 'cloud-arch-riskmap', kind: 'Web tool, source code', desc: 'Source for Cloud Arch Riskmap: a static, single-file app with the lens data, scoping lists and compound risk rules, and the checks that keep them in step with AWS&rsquo;s lens files.', t: [['AWS Well-Architected', 'bio'], 'Static site', 'Python build'] },
  scrumscribe: { name: 'scrumscribe', kind: 'Claude Code harness', desc: 'A human-in-the-loop harness that turns Product Owner conversations into scoped, testable Jira tickets. Skills, tool permissions and an approval gate: nothing is written until a person signs off.', t: [['Claude Code', 'bio'], 'Agent skills', 'Human in the loop', 'Python'] },
  EELSpecNet: { name: 'EELSpecNet', kind: 'Research code', desc: 'Deep learning for electron energy-loss spectroscopy: alignment-invariant, pixel-wise deconvolution and hyperspectral reconstruction.', t: [['Spectroscopy', 'mat'], 'CNN', 'TensorFlow'] },
  AutoMatOOr: { name: 'AutoMatOOr', kind: 'Self-driving lab orchestrator', desc: 'Automated Materials Optimization Orchestrator: an agentic loop that designs, runs and analyses experiments on lab hardware.', t: [['Materials', 'mat'], 'Agents', 'Lab automation'] },
  HITL: { name: 'HITL_Adaptive_Active_Learning_Lithium', kind: 'Research code', desc: 'Human-AI adaptive active learning for continuous lithium carbonate crystallization, with impurity tolerance far beyond current standards.', t: [['Active learning', 'mat'], 'Bayesian ML'] },
  HTE: { name: 'AI-enabled-HTE-Li-Production', kind: 'Research code', desc: 'Active learning over high-throughput experiments for battery-grade lithium carbonate production with integrated CO&#8322; capture.', t: [['Active learning', 'mat'], 'High-throughput'] },
  SPDFEM: { name: 'SPDFEM', kind: 'Scientific computing', desc: 'Simulation of photonic devices with the finite element method: dynamic electromagnetic fields computed and visualised in 3D.', t: ['FEM', 'Photonics', 'Python'] },
  KnowledgeAtlas: { name: 'KnowledgeAtlas', kind: 'Literature tooling', desc: 'Navigating research literature as a connected map of concepts and papers.', t: [['Knowledge graphs', 'bio'], 'Python'] },
  GCMAC: { name: 'GCMAC-2025-AC-Workshop', kind: 'Workshop', desc: 'Hands-on materials for an accelerated-discovery workshop at GCMAC 2025.', t: ['Teaching', 'Jupyter'] },
  gitws: { name: 'git_software_dev_workshop', kind: 'Workshop', desc: 'Version control and everyday software practice, taught to scientists.', t: ['Teaching'] },
  neurips: { name: 'NeurIPS2024AITrends', kind: 'Field notes', desc: 'Topic analysis of the NeurIPS 2024 programme: which research directions grew and which faded.', t: ['Topic modelling', 'Jupyter'] },
  accel: { name: 'AccelerateConference2025Trends', kind: 'Field notes', desc: 'The same analysis for the Accelerate 2025 self-driving-labs conference.', t: ['Self-driving labs'] },
};

/* Publications, from Google Scholar (sorted by date). Preprints and conference abstracts that
   duplicate a journal paper are left out. first: first author. group: about-page section. */
const SCHOLAR = 'https://scholar.google.com/citations?hl=en&user=d7HOq3YAAAAJ&view_op=list_works&sortby=pubdate';
const PAPERS = [
  { t: 'Switching speed limits in electrically driven VO&#8322; structural Mott&ndash;Peierls transition', v: 'Nature Communications', y: 2026, u: 'https://www.nature.com/articles/s41467-026-69904-0', g: 'micro', home: true },
  { t: 'Human-AI synergy in adaptive active learning for continuous lithium carbonate crystallization optimization', v: 'Digital Discovery', y: 2025, u: 'https://pubs.rsc.org/dd/article-abstract/4/11/3078/889135', first: true, g: 'ai', home: true },
  { t: 'Semantically-linked ontological knowledge extraction graph (SokeGraph) for domain-specific knowledge discovery in scientific literature', v: 'ChemRxiv preprint', y: 2025, u: 'https://chemrxiv.org/doi/abs/10.26434/chemrxiv-2025-4pk4w', g: 'ai', home: true },
  { t: 'Accelerating green hydrogen research: an AI-driven framework for knowledge discovery and benchmarking in PEM water electrolysis', v: 'ECS Meeting Abstracts', y: 2025, u: 'https://iopscience.iop.org/article/10.1149/MA2025-01381848mtgabs/meta', g: 'ai' },
  { t: 'Artificial intelligence-enabled optimization of battery-grade lithium carbonate production', v: 'Digital Discovery', y: 2024, u: 'https://pubs.rsc.org/dd/article-abstract/3/11/2320/846099', first: true, g: 'ai', home: true },
  { t: 'Harnessing artificial intelligence and computational methods for advanced spectroscopy analysis: tackling spectral complexity', v: 'PhD thesis, McMaster University', y: 2024, u: SCHOLAR, first: true, g: 'spec' },
  { t: 'Imaging photon-induced near-field distributions of a plasmonic, self-assembled vesicle by a laser-integrated electron microscope', v: 'Nano Letters', y: 2023, u: 'https://pubs.acs.org/doi/abs/10.1021/acs.nanolett.2c05096', g: 'micro', home: true },
  { t: 'Alignment-invariant signal reality reconstruction in hyperspectral imaging using a deep convolutional neural network architecture', v: 'Scientific Reports', y: 2022, u: 'https://www.nature.com/articles/s41598-022-22264-3', first: true, g: 'spec', home: true },
  { t: 'Advances in ultrahigh-energy resolution EELS: phonons, infrared plasmons and strongly coupled modes', v: 'Microscopy', y: 2022, u: 'https://academic.oup.com/jmicro/article-abstract/71/Supplement_1/i174/6530480', g: 'micro' },
  { t: 'Hot hole direct photoelectrochemistry of Au NPs: interband versus intraband hot carriers', v: 'Electrochimica Acta', y: 2022, u: 'https://www.sciencedirect.com/science/article/pii/S0013468621020296', g: 'micro' },
  { t: 'Self-constructed multiple plasmonic hotspots on an individual fractal to amplify broadband hot electron generation', v: 'ACS Nano', y: 2021, u: 'https://pubs.acs.org/doi/abs/10.1021/acsnano.1c03218', g: 'micro' },
  { t: 'EELSpecNet: deep convolutional neural network solution for electron energy loss spectroscopy deconvolution', v: 'Microscopy and Microanalysis', y: 2021, u: 'https://search.proquest.com/openview/f1c4f762c5c7cfc5e0759e1f9f5893a9/1?pq-origsite=gscholar&cbl=33692', first: true, g: 'spec' },
  { t: 'Electron energy-loss spectroscopy of surface plasmon activity in wrinkled gold structures', v: 'The Journal of Chemical Physics', y: 2020, u: 'https://pubs.aip.org/aip/jcp/article/153/22/224703/973999', first: true, g: 'micro' },
];
const pubItem = (p) => `
            <li><a href="${p.u}"><b>${p.t}</b></a><span><em>${p.v}</em>, ${p.y}${p.first ? '<i class="first">First author</i>' : ''}</span></li>`;
const PUBS = `
          <ul class="pubs">${PAPERS.filter((p) => p.home).map(pubItem).join('')}
          </ul>
          <p class="more"><a class="link" href="${SCHOLAR}">All publications on Google Scholar</a></p>`;
const PUB_GROUPS = [
  ['ai', 'AI for accelerated discovery', 'Active learning, knowledge graphs and literature mining for materials and energy.'],
  ['spec', 'AI for spectroscopy and imaging', 'Deep learning that separates real signal from measurement artefacts.'],
  ['micro', 'Electron microscopy and nanoscience', 'Plasmonics, phase transitions and hot carriers, mostly with microscopy collaborators.'],
];
const PUBS_ALL = PUB_GROUPS.map(([g, title, desc]) => `
    <section class="group" aria-labelledby="pubs-${g}">
      <div class="group-head">
        <div><h2 class="h3" id="pubs-${g}">${title}</h2><p>${desc}</p></div>
        <ul class="pubs">${PAPERS.filter((p) => p.g === g).map(pubItem).join('')}
        </ul>
      </div>
    </section>`).join('');

const TIMELINE = `
          <ul class="timeline">
            <li><b>Sanofi</b><span>Senior Data and AI Engineer, tech lead, R&amp;D AI products</span><em>2025 to now, Toronto</em></li>
            <li><b>National Research Council Canada</b><span>Program Technical Lead in AI; Research Officer, AI/ML for accelerated discovery</span><em>2024 to 2025</em></li>
            <li><b>Natural Resources Canada</b><span>AI Researcher, Bayesian ML and human-in-the-loop systems</span><em>2022 to 2024</em></li>
            <li><b>Canadian Light Source</b><span>Visiting researcher, ML for synchrotron hyperspectral imaging</span><em>2021 to 2022</em></li>
            <li><b>McMaster University</b><span>PhD, applied AI in computational materials science; MSc, materials engineering</span><em>2017 to 2022</em></li>
            <li><b>Sharif University of Technology</b><span>BSc, materials science, secondary stream in theoretical mathematics</span></li>
          </ul>`;

/* ---------------- Harness data ----------------
   To add a harness: add an entry to HARNESSES. status is "open" (link required), "internal"
   (built at work, described in general terms) or "building" (in progress, public soon). */

const STAGES = [
  { id: 'product', name: 'Product and scrum', sub: 'Backlog, tickets, acceptance criteria' },
  { id: 'arch', name: 'Architecture', sub: 'Decision records, design review' },
  { id: 'infra', name: 'Infrastructure', sub: 'Terraform, cloud foundations' },
  { id: 'build', name: 'GenAI development', sub: 'Retrieval, agents, evals for science' },
  { id: 'deploy', name: 'Deployment', sub: 'CI/CD, containers, release' },
  { id: 'prod', name: 'Production', sub: 'Observability, GxP evidence' },
];
const STATUS = { open: 'Open source', internal: 'Internal', building: 'Building' };

const HARNESSES = [
  { name: 'ScrumScribe', stage: 'product', status: 'open', type: 'Claude Code plugin', link: `${GH}/scrumscribe`, desc: 'Turns Product Owner conversations into scoped, testable Jira tickets. Skills hold the team&rsquo;s ticket conventions; nothing reaches Jira until the Product Owner approves the draft.', flow: ['Conversation', 'Draft tickets', 'PO approves', 'Jira'] },
  { name: 'Architecture decision harness', stage: 'arch', status: 'internal', type: 'Skills and subagents', desc: 'Turns scientific product requirements into draft architecture decision records, with options and trade-offs laid out for an architect to accept or revise.', flow: ['Requirements', 'Options', 'ADR draft', 'Architect review'] },
  { name: 'Infrastructure-as-code harness', stage: 'infra', status: 'internal', type: 'Skills and hooks', desc: 'Proposes Terraform changes that follow the organisation&rsquo;s modules and policies, runs plan and policy checks, and stops for a person before anything is applied.', flow: ['Change request', 'terraform plan', 'Policy check', 'Human applies'] },
  { name: 'Scientific GenAI scaffolding', stage: 'build', status: 'internal', type: 'Skills and templates', desc: 'Encodes how the team builds retrieval and agent services for science: service layout, grounding checks and an evaluation suite in place before the first feature.', flow: ['Spec', 'Scaffold', 'Eval suite', 'Code review'] },
  { name: 'Delivery pipeline harness', stage: 'deploy', status: 'internal', type: 'Skills and hooks', desc: 'Generates and reviews CI/CD pipelines, container builds and tests, so a data science feature ships through the same gates as any other service.', flow: ['Feature', 'Pipeline', 'Tests', 'Release gate'] },
  { name: 'Production readiness loop', stage: 'prod', status: 'internal', type: 'Agent loop', desc: 'Checks a release against observability and GxP expectations: traces, drift and cost monitors, test evidence and human-in-the-loop fallbacks, collected into one evidence pack.', flow: ['Release', 'Readiness checks', 'Evidence pack', 'QA sign-off'] },
];

const stageName = (id) => STAGES.find((s) => s.id === id).name;
const stageIndex = (id) => STAGES.findIndex((s) => s.id === id) + 1;

const LIFECYCLE = `<ol class="lifecycle" aria-label="Product lifecycle stages my harnesses cover">${STAGES.map((s) => {
  const n = HARNESSES.filter((h) => h.stage === s.id);
  return `<li><b>${s.name}</b><span>${[n.some((h) => h.status === 'open') && 'Open source', n.some((h) => h.status === 'internal') && 'Internal'].filter(Boolean).join(' and ').replace(' and Internal', ' and internal')}</span></li>`;
}).join('')}</ol>`;

const hcard = (h) => `
          <article class="hcard" data-stage="${h.stage}" data-status="${h.status}">
            <div class="hcard-top"><span class="stage-pill">${stageIndex(h.stage)}. ${stageName(h.stage)}</span><span class="badge badge-${h.status}">${STATUS[h.status]}</span></div>
            <h3 class="h3">${h.link ? `<a href="${h.link}">${h.name}</a>` : h.name}</h3>
            <span class="hcard-type">${h.type}</span>
            <p>${h.desc}</p>
            <ol class="flow" aria-label="Loop">${h.flow.map((f) => `<li><span>${f}</span></li>`).join('')}</ol>
          </article>`;

/* ---------------- Home ---------------- */

const LOOP = hero();


/* Each case: results is a list of [text, 'bio' | 'mat'], links a list of [url, label],
   methods and stack are tag lists (methods are tinted by the case's accent). */
const caseHtml = ({ id, org, role, when, title, body, results, links = [], accent = 'bio', methods, stack }) => `
        <article class="case" id="${id}">
          <div class="case-when"><b>${org}</b>${role}<br>${when}</div>
          <div><h3>${title}</h3>${body.map((p) => `<p>${p}</p>`).join('')}</div>
          <div class="case-out">
            ${results.map(([r, k]) => `<div class="result${k === 'mat' ? ' mat' : ''}">${r}</div>`).join('\n            ')}
            ${links.map(([u, l]) => `<a class="link" href="${u}">${l}</a>`).join('\n            ')}
          </div>
          <div class="case-tags">
            <div><span class="tag-h">Methods</span>${tags(methods.map((m) => [m, accent]))}</div>
            <div><span class="tag-h">Stack and domain</span>${tags(stack)}</div>
          </div>
        </article>`;

const CASES = [
  {
    id: 'case-sanofi', org: 'Sanofi', role: 'Senior Data and AI Engineer, tech lead', when: '2025 to now', accent: 'bio',
    title: 'A multi-agent platform for scientific data',
    body: [
      'I lead a team of three GenAI engineers building an orchestrator-and-specialist platform for bulk ingestion and analysis of scientific data, on Amazon Bedrock and Bedrock AgentCore. Hybrid retrieval, graph databases and domain ontologies do the semantic triage.',
      'An observability stack tracks drift, token cost and latency, and human-in-the-loop fallbacks are designed in for both GxP and non-GxP use. I also moved an active-learning discovery platform from experimental models into a product with real APIs and routing, and I advise the wider product portfolio through architecture decision records.',
    ],
    results: [['Deployed in pharma R&amp;D, in GxP and non-GxP settings', 'bio']],
    methods: ['Multi-agent orchestration', 'Agentic RAG', 'Hybrid search', 'Knowledge graphs', 'Domain ontologies', 'LLM observability', 'Human in the loop', 'Active learning', 'GxP and non-GxP'],
    stack: ['Amazon Bedrock', 'Bedrock AgentCore', 'AWS', 'Terraform', 'Pinecone', 'OpenSearch', 'Graph databases', 'FastAPI', 'CI/CD', 'Containers', 'Architecture decision records'],
  },
  {
    id: 'case-nrc', org: 'National Research Council Canada', role: 'Program Technical Lead in AI; Lead Applied AI Scientist', when: '2024 to 2025', accent: 'mat',
    title: 'The Digital Fabric: AutoMatOOr, RE.Inform.ED and SokeGraph',
    body: [
      'I set the AI strategy for the Materials for Clean Fuels programme and architected the Digital Fabric, an ecosystem that connects autonomous AI systems to laboratory hardware across institutions.',
      'Inside it I was product owner and lead developer for two systems. AutoMatOOr is an agentic orchestrator that runs the design, make, test, analyze loop end to end. RE.Inform.ED is an agentic RAG system that reads scientific literature and returns structured knowledge, removing the human bottleneck in evidence review. I co-developed SokeGraph, which uses language models to build domain knowledge graphs so researchers can query by concept instead of keyword, and built Bayesian ML, active learning and NSGA-II workflows for battery material processes.',
    ],
    results: [['AI technical vision for a ~$60M national programme', 'mat'], ['SokeGraph: Best Invention of the Year, Clean Energy Innovation Excellence Awards 2025', 'bio']],
    links: [[`${GH}/AutoMatOOr`, 'AutoMatOOr on GitHub'], ['https://chemrxiv.org/doi/abs/10.26434/chemrxiv-2025-4pk4w', 'SokeGraph preprint']],
    methods: ['Self-driving labs', 'Agentic orchestration', 'Design, make, test, analyze', 'Agentic RAG', 'Knowledge graphs', 'Information extraction', 'Federated AI', 'Bayesian ML', 'Active learning', 'NSGA-II'],
    stack: ['LLMs', 'Lab hardware integration', 'Python', 'Clean fuels', 'Battery materials'],
  },
  {
    id: 'case-nrcan', org: 'Natural Resources Canada', role: 'AI Researcher, Bayesian ML', when: '2022 to 2024', accent: 'mat',
    title: 'Human-in-the-loop active learning for lithium',
    body: ['A Bayesian active learning workflow that folds expert feedback into the model, for mineral composition spaces too sparse to search by brute force. It showed a lithium process could tolerate impurities 20 times beyond current standards, and an active-learning redesign of a high-throughput refinement step is now in industrial use.'],
    results: [['+20% efficiency, now running in an industry partner&rsquo;s operations', 'mat'], ['Impurity tolerance 20 times beyond current standards', 'mat'], ['Two first-author papers in Digital Discovery, 2024 and 2025', 'mat']],
    links: [[`${GH}/HITL_Adaptive_Active_Learning_Lithium`, 'Active learning code'], [`${GH}/AI-enabled-HTE-Li-Production`, 'High-throughput code']],
    methods: ['Bayesian active learning', 'Bayesian optimisation', 'Human in the loop', 'High-throughput experimentation', 'Process optimisation'],
    stack: ['Python', 'Jupyter', 'Lithium carbonate', 'Battery materials', 'Mineral processing', 'CO&#8322; capture'],
  },
  {
    id: 'case-phd', org: 'McMaster, CCEM, Canadian Light Source', role: 'PhD and MSc research', when: '2017 to 2022', accent: 'mat',
    title: 'Deep learning for spectroscopy and imaging',
    body: ['EELSpecNet, a U-shaped convolutional network for pixel-wise deconvolution of electron energy-loss spectra. Super-resolution of diffraction-limited hyperspectral images at a synchrotron infrared beamline. A Bayesian MCMC tool that tracks peak evolution in in-situ X-ray diffraction in real time. And SPDFEM, a finite element calculator for 3D electromagnetic fields.'],
    results: [['EELSpecNet: introduced in Microscopy and Microanalysis (2021), evaluated in Scientific Reports (2022)', 'mat']],
    links: [[`${GH}/EELSpecNet`, 'EELSpecNet on GitHub'], [`${GH}/SPDFEM`, 'SPDFEM on GitHub']],
    methods: ['Computer vision', 'Deep learning', 'U-shaped CNN', 'Spectral deconvolution', 'Super-resolution', 'Hyperspectral imaging', 'Bayesian MCMC', 'Probabilistic ML', 'Finite element method'],
    stack: ['TensorFlow', 'Python', 'Quasar', 'Electron microscopy', 'EELS', 'Synchrotron infrared', 'In-situ XRD'],
  },
];


const personLd = `
<script type="application/ld+json">
{"@context":"https://schema.org","@type":"Person","name":"Shayan Mousavi","honorificSuffix":"PhD","url":"${SITE}/","jobTitle":"Senior AI Engineer","worksFor":{"@type":"Organization","name":"Sanofi"},"alumniOf":[{"@type":"CollegeOrUniversity","name":"McMaster University"},{"@type":"CollegeOrUniversity","name":"Sharif University of Technology"}],"knowsAbout":["AI for scientific discovery","Agentic AI","Active learning","Bayesian optimisation","Drug discovery","Materials discovery","Self-driving laboratories"],"address":{"@type":"PostalAddress","addressLocality":"Toronto","addressCountry":"CA"},"sameAs":["${GH}","${LI}","${X}","https://scholar.google.com/citations?user=d7HOq3YAAAAJ"]}
</script>`;

fs.writeFileSync(`${R}/index.html`, head({
  title: 'Shayan Mousavi: AI for accelerated scientific discovery',
  desc: 'Shayan Mousavi, PhD, builds AI agents and machine learning systems for drug and materials discovery, and gets them into production. Senior AI Engineer and tech lead at Sanofi R&D.',
  path: '/', extra: personLd
}) + `
<main id="main">

  <section class="hero" aria-labelledby="hero-title">
    <div class="wrap hero-grid">
      <div data-enter>
        <div class="hero-who">
          <img class="avatar" src="/assets/portrait-160.jpg" width="160" height="160" alt="Shayan Mousavi">
          <div><b>Shayan Mousavi, PhD</b><span>Senior AI Engineer and tech lead at Sanofi R&amp;D, Toronto</span></div>
        </div>
        <h1 class="display" id="hero-title">Agentic AI for accelerated scientific discovery.</h1>
        <p class="lead">I build AI agents, machine learning systems and products for drug and materials discovery, and I make them hold up outside the notebook. A PhD in applied AI for materials science, then AI research at NRCan optimizing materials refinement plants, autonomous labs at the National Research Council, and now AI and agentic platforms in pharma R&amp;D.</p>
        <div class="actions">
          <a class="btn btn-primary" href="#work">See selected work</a>
          <a class="btn btn-ghost" href="/harnesses/">Explore my harnesses</a>
        </div>
        <ul class="hero-proof">
          <li><b>Best Invention 2025</b>, Clean Energy Innovation Awards</li>
          <li><b>+20% efficiency</b>, lithium refining now in industry</li>
          <li><b>~$60M programme</b>, AI technical vision at the NRC</li>
          <li><b>In production</b> at Sanofi, GxP and non-GxP</li>
        </ul>
      </div>
${LOOP}
    </div>
  </section>

${capabilitiesSection(tags)}

  <section id="work" aria-labelledby="work-title">
    <div class="wrap">
      <div class="sec-head">
        <h2 class="h2" id="work-title">Selected work</h2>
        <div class="body"><p>Four chapters, most recent first: from electron microscopes and synchrotron beamlines to self-driving labs and pharma R&amp;D.</p></div>
      </div>
      <div class="cases">${CASES.map(caseHtml).join('')}
      </div>
    </div>
  </section>

  <section id="harnesses" class="band-dark" aria-labelledby="harness-title">
    <div class="wrap">
      <div class="sec-head">
        <h2 class="h2" id="harness-title">Harnesses and loop engineering</h2>
        <div class="body"><p>At Sanofi I build cross-product harnesses that put agents to work across the whole lifecycle of life sciences tools, from the backlog to production, where there is little room for mistakes. Each one is written once and reused across products and teams. The ones I can share are open source.</p></div>
      </div>
      <div class="agent-demo">
        <div class="term" data-term aria-label="A ScrumScribe session in Claude Code">
          <div class="term-bar"><i></i><i></i><i></i><span>Claude Code: scrumscribe</span></div>
          <div class="term-body">
            <p class="t-cmd" data-line><span class="t-prompt">&gt;</span> /scrumscribe:po Finance wants to export invoices without asking engineering</p>
            <p data-line><span class="t-ok">&#10003;</span> <b>Discover</b> read Jira, Confluence and the repo, every fact source-linked <span class="t-file">context.md</span></p>
            <p data-line><span class="t-ok">&#10003;</span> <b>Gap check</b> question bank marked Known, Inferred or Missing <span class="t-file">gaps.md</span></p>
            <p data-line><span class="t-ok">&#10003;</span> <b>Ask</b> at most five questions per round, multiple choice <span class="t-file">answers.md</span></p>
            <p data-line><span class="t-ok">&#10003;</span> <b>Draft</b> lean stories, test and eval tickets, red-team review <span class="t-file">draft/</span></p>
            <p data-line><span class="t-ok">&#10003;</span> <b>Approval 1</b> Product Owner approved the package</p>
            <p data-line><span class="t-wait">&#9679;</span> <b>Approval 2</b> waiting for the Scrum Master</p>
            <p class="t-hook" data-line><span class="t-gate">hook</span> creating a Jira issue changes data. Ask a human first. <span class="t-cursor" aria-hidden="true"></span></p>
          </div>
        </div>
        <div class="agent-facts">
          <span class="repo-kind">Open source: ScrumScribe</span>
          <h3 class="agent-h">A Product Owner talks. The harness writes the backlog, with approvals.</h3>
          <ul>
            <li>Six read-only helper agents draft; only the orchestrator can write.</li>
            <li>Nothing is posted until two people approve it.</li>
            <li>A hook asks a human before any tool that can change Jira or Confluence.</li>
            <li>Built on open Agent Skills, so it runs in Claude Code, Cursor and Codex.</li>
          </ul>
          <div class="actions">
            <a class="btn btn-light" href="${GH}/scrumscribe">View on GitHub</a>
            <a class="btn btn-ghost-dark" href="/harnesses/">Open the harness dashboard</a>
          </div>
        </div>
      </div>
      ${LIFECYCLE}
    </div>
  </section>

  <section id="tools" aria-labelledby="tools-title">
    <div class="wrap">
      <div class="sec-head">
        <h2 class="h2" id="tools-title">Tools</h2>
        <div class="body"><p>Free tools that run in your browser. No sign-up, and nothing you enter leaves your device.</p></div>
      </div>
      <div class="repos">
          <a class="repo featured" href="/cloud-arch-riskmap/">
            <span class="repo-kind">Web tool &middot; open the app</span>
            <span class="repo-name"><span>Cloud Arch Riskmap</span></span>
            <p>A quick, rule-of-thumb risk check for cloud architectures. Pick your workload, answer the AWS Well-Architected lens questions that apply, and see the risks, the compound risks where gaps line up across domains (for example life sciences plus GenAI agents), and a fix roadmap. Unofficial, free, and nothing leaves your browser.</p>
            ${tags([['Cloud architecture', 'bio'], 'GenAI and agents', 'Life sciences and GxP', 'Runs in your browser'])}
          </a>${repo(REPOS.cloudarchriskmap)}
      </div>
    </div>
  </section>

  <section id="open-source" aria-labelledby="oss-title">
    <div class="wrap">
      <div class="sec-head">
        <h2 class="h2" id="oss-title">Research code</h2>
        <div class="body"><p>The code behind my papers and lab systems, published so others can run it.</p></div>
      </div>
      <div class="repos">${repo(REPOS.EELSpecNet)}${repo(REPOS.AutoMatOOr)}${repo(REPOS.HITL)}
      </div>
      <p class="more"><a class="link" href="/open-source/">All repositories, grouped by theme</a></p>
    </div>
  </section>

  <section aria-labelledby="writing-title">
    <div class="wrap">
      <div class="sec-head">
        <h2 class="h2" id="writing-title">Writing</h2>
        <div class="body"><p>Notes on AI for science, read through the gap between what a result claims and what it measured. Each one also goes out on <a class="link" href="${LI}">LinkedIn</a>.</p></div>
      </div>
      <div class="posts">
        <a class="post" href="/writing/stale-docs-coding-agents/">
          <time datetime="2026-11-30">30 Nov 2026</time>
          <div><h3>Stale docs make coding agents worse. Accurate docs mostly make them more expensive.</h3><p>80 Claude Code sessions on four versions of one codebase. Accurate docs bought nothing, stale docs cost 40 points of success rate, and rules written as tests did the job for less.</p></div>
          <span class="post-meta">11 min read</span>
        </a>
        <a class="post" href="/writing/openai-protein-design/">
          <time datetime="2026-11-27">27 Nov 2026</time>
          <div><h3>What OpenAI&rsquo;s protein design results actually show</h3><p>A general-purpose model beat specialised tools at docking and lost badly at folding. The gap between those two numbers says more than either headline.</p></div>
          <span class="post-meta">7 min read</span>
        </a>
      </div>
    </div>
  </section>

  <section aria-labelledby="research-title">
    <div class="wrap">
      <div class="sec-head">
        <h2 class="h2" id="research-title">Research and career</h2>
        <div class="body"><p>Trained as a materials scientist, then spent nearly a decade teaching machines to read the instruments. The full story is on the <a class="link" href="/about/">about page</a>.</p></div>
      </div>
      <div class="split">
        <div><h3 class="list-h">Selected publications</h3>${PUBS}
        </div>
        <div><h3 class="list-h">Career</h3>${TIMELINE}
        </div>
      </div>
    </div>
  </section>

  <section id="contact" aria-labelledby="contact-title">
    <div class="wrap contact">
      <div>
        <h2 class="h2" id="contact-title">Working on AI for discovery?</h2>
        <p class="lead">I am glad to compare notes on agents for science, active learning, and getting models out of the notebook and into the lab. LinkedIn is the fastest way to reach me.</p>
      </div>
      <ul class="contact-list">
        <li><a href="${LI}">LinkedIn <span>shayan-mousavi-ai</span></a></li>
        <li><a href="${GH}">GitHub <span>shmouses</span></a></li>
        <li><a href="${SCHOLAR}">Google Scholar <span>Publications</span></a></li>
        <li><a href="${X}">X <span>@ShayanMousavi9</span></a></li>
      </ul>
    </div>
  </section>

</main>
` + foot);

/* ---------------- Harness dashboard ---------------- */

const counts = (id) => {
  const hs = HARNESSES.filter((h) => h.stage === id);
  return { n: hs.length, open: hs.filter((h) => h.status === 'open').length };
};

fs.writeFileSync(`${R}/harnesses/index.html`, head({
  title: 'Harnesses and loop engineering: Shayan Mousavi',
  desc: 'Agent harnesses and loop engineering for life sciences product development, from product and scrum through architecture, Terraform, GenAI development and deployment to production.',
  path: '/harnesses/'
}) + `
<main id="main">
  <div class="wrap page-body">
    <header class="page-head" data-enter>
      <h1 class="display">Harnesses and loop engineering</h1>
      <p class="lead">A model answers once; a harness makes it useful every day. I build cross-product, cross-platform harnesses that let agents work across the whole lifecycle of life sciences tools, so teams ship faster without giving up the controls that regulated science needs.</p>
      <p class="note">Internal harnesses are described in general terms; their code stays with my employer. Open-source ones link to GitHub.</p>
    </header>

    <section class="dash" data-filter-root aria-labelledby="board-title">
      <div class="dash-head">
        <h2 class="h3" id="board-title">Lifecycle coverage</h2>
        <div class="filters" role="group" aria-label="Filter by status">
          <button type="button" class="chip" data-filter-status="all" aria-pressed="true">All</button>
          <button type="button" class="chip" data-filter-status="open" aria-pressed="false">Open source</button>
          <button type="button" class="chip" data-filter-status="internal" aria-pressed="false">Internal</button>
        </div>
      </div>
      <ol class="board" role="list">${STAGES.map((s, i) => {
        const c = counts(s.id);
        return `
        <li><button type="button" class="stage" data-filter-stage="${s.id}" aria-pressed="false">
          <span class="stage-n">${i + 1}</span>
          <b>${s.name}</b>
          <span class="stage-sub">${s.sub}</span>
          <span class="stage-count">${c.n - c.open ? `<span><i class="dot dot-internal"></i> ${c.n - c.open} internal</span>` : ''}${c.open ? `<span><i class="dot dot-open"></i> ${c.open} open source</span>` : ''}</span>
        </button></li>`;
      }).join('')}
      </ol>
      <p class="dash-status" aria-live="polite"><span data-filter-count>${HARNESSES.length}</span> <span data-filter-noun>harnesses</span> shown. <button type="button" class="reset" data-filter-reset hidden>Show all</button></p>
      <div class="hcards">${HARNESSES.map(hcard).join('')}
      </div>
    </section>

    <section class="group" aria-labelledby="anatomy-title">
      <div class="group-head">
        <div><h2 class="h3" id="anatomy-title">Anatomy of a loop</h2><p>The same six parts in every harness I build. Each run feeds the next one through the trace.</p></div>
        <ol class="anatomy">
          <li><b>Context</b><span>What the agent reads: the repository, tickets, ontologies, past decisions.</span></li>
          <li><b>Skills</b><span>The team&rsquo;s conventions written as reusable instructions, versioned like code.</span></li>
          <li><b>Tools and permissions</b><span>Least privilege for each stage. Reading is free; writing needs a reason.</span></li>
          <li><b>Verification</b><span>Tests, plans, policy checks and evals run automatically on every proposal.</span></li>
          <li><b>Human gate</b><span>A person approves at the point of no return: merge, apply, release, submit.</span></li>
          <li><b>Trace</b><span>Every run logged, so an auditor can replay it and the next run can learn from it.</span></li>
        </ol>
      </div>
    </section>

    <section class="group" aria-labelledby="rules-title">
      <div class="group-head">
        <div><h2 class="h3" id="rules-title">Rules for agents where mistakes are expensive</h2><p>Scientific and regulated products leave little room for error. These hold across every harness.</p></div>
        <ul class="rules">
          <li><b>The agent proposes; a person commits.</b>Nothing irreversible happens without an explicit approval.</li>
          <li><b>Scope tools to the stage.</b>A backlog harness cannot touch infrastructure, and an infrastructure harness cannot release.</li>
          <li><b>Evaluate before trusting.</b>Each harness ships with checks that fail loudly, and they run on every change.</li>
          <li><b>Write once, reuse everywhere.</b>Harnesses are shared across products and agent platforms, so a fix lands for every team at once.</li>
        </ul>
      </div>
    </section>

    <section class="group" aria-labelledby="evidence-title">
      <div class="group-head">
        <div><h2 class="h3" id="evidence-title">Testing the rules: docs vs checks</h2><p>Does documentation make agents better, or do checks? I ran 80 Claude Code sessions on four versions of one codebase to find out. All of it is open: code, tasks, hidden tests and every session log.</p></div>
        <div>
          <dl class="readout" style="margin-top:0">
            <div><dt>No docs at all</dt><dd>100%<span class="vs">tasks solved, $0.19 per task</span></dd></div>
            <div><dt>Accurate docs and CLAUDE.md</dt><dd>100%<span class="vs">same result, 39% more cost</span></dd></div>
            <div class="lo"><dt>The same docs, partly stale</dt><dd>60%<span class="vs">agents followed the wrong advice</span></dd></div>
            <div><dt>Rules written as failing tests</dt><dd>100%<span class="vs">17% more cost, nothing to go stale</span></dd></div>
          </dl>
          <div class="actions"><a class="btn btn-primary" href="/writing/stale-docs-coding-agents/">Read the write-up</a><a class="btn btn-ghost" href="https://github.com/shmouses/ai-agent-context-ablation">Code and data on GitHub</a></div>
        </div>
      </div>
    </section>

    <section class="group" aria-labelledby="follow-title">
      <div class="group-head">
        <div><h2 class="h3" id="follow-title">New harnesses</h2><p>I publish the ones I can, and write up what I learn building them.</p></div>
        <div class="actions"><a class="btn btn-primary" href="${GH}">Follow on GitHub</a><a class="btn btn-ghost" href="/writing/">Read the writing</a></div>
      </div>
    </section>
  </div>
</main>
` + foot);

/* ---------------- Open source ---------------- */

const group = (id, title, desc, items) => `
    <section class="group" aria-labelledby="${id}">
      <div class="group-head">
        <div><h2 class="h3" id="${id}">${title}</h2><p>${desc}</p></div>
        <div class="repos">${items.map((k) => repo(REPOS[k])).join('')}
        </div>
      </div>
    </section>`;

fs.writeFileSync(`${R}/open-source/index.html`, head({
  title: 'Open source: Shayan Mousavi',
  desc: 'Agent harnesses, self-driving lab tooling, active learning and spectroscopy research code by Shayan Mousavi.',
  path: '/open-source/'
}) + `
<main id="main">
  <div class="wrap page-body">
    <header class="page-head" data-enter>
      <h1 class="display">Open source</h1>
      <p class="lead">Harnesses for agentic work come first, because that is where I am building now. Below them is the research code behind my papers, and material from workshops I have taught.</p>
      <div class="actions page-actions"><a class="btn btn-ghost" href="${GH}">Follow on GitHub</a></div>
    </header>
${group('g-harness', 'Agent harnesses', 'Reusable rigs for putting agents to work on a team&rsquo;s own material, with the review gates that make the output usable.', ['scrumscribe', 'ablation'])}
${group('g-tools', 'Tools you can use in your browser', 'Free, static tools with no sign-up. <a class="link" href="/cloud-arch-riskmap/">Open Cloud Arch Riskmap</a>, a quick risk check for cloud architectures built on AWS Well-Architected lens questions.', ['cloudarchriskmap'])}
${group('g-agents', 'Agents and retrieval for science', 'Orchestrators for automated labs, and tools for reading the literature at scale.', ['AutoMatOOr', 'KnowledgeAtlas'])}
${group('g-al', 'Active learning and optimisation', 'Bayesian methods for experimental spaces too sparse or too expensive to search by brute force.', ['HITL', 'HTE'])}
${group('g-vision', 'Spectroscopy and scientific computing', 'From the PhD: separating real signal from the artefacts of how it was measured.', ['EELSpecNet', 'SPDFEM'])}
${group('g-teach', 'Teaching and field notes', 'Workshops for scientists, and conference programmes read as data.', ['GCMAC', 'gitws', 'neurips', 'accel'])}
  </div>
</main>
` + foot);

/* Old URL: keep it working. */
fs.writeFileSync(`${R}/work/index.html`, `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Moved: Shayan Mousavi</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="${SITE}/open-source/">
<meta http-equiv="refresh" content="0; url=/open-source/">
</head>
<body><p>This page moved to <a href="/open-source/">Open source</a>.</p></body>
</html>
`);

/* ---------------- Writing ---------------- */

fs.writeFileSync(`${R}/writing/index.html`, head({
  title: 'Writing: Shayan Mousavi',
  desc: 'Notes on AI for scientific discovery, agentic systems and benchmarks, read through the gap between what a result claims and what it measured.',
  path: '/writing/'
}) + `
<main id="main">
  <div class="wrap page-body">
    <header class="page-head" data-enter>
      <h1 class="display">Writing</h1>
      <p class="lead">Notes on what the field is shipping in AI for science, mostly read through the gap between what a result claims and what it measured.</p>
    </header>
    <div class="posts">
      <a class="post" href="/writing/stale-docs-coding-agents/">
        <time datetime="2026-11-30">30 Nov 2026</time>
        <div><h3>Stale docs make coding agents worse. Accurate docs mostly make them more expensive.</h3><p>80 Claude Code sessions on four versions of one codebase. Accurate docs bought nothing, stale docs cost 40 points of success rate, and rules written as tests did the job for less.</p></div>
        <span class="post-meta">11 min read</span>
      </a>
      <a class="post" href="/writing/openai-protein-design/">
        <time datetime="2026-11-27">27 Nov 2026</time>
        <div><h3>What OpenAI&rsquo;s protein design results actually show</h3><p>A general-purpose model beat specialised tools at docking and lost badly at folding. The gap between those two numbers says more than either headline.</p></div>
        <span class="post-meta">7 min read</span>
      </a>
    </div>
  </div>
</main>
` + foot);

/* Certificates and study notes: data in tools/study-data.mjs, pages in tools/study.mjs. */
const STUDY_PATHS = buildStudy({ R, SITE, head, foot });

/* Article: keep the body text exactly, rewrap it. */
const artPath = `${R}/writing/openai-protein-design/index.html`;
const old = fs.readFileSync(artPath, 'utf8');
const body = old.slice(old.indexOf('<article class="prose">') + '<article class="prose">'.length, old.indexOf('</article>'));
const artLd = `
<script type="application/ld+json">
{"@context":"https://schema.org","@type":"Article","headline":"What OpenAI’s protein design results actually show","datePublished":"2026-11-27","author":{"@type":"Person","name":"Shayan Mousavi","url":"${SITE}/"},"mainEntityOfPage":"${SITE}/writing/openai-protein-design/"}
</script>`;
fs.writeFileSync(artPath, head({
  title: 'What OpenAI&rsquo;s protein design results actually show: Shayan Mousavi',
  desc: 'OpenAI says GPT-6 models design proteins with general reasoning and code. The benchmarks are striking in both directions. What the report supports, what it doesn&rsquo;t, and what you can test yourself.',
  path: '/writing/openai-protein-design/', type: 'article', extra: artLd
}) + `
<main id="main">
  <div class="wrap">
    <header class="article-head" data-enter>
      <a class="back" href="/writing/"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3L5 8l5 5"/></svg>All writing</a>
      <h1>What OpenAI&rsquo;s protein design results actually show</h1>
      <p class="meta"><span>Shayan Mousavi</span><time datetime="2026-11-27">27 November 2026</time><span>7 min read</span></p>
    </header>
    <article class="prose">${body}</article>
  </div>
</main>
` + foot);

/* ---------------- About ---------------- */

fs.writeFileSync(`${R}/about/index.html`, head({
  title: 'About: Shayan Mousavi',
  desc: 'Shayan Mousavi, PhD: Senior AI Engineer and tech lead at Sanofi R&D. Previously AI program technical lead at the National Research Council Canada. PhD in applied AI for computational materials science, McMaster.',
  path: '/about/', extra: personLd
}) + `
<main id="main">
  <div class="wrap page-body">
    <header class="page-head" data-enter>
      <h1 class="display">About</h1>
      <p class="lead">I apply rigorous software architecture to the hardest problems in the physical and life sciences, and I measure whether it worked.</p>
    </header>

    <div class="about-grid">
      <div class="body">
        <h2>Now</h2>
        <p>I am a Senior Data and AI Engineer and tech lead for R&amp;D AI products at Sanofi in Toronto. I lead a team of three GenAI engineers taking multi-agent systems for scientific data from proof of concept into production, on Amazon Bedrock and Bedrock AgentCore, for both GxP and non-GxP use.</p>
        <p>The work covers three areas that usually need three different people. Agentic architecture and retrieval: orchestrator-and-specialist workflows and semantic literature intelligence, built on hybrid search, vector databases such as Pinecone and OpenSearch, and domain ontologies. Infrastructure: the AWS foundation in Terraform and the CI/CD pipelines that make large language models deployable and GxP-compliant. Governance and observability: grounding checks, drift detection, latency and token budgets, and end-to-end tracing that catches hallucinations before users do.</p>

        <h2>Autonomous research at the NRC</h2>
        <p>At the National Research Council Canada I was Program Technical Lead in AI, setting the AI strategy for the ~$60M Materials for Clean Fuels programme. I ideated and architected the Digital Fabric, an ecosystem connecting autonomous AI systems to laboratory hardware across institutions. As product owner and lead developer I built AutoMatOOr, an agentic orchestrator for the design, make, test, analyze loop, and RE.Inform.ED, an agentic RAG system for structured knowledge extraction. I co-developed SokeGraph, an LLM-based knowledge graph framework that won Best Invention of the Year at the 2025 Clean Energy Innovation Excellence Awards. I also built Bayesian ML, active learning and NSGA-II workflows for battery material processes in low-data settings.</p>

        <h2>Active learning at Natural Resources Canada</h2>
        <p>I built a human-in-the-loop Bayesian active learning workflow for unexplored mineral composition spaces. It showed a process could tolerate impurities 20 times beyond current standards, and an active-learning redesign raised the efficiency of a high-throughput lithium refinement process by 20%. That process now runs in an industry partner&rsquo;s operations.</p>

        <h2>Training</h2>
        <p>My PhD at McMaster University is in applied AI for computational materials science: computer vision, AI-driven discovery and design, and autonomy. At the Canadian Centre for Electron Microscopy I built EELSpecNet for spectral deconvolution, a Bayesian MCMC tool for peak tracking in in-situ X-ray diffraction, and SPDFEM for 3D electromagnetic field simulation. As a visiting researcher at the Canadian Light Source I worked on super-resolution of synchrotron hyperspectral images. Before that, a BSc in materials science with a secondary stream in theoretical mathematics at Sharif University of Technology.</p>
        <p>That background is why I rely on hypothesis, measurement, evaluation and iteration when I build AI systems.</p>

        <h2>Get in touch</h2>
        <p>If you work on autonomous agents, AI for drug or materials discovery, or ML infrastructure for science, <a class="link" href="${LI}">LinkedIn</a> is the fastest way to reach me. Code is on <a class="link" href="${GH}">GitHub</a>.</p>
      </div>

      <aside class="about-side" aria-label="Summary">
        <img class="portrait" src="/assets/portrait-560.jpg" width="560" height="560" alt="Portrait of Shayan Mousavi">
        <div><h2 class="list-h">Career</h2>${TIMELINE}</div>
        <ul class="facts">
          <li><b>Based in</b>Toronto, Canada</li>
          <li><b>Languages</b>English and Persian (native), French (elementary)</li>
          <li><b>Honours</b>Best Invention of the Year 2025; NASA Space Apps Hamilton 2021, local winner and most innovative project; 4th place, national Materials Science and Engineering Olympiad</li>
        </ul>
      </aside>
    </div>

    <h2 class="h2 pubs-h" id="publications">Publications</h2>
    <p class="note">Newest first. The full record, with citations, is on <a class="link" href="${SCHOLAR}">Google Scholar</a>.</p>${PUBS_ALL}
  </div>
</main>
` + foot);

/* ---------------- 404 ---------------- */

fs.writeFileSync(`${R}/404.html`, head({ title: 'Page not found: Shayan Mousavi', desc: 'This page does not exist.', path: '/404.html' }) + `
<main id="main">
  <div class="wrap page-body">
    <header class="page-head" data-enter>
      <h1 class="display">Nothing at this address.</h1>
      <p class="lead">The page does not exist, or it moved. Everything on the site is linked from the home page.</p>
      <div class="actions page-actions"><a class="btn btn-primary" href="/">Go to the home page</a><a class="btn btn-ghost" href="/writing/">Read the writing</a></div>
    </header>
  </div>
</main>
` + foot);

fs.writeFileSync(`${R}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['/', '/harnesses/', '/open-source/', '/cloud-arch-riskmap/', '/writing/', '/writing/stale-docs-coding-agents/', '/writing/openai-protein-design/', '/about/', ...STUDY_PATHS].map((p) => `  <url><loc>${SITE}${p}</loc></url>`).join('\n')}
</urlset>
`);
console.log('ok');
