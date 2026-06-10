# Data Model

Local state is stored in `data/state.json`. The store reads the file on each operation and writes formatted JSON after state changes.

## Root State

```json
{
  "runs": [],
  "profiles": [],
  "sources": [],
  "opportunities": [],
  "feedback": [],
  "memory": []
}
```

## Run

Represents one GTM research workflow.

```json
{
  "id": "run-...",
  "url": "https://example.com",
  "status": "complete",
  "startedAt": "2026-06-09T00:00:00.000Z",
  "completedAt": "2026-06-09T00:00:00.000Z",
  "stages": [],
  "summary": "Found 5 reviewable opportunities for Example."
}
```

Stage:

```json
{
  "name": "Infer GTM profile",
  "status": "complete",
  "detail": "Built shared context for RevOps, Sales Ops, Growth, Founder-led sales.",
  "order": 2
}
```

## Profile

Represents the inferred GTM context for the latest company URL.

```json
{
  "company": "Example",
  "url": "https://example.com",
  "product": "B2B revenue intelligence and account enrichment",
  "audience": ["RevOps", "Sales Ops", "Growth", "Founder-led sales"],
  "triggerPhrases": [
    "stale CRM data",
    "lead enrichment",
    "sales intelligence alternatives"
  ],
  "boundaries": [
    "Do not auto-post",
    "Lead with useful diagnostics"
  ],
  "confidence": 86
}
```

## Source

Represents a scanned channel or adapter.

```json
{
  "source": "Reddit",
  "scanned": 30,
  "matched": 2,
  "status": "complete"
}
```

## Opportunity

Represents one reviewable GTM action.

```json
{
  "id": "run-...-opp-1",
  "runId": "run-...",
  "status": "new",
  "createdAt": "2026-06-09T00:00:00.000Z",
  "updatedAt": "2026-06-09T00:00:00.000Z",
  "profileCompany": "Example",
  "type": "Comment",
  "source": "Reddit",
  "title": "Founder asks for enrichment alternatives after stale account data",
  "summary": "A founder says outbound quality dropped because company size and revenue data were wrong.",
  "intent": "Explicit alternative request",
  "suggestedAction": "Review and adapt reply",
  "whyItMatters": "Explicit alternative request; strong overlap with RevOps and Sales Ops.",
  "draft": "Before swapping tools...",
  "fitScore": 94,
  "riskScore": 18
}
```

Status values:

```text
new
approved
saved
taught
dismissed
```

## Feedback Event

Represents an operator review action.

```json
{
  "id": "feedback-...",
  "opportunityId": "run-...-opp-1",
  "action": "teach",
  "note": "Optional operator note",
  "createdAt": "2026-06-09T00:00:00.000Z"
}
```

Action values:

```text
approve
save
teach
dismiss
```

## Memory Rule

Represents visible playbook memory derived from feedback.

```json
{
  "id": "memory-...",
  "rule": "Boost opportunities similar to \"...\" when the thread includes a named workflow pain.",
  "weight": 1.4,
  "createdAt": "2026-06-09T00:00:00.000Z"
}
```

Memory is capped to the 10 most recent generated rules, plus seeded rules after reset.

## Relationships

```text
Run 1 -> many Opportunities
Run 1 -> one Profile snapshot
Opportunity 1 -> many Feedback Events
Feedback Event 0..1 -> one Memory Rule
```

The local model keeps profile history in `profiles`, but the workspace endpoint returns the latest profile as the active profile.
