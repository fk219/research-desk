# Citation evaluation

Generated 2026-11-28T14:18:29.187Z by `npm run eval:citations`.

This measures retrieval over a fixed set of eight documents and fifteen queries. It does not call an AI provider. A hit means the expected document appears in the top *k* results. The unanswerable queries check whether the engine returns anything at all for questions the library cannot answer.

## Summary

| Metric | Result |
|---|---:|
| Answerable queries | 12 |
| Unanswerable queries | 3 |
| Recall@1 | 100.0% |
| Recall@3 | 100.0% |
| Recall@5 | 100.0% |
| Mean reciprocal rank | 1.000 |
| Expected term in top result | 100.0% |
| Citation precision (document level) | 92.3% |
| Unanswerable false-positive rate | 0.0% |

## Per query

| # | Query | Expected document | Top document | Rank | Term hit | Returned |
|---:|---|---|---|---:|---:|---:|
| 1 | How long do customers have to request a refund? | Atlas plan refund policy | Atlas plan refund policy | 1 | yes | 1 |
| 2 | Where do refunds go? | Atlas plan refund policy | Atlas plan refund policy | 1 | yes | 1 |
| 3 | What is the acknowledgement target for a Sev-1 incident? | Incident response runbook | Incident response runbook | 1 | yes | 1 |
| 4 | When is the postmortem due after an incident? | Incident response runbook | Incident response runbook | 1 | yes | 1 |
| 5 | How many API requests per minute are allowed? | API rate limits | API rate limits | 1 | yes | 1 |
| 6 | What should a client do after a 429 response? | API rate limits | API rate limits | 1 | yes | 2 |
| 7 | How long are database backups kept? | Data retention schedule | Data retention schedule | 1 | yes | 1 |
| 8 | When is personal data removed after account deletion? | Data retention schedule | Data retention schedule | 1 | yes | 1 |
| 9 | When does the on-call rotation hand off? | On-call rotation | On-call rotation | 1 | yes | 1 |
| 10 | How do I report a security vulnerability? | Security disclosure policy | Security disclosure policy | 1 | yes | 1 |
| 11 | Are plan upgrades prorated? | Billing proration rules | Billing proration rules | 1 | yes | 1 |
| 12 | What are the support hours? | Support hours and channels | Support hours and channels | 1 | yes | 1 |
| 13 | What is the CEO's home address? | (none) | — | — | — | 0 |
| 14 | How do I reset my GitHub password? | (none) | — | — | — | 0 |
| 15 | What is the company's stock ticker? | (none) | — | — | — | 0 |

## What it shows

- The retrieval path is lexical first. Hash-256 embeddings add ranking signal, but they are not transformer embeddings.
- A result must share a query term with the chunk or title. The cosine score only ranks candidates that pass that gate, which is what keeps unrelated questions from producing a confident-looking citation.
- Citation precision is measured per returned result, not per sentence in an answer. The assistant can still cite a relevant document while choosing the wrong passage.

## Caveats

- Eight documents and fifteen queries is a smoke test, not a benchmark.
- The expected-term check is exact and lowercase; stemming and synonyms are not scored.
- A miss is not always a product bug: the corpus, chunking, and query set are small and hand-written.
- The deployed library may contain different documents, so these numbers describe this fixture, not every user's library.
