# ResearchDesk — security and performance pass

Scope: auth and account lifecycle, the answer path, the document library, and public sharing.

## Authentication and authorization

- One-day JWT in an httpOnly cookie; bcryptjs password hashing.
- Registration requires email verification; unverified users cannot sign in.
- Logout and password change increment `tokenVersion`, invalidating every earlier JWT.
- Account export and deletion require the current password and cascade to threads, messages, and share links.
- Chat, message, and library routes are owner-scoped; malformed and unknown ids return 404.
- Registration rejects the reserved demo identity.

## Rate limits, validation, and abuse controls

- Daily quota: 25 answered questions per user per UTC day.
- Per-IP limits on auth, account changes, demo entry, and message sends.
- Helmet headers, CORS allowlist, JSON body limits.
- Library documents are text/Markdown up to 200,000 characters; oversized uploads return 413.
- Share ids are rejected when short or unknown; the public payload contains no PII fields.

## Data integrity and indexes

- Threads carry `pinned`, `shared`, and `shareId`; messages store structured `sources` captured server-side.
- Ingestion jobs are claimed atomically, so concurrent workers cannot double-index.
- The citation evaluation is a repeatable fixture run, not a one-off claim.

## Availability and operations

- `/health` and `/health/ready` report API and database state.
- Runbook and architecture decisions live in `docs/runbook.md` and `docs/adr`.

## Performance

Frontend build output (route-split):

| Bundle | Size | Gzip |
|---|---:|---:|
| Main entry | 248.32 kB | 82.00 kB |
| Vendor chunk | 124.46 kB | 42.67 kB |
| Markdown renderer chunk | 118.52 kB | 36.58 kB |
| Dashboard route | 28.84 kB | 9.59 kB |

The markdown renderer and vendor chunks load separately from the entry, so the dashboard route does not carry them on first paint.

## Cold start

The Render API sleeps on the free tier; the first request after idle may take a moment. Warm the API before a live review. The demo desk seeds idempotently, so a wake never duplicates the example threads.

## Findings

- **No critical authorization or validation gap found** on the reviewed path; ownership, revocation, and validation boundaries are covered by tests.
- The citation evaluation is a fixture, not a benchmark — stated in the README as well, so the number is not oversold.
- Next step: add SSE heartbeats for long agent runs behind proxies, and an audit line for quota exhaustion.

## Verification commands

```bash
cd backend && npm test
cd frontend && npm run build && npm run lint
```

## Live LCP check

Measured on the live site at 1440x900, warm: LCP 1.92 s - inside the 2.5 s threshold.
