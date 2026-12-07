# ResearchDesk — case study

**Live:** [researchdesk.furqankhan.dev](https://researchdesk.furqankhan.dev) · **Source:** [github.com/fk219/research-desk](https://github.com/fk219/research-desk) · **CI:** [ci.yml](https://github.com/fk219/research-desk/actions/workflows/ci.yml)

![Architecture](architecture.svg)

| Proof | Where |
|---|---|
| Live app | https://researchdesk.furqankhan.dev |
| Demo desk | One-click demo account with three static example threads |
| Tests | 31 API tests (node:test) + citation evaluation suite |
| Citation evidence | Recall@1 100%, Recall@3 100%, MRR 1.000, citation precision 92.3%, unanswerable false-positive rate 0% |
| CI | https://github.com/fk219/research-desk/actions/workflows/ci.yml |

## Problem

Most chat interfaces answer from model memory and throw the conversation away. A research answer needs to be defensible next week: the question, the answer, the retrieved pages, and the date have to stay together. ResearchDesk makes the thread the record — every answer is stored as a reading note with numbered sources, captured by the server when the search tool runs, not reconstructed from the rendered text.

## Constraints

- The model must search the live web, not rely on memory; the query is the model's choice, executed server-side.
- Citations such as `[2]` must resolve to the page the model was actually given.
- A private document library must support hybrid retrieval without a paid embedding provider.
- Abuse must be bounded: 25 answered questions per user per UTC day plus per-IP limits.
- Sharing must expose no email, user id, chat id, or message id.
- Free-tier hosting: one Express API on Render, SPA on Vercel, MongoDB Atlas.

## Architecture

- **Agent:** a LangChain agent (Groq `openai/gpt-oss-120b`, Mistral Small as fallback) with one tool, `search_internet`, wrapping Tavily. The server collects clean, de-duplicated source cards (up to eight) alongside the streamed answer.
- **Streaming:** the composer sends `stream: true`; the API emits `start`, `chunk`, and `done` SSE events. The non-streaming JSON path remains.
- **Threads:** server-side history per account, grouped by date, with rename and pin. The user message is written before the model call.
- **Document library:** text/Markdown uploads up to 200,000 characters; chunked and embedded with deterministic hash-256 vectors; hybrid retrieval applies a lexical gate — a chunk must share a term with the query before cosine score reranks it; results more than 45% below the top score are dropped.
- **Ingestion:** Mongo-backed jobs claimed atomically; workers run inside the API process and poll, so jobs survive a restart without a broker.
- **Accounts:** registration verification via Resend; logout and password change increment `tokenVersion`; JSON export and account deletion include all threads, messages, and share links.
- **Sharing:** off by default; the same `shareId` is kept when toggled, so a re-enabled link restores.

## Failure handling

1. **Unverified registration:** verification tokens are validated for missing, invalid, used, and already-verified cases.
2. **Session revocation:** logout and password change invalidate every earlier JWT via `tokenVersion`.
3. **Model/provider outage:** Groq falls back to Mistral Small when the key is absent; the API surfaces provider errors rather than inventing answers.
4. **Retrieval confidence:** the lexical gate stops hash-256 vectors from producing confident citations for unrelated questions; the citation evaluation measures the result.
5. **Quota abuse:** 25 answered questions per user per UTC day, plus per-IP limits on auth, account changes, demo entry, and message sends.
6. **Ingestion crash:** atomic job claims mean a restarted worker resumes rather than double-indexing.
7. **Database outage:** `/health` and `/health/ready` report the state.

## Tests and evidence

- **31 API tests**: health/readiness, registration and verification, login and unverified rejection, demo session, session revocation, password change, account export/deletion, chat ownership, malformed ids, share toggling, library ownership, ingestion atomicity, document validation boundaries, public share lookups, and the citation evaluation metrics.
- `npm run eval:citations` runs 12 answerable and 3 unanswerable queries through the real retrieval path and writes `docs/citation-evaluation.md`.
- `npm test` in `backend/`; `npm run build` and `npm run lint` in `frontend/`.

## Trade-offs

- **Hash-256 embeddings instead of a transformer.** Zero cost and fully inspectable, but weaker on paraphrase — the lexical gate is the honest fix, and its measured precision is published rather than claimed.
- **Tavily + Groq.** Real retrieval and a strong open model, but both are third-party rate-limited services; quota limits bound the blast radius.
- **Workers inside the API process.** No broker to run; jobs are Mongo-claimed rows. Bounded by API capacity.
- **Read-only share payload.** Safe by construction (no PII fields), but it cannot be revoked per-viewer.
- **Demo desk is a shared account.** Seeded statically and clearly labelled; quota still applies.

## What I would change next

- Add server-side streaming heartbeats so long agent runs do not look dead behind proxies.
- Add a real embedding provider behind the same interface, keeping the lexical gate as a reranker.
- Add per-source timestamps to citations so a stale page is visible in the record.
- Add an org/workspace layer for shared libraries.

## Review path

Use the [90-second walkthrough](walkthrough.md) and the [security and performance pass](security-performance.md).
