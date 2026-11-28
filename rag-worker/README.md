# shmouses-rag: the live grounded RAG demo

A Cloudflare Worker behind the "Ask your own question" box on shmouses.github.io.

## What it does

1. **Hybrid retrieval** over a small corpus (`src/corpus.ts`): BM25 keyword ranking plus dense
   vectors from Workers AI (`@cf/baai/bge-base-en-v1.5`), fused with reciprocal rank fusion.
2. **Grounded answer**: the top four documents go to Claude (`claude-opus-5-5`, low effort) as
   `search_result` blocks split into sentences, with citations enabled. The system prompt allows
   only answers from those sources, and an `NOT_IN_SOURCES:` reply when they do not answer.
3. **Grounding check** (`groundAnswer` in `src/index.ts`): every claim-length sentence must carry a
   citation; uncited claims are withheld and reported. An answer with nothing cited becomes an
   abstention. Server-side refusal fallback is on (`fallbacks: "default"`).

The corpus is four of Shayan's open-access paper abstracts (three CC BY 4.0, quoted; one
paraphrased because its licence does not allow reuse) and his own site text about his work.

## Guards

- Origin allow-list (`ALLOWED_ORIGINS`), POST-only, questions of 8 to 300 characters.
- 5 questions a minute per IP (Workers Rate Limiting binding).
- Daily cap on model calls (`DAILY_LIMIT`, default 150) and a 7-day answer cache, both in KV.
- Set a monthly spend limit on the Anthropic Console as the hard backstop.

## Deploy

```powershell
& .\rag-worker\deploy.ps1
```

It logs you in to Cloudflare, creates the KV namespace, deploys, asks for your Anthropic API key
(hidden; stored as a Cloudflare secret), and writes the worker URL to `rag-worker/ENDPOINT`.
Then rebuild the site (`node tools/build.mjs`) so the question box appears, and push.

## Develop

```powershell
cd rag-worker
npm install
npm test          # offline: retrieval ranking and the grounding check
npm run check     # TypeScript
npx wrangler dev  # local server; put ANTHROPIC_API_KEY in .dev.vars (git-ignored)
```
