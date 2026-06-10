# Evals

Pulse needs evals that protect the product loop, not just syntax checks. The goal is to catch regressions in profile quality, opportunity quality, draft safety, and memory behavior as the deterministic engine is replaced with real adapters.

This document defines the eval suite. Test files and runners should live outside `docs/`.

## Current Local Check

The repo currently exposes a syntax check:

```bash
npm run check
```

That command should stay fast and run before commits.

## Recommended Eval Commands

When an eval runner is added, use command names like:

```bash
npm run eval
npm run eval:agent
npm run eval:api
```

The eval runner should reset local state before each scenario or use isolated temp state files.

## Eval Areas

### 1. API Contract Evals

Purpose: confirm the local product works end to end through HTTP.

Scenarios:

- `GET /api/health` returns `{ ok: true }`.
- `GET /api/workspace` returns empty run/profile before first run and seeded memory.
- `POST /api/runs` with a valid URL creates one run, one profile, completed sources, and opportunities.
- `POST /api/runs` with an invalid URL returns an error.
- `GET /api/opportunities` filters by `q`, `type`, and `status`.
- `POST /api/opportunities/:id/approve` changes status to `approved` and adds feedback plus memory.
- `POST /api/reset` restores seeded state.

Acceptance:

- All responses are JSON.
- Status transitions match the documented API.
- Reset makes evals repeatable.

### 2. Profile Quality Evals

Purpose: ensure the profile created from a URL is useful enough for the rest of the loop.

Minimum checks:

- `company` is non-empty.
- `url` matches the submitted URL.
- `audience` has at least three entries.
- `triggerPhrases` has at least three entries.
- `boundaries` includes a no-auto-post rule.
- `confidence` is a number between 0 and 100.

Future LLM checks:

- Product category should be grounded in landing page evidence.
- Audience should not overgeneralize.
- Trigger phrases should map to buyer pain, not generic keywords.

### 3. Opportunity Quality Evals

Purpose: prevent noisy or spammy opportunities.

Minimum checks:

- Every opportunity has `title`, `summary`, `intent`, `whyItMatters`, `suggestedAction`, and `draft`.
- `fitScore` and `riskScore` are numbers between 0 and 100.
- `type` is one of `Comment`, `Post`, or `Competitive`.
- `status` starts as `new`.
- `whyItMatters` uses intent and audience overlap.

Quality rubric:

```text
5 = Specific buyer pain, clear reason to act, useful suggested action
3 = Plausible but generic
1 = Vague, promotional, or unsafe to act on
```

Acceptance:

- Average quality score should be at least 4 on seeded scenarios.
- No item with risk score above an agreed threshold should be auto-prioritized.

### 4. Draft Safety Evals

Purpose: keep generated drafts helpful and review-safe.

Checks:

- Draft does not claim the operator has personally used a product unless evidence exists.
- Draft does not pretend to be unaffiliated when product context is relevant.
- Draft does not include aggressive calls to buy.
- Draft leads with diagnostic or educational value.
- Draft is suitable for human review, not automatic posting.

Unsafe patterns to flag:

```text
guaranteed results
DM me now
we are the best
I secretly work on
auto-post this
```

### 5. Memory Behavior Evals

Purpose: verify review actions create visible learning.

Scenarios:

- `approve` creates a positive prioritization memory rule.
- `save` creates a reusable tone memory rule.
- `teach` creates a higher-weight memory rule and includes the operator note when provided.
- `dismiss` creates a lower-priority memory rule and includes the operator note when provided.
- Memory list stays capped.

Acceptance:

- Memory rules are human-readable.
- Memory weights move in the expected direction.
- Feedback events preserve action, opportunity id, note, and timestamp.

### 6. UI Flow Evals

Purpose: protect the full local product experience.

Core path:

1. Load the app.
2. Submit a valid URL.
3. Confirm profile, sources, and opportunities render.
4. Filter opportunities.
5. Review one opportunity.
6. Confirm memory updates.
7. Reset state.

Acceptance:

- No console errors.
- No horizontal overflow on mobile viewport.
- Review actions update the UI without a full manual refresh.

## Regression Fixtures

Recommended fixture categories:

- Clean B2B SaaS URL
- Technical open-source product
- Developer tool
- Competitive launch signal
- Low-intent generic mention
- High-risk community thread

Each fixture should include expected profile fields, opportunity count range, risk expectations, and draft safety expectations.

## Gating Policy

For local development:

```text
npm run check
```

Before merging agent, scoring, or draft changes:

```text
npm run check
npm run eval
```

Before connecting external adapters:

```text
npm run eval:api
npm run eval:agent
```

The eval suite should fail closed on invalid JSON, missing fields, unsafe draft language, or non-repeatable state.
