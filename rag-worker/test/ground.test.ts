/* Offline tests: retrieval ranking and the grounding check, with mocked model output shaped like
   the API's search_result_location citations. No network, no API key. */
import assert from "node:assert/strict";
import { bm25, fuse } from "../src/retrieve";
import { groundAnswer } from "../src/index";

let pass = 0;
const t = (name: string, fn: () => void) => { fn(); pass++; console.log("ok", name); };

t("BM25 ranks the lithium paper first for a magnesium question", () => {
  const r = bm25("How far did the human-in-the-loop framework raise magnesium tolerance?");
  assert.equal(r[0].id, "S1");
});
t("BM25 finds EELSpecNet", () => assert.equal(bm25("What does EELSpecNet remove from spectra?")[0].id, "S3"));
t("BM25 finds the VO2 paper", () => assert.equal(bm25("phase front speed VO2 GHz switching")[0].id, "S4"));
t("BM25 finds profile text about Sanofi", () => assert.equal(bm25("What does Shayan build at Sanofi on Bedrock?")[0].id, "P1"));
t("RRF fuses two lists and keeps k", () => {
  const f = fuse([[{ id: "A" }, { id: "B" }, { id: "C" }], [{ id: "B" }, { id: "D" }]], 3);
  assert.deepEqual(f, ["B", "A", "D"]);
});

const order = ["S1", "S2", "P3", "S3"];
const cite = (idx: number, s: number, text: string) => ({ type: "search_result_location", cited_text: text, source: "x", title: "x", search_result_index: idx, start_block_index: s, end_block_index: s + 1 });

t("grounded answer: every claim cited, evidence numbered and deduplicated", () => {
  const g = groundAnswer([
    { type: "text", text: "A human-in-the-loop active learning framework optimized lithium carbonate crystallization.", citations: [cite(0, 3, "This study introduces...")] },
    { type: "text", text: " " },
    { type: "text", text: "It raised magnesium tolerance to as high as 6000 ppm.", citations: [cite(0, 5, "...6000 ppm.")] },
    { type: "text", text: " That framework is the same one in the first sentence.", citations: [cite(0, 3, "This study introduces...")] },
  ] as any, order);
  assert.equal(g.abstained, false);
  assert.equal(g.check.claims, 3);
  assert.equal(g.check.grounded, 3);
  assert.equal(g.evidence.length, 2);
  assert.deepEqual(g.segments.map((s) => s.cite), [[1], [], [2], [1]]);
});

t("uncited claim is withheld, not shown", () => {
  const g = groundAnswer([
    { type: "text", text: "The framework raised magnesium tolerance to 6000 ppm.", citations: [cite(0, 5, "...")] },
    { type: "text", text: " It also cut production costs by forty percent across all plants." },
  ] as any, order);
  assert.equal(g.check.withheld.length, 1);
  assert.equal(g.segments.length, 1);
  assert.equal(g.check.grounded, 1);
});

t("abstention: NOT_IN_SOURCES prefix stripped, note kept, nearest evidence cited", () => {
  const g = groundAnswer([
    { type: "text", text: "NOT_IN_SOURCES: The sources do not report a purity figure for this process." },
    { type: "text", text: " They describe using CO2 gas as the carbonating reagent in lithium softening.", citations: [cite(1, 2, "Paraphrase: ...")] },
  ] as any, order);
  assert.equal(g.abstained, true);
  assert.match(g.note, /purity figure/);
  assert.equal(g.evidence[0].licence, "paraphrase");
  assert.equal(g.check.withheld.length, 0);
});

t("answer with no citations at all becomes an abstention", () => {
  const g = groundAnswer([{ type: "text", text: "Aspirin inhibits cyclooxygenase enzymes in the body, reducing inflammation." }] as any, order);
  assert.equal(g.abstained, true);
  assert.equal(g.segments.length, 0);
});

t("citation pointing outside the retrieved set is ignored", () => {
  const g = groundAnswer([{ type: "text", text: "Some claim that cites a search result index we never sent.", citations: [cite(9, 0, "?")] }] as any, order);
  assert.equal(g.evidence.length, 0);
  assert.equal(g.abstained, true);
});

console.log(`\n${pass} tests passed`);
