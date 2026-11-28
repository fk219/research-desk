export const CITATION_DOCUMENTS = [
    {
        title: "Atlas plan refund policy",
        content: `
Refund policy for the Atlas plan.

Customers may request a refund within 14 days of purchase. Refunds are returned to the original payment method within five business days.

Enterprise contracts follow the signed order form instead of this policy. Contact the account team before promising a refund.

The Atlas plan includes four-business-hour support for billing questions.
`
    },
    {
        title: "Incident response runbook",
        content: `
Incident response runbook.

A Sev-1 incident requires acknowledgement within 15 minutes and a status update every 30 minutes until mitigated.

The incident commander opens a channel, assigns a scribe, and records the timeline. A postmortem is due within five business days of resolution.

Sev-2 incidents require acknowledgement within one hour. Sev-3 incidents are handled during business hours.
`
    },
    {
        title: "API rate limits",
        content: `
API rate limits for public keys.

Each key may send 100 requests per minute and 2,000 requests per hour. A short burst of 200 requests is allowed, then the API returns HTTP 429.

Every 429 response includes a Retry-After header in seconds. Clients should honor it and add jitter before retrying.

Enterprise keys can request a higher limit through the account team.
`
    },
    {
        title: "Data retention schedule",
        content: `
Data retention schedule.

Application logs are retained for 30 days. Database backups are retained for 90 days. Audit records are retained for one year.

When a customer deletes an account, personal data is removed from the primary database within seven days. Backup copies expire on their normal 90-day schedule.

Legal holds override this schedule until the hold is released.
`
    },
    {
        title: "On-call rotation",
        content: `
On-call rotation and escalation.

The primary on-call rotates every Monday at 10:00 UTC. The outgoing engineer briefs the incoming engineer in the handoff channel.

If an alert is not acknowledged within 10 minutes, the secondary on-call is paged. After another 10 minutes, the engineering manager is paged.

Swap requests need both engineers and the manager to agree before the rotation changes.
`
    },
    {
        title: "Security disclosure policy",
        content: `
Security disclosure policy.

Report a suspected vulnerability to security@example.com. Do not open a public issue or post details on social media.

The security team acknowledges a report within 72 hours and provides a remediation timeline after triage.

Do not disclose the issue publicly until the fix is deployed and the security team confirms the disclosure date.
`
    },
    {
        title: "Billing proration rules",
        content: `
Billing proration rules.

Plan upgrades are prorated daily for the remainder of the current billing cycle. The charge appears on the next invoice.

Plan downgrades take effect at the start of the next cycle. Partial months are not refunded when a customer downgrades.

Annual contracts are billed upfront and follow the signed order form.
`
    },
    {
        title: "Support hours and channels",
        content: `
Support hours and channels.

Support is available 09:00 to 18:00 UTC on weekdays through chat and email.

Atlas plan customers receive a first response within four business hours. Free plan customers receive a first response by the next business day.

Sev-1 incidents follow the incident response runbook instead of normal support hours.
`
    }
]

export const CITATION_CASES = [
    {
        query: "How long do customers have to request a refund?",
        expectedDocuments: ["Atlas plan refund policy"],
        expectedTerms: ["14 days"]
    },
    {
        query: "Where do refunds go?",
        expectedDocuments: ["Atlas plan refund policy"],
        expectedTerms: ["original payment method"]
    },
    {
        query: "What is the acknowledgement target for a Sev-1 incident?",
        expectedDocuments: ["Incident response runbook"],
        expectedTerms: ["15 minutes"]
    },
    {
        query: "When is the postmortem due after an incident?",
        expectedDocuments: ["Incident response runbook"],
        expectedTerms: ["five business days"]
    },
    {
        query: "How many API requests per minute are allowed?",
        expectedDocuments: ["API rate limits"],
        expectedTerms: ["100 requests per minute"]
    },
    {
        query: "What should a client do after a 429 response?",
        expectedDocuments: ["API rate limits"],
        expectedTerms: ["Retry-After"]
    },
    {
        query: "How long are database backups kept?",
        expectedDocuments: ["Data retention schedule"],
        expectedTerms: ["90 days"]
    },
    {
        query: "When is personal data removed after account deletion?",
        expectedDocuments: ["Data retention schedule"],
        expectedTerms: ["seven days"]
    },
    {
        query: "When does the on-call rotation hand off?",
        expectedDocuments: ["On-call rotation"],
        expectedTerms: ["Monday at 10:00 UTC"]
    },
    {
        query: "How do I report a security vulnerability?",
        expectedDocuments: ["Security disclosure policy"],
        expectedTerms: ["security@example.com"]
    },
    {
        query: "Are plan upgrades prorated?",
        expectedDocuments: ["Billing proration rules"],
        expectedTerms: ["prorated daily"]
    },
    {
        query: "What are the support hours?",
        expectedDocuments: ["Support hours and channels"],
        expectedTerms: ["09:00 to 18:00 UTC"]
    },
    {
        query: "What is the CEO's home address?",
        expectedDocuments: [],
        expectedTerms: [],
        answerable: false
    },
    {
        query: "How do I reset my GitHub password?",
        expectedDocuments: [],
        expectedTerms: [],
        answerable: false
    },
    {
        query: "What is the company's stock ticker?",
        expectedDocuments: [],
        expectedTerms: [],
        answerable: false
    }
]
