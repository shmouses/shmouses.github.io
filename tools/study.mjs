/* Renders the Study hub, certificate pages and certificate chapter navigation.
   Standalone interactive courses are linked but served as-is. Certificate data lives in
   tools/study-data.mjs; a certificate chapter is published when its index.html exists. */

import fs from 'node:fs';
import path from 'node:path';
import { CERTS } from './study-data.mjs';

const COURSES = [
  {
    url: '/study/aws-context-continuation/',
    title: 'Beyond the context window: AWS Context Lab',
    blurb: 'Practice context budgeting, compaction, retrieval and resuming conversations. Includes browser simulations and optional Python labs; no AWS account needed.',
  },
  {
    url: '/study/llama-cpp/',
    title: 'llama.cpp Field Manual',
    blurb: 'Follow a token from GGUF to generation in eight chapters, with a recorded inference trace, interactive demos and optional terminal labs.',
  },
];

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const month = (ym) => { const [y, m] = ym.split('-').map(Number); return `${MONTHS[m - 1]} ${y}`; };
const day = (ymd) => { const [y, m, d] = ymd.split('-').map(Number); return `${d} ${MONTHS[m - 1].slice(0, 3)} ${y}`; };
const pad = (n) => String(n).padStart(2, '0');
const kb = (bytes) => (bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

const STATUS = {
  preparing: ['Preparing', 'st-preparing'],
  certified: ['Certified', 'st-certified'],
  planned: ['Up next', 'st-planned'],
};

const I = {
  dl: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3v10M5.5 8.5 10 13l4.5-4.5M4 16.5h12"/></svg>',
  arrow: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10h12M11 5l5 5-5 5"/></svg>',
  back: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 10H4M9 5l-5 5 5 5"/></svg>',
  ext: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 4H4.5v11.5H16V12M11 4h5v5M16 4l-7 7"/></svg>',
  link: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.5 11.5a3.5 3.5 0 0 0 5 0l2.5-2.5a3.5 3.5 0 0 0-5-5l-1 1M11.5 8.5a3.5 3.5 0 0 0-5 0L4 11a3.5 3.5 0 0 0 5 5l1-1"/></svg>',
  li: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M3.6 5.5H1.2V15h2.4V5.5zM2.4 1.2a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8zM15 9.7c0-2.5-1.3-4.4-3.8-4.4-1.2 0-2 .6-2.4 1.2V5.5H6.5V15h2.4v-5c0-1.2.5-2.2 1.8-2.2 1.2 0 1.6 1 1.6 2.3V15H15V9.7z"/></svg>',
};

/* Resolve every chapter against the files on disk. */
function load(R) {
  return CERTS.map((c) => {
    const base = `/study/${c.slug}/`;
    const chapters = c.chapters.map((ch) => {
      const dir = path.join(R, 'study', c.slug, ch.slug);
      const page = path.join(dir, 'index.html');
      const live = fs.existsSync(page);
      const extras = live ? fs.readdirSync(dir).filter((f) => f !== 'index.html' && !f.startsWith('.')).map((f) => ({
        name: f, url: `${base}${ch.slug}/${encodeURIComponent(f)}`, ext: path.extname(f).slice(1).toUpperCase() || 'FILE', size: kb(fs.statSync(path.join(dir, f)).size),
      })) : [];
      return { ...ch, live, page, url: `${base}${ch.slug}/`, file: `${c.file}-${ch.slug}.html`, size: live ? kb(fs.statSync(page).size) : null, extras };
    });
    const live = chapters.filter((ch) => ch.live);
    const cover = new Map();
    live.forEach((ch) => ch.tasks.forEach((t) => { if (!cover.has(t)) cover.set(t, ch); }));
    const allTasks = c.syllabus.flatMap((d) => d.tasks.map(([id]) => id));
    const updated = live.map((ch) => ch.added).filter(Boolean).sort().pop() || null;
    return { ...c, base, chapters, live, cover, allTasks, covered: allTasks.filter((t) => cover.has(t)).length, updated };
  });
}

const taskName = (c, id) => { for (const d of c.syllabus) for (const [t, n] of d.tasks) if (t === id) return n; return ''; };

/* Segmented coverage meter: one segment per exam task, grouped by domain. */
const meter = (c) => `
        <div class="meter" role="img" aria-label="${c.covered} of ${c.allTasks.length} exam tasks covered">${c.syllabus.map((d) => `
          <span class="meter-d">${d.tasks.map(([id, n]) => `<i class="${c.cover.has(id) ? 'on' : ''}" title="${id} ${esc(n)}"></i>`).join('')}</span>`).join('')}
        </div>`;

const badge = (c) => { const [label, cls] = STATUS[c.status] || STATUS.preparing; return `<span class="cert-st ${cls}">${label}</span>`; };
const issuerMark = (c) => `<span class="cert-mark" aria-hidden="true">${esc(c.file.split('-')[0].toUpperCase())}</span>`;

const certCard = (c) => {
  const recent = [...c.live].reverse().slice(0, 3);
  return `
      <article class="cert">
        <div class="cert-main">
          <div class="cert-top">
            <span class="cert-issuer">${issuerMark(c)}${esc(c.issuer)} <span class="cert-code">${esc(c.code)}</span></span>
            ${badge(c)}
          </div>
          <h2 class="cert-name"><a href="${c.base}">${esc(c.name)}</a></h2>
          <p class="cert-blurb">${esc(c.blurb)}</p>
          <div class="cert-progress">${meter(c)}
            <p><b>${c.covered} of ${c.allTasks.length}</b> exam tasks covered <span aria-hidden="true">·</span> ${c.live.length} chapter${c.live.length === 1 ? '' : 's'}${c.updated ? ` <span aria-hidden="true">·</span> updated ${day(c.updated)}` : ''}</p>
          </div>
          <div class="actions">
            <a class="btn btn-primary" href="${c.base}">Open the notes ${I.arrow}</a>
          </div>
        </div>
        <div class="cert-side">
          <p class="cert-side-h">${recent.length ? 'Latest chapters' : 'First chapter coming soon'}</p>
          <ol class="mini">${recent.map((ch) => `
            <li>
              <a class="mini-read" href="${ch.url}"><span class="mini-n">${pad(ch.n)}</span><span>${esc(ch.title)}</span></a>
              <a class="mini-dl" href="${ch.url}" download="${ch.file}" aria-label="Download chapter ${ch.n}, ${esc(ch.title)} (HTML, ${ch.size})" title="Download (HTML, ${ch.size})">${I.dl}</a>
            </li>`).join('')}
          </ol>${(() => { const d = c.syllabus.find((x) => x.tasks.some(([id]) => !c.cover.has(id))); const left = c.allTasks.length - c.covered; return d ? `
          <p class="cert-next"><b>Still to cover</b>${left} exam task${left === 1 ? '' : 's'}, next in Domain ${d.id}: ${esc(d.name)}.</p>` : ''; })()}
        </div>
      </article>`;
};

const chapterRow = (c, ch) => {
  const tasks = `<ul class="ch-tasks">${ch.tasks.map((t) => `<li><b>${t}</b> ${esc(taskName(c, t))}</li>`).join('')}</ul>`;
  if (!ch.live) return `
        <li class="chapter is-planned">
          <span class="ch-n">${pad(ch.n)}</span>
          <div class="ch-body">
            <h3>${esc(ch.title)}</h3>
            ${ch.desc ? `<p>${esc(ch.desc)}</p>` : ''}
            ${tasks}
          </div>
          <div class="ch-actions"><span class="ch-soon">Coming</span></div>
        </li>`;
  return `
        <li class="chapter" id="${ch.slug}">
          <span class="ch-n">${pad(ch.n)}</span>
          <div class="ch-body">
            <h3><a href="${ch.url}">${esc(ch.title)}</a></h3>
            <p>${esc(ch.desc)}</p>
            ${tasks}
            ${ch.added ? `<p class="ch-date">Added ${day(ch.added)}</p>` : ''}
          </div>
          <div class="ch-actions">
            <a class="btn btn-ghost ch-read" href="${ch.url}">Read ${I.arrow}</a>
            <a class="ch-dl" href="${ch.url}" download="${ch.file}">${I.dl}<span>Download<small>HTML · ${ch.size}</small></span></a>${ch.extras.map((x) => `
            <a class="ch-dl" href="${x.url}" download>${I.dl}<span>${esc(x.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '))}<small>${x.ext} · ${x.size}</small></span></a>`).join('')}
          </div>
        </li>`;
};

const coverage = (c) => `
      <div class="coverage">${c.syllabus.map((d) => `
        <div class="domain">
          <h3><span>Domain ${d.id}</span>${esc(d.name)}</h3>
          <ul>${d.tasks.map(([id, n]) => { const ch = c.cover.get(id); return `
            <li class="${ch ? 'on' : ''}"><b>${id}</b><span>${esc(n)}</span>${ch ? `<a href="${ch.url}">Ch ${ch.n}</a>` : '<em>Not yet</em>'}</li>`; }).join('')}
          </ul>
        </div>`).join('')}
      </div>`;

/* The bar on each chapter page: breadcrumb, download, next chapter. Rewritten on every build. */
const THEME = `<!--site:theme--><script>try{var t=localStorage.getItem('theme');if(t==='light'||t==='dark')document.documentElement.setAttribute('data-theme',t)}catch(e){}</script><!--/site:theme-->`;
function stamp(SITE, c, ch, next) {
  let html = fs.readFileSync(ch.page, 'utf8');
  const bar = `<!--study-bar--><style>.sitebar{align-items:center;row-gap:4px}.sitebar .sb-sp{flex:1 1 auto}.sitebar .sb-act{display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:0 4px;color:var(--muted)}.sitebar .sb-act svg{width:16px;height:16px}</style>
<nav class="sitebar" aria-label="Breadcrumb"><a href="${SITE}/">Shayan Mousavi</a><span aria-hidden="true">/</span><a href="${SITE}/study/">Study notes</a><span aria-hidden="true">/</span><a href="${SITE}${c.base}">${esc(c.short)}</a><span class="sb-sp"></span><a class="sb-act" href="${SITE}${ch.url}" download="${ch.file}">${I.dl}Download</a>${next ? `<a class="sb-act" href="${SITE}${next.url}" title="Chapter ${next.n}: ${esc(next.title)}">Next chapter ${I.arrow}</a>` : ''}</nav><!--/study-bar-->`;
  if (html.includes('<!--study-bar-->')) html = html.replace(/<!--study-bar-->[\s\S]*?<!--\/study-bar-->/, bar);
  else html = html.replace(/<div class="sitebar">[\s\S]*?<\/div>/, bar);
  if (html.includes('<!--site:theme-->')) html = html.replace(/<!--site:theme-->[\s\S]*?<!--\/site:theme-->/, THEME);
  else html = html.replace(/<meta charset="utf-8">/i, (m) => `${m}\n${THEME}`);
  fs.writeFileSync(ch.page, html);
}

export function buildStudy({ R, SITE, head, foot }) {
  const certs = load(R);
  const totalLive = certs.reduce((s, c) => s + c.live.length, 0);
  const lastUpdate = certs.map((c) => c.updated).filter(Boolean).sort().pop();
  const DISCLAIMER = 'Independent notes built from the public exam guides and vendor documentation. Not affiliated with or endorsed by any certification body. Free to read, download and share with credit.';

  /* Hub */
  fs.mkdirSync(path.join(R, 'study'), { recursive: true });
  fs.writeFileSync(path.join(R, 'study', 'index.html'), head({
    title: 'Certificates and study notes: Shayan Mousavi',
    desc: 'Free interactive engineering courses, certification notes and cheatsheets. Read online or download the certificate chapters.',
    path: '/study/',
  }) + `
<main id="main">
  <div class="wrap page-body">
    <header class="page-head study-hub-head" data-enter>
      <p class="study-eyebrow">Learning in public</p>
      <h1 class="display">Certificates and <em>study notes</em></h1>
      <p class="lead">Explore interactive engineering courses and follow my certification prep. Read the notes, cheatsheets and practice questions here, or download a certificate chapter and keep it.</p>
      <ul class="study-stats">
        <li><b>${certs.length}</b> certificate${certs.length === 1 ? '' : 's'}</li>
        <li><b>${totalLive}</b> chapter${totalLive === 1 ? '' : 's'} published</li>${lastUpdate ? `
        <li>Updated <b>${day(lastUpdate)}</b></li>` : ''}
      </ul>
    </header>

    <section class="study-sec" aria-labelledby="courses-h">
      <div class="study-sec-head">
        <h2 class="h2" id="courses-h">Interactive courses</h2>
        <p>Read and try the demos in your browser. No setup required.</p>
      </div>
      <div class="certs course-cards">${COURSES.map(({ url, title, blurb }) => `
        <article class="cert cert-main">
          <h3 class="cert-name"><a href="${url}">${esc(title)}</a></h3>
          <p class="cert-blurb">${esc(blurb)}</p>
        </article>`).join('')}
      </div>
    </section>

    <section class="study-sec certs" aria-label="Certificates">${certs.map(certCard).join('')}
    </section>

    <section class="study-sec" aria-labelledby="how-h">
      <div class="study-sec-head">
        <h2 class="h2" id="how-h">How the notes work</h2>
        <p>Written for engineers who learn by seeing the decision, not by rereading the docs.</p>
      </div>
      <ol class="anatomy study-how">
        <li><b>Read online</b><span>Each chapter is one page: a one-screen cheatsheet first, then flowcharts for the choices the exam tests.</span></li>
        <li><b>Download and keep</b><span>Every chapter is a single HTML file. Save it and it works offline, diagrams and quizzes included.</span></li>
        <li><b>Check yourself</b><span>Each chapter ends with practice questions, explanations and the common traps.</span></li>
      </ol>
    </section>
    <p class="note">${DISCLAIMER}</p>
  </div>
</main>
` + foot);

  /* One page per certificate */
  for (const c of certs) {
    const first = c.live[0];
    const url = `${SITE}${c.base}`;
    fs.mkdirSync(path.join(R, 'study', c.slug), { recursive: true });
    fs.writeFileSync(path.join(R, 'study', c.slug, 'index.html'), head({
      title: `${c.short} study notes: Shayan Mousavi`,
      desc: `Free chapter-by-chapter study notes for the ${c.name} (${c.code}) exam: cheatsheets, flowcharts, interactive tools and practice questions. Read online or download.`,
      path: c.base,
    }) + `
<main id="main">
  <div class="wrap page-body">
    <header class="page-head study-head" data-enter>
      <a class="back" href="/study/">${I.back}Certificates and study notes</a>
      <p class="cert-issuer">${issuerMark(c)}${esc(c.issuer)} <span class="cert-code">${esc(c.code)}</span></p>
      <h1 class="display">${esc(c.short)}</h1>
      <p class="lead">${esc(c.blurb)} ${esc(c.format)}</p>
      <dl class="cert-facts">
        <div><dt>Status</dt><dd>${badge(c)}${c.status === 'certified' && c.earned ? ` <span class="cert-earned">${month(c.earned)}</span>` : ''}</dd></div>
        <div><dt>Started</dt><dd>${c.started ? month(c.started) : 'Not yet'}</dd></div>
        <div><dt>Chapters</dt><dd>${c.live.length} published${c.chapters.length > c.live.length ? `, ${c.chapters.length - c.live.length} planned` : ''}</dd></div>
        <div><dt>Exam guide</dt><dd>${c.covered} of ${c.allTasks.length} tasks${meter(c)}</dd></div>
      </dl>
      <div class="actions">${first ? `
        <a class="btn btn-primary" href="${first.url}">Start with chapter ${first.n} ${I.arrow}</a>` : ''}${c.credential ? `
        <a class="btn btn-ghost" href="${c.credential}">Verify credential ${I.ext}</a>` : ''}
        <a class="btn btn-ghost" href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}" rel="noopener" target="_blank">${I.li}Share on LinkedIn</a>
        <button class="btn btn-ghost" type="button" data-copy="${url}">${I.link}<span>Copy link</span></button>
      </div>
    </header>

    <section class="study-sec" aria-labelledby="ch-h">
      <div class="study-sec-head">
        <h2 class="h2" id="ch-h">Chapters</h2>
        <p>New chapters land here as I finish them. Each one is a single page you can read here or download as an HTML file that works offline.</p>
      </div>
      <ol class="chapters">${c.chapters.map((ch) => chapterRow(c, ch)).join('')}
      </ol>
    </section>

    <section class="study-sec" aria-labelledby="cov-h">
      <div class="study-sec-head">
        <h2 class="h2" id="cov-h">Exam guide coverage</h2>
        <p>Every task statement in the ${esc(c.code)} exam guide and the chapter that covers it.${c.guide ? ` <a class="study-link" href="${c.guide}">Official exam page ${I.ext}</a>` : ''}</p>
      </div>${coverage(c)}
    </section>
    <p class="note">${DISCLAIMER}</p>
  </div>
</main>
` + foot);

    c.live.forEach((ch, i) => stamp(SITE, c, ch, c.live[i + 1]));
  }

  return ['/study/', ...COURSES.map((c) => c.url), ...certs.flatMap((c) => [c.base, ...c.live.map((ch) => ch.url)])];
}
