/* Hybrid retrieval over the small corpus: BM25 keyword ranking plus dense-vector ranking
   (Cloudflare Workers AI embeddings), fused with reciprocal rank fusion. */
import { CORPUS, type Doc } from "./corpus";

const STOP = new Set("a an and are as at be by did do does for from has have how in is it its of on or that the this to was were what when where which who why with did does about into than then there their they them can could would should".split(" "));

export function tokens(text: string): string[] {
  return text.toLowerCase().normalize("NFKD").replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((t) => t.length > 1 && !STOP.has(t));
}

const docText = (d: Doc) => `${d.title}. ${d.sentences.join(" ")}`;
const DOC_TOKENS = CORPUS.map((d) => tokens(docText(d)));
const AVG_LEN = DOC_TOKENS.reduce((s, t) => s + t.length, 0) / DOC_TOKENS.length;
const DF = new Map<string, number>();
for (const toks of DOC_TOKENS) for (const t of new Set(toks)) DF.set(t, (DF.get(t) ?? 0) + 1);

export function bm25(query: string, k1 = 1.2, b = 0.75): { id: string; score: number }[] {
  const q = tokens(query);
  const N = CORPUS.length;
  return CORPUS.map((d, i) => {
    const toks = DOC_TOKENS[i];
    let score = 0;
    for (const term of new Set(q)) {
      const tf = toks.filter((t) => t === term).length;
      if (!tf) continue;
      const df = DF.get(term) ?? 0;
      const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
      score += idf * ((tf * (k1 + 1)) / (tf + k1 * (1 - b + (b * toks.length) / AVG_LEN)));
    }
    return { id: d.id, score };
  })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);
}

const EMBED_MODEL = "@cf/baai/bge-base-en-v1.5";
let docVectors: number[][] | null = null; // cached per isolate

const cosine = (a: number[], b: number[]) => {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) { dot += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; }
  return dot / (Math.sqrt(na) * Math.sqrt(nb) || 1);
};

export async function vectorSearch(ai: Ai | undefined, query: string): Promise<{ id: string; score: number }[]> {
  if (!ai) return [];
  try {
    if (!docVectors) {
      const out = (await ai.run(EMBED_MODEL, { text: CORPUS.map(docText) })) as { data: number[][] };
      docVectors = out.data;
    }
    const q = (await ai.run(EMBED_MODEL, { text: [query] })) as { data: number[][] };
    const qv = q.data[0];
    return CORPUS.map((d, i) => ({ id: d.id, score: cosine(qv, docVectors![i]) })).sort((a, b) => b.score - a.score);
  } catch {
    return []; // embeddings unavailable: keyword search still answers
  }
}

/* Reciprocal rank fusion; keeps the top k documents. */
export function fuse(lists: { id: string }[][], k = 4, c = 60): string[] {
  const score = new Map<string, number>();
  for (const list of lists) list.forEach((r, rank) => score.set(r.id, (score.get(r.id) ?? 0) + 1 / (c + rank + 1)));
  return [...score.entries()].sort((a, b) => b[1] - a[1]).slice(0, k).map(([id]) => id);
}
