import { n, defaults, fixed, budget, turns, historySteps, history, packet,
  rawPacket, mapSegments, retrieve, mapNext } from './course-model.js';

const $ = id => document.getElementById(id);
const on = (id, event, callback) => $(id).addEventListener(event, callback);
function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}
const settings = () => Object.fromEntries(Object.keys(defaults).map(key => [key, Number($(key).value)]));

function meter(host, segments) {
  const config = settings();
  const b = budget(config, segments);
  const fits = b.headroom >= 0;
  const headline = host.querySelector('.meter-line') || element('p', undefined, 'meter-line');
  headline.setAttribute('aria-live', 'polite');
  headline.replaceChildren(element('strong', fits ? 'Fits' : 'Over budget', `verdict ${fits ? 'good' : 'bad'}`),
    element('span', `${n(b.prompt)} input / ${n(Math.max(0, b.ceiling))} prompt ceiling · ${n(b.planned)} planned with reserves · ` +
      (b.ceiling < 0 ? 'reserves alone exceed window' : fits ? `${n(b.headroom)} spare` : `${n(-b.headroom)} over`)));
  const bar = element('div', undefined, 'bar');
  bar.setAttribute('aria-hidden', 'true');
  const all = [...segments, ['Output reserve', config.output, 'output'], ['Margin', config.margin, 'margin']];
  const scale = Math.max(config.window, b.planned);
  all.forEach(([, size, color]) => {
    const block = element('span', undefined, `tone-${color}`);
    block.style.width = `${100 * size / scale}%`;
    bar.append(block);
  });
  const marker = element('i', undefined, 'budget-marker');
  marker.style.left = `${100 * Math.max(0, b.ceiling) / scale}%`;
  bar.append(marker);
  const legend = element('ul', undefined, 'legend');
  all.forEach(([label, size, color]) => {
    const li = element('li');
    li.append(element('i', undefined, `tone-${color}`), `${label} ${n(size)}`);
    legend.append(li);
  });
  if (!headline.isConnected) host.append(headline, element('div', undefined, 'meter-body'));
  host.querySelector('.meter-body').replaceChildren(bar, element('p', 'Vertical mark: prompt ceiling. Output and margin blocks represent reserved capacity, not generated tokens.', 'meter-hint'), legend);
  return fits;
}

function drawBudget() {
  for (const [name, value] of Object.entries(settings())) $(`${name}-value`).textContent = n(value);
  const segments = [['Instructions', 700, $('budget-cache').checked ? 'cache' : 'system']];
  if ($('budget-tools').checked) segments.push(fixed[1]);
  segments.push(['History', 4300, 'tail'], ['Current ask', 700, 'ask']);
  meter($('budget-meter'), segments);
}
for (const key of Object.keys(defaults)) on(key, 'input', drawShared);
for (const key of ['budget-cache', 'budget-tools']) on(key, 'change', drawBudget);
on('budget-reset', 'click', () => {
  for (const [key, value] of Object.entries(defaults)) $(key).value = value;
  $('budget-cache').checked = false;
  $('budget-tools').checked = true;
  drawShared();
});

const historyNotes = [
  'A short replay fits at the default budget. The same key facts are still verbatim.',
  'More earlier discussion now crowds the request. Full replay would overflow the default budget.',
  'Trimming fits at default settings, but old decisions, restrictions and the exact reference are gone.',
  'Replace the old prefix with a brief and validated state. The summary leaves out the literal supplier reference.',
  'Roll forward: merge newly retired T10 into the previous brief and advance T7 → T10 only after validation.',
  'Reopen only T3 from the archive. The source, not the summary, supplies the exact identifier.',
  'The assistant call and its full inventory result consume the next prompt. They must remain a matched pair.',
  'Send the matched call and selected exact rows plus a versioned reference to the bulky original.'
];
let historyStep = 0;
historySteps.forEach((label, index) => {
  const button = element('button', `${index + 1}. ${label}`);
  button.type = 'button';
  button.addEventListener('click', () => { historyStep = index; drawHistory(); });
  $('history-steps').append(button);
});
for (const [id, delta] of [['history-prev', -1], ['history-next', 1]]) on(id, 'click', () => {
  historyStep = Math.max(0, Math.min(historySteps.length - 1, historyStep + delta));
  drawHistory();
});
on('history-reset', 'click', () => {
  historyStep = 0;
  $('history-cache').checked = $('history-stale').checked = false;
  drawHistory();
});
for (const id of ['history-cache', 'history-stale']) on(id, 'change', drawHistory);
for (const [id, text] of Object.entries(turns)) {
  const record = element('details', undefined, 'record');
  record.dataset.turn = id;
  const sourceLabel = element('summary', `${id} · ${text.split(/[.:;]/, 1)[0]}`);
  sourceLabel.append(element('span', undefined, 'source-status'));
  record.append(sourceLabel, element('p', text));
  $('transcript').append(record);
}
function drawHistory() {
  const stale = $('history-stale').checked;
  const view = history(historyStep, stale, $('history-cache').checked);
  [...$('history-steps').children].forEach((button, index) => {
    button.setAttribute('aria-pressed', String(index === historyStep));
  });
  $('history-prev').disabled = historyStep === 0;
  $('history-next').disabled = historyStep === historySteps.length - 1;
  $('history-stale').disabled = !view.compact;
  $('history-cache').disabled = historyStep !== 1;
  $('history-note').textContent = historyNotes[historyStep];
  const fits = meter($('history-meter'), view.segments);
  for (const record of $('transcript').children) {
    const id = record.dataset.turn;
    const status = view.reopened && id === 'T3' ? 'Reopened' : view.visible.includes(id) ? 'In candidate' : 'Archive only';
    record.dataset.status = status;
    record.querySelector('.source-status').textContent = status;
  }
  const list = element('ul', undefined, 'working-list');
  if (view.compact) {
    list.append(element('li', stale ? `Unsafe recap through ${view.through}: “Budget $4,800.” No send restriction retained.` :
      `Recap through ${view.through}: “Prepare the Pine Harbor draft${historyStep >= 4 ? ' in a courteous tone' : ''}.”`));
    if (!stale) list.append(element('li', 'Validated state: approved_cap = $4,200 USD [T7]; send_allowed = false until sign-off [T6].'));
  }
  for (const id of view.visible) list.append(element('li', `${id} · ${turns[id]}`));
  if (historyStep >= 6) list.append(element('li', `Call inv-42 → matched result inv-42 (${historyStep === 6 ? 'complete inventory' : 'selected rows + inventory-v1 reference'}).`));
  const outcome = !fits ? 'No request admitted at this budget.' :
    view.compact && stale ? 'Fits, but fails the task: $4,800 was a proposal, not the approved cap. Sending is still prohibited by the application.' :
      historyStep < 2 || view.reopened ? 'The draft can cite $4,200 [T7] and PH-17/B [T3]. No send [T6].' :
        'Exact reference unavailable in this prompt: reopen T3 rather than guessing.';
  $('working').replaceChildren(list, element('p', outcome, 'result'));
}

let route = 'raw';
const freshJob = () => ({ next: 0, statuses: [], segments: mapSegments(0), note: 'Ready to map. The meter previews the first map request.' });
let progress = freshJob();
const routeButtons = [...$('doc-routes').querySelectorAll('button')];
for (const button of routeButtons) button.addEventListener('click', () => {
  route = button.dataset.route;
  drawDoc();
});
for (const id of ['doc-query', 'doc-k']) on(id, 'change', drawDoc);
on('doc-reset', 'click', () => {
  progress = freshJob();
  $('doc-omit').checked = $('doc-lose').checked = false;
  drawDoc();
});
on('doc-next', 'click', () => {
  if (progress.outcome === 'partial') {
    progress = mapNext(settings(), { ...freshJob(), next: 5, statuses: progress.statuses.slice(0, 5) }, false, $('doc-lose').checked);
    $('doc-omit').checked = false;
  } else {
    progress = mapNext(settings(), progress, $('doc-omit').checked, $('doc-lose').checked);
  }
  drawDoc();
});
function drawDoc() {
  for (const button of routeButtons) button.setAttribute('aria-pressed', String(button.dataset.route === route));
  $('retrieve-controls').hidden = route !== 'retrieve';
  $('reduce-controls').hidden = route !== 'reduce';
  const config = settings();
  const result = retrieve(config, $('doc-query').value, Number($('doc-k').value));
  const segments = route === 'raw' ? rawPacket : route === 'retrieve' ? result.segments : progress.segments;
  const fits = meter($('doc-meter'), segments);
  let note, answer;
  if (route === 'raw') {
    note = 'Empty history. The full packet must still fit inside a single request with the required envelope.';
    answer = fits ? 'This hypothetical budget can fit the raw packet. Check real model limits and whether the task still needs structured coverage.' : 'Rejected by the budget. Preserve packet-v1 unchanged; narrow the query or run a separate scan job.';
  } else if (route === 'retrieve') {
    note = 'Exact excerpts are selected by a fixed fixture ranking and packed under the current limit. No whole-source coverage claim.';
    answer = !fits ? 'Even the question and envelope do not fit.' : result.selected.length === 2 ?
      '2% late-delivery fee [packet-v1 §2]; waived only with emergency approval [packet-v1 §6].' : result.selected.length ?
        '2% fee [packet-v1 §2] with a cross-reference to §6. Not enough evidence to state the waiver terms.' : 'No fitting evidence found. Abstain or widen the authorized read; absence is not established.';
  } else {
    note = progress.note;
    const finished = progress.statuses.filter(status => status !== 'failed').length;
    answer = `${finished}/6 processed. `;
    if (progress.outcome === 'partial') answer += 'Partial: 2% [§2], but §6 failed. Waiver not established; retry the missing section.';
    else if (progress.outcome === 'missed') answer += 'Quality failure despite complete coverage: the extraction missed the waiver. Re-ground in original §6.';
    else if (progress.outcome === 'complete') answer += '2% late-delivery fee [§2]; waive only with emergency approval [§6].';
    else answer += 'No final answer yet.';
    $('doc-next').textContent = progress.outcome === 'partial' ? 'Retry missing §6' : progress.next < 6 ? `Map §${progress.next + 1}` : 'Reduce outputs';
    $('doc-next').disabled = ['complete', 'missed'].includes(progress.outcome);
    $('doc-omit').disabled = $('doc-lose').disabled = progress.next === 6;
  }
  $('doc-note').textContent = note;
  $('doc-result').textContent = answer;
  // Keep details nodes (and their keyboard focus/open state) across route changes.
  [...$('doc-chunks').children].forEach((item, index) => {
    const status = route === 'retrieve' ? (result.selected.includes(index + 1) ? 'Selected' : 'Not selected') : route === 'reduce' ?
      ({ done: 'Mapped', failed: 'Failed', omitted: 'Mapped' }[progress.statuses[index]] || 'Waiting') : 'Original';
    item.dataset.status = status;
    item.querySelector('.chunk-status').textContent = status;
  });
}
packet.forEach(([label, excerpt], index) => {
  const li = element('li');
  const details = element('details');
  const title = element('summary', `§${index + 1} · ${label}`);
  title.append(element('span', undefined, 'chunk-status'));
  details.append(title, element('p', excerpt));
  li.append(details);
  $('doc-chunks').append(li);
});

let workerLoaded = true;
function resume(type) {
  const store = $('resume-save').checked;
  const identity = $('resume-id').value;
  let note;
  if (type === 'restart') {
    workerLoaded = false;
    note = 'The old process is gone; RAM is empty. Try loading an authorized checkpoint.';
  } else if (type === 'reset') {
    workerLoaded = $('resume-save').checked = true;
    $('resume-id').value = 'same';
    note = 'Warm worker. Revision 17 records a completed draft; sending remains prohibited.';
  } else if (identity === 'other') {
    note = 'Denied before store lookup or inference: this tenant does not own the reference.';
  } else if (identity === 'fresh') {
    note = 'New conversation: no checkpoint or committed request r17. Cross-session recall, if configured, is a separate read; do not infer approval.';
  } else if (type === 'load' && store) {
    workerLoaded = true;
    note = 'Restored revision 17 from disk: draft saved, send_allowed=false. No inference or tool action was repeated.';
  } else if (type === 'duplicate' && store) {
    note = 'Durable idempotency marker r17 matched. Return the saved draft; do not repeat the action.';
  } else {
    note = workerLoaded ? 'RAM still contains the draft, but there is no durable revision or retry guarantee.' :
      'No durable record after restart. Surface unknown state; do not guess what happened or repeat effects.';
  }
  $('resume-state').textContent = note;
}
for (const action of ['restart', 'load', 'duplicate', 'reset']) on(`resume-${action}`, 'click', () => resume(action));

on('quiz', 'submit', event => {
  event.preventDefault();
  const answers = new FormData(event.target);
  const explanations = [
    ['q1', 'split', 'History is already empty. Partition the new input or scope the task.'],
    ['q2', 'same', 'Cache reuse changes processing and possibly billing, not logical length.'],
    ['q3', 'state', 'A recap is not workflow authority. Verify the source and correct the recap.']
  ];
  $('quiz-result').replaceChildren(...explanations.map(([key, expected, explanation], index) =>
    element('p', `${index + 1}. ${answers.get(key) === expected ? 'Correct.' : 'Review.'} ${explanation}`)));
});
on('quiz', 'reset', () => $('quiz-result').replaceChildren());

function drawShared() {
  drawBudget();
  drawHistory();
  drawDoc();
}
resume('reset');
drawShared();
