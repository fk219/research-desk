# ResearchDesk — 90-second walkthrough

**Demo access:** the "Open demo desk" button on the sign-in page opens a shared account with three labelled static example threads.

Open [researchdesk.furqankhan.dev](https://researchdesk.furqankhan.dev) beforehand so the free-tier API is awake.

| Time | What to show | What to say |
|---|---|---|
| 0:00–0:10 | Sign-in specimen note | “Every answer is stored as a reading note with numbered sources. The specimen on the sign-in page is the product’s evidence before it asks for credentials.” |
| 0:10–0:25 | Ask a question | “The model runs inside a LangChain agent with one tool — live web search. The model chooses the query; the server executes it and captures the source cards, not the rendered text.” |
| 0:25–0:40 | Streaming answer + citations | “The stream sends start, chunk, and done events. Inline `[2]` markers jump to the source card the model was actually given.” |
| 0:40–0:55 | Reopen the thread tomorrow | “The thread is the record: question, answer, sources, and date stay together. It can be renamed, pinned, exported as Markdown, or shared read-only.” |
| 0:55–1:10 | Document library → upload → ask | “Uploads are chunked and embedded with deterministic hash-256 vectors. A chunk must share a term with the query before cosine reranks it — that gate stops confident citations for unrelated questions.” |
| 1:10–1:23 | Share link | “The public payload has the title, timestamps, content, and sources — no email, user id, chat id, or message id. Sharing is off by default and keeps its id.” |
| 1:23–1:30 | Close | “The measured part: the citation evaluation runs the real retrieval path — Recall@3 100%, precision 92.3%, zero false positives on unanswerable questions.” |

## If asked for the hardest part

Retrieval honesty. Hash-256 embeddings are not transformer embeddings; letting them retrieve alone produced confident citations for unrelated questions. The lexical gate plus the 45% score-drop rule fixed it, and `npm run eval:citations` measures recall, MRR, precision, and false positives on the real path instead of trusting the demo.
