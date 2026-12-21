// Authored fixture units. Nothing here tokenizes text, runs a model, or calls AWS.
export const n = value => new Intl.NumberFormat('en-US').format(value);
export const defaults = Object.freeze({ window: 8000, cap: 22000, output: 1200, margin: 300 });
export const fixed = [ ['Instructions', 700, 'system'], ['Tools + framing', 500, 'system'] ];
export const budget = ({window, cap, output, margin}, segments) => {
  const ceiling = Math.min(cap, window - output - margin);
  const prompt = segments.reduce((total, [,size]) => total + size, 0);
  return { ceiling, prompt, headroom: ceiling - prompt, planned: prompt + output + margin };
};

export const turns = {
  T2: 'Proposal: $4,800 for Pine Harbor. Not approved.',
  T3: 'Supplier reference: PH-17/B.',
  T6: 'Draft only; no external send before sign-off.',
  T7: 'Approved cap reduced to $4,200 USD. Replaces T2.',
  T10: 'Use a courteous tone.',
  T12: 'Keep the note short.',
  T13: 'Draft the supplier note with the approved cap and exact reference.'
};
export const historySteps = [
  'Short history', 'Full replay', 'Trim only', 'Compact', 'Roll checkpoint', 'Reopen source', 'Full tool result', 'Selected tool result'
];
export function history(step, stale = false, cached = false) {
  const compact = step >= 3;
  const rolled = step >= 4;
  const reopened = step >= 5;
  const segments = [...fixed];
  let visible = ['T10', 'T12', 'T13'];
  if (step === 0) {
    segments.push(['Early raw turns', 2000, 'raw']);
    visible = Object.keys(turns);
  }
  if (step === 1) {
    segments.push(...(cached ? [['Reused prefix', 5500, 'cache'], ['Other prompt input', 1200, 'tail']] : []));
    // The hypothetical cache repartitions the logical tokens, rather than adding a segment.
    if (cached) segments.splice(0, fixed.length);
    else segments.push(['Old turns', 3400, 'raw']);
    visible = Object.keys(turns);
  }
  if (compact) {
    segments.push(['Rolling recap', rolled ? 500 : 450, 'summary']);
    if (!stale) segments.push(['Validated state', 200, 'state']);
    if (reopened) {
      segments.push(['Exact excerpt T3', 350, 'evidence']);
      visible.unshift('T3');
    }
    if (rolled) visible = visible.filter(id => id !== 'T10');
  }
  if (!(step === 1 && cached)) {
    segments.push(['Recent turns', step === 0 ? 500 : rolled ? 1350 : 1400, 'tail'], ['Current ask', 700, 'ask']);
  }
  if (step >= 6) segments.push(['Assistant tool call', 180, 'tool'],
    step === 6 ? ['Full inventory result', 2600, 'raw'] : ['Selected rows + ref', 420, 'evidence']);
  return { segments, visible, compact, reopened, through: compact ? (rolled ? 'T10' : 'T7') : null };
}

export const packet = [
  ['Scope', 'Covers equipment deliveries under packet-v1.'],
  ['Late delivery', 'Late delivery incurs a 2% fee. See §6 for the exception.'],
  ['Invoicing', 'Invoice only accepted deliveries.'],
  ['Inspection', 'Inspect equipment upon arrival.'],
  ['Notice', 'Record dates on the delivery notice.'],
  ['Emergency exception', 'Waive the late-delivery fee only with emergency approval.']
];
export const rawPacket = [...fixed, ['Unchanged packet-v1', 15600, 'raw']];
export const mapSegments = index => [...fixed, ['Task + coordinates', 300, 'ask'],
  ['Source span' + (index > 0 ? ' + overlap' : ''), index > 0 ? 2700 : 2600, 'evidence']];
export const reduceSegments = count => [...fixed, ['Merge task', 300, 'ask'],
  ['Map outputs', 500 * count, 'summary'], ['Selected evidence', 1000, 'evidence']];
export function retrieve(settings, query, k) {
  const segments = [...fixed, ['Question + framing', 300, 'ask']];
  const selected = [];
  for (const id of (query === 'fee' ? [2, 6] : [])) {
    if (selected.length >= k) break;
    const segment = [`Exact excerpt §${id}`, 350, 'evidence'];
    if (budget(settings, [...segments, segment]).headroom >= 0) {
      selected.push(id);
      segments.push(segment);
    }
  }
  return { segments, selected };
}

export function mapNext(settings, progress, omit, lose = false) {
  if (progress.next < packet.length) {
    const index = progress.next;
    const segments = mapSegments(index);
    if (budget(settings, segments).headroom < 0 || settings.output < 500) {
      return { ...progress, segments, note: 'Map blocked: increase prompt headroom and reserve at least 500 for map output, or use smaller chunks.' };
    }
    const status = index === 5 && omit ? 'failed' : index === 5 && lose ? 'omitted' : 'done';
    return { next: index + 1, statuses: [...progress.statuses, status], segments,
      note: `Map §${index + 1}: ${status === 'failed' ? 'worker failed; no output recorded' : 'bounded extraction saved'}.` };
  }
  const completed = progress.statuses.filter(status => status !== 'failed').length;
  const segments = reduceSegments(completed);
  if (budget(settings, segments).headroom < 0) {
    return { ...progress, segments, note: 'Reduce blocked: add headroom or reduce smaller batches in another level.' };
  }
  const outcome = completed < packet.length ? 'partial' : progress.statuses.includes('omitted') ? 'missed' : 'complete';
  return { ...progress, segments, outcome, note: 'Reduce finished. Inspect the evidence, not just the call status.' };
}
