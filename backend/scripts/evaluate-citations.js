import { writeFile } from "node:fs/promises"
import mongoose from "mongoose"
import { MongoMemoryServer } from "mongodb-memory-server"
import { CITATION_CASES, CITATION_DOCUMENTS } from "../evaluation/citationSet.js"
import { libraryChunkModel, libraryDocumentModel } from "../src/models/library.model.js"
import { searchLibrary, chunkText, embedText, tokenize } from "../src/services/library.service.js"
import { evaluateRetrieval } from "../src/services/retrievalEvaluation.service.js"

process.env.NODE_ENV = "test"
process.env.MONGOMS_STARTUP_TIMEOUT = "120000"

const check = process.argv.includes("--check")
const percent = (value) => `${(value * 100).toFixed(1)}%`
const mongod = await MongoMemoryServer.create()

try {
    await mongoose.connect(mongod.getUri("researchdesk_citation_eval"))
    const userId = new mongoose.Types.ObjectId()

    for (const document of CITATION_DOCUMENTS) {
        const chunks = chunkText(document.content)
        const record = await libraryDocumentModel.create({
            user: userId,
            title: document.title,
            content: document.content,
            status: "ready",
            shareId: `eval-${recordSafeId(document.title)}`,
            charCount: document.content.length,
            chunkCount: chunks.length
        })

        await libraryChunkModel.insertMany(
            chunks.map((text, index) => ({
                user: userId,
                document: record._id,
                index,
                text,
                terms: [...new Set(tokenize(text))].slice(0, 500),
                embedding: embedText(text)
            }))
        )
    }

    const evaluation = await evaluateRetrieval(CITATION_CASES, (query, limit) =>
        searchLibrary(userId, query, limit)
    )

    const generatedAt = new Date().toISOString()
    const { summary, rows } = evaluation

    const markdown = `# Citation evaluation

Generated ${generatedAt} by \`npm run eval:citations\`.

This measures retrieval over a fixed set of eight documents and fifteen queries. It does not call an AI provider. A hit means the expected document appears in the top *k* results. The unanswerable queries check whether the engine returns anything at all for questions the library cannot answer.

## Summary

| Metric | Result |
|---|---:|
| Answerable queries | ${summary.answerable} |
| Unanswerable queries | ${summary.unanswerable} |
| Recall@1 | ${percent(summary.recallAt1)} |
| Recall@3 | ${percent(summary.recallAt3)} |
| Recall@5 | ${percent(summary.recallAt5)} |
| Mean reciprocal rank | ${summary.mrr.toFixed(3)} |
| Expected term in top result | ${percent(summary.termHitAt1)} |
| Citation precision (document level) | ${percent(summary.citationPrecision)} |
| Unanswerable false-positive rate | ${percent(summary.falsePositiveRate)} |

## Per query

| # | Query | Expected document | Top document | Rank | Term hit | Returned |
|---:|---|---|---|---:|---:|---:|
${rows
    .map((row, index) => {
        const expected = row.answerable ? row.expectedDocuments.join(", ") : "(none)"
        const rank = row.rank ?? (row.answerable ? "miss" : "—")
        const term = row.answerable ? (row.termHitAt1 ? "yes" : "no") : "—"
        return `| ${index + 1} | ${row.query.replace(/\|/g, "\\|")} | ${expected} | ${row.topDocument ?? "—"} | ${rank} | ${term} | ${row.returned} |`
    })
    .join("\n")}

## What it shows

- The retrieval path is lexical first. Hash-256 embeddings add ranking signal, but they are not transformer embeddings.
- A result must share a query term with the chunk or title. The cosine score only ranks candidates that pass that gate, which is what keeps unrelated questions from producing a confident-looking citation.
- Citation precision is measured per returned result, not per sentence in an answer. The assistant can still cite a relevant document while choosing the wrong passage.

## Caveats

- Eight documents and fifteen queries is a smoke test, not a benchmark.
- The expected-term check is exact and lowercase; stemming and synonyms are not scored.
- A miss is not always a product bug: the corpus, chunking, and query set are small and hand-written.
- The deployed library may contain different documents, so these numbers describe this fixture, not every user's library.
`

    const json = {
        generatedAt,
        documents: CITATION_DOCUMENTS.length,
        ...summary,
        rows
    }

    await writeFile(new URL("../../docs/citation-evaluation.md", import.meta.url), markdown, "utf8")
    await writeFile(
        new URL("../../docs/citation-evaluation.json", import.meta.url),
        `${JSON.stringify(json, null, 2)}\n`,
        "utf8"
    )

    console.log(`Recall@1 ${percent(summary.recallAt1)}  Recall@3 ${percent(summary.recallAt3)}  MRR ${summary.mrr.toFixed(3)}`)
    console.log(`Term hit@1 ${percent(summary.termHitAt1)}  Precision ${percent(summary.citationPrecision)}  False positives ${percent(summary.falsePositiveRate)}`)
    console.log("Wrote docs/citation-evaluation.md and docs/citation-evaluation.json")

    if (check) {
        const failures = []
        if (summary.recallAt3 < 0.75) failures.push(`Recall@3 ${percent(summary.recallAt3)} < 75%`)
        if (summary.mrr < 0.6) failures.push(`MRR ${summary.mrr.toFixed(3)} < 0.600`)
        if (summary.falsePositiveRate > 0.34) {
            failures.push(`False-positive rate ${percent(summary.falsePositiveRate)} > 34%`)
        }

        if (failures.length > 0) {
            console.error(`Citation thresholds failed: ${failures.join("; ")}`)
            process.exitCode = 1
        } else {
            console.log("Citation thresholds passed.")
        }
    }
} finally {
    await mongoose.disconnect().catch(() => undefined)
    await mongod.stop().catch(() => undefined)
}

function recordSafeId(title) {
    return title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 24)
}
