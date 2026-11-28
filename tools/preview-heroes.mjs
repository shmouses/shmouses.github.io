/* Builds _preview/hero-options.html (and a light copy) to compare the hero diagram options.
   Not part of the site: _preview/ is git-ignored. Run: node tools/preview-heroes.mjs */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { heroA, heroB, heroC, HV_CSS } from './hero-variants.mjs';

const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const index = fs.readFileSync(path.join(R, 'index.html'), 'utf8');
const current = index.slice(index.indexOf('<figure class="loop"'), index.indexOf('</figure>', index.indexOf('<figure class="loop"')) + 9);
const cell = (name, note, fig) => `<section class="opt"><h2>${name}</h2><p>${note}</p>${fig}</section>`;
const page = (theme) => `<!DOCTYPE html><html lang="en"${theme ? ` data-theme="${theme}"` : ''}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Hero diagram options</title>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400&family=IBM+Plex+Sans:ital,wght@0,400;0,500;0,600;1,400&family=Newsreader:ital,opsz,wght@0,6..72,400..600;1,6..72,400&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/site.css"><style>${HV_CSS}
body{padding:32px 40px} .grid{display:grid;grid-template-columns:repeat(2,minmax(0,560px));gap:40px 48px;justify-content:center}
.opt h2{font-family:var(--serif);font-size:30px;font-weight:450;margin:0 0 4px} .opt p{margin:0 0 14px;color:var(--muted);font-size:15px;max-width:60ch}</style></head>
<body><div class="grid">
${cell('Current', 'Today’s live diagram, for comparison.', current)}
${cell('A. Discovery stack', 'The closed loop on top of the four layers that run it: agents, ML models, knowledge and data, platform.', heroA())}
${cell('B. Orbital', 'Agent at the centre, a ring of ML models, the discovery ring around them, infrastructure anchored at the corners.', heroB())}
${cell('C. Control system', 'An engineering block diagram: orchestrator over generate, predict, select, make, test, learn, on an infrastructure rail.', heroC())}
</div></body></html>`;
fs.mkdirSync(path.join(R, '_preview'), { recursive: true });
fs.writeFileSync(path.join(R, '_preview/hero-options.html'), page(''));
fs.writeFileSync(path.join(R, '_preview/hero-options-light.html'), page('light'));
console.log('ok');
