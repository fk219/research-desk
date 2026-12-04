# ResearchDesk Runbook

## Local setup

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
npm --prefix backend ci
npm --prefix frontend ci
```

Required backend keys: `MONGO_URI`, `JWT_SECRET`, `GROQ_API_KEY` or `MISTRAL_API_KEY`, `TAVILY_API_KEY`. Optional: `FRONTEND_URL`, `BACKEND_URL`, `SHARE_BASE_URL`, `CORS_ORIGINS`, email credentials.

## Run

```bash
npm --prefix backend run dev
npm --prefix frontend run dev
```

## Verify

```bash
npm --prefix backend test
npm --prefix backend run eval:citations:check
npm --prefix frontend run lint
npm --prefix frontend run build
npm --prefix frontend run test:e2e
```

`eval:citations:check` builds the fixture library in an in-memory MongoDB and fails if Recall@3 drops below 75%, MRR below 0.600, or the unanswerable false-positive rate exceeds 34%. It writes `docs/citation-evaluation.md` and `.json`.

Playwright uses `backend/scripts/e2e-server.js`, which starts an in-memory MongoDB and the API on 3100. The Vite dev server runs on 5173 in `e2e` mode: that mode forces same-origin API calls and proxies `/api` to 3100, so the cookie and the database are consistent. No provider key is needed.

To point a manual dev server at a local API instead of the deployed Render API, set `VITE_API_PROXY=http://localhost:3000` before `npm --prefix frontend run dev`.

## Health

- `GET /health` — process and database state.
- `GET /health/ready` — Mongo ping with latency; `503` when unavailable.
- Every response includes `x-request-id`.

## Deploy

- API: Render service `research-desk-api`.
- Frontend: Vercel project `research-desk`.
- Database: MongoDB Atlas.

Smoke test after deploy:

```bash
curl https://research-desk-api.onrender.com/health
curl https://research-desk-api.onrender.com/health/ready
```

Then open the demo desk, ask one question, and confirm sources persist after refresh.

## Rollback

Promote the previous Vercel deployment and roll back the Render service. Chat data is additive; no destructive migration is required.

## Library ingestion

1. `POST /api/library/documents` with `{ "title": "...", "content": "...", "kind": "text" }`.
2. Poll `GET /api/library/jobs/:jobId` until `ready` or `failed`.
3. Search `GET /api/library/search?q=...`.
4. The assistant can use `search_library` automatically when the user has ready documents.

Jobs are stored in MongoDB and claimed atomically. On restart, queued/processing jobs are reset and picked up by the worker poller.

## Known limits

- Library embeddings are local hash-256 vectors, not transformer embeddings.
- Retrieval is lexical-gated: a chunk must share a term with the query before its vector can rank it. Paraphrases with no shared term return no result.
- Results below 45% of the top score are dropped, so the list is short by design.
- The worker runs in-process but the queue is MongoDB-backed; there is no external broker.
- Text/Markdown only; no PDF or binary parsing yet.
- No citation evaluation benchmark yet.
- Free-tier cold start can take 30–60 seconds.
- Provider quotas and Tavily usage are external limits.
