import assert from 'node:assert/strict';
import test from 'node:test';
import { evaluateRetrieval } from '../src/services/retrievalEvaluation.service.js';

const cases = [
  {
    query: 'refund window',
    expectedDocuments: ['Refund policy'],
    expectedTerms: ['14 days']
  },
  {
    query: 'postmortem deadline',
    expectedDocuments: ['Incident runbook'],
    expectedTerms: ['five business days']
  },
  {
    query: 'what is the office wifi password',
    expectedDocuments: [],
    expectedTerms: [],
    answerable: false
  }
];

const results = new Map([
  [
    'refund window',
    [{ documentTitle: 'Refund policy', text: 'Refunds within 14 days.', score: 0.8 }]
  ],
  [
    'postmortem deadline',
    [
      { documentTitle: 'Support hours', text: 'Weekdays only.', score: 0.7 },
      { documentTitle: 'Billing rules', text: 'Annual plans.', score: 0.6 },
      { documentTitle: 'Incident runbook', text: 'Due within five business days.', score: 0.5 }
    ]
  ],
  [
    'what is the office wifi password',
    [{ documentTitle: 'Security policy', text: 'Report issues to security.', score: 0.2 }]
  ]
]);

test('evaluates recall, MRR, term hits and false positives', async () => {
  const evaluation = await evaluateRetrieval(cases, async (query) => results.get(query) || []);

  assert.equal(evaluation.summary.cases, 3);
  assert.equal(evaluation.summary.answerable, 2);
  assert.equal(evaluation.summary.unanswerable, 1);
  assert.equal(evaluation.summary.recallAt1, 0.5);
  assert.equal(evaluation.summary.recallAt3, 1);
  assert.equal(evaluation.summary.recallAt5, 1);
  assert.equal(Number(evaluation.summary.mrr.toFixed(3)), 0.667);
  assert.equal(evaluation.summary.termHitAt1, 0.5);
  assert.equal(evaluation.summary.citationPrecision, 0.5);
  assert.equal(evaluation.summary.falsePositiveRate, 1);
});

test('marks a missed expected document without inventing a rank', async () => {
  const evaluation = await evaluateRetrieval(
    [cases[1]],
    async () => [{ documentTitle: 'Support hours', text: 'Weekdays only.', score: 0.7 }]
  );

  assert.equal(evaluation.rows[0].rank, null);
  assert.equal(evaluation.summary.recallAt3, 0);
  assert.equal(evaluation.summary.mrr, 0);
});

test('handles an evaluation set with no unanswerable cases', async () => {
  const evaluation = await evaluateRetrieval([cases[0]], async () => [
    { documentTitle: 'Refund policy', text: 'Refunds within 14 days.', score: 0.8 }
  ]);

  assert.equal(evaluation.summary.unanswerable, 0);
  assert.equal(evaluation.summary.falsePositiveRate, 0);
});
