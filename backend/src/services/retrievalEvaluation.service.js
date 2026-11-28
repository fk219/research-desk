const normalizeTitle = (title) => String(title || "").trim().toLowerCase()

const hasExpectedTerm = (text, terms) => {
    const haystack = String(text || "").toLowerCase()
    return (terms || []).some((term) => haystack.includes(String(term).toLowerCase()))
}

/**
 * Pure evaluation over a search function. Answerable cases score document
 * recall and ranking; unanswerable cases score how often the engine returns
 * anything at all. The caller owns the search implementation.
 */
export const evaluateRetrieval = async (cases, search, { k = 5 } = {}) => {
    const rows = []

    for (const testCase of cases) {
        const answerable = testCase.answerable !== false
        const results = await search(testCase.query, k)
        const expected = new Set((testCase.expectedDocuments || []).map(normalizeTitle))
        const rank = results.findIndex((result) => expected.has(normalizeTitle(result.documentTitle)))
        const first = results[0]

        rows.push({
            query: testCase.query,
            answerable,
            expectedDocuments: testCase.expectedDocuments || [],
            rank: rank === -1 ? null : rank + 1,
            topDocument: first?.documentTitle || null,
            topScore: first?.score ?? null,
            returned: results.length,
            termHitAt1: answerable && first ? hasExpectedTerm(first.text, testCase.expectedTerms) : false,
            falsePositive: !answerable && results.length > 0
        })
    }

    const answerableRows = rows.filter((row) => row.answerable)
    const unanswerableRows = rows.filter((row) => !row.answerable)
    const totalAnswerable = answerableRows.length

    const recallAt = (depth) =>
        totalAnswerable === 0
            ? 0
            : answerableRows.filter((row) => row.rank !== null && row.rank <= depth).length / totalAnswerable

    const reciprocalRank =
        totalAnswerable === 0
            ? 0
            : answerableRows.reduce((sum, row) => sum + (row.rank ? 1 / row.rank : 0), 0) / totalAnswerable

    const returnedAnswerable = answerableRows.reduce((sum, row) => sum + row.returned, 0)
    const relevantReturned = answerableRows.reduce(
        (sum, row) => sum + (row.rank === null ? 0 : 1),
        0
    )

    return {
        rows,
        summary: {
            cases: rows.length,
            answerable: totalAnswerable,
            unanswerable: unanswerableRows.length,
            recallAt1: recallAt(1),
            recallAt3: recallAt(3),
            recallAt5: recallAt(5),
            mrr: reciprocalRank,
            termHitAt1:
                totalAnswerable === 0
                    ? 0
                    : answerableRows.filter((row) => row.termHitAt1).length / totalAnswerable,
            citationPrecision:
                returnedAnswerable === 0 ? 0 : relevantReturned / returnedAnswerable,
            falsePositiveRate:
                unanswerableRows.length === 0
                    ? 0
                    : unanswerableRows.filter((row) => row.falsePositive).length /
                      unanswerableRows.length
        }
    }
}
